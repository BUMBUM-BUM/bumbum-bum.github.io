/* ==========================================================================
   ФайлБокс — Pure JS Minimal PDF Generator (Zero external dependencies)
   Embeds JPEG images directly into a valid PDF 1.4 document with DCTDecode.
   ========================================================================== */

window.FileBoxPDF = (function () {
  "use strict";

  function concatUint8Arrays(arrays) {
    let total = 0;
    for (const a of arrays) total += a.length;
    const result = new Uint8Array(total);
    let offset = 0;
    for (const a of arrays) {
      result.set(a, offset);
      offset += a.length;
    }
    return result;
  }

  function strToBytes(str) {
    const arr = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) {
      arr[i] = str.charCodeAt(i) & 0xff;
    }
    return arr;
  }

  /**
   * Generates a multi-page PDF Blob from JPEG image entries.
   * @param {Array<{jpegBytes: Uint8Array, width: number, height: number}>} pages
   * @param {Object} options
   * @param {"a4-portrait"|"a4-landscape"|"auto"} options.pageSize
   * @param {number} options.marginPt
   * @returns {Blob}
   */
  function createPdfFromJpegs(pages, options = {}) {
    const pageSize = options.pageSize || "a4-portrait";
    const margin = Number.isFinite(options.marginPt) ? options.marginPt : 20;

    // PDF object layout:
    // 1: Catalog
    // 2: Pages
    // For each page i (0..n-1):
    //   imgObj  = 3 + i * 3
    //   contObj = 4 + i * 3
    //   pageObj = 5 + i * 3
    const n = pages.length;
    const objects = new Map();
    const pageIds = [];

    for (let i = 0; i < n; i++) {
      const p = pages[i];
      const imgId = 3 + i * 3;
      const contentId = 4 + i * 3;
      const pageId = 5 + i * 3;
      pageIds.push(pageId);

      // Determine PDF page size in points (72 pt = 1 inch)
      let pw, ph;
      if (pageSize === "a4-portrait") {
        pw = 595.28;
        ph = 841.89;
      } else if (pageSize === "a4-landscape") {
        pw = 841.89;
        ph = 595.28;
      } else {
        // Auto-fit page to image aspect ratio around 72-144 dpi feel
        const maxSide = 842;
        const scale = Math.min(1, maxSide / Math.max(p.width, p.height));
        pw = Math.max(72, p.width * scale);
        ph = Math.max(72, p.height * scale);
      }

      const m = pageSize === "auto" ? 0 : margin;
      const availW = Math.max(10, pw - m * 2);
      const availH = Math.max(10, ph - m * 2);
      const ratio = Math.min(availW / p.width, availH / p.height);
      const drawW = p.width * ratio;
      const drawH = p.height * ratio;
      const x = (pw - drawW) / 2;
      const y = (ph - drawH) / 2;

      const imgHeader =
        `<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>\nstream\n`;
      const imgFooter = `\nendstream`;
      objects.set(imgId, concatUint8Arrays([strToBytes(imgHeader), p.jpegBytes, strToBytes(imgFooter)]));

      const contentStream = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm\n/Im0 Do\nQ\n`;
      objects.set(
        contentId,
        strToBytes(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream`)
      );

      objects.set(
        pageId,
        strToBytes(
          `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] ` +
            `/Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`
        )
      );
    }

    objects.set(1, strToBytes(`<< /Type /Catalog /Pages 2 0 R >>`));
    objects.set(
      2,
      strToBytes(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${n} >>`)
    );

    const totalObjects = 2 + n * 3;
    const chunks = [];
    const offsets = [0];
    let currentOffset = 0;

    const push = (bytes) => {
      chunks.push(bytes);
      currentOffset += bytes.length;
    };

    push(strToBytes("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"));

    for (let id = 1; id <= totalObjects; id++) {
      offsets[id] = currentOffset;
      push(strToBytes(`${id} 0 obj\n`));
      push(objects.get(id));
      push(strToBytes("\nendobj\n"));
    }

    const xrefStart = currentOffset;
    let xref = `xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`;
    for (let id = 1; id <= totalObjects; id++) {
      xref += String(offsets[id]).padStart(10, "0") + " 00000 n \n";
    }
    xref +=
      `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\n` +
      `startxref\n${xrefStart}\n%%EOF`;
    push(strToBytes(xref));

    return new Blob(chunks, { type: "application/pdf" });
  }

  return { createPdfFromJpegs };
})();
