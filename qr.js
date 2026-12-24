/* ==========================================================================
   ФайлБокс — Pure JS QR Code Generator (Byte mode, UTF-8, ECC-L, V1–V10)
   Zero external dependencies. Produces real scannable QR codes on Canvas.
   ========================================================================== */

window.FileBoxQR = (function () {
  "use strict";

  // GF(256) tables with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

  function rsGenPoly(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version tables for ECC Level L (single block for V1-V6, multi-block for V7-V10)
  // Format: [ver, totalDataBytes, ecBytesPerBlock, numBlocks, alignCenters]
  const VERSIONS = [
    null,
    { v: 1, data: 19, ec: 7, blocks: 1, align: [] },
    { v: 2, data: 34, ec: 10, blocks: 1, align: [6, 18] },
    { v: 3, data: 55, ec: 15, blocks: 1, align: [6, 22] },
    { v: 4, data: 80, ec: 20, blocks: 1, align: [6, 26] },
    { v: 5, data: 108, ec: 26, blocks: 1, align: [6, 30] },
    { v: 6, data: 136, ec: 18, blocks: 2, align: [6, 34] },
    { v: 7, data: 156, ec: 20, blocks: 2, align: [6, 22, 38] },
    { v: 8, data: 194, ec: 24, blocks: 2, align: [6, 24, 42] },
    { v: 9, data: 232, ec: 30, blocks: 2, align: [6, 26, 46] },
    { v: 10, data: 274, ec: 18, blocks: 4, align: [6, 28, 50] }
  ];

  // Format info for ECC-L (01) and masks 0..7 (precomputed BCH(15,5) ^ 0x5412)
  const FORMAT_INFO_L = [0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976];

  function buildDataBytes(utf8Bytes, info) {
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    const countBits = info.v <= 9 ? 8 : 16;
    pushBits(utf8Bytes.length, countBits);
    for (const b of utf8Bytes) pushBits(b, 8);

    const maxBits = info.data * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const bytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
      bytes.push(b);
    }
    const padBytes = [0xec, 0x11];
    let p = 0;
    while (bytes.length < info.data) {
      bytes.push(padBytes[p % 2]);
      p++;
    }
    return new Uint8Array(bytes);
  }

  function interleaveBlocks(dataBytes, info) {
    const blockSize = Math.floor(info.data / info.blocks);
    const extra = info.data % info.blocks;
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < info.blocks; i++) {
      const sz = blockSize + (i >= info.blocks - extra ? 1 : 0);
      const blk = dataBytes.slice(offset, offset + sz);
      offset += sz;
      dataBlocks.push(blk);
      ecBlocks.push(rsEncode(blk, info.ec));
    }
    const out = [];
    const maxDataLen = blockSize + (extra > 0 ? 1 : 0);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) if (i < blk.length) out.push(blk[i]);
    }
    for (let i = 0; i < info.ec; i++) {
      for (const blk of ecBlocks) out.push(blk[i]);
    }
    return out;
  }

  function encode(text) {
    const bytes = new TextEncoder().encode(text);
    const info = VERSIONS.find((v) => v && bytes.length + 3 <= v.data);
    if (!info) throw new Error("Текст слишком длинный для QR-кода (макс. ~270 байт).");

    const size = info.v * 4 + 17;
    const matrix = Array.from({ length: size }, () => new Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

    const setMod = (r, c, val, fn = true) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        matrix[r][c] = val ? 1 : 0;
        if (fn) isFunc[r][c] = true;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark =
            inOuter &&
            (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setMod(r0 + r, c0 + c, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const al = info.align;
    for (const r of al) {
      for (const c of al) {
        if ((r < 9 && c < 9) || (r < 9 && c > size - 10) || (r > size - 10 && c < 9)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(r + dr, c + dc, dark);
          }
        }
      }
    }

    // Reserve format info + dark module
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setMod(8, i, 0);
      if (!isFunc[i][8]) setMod(i, 8, 0);
    }
    for (let i = 0; i < 8; i++) setMod(8, size - 1 - i, 0);
    for (let i = 0; i < 7; i++) setMod(size - 1 - i, 8, 0);
    setMod(size - 8, 8, 1);

    // Version info for V7+ (BCH(18,6))
    if (info.v >= 7) {
      let rem = info.v;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const vbits = (info.v << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = (vbits >>> i) & 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setMod(a, b, bit);
        setMod(b, a, bit);
      }
    }

    // Place data bits (zigzag)
    const rawData = buildDataBytes(bytes, info);
    const codewords = interleaveBlocks(rawData, info);
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let i = 0; i < size; i++) {
        const r = upward ? size - 1 - i : i;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (!isFunc[r][c]) {
            const bit = bitIdx < totalBits ? (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;
            matrix[r][c] = bit;
            bitIdx++;
          }
        }
      }
      upward = !upward;
    }

    // Use mask 0 (r + c) % 2 === 0 and write format info
    const maskId = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && (r + c) % 2 === 0) matrix[r][c] ^= 1;
      }
    }

    const fmt = FORMAT_INFO_L[maskId];
    const fmtBit = (i) => (fmt >>> i) & 1;
    for (let i = 0; i <= 5; i++) matrix[8][i] = fmtBit(14 - i);
    matrix[8][7] = fmtBit(8);
    matrix[8][8] = fmtBit(7);
    matrix[7][8] = fmtBit(6);
    for (let i = 0; i <= 5; i++) matrix[5 - i][8] = fmtBit(5 - i);
    for (let i = 0; i <= 7; i++) matrix[8][size - 1 - i] = fmtBit(i);
    for (let i = 0; i <= 6; i++) matrix[size - 1 - i][8] = fmtBit(14 - i);

    return { size, matrix };
  }

  function drawToCanvas(canvas, text, options = {}) {
    const { size: modCount, matrix } = encode(text);
    const scale = options.scale || 10;
    const quiet = options.margin ?? 4;
    const fg = options.fg || "#111827";
    const bg = options.bg || "#ffffff";
    const dim = (modCount + quiet * 2) * scale;
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = fg;
    for (let r = 0; r < modCount; r++) {
      for (let c = 0; c < modCount; c++) {
        if (matrix[r][c]) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
  }

  return { encode, drawToCanvas };
})();
