/* ==========================================================================
   ФайлБокс — Core Client-Side Media & File Processing App
   100% browser-local: zero uploads, zero external dependencies.
   ========================================================================== */

(function () {
  "use strict";

  const TOOLS = [
    {
      id: "compress",
      icon: "🗜️",
      title: "Сжатие фото",
      sub: "JPG / WebP / PNG"
    },
    {
      id: "convert",
      icon: "🔄",
      title: "Конвертер",
      sub: "PNG ↔ JPG ↔ WebP"
    },
    {
      id: "resize",
      icon: "📐",
      title: "Размер и обрезка",
      sub: "WB, Ozon, Авито"
    },
    {
      id: "pdf",
      icon: "📄",
      title: "Фото в PDF",
      sub: "Несколько → 1 файл"
    },
    {
      id: "watermark",
      icon: "🛡️",
      title: "Водяной знак",
      sub: "Защита для Авито"
    },
    {
      id: "collage",
      icon: "🧩",
      title: "Склеить / A4",
      sub: "Сканы на 1 лист"
    },
    {
      id: "exif",
      icon: "🧹",
      title: "Очистка EXIF",
      sub: "Удалить GPS и дату"
    }
  ];

  const RESIZE_PRESETS = [
    { label: "WB / Ozon (900×1200)", w: 900, h: 1200, mode: "cover" },
    { label: "WB HD (1200×1600)", w: 1200, h: 1600, mode: "cover" },
    { label: "Авито (1280×960)", w: 1280, h: 960, mode: "contain" },
    { label: "Квадрат 1:1 (1080×1080)", w: 1080, h: 1080, mode: "cover" },
    { label: "YouTube (1280×720)", w: 1280, h: 720, mode: "cover" },
    { label: "Full HD (1920×1080)", w: 1920, h: 1080, mode: "contain" }
  ];

  const defaultPreset = window.FILEBOX_PRESET || {};

  const state = {
    activeTool: defaultPreset.tool || "compress",
    files: [], // { id, file, name, size, width, height, url, img, resultBlob, resultName, resultWidth, resultHeight, resultUrl }
    processing: false,
    lastCombinedBlob: null,
    lastCombinedName: null,
    lastCombinedUrl: null,
    settings: {
      // Compress
      compressFormat: defaultPreset.compressFormat || "image/jpeg",
      compressQuality: Number(defaultPreset.compressQuality) || 75,
      compressMaxWidth: Number(defaultPreset.compressMaxWidth) || 0,
      compressTargetKb: Number(defaultPreset.compressTargetKb) || 0,
      // Convert
      convertFormat: defaultPreset.convertFormat || "image/webp",
      convertQuality: Number(defaultPreset.convertQuality) || 88,
      convertBg: defaultPreset.convertBg || "#ffffff",
      // Resize
      resizeWidth: Number(defaultPreset.resizeWidth) || 900,
      resizeHeight: Number(defaultPreset.resizeHeight) || 1200,
      resizeMode: defaultPreset.resizeMode || "cover",
      resizeFormat: defaultPreset.resizeFormat || "image/jpeg",
      resizeQuality: Number(defaultPreset.resizeQuality) || 90,
      resizeBg: defaultPreset.resizeBg || "#ffffff",
      // PDF
      pdfPageSize: defaultPreset.pdfPageSize || "a4-portrait",
      pdfMargin: Number.isFinite(defaultPreset.pdfMargin) ? defaultPreset.pdfMargin : 20,
      pdfQuality: Number(defaultPreset.pdfQuality) || 82,
      // Watermark
      wmText: defaultPreset.wmText || "Не для копирования",
      wmSize: Number(defaultPreset.wmSize) || 34,
      wmOpacity: Number(defaultPreset.wmOpacity) || 35,
      wmAngle: Number.isFinite(defaultPreset.wmAngle) ? defaultPreset.wmAngle : -30,
      wmColor: defaultPreset.wmColor || "#ffffff",
      wmMode: defaultPreset.wmMode || "grid",
      wmFormat: defaultPreset.wmFormat || "image/jpeg",
      wmQuality: Number(defaultPreset.wmQuality) || 88,
      // Collage
      collageLayout: defaultPreset.collageLayout || "a4-2",
      collageGap: Number.isFinite(defaultPreset.collageGap) ? defaultPreset.collageGap : 24,
      collageBg: defaultPreset.collageBg || "#ffffff",
      collageFormat: defaultPreset.collageFormat || "image/jpeg",
      collageQuality: Number(defaultPreset.collageQuality) || 90,
      // EXIF cleaner
      exifFormat: defaultPreset.exifFormat || "image/jpeg",
      exifQuality: Number(defaultPreset.exifQuality) || 95
    }
  };

  let idCounter = 1;
  const $ = (sel) => document.querySelector(sel);

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 Б";
    const units = ["Б", "КБ", "МБ", "ГБ"];
    let i = 0;
    let val = bytes;
    while (val >= 1024 && i < units.length - 1) {
      val /= 1024;
      i++;
    }
    return `${val < 10 && i > 0 ? val.toFixed(1) : Math.round(val)} ${units[i]}`;
  }

  function extFromMime(mime) {
    if (mime === "image/png") return "png";
    if (mime === "image/webp") return "webp";
    if (mime === "application/pdf") return "pdf";
    return "jpg";
  }

  function stripExt(filename) {
    const idx = filename.lastIndexOf(".");
    return idx > 0 ? filename.slice(0, idx) : filename;
  }

  function uniqueName(baseName, ext, usedSet) {
    const safeBase = baseName.replace(/[\\/:*?"<>|]+/g, "_").trim() || "file";
    let candidate = `${safeBase}.${ext}`;
    let counter = 2;
    while (usedSet.has(candidate.toLowerCase())) {
      candidate = `${safeBase}_${counter}.${ext}`;
      counter++;
    }
    usedSet.add(candidate.toLowerCase());
    return candidate;
  }

  function showStatus(msg, type = "success") {
    const el = $("#statusBanner");
    if (!el) return;
    el.textContent = msg;
    el.className = `status-banner show ${type}`;
  }

  function clearStatus() {
    const el = $("#statusBanner");
    if (!el) return;
    el.className = "status-banner";
    el.textContent = "";
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function canvasToBlob(canvas, mime, quality01) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Не удалось создать файл в этом браузере."));
        },
        mime,
        mime === "image/png" ? undefined : quality01
      );
    });
  }

  function loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({
          id: idCounter++,
          file,
          name: file.name || `image_${idCounter}.png`,
          size: file.size,
          width: img.naturalWidth,
          height: img.naturalHeight,
          url,
          img,
          resultBlob: null,
          resultName: null,
          resultWidth: null,
          resultHeight: null,
          resultUrl: null
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Не удалось открыть файл «${file.name}»`));
      };
      img.src = url;
    });
  }

  function resetResults() {
    for (const item of state.files) {
      if (item.resultUrl) {
        URL.revokeObjectURL(item.resultUrl);
        item.resultUrl = null;
      }
      item.resultBlob = null;
      item.resultName = null;
      item.resultWidth = null;
      item.resultHeight = null;
    }
    if (state.lastCombinedUrl) {
      URL.revokeObjectURL(state.lastCombinedUrl);
      state.lastCombinedUrl = null;
    }
    state.lastCombinedBlob = null;
    state.lastCombinedName = null;
  }

  function clearAllFiles() {
    resetResults();
    for (const item of state.files) {
      if (item.url) URL.revokeObjectURL(item.url);
    }
    state.files = [];
    clearStatus();
    render();
  }

  async function addFiles(fileList) {
    const arr = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!arr.length) {
      showStatus("Выберите изображения (JPG, PNG, WebP, GIF, BMP).", "error");
      return;
    }
    clearStatus();
    let loaded = 0;
    let errors = 0;
    for (const f of arr) {
      try {
        const entry = await loadImageFile(f);
        state.files.push(entry);
        loaded++;
      } catch {
        errors++;
      }
    }
    if (loaded > 0) {
      showStatus(
        errors > 0
          ? `Загружено: ${loaded}. Не удалось открыть: ${errors}.`
          : `Загружено файлов: ${loaded}. Настройте параметры и нажмите «Обработать».`,
        errors > 0 ? "error" : "success"
      );
    } else {
      showStatus("Не удалось загрузить выбранные файлы.", "error");
    }
    render();
  }

  /* ------------------------------------------------------------------------
     Processing engines
     ------------------------------------------------------------------------ */

  async function drawResized(item, targetW, targetH, mode, bg) {
    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    const sw = item.width;
    const sh = item.height;

    if (mode === "stretch") {
      ctx.drawImage(item.img, 0, 0, targetW, targetH);
    } else if (mode === "contain") {
      const scale = Math.min(targetW / sw, targetH / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      const dx = (targetW - dw) / 2;
      const dy = (targetH - dh) / 2;
      ctx.drawImage(item.img, dx, dy, dw, dh);
    } else {
      // cover
      const scale = Math.max(targetW / sw, targetH / sh);
      const cropW = targetW / scale;
      const cropH = targetH / scale;
      const sx = (sw - cropW) / 2;
      const sy = (sh - cropH) / 2;
      ctx.drawImage(item.img, sx, sy, cropW, cropH, 0, 0, targetW, targetH);
    }
    return canvas;
  }

  async function compressSingle(item) {
    const s = state.settings;
    const mime = s.compressFormat;
    let maxW = s.compressMaxWidth > 0 ? s.compressMaxWidth : 0;
    const targetBytes = s.compressTargetKb > 0 ? s.compressTargetKb * 1024 : 0;

    const renderWith = async (wLimit, q) => {
      let w = item.width;
      let h = item.height;
      if (wLimit > 0 && w > wLimit) {
        h = Math.max(1, Math.round((h * wLimit) / w));
        w = wLimit;
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      if (mime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(item.img, 0, 0, w, h);
      const blob = await canvasToBlob(canvas, mime, q / 100);
      return { blob, w, h };
    };

    let result = await renderWith(maxW, s.compressQuality);

    // Optional target KB loop (for Госуслуги / forms)
    if (targetBytes > 0 && mime !== "image/png" && result.blob.size > targetBytes) {
      let best = result;
      let low = 20;
      let high = s.compressQuality;
      for (let i = 0; i < 6; i++) {
        const mid = Math.round((low + high) / 2);
        const attempt = await renderWith(maxW, mid);
        if (attempt.blob.size <= targetBytes) {
          best = attempt;
          low = mid + 1;
        } else {
          best = attempt;
          high = mid - 1;
        }
        if (low > high) break;
      }
      // If still bigger, gently scale down dimensions
      let scale = 0.85;
      while (best.blob.size > targetBytes && scale >= 0.3) {
        const newLimit = Math.max(320, Math.round((maxW || item.width) * scale));
        best = await renderWith(newLimit, 55);
        scale -= 0.15;
      }
      result = best;
    }

    return result;
  }

  async function processWatermarkOnCanvas(item) {
    const s = state.settings;
    const canvas = document.createElement("canvas");
    canvas.width = item.width;
    canvas.height = item.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(item.img, 0, 0);

    const text = (s.wmText || "").trim();
    if (!text) return canvas;

    // Scale font relative to image width so previews look consistent across resolutions
    const baseSize = Math.max(12, Math.round((s.wmSize / 1000) * Math.max(item.width, item.height)));
    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, s.wmOpacity / 100));
    ctx.fillStyle = s.wmColor || "#ffffff";
    ctx.font = `700 ${baseSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = Math.max(2, baseSize * 0.12);

    const rad = (s.wmAngle * Math.PI) / 180;

    if (s.wmMode === "center") {
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rad);
      ctx.fillText(text, 0, 0);
    } else if (s.wmMode === "corner") {
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(text, canvas.width - baseSize * 0.8, canvas.height - baseSize * 0.6);
    } else {
      // tiled grid
      const metrics = ctx.measureText(text);
      const stepX = Math.max(metrics.width * 1.45, baseSize * 4);
      const stepY = Math.max(baseSize * 3.8, 90);
      const diag = Math.hypot(canvas.width, canvas.height);
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rad);
      for (let y = -diag; y <= diag; y += stepY) {
        for (let x = -diag; x <= diag; x += stepX) {
          ctx.fillText(text, x, y);
        }
      }
    }
    ctx.restore();
    return canvas;
  }

  async function buildCollageCanvas() {
    const s = state.settings;
    const items = state.files;
    const gap = s.collageGap;
    const bg = s.collageBg || "#ffffff";

    const drawFit = (ctx, img, x, y, w, h) => {
      const ratio = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * ratio;
      const dh = img.naturalHeight * ratio;
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    };

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (s.collageLayout === "a4-2") {
      // Classic A4 150 DPI sheet (1240 x 1754 px) with stacked scans
      const W = 1240;
      const H = 1754;
      canvas.width = W;
      canvas.height = H;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      const count = items.length;
      const pad = Math.max(24, gap);
      const slotH = (H - pad * (count + 1)) / count;
      const slotW = W - pad * 2;
      items.forEach((it, idx) => {
        const y = pad + idx * (slotH + pad);
        drawFit(ctx, it.img, pad, y, slotW, slotH);
      });
    } else if (s.collageLayout === "horizontal") {
      const targetH = Math.min(1400, Math.max(...items.map((it) => it.height)));
      const widths = items.map((it) => Math.max(1, Math.round((it.width * targetH) / it.height)));
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * (items.length + 1);
      canvas.width = totalW;
      canvas.height = targetH + gap * 2;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      let x = gap;
      items.forEach((it, idx) => {
        ctx.drawImage(it.img, x, gap, widths[idx], targetH);
        x += widths[idx] + gap;
      });
    } else if (s.collageLayout === "vertical") {
      const targetW = Math.min(1400, Math.max(...items.map((it) => it.width)));
      const heights = items.map((it) => Math.max(1, Math.round((it.height * targetW) / it.width)));
      const totalH = heights.reduce((a, b) => a + b, 0) + gap * (items.length + 1);
      canvas.width = targetW + gap * 2;
      canvas.height = totalH;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      let y = gap;
      items.forEach((it, idx) => {
        ctx.drawImage(it.img, gap, y, targetW, heights[idx]);
        y += heights[idx] + gap;
      });
    } else {
      // grid (2 columns)
      const cols = Math.min(2, items.length);
      const rows = Math.ceil(items.length / cols);
      const cellW = 900;
      const cellH = 900;
      canvas.width = cols * cellW + gap * (cols + 1);
      canvas.height = rows * cellH + gap * (rows + 1);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      items.forEach((it, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        drawFit(ctx, it.img, gap + c * (cellW + gap), gap + r * (cellH + gap), cellW, cellH);
      });
    }

    return canvas;
  }

  async function runProcessing() {
    if (!state.files.length) {
      showStatus("Сначала загрузите хотя бы одно изображение.", "error");
      return;
    }
    state.processing = true;
    resetResults();
    clearStatus();
    render();

    try {
      const t = state.activeTool;
      const s = state.settings;
      const usedNames = new Set();

      if (t === "pdf") {
        const pages = [];
        for (const item of state.files) {
          const canvas = document.createElement("canvas");
          const maxSide = 2200;
          const scale = Math.min(1, maxSide / Math.max(item.width, item.height));
          canvas.width = Math.max(1, Math.round(item.width * scale));
          canvas.height = Math.max(1, Math.round(item.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(item.img, 0, 0, canvas.width, canvas.height);
          const jpgBlob = await canvasToBlob(canvas, "image/jpeg", s.pdfQuality / 100);
          const bytes = new Uint8Array(await jpgBlob.arrayBuffer());
          pages.push({ jpegBytes: bytes, width: canvas.width, height: canvas.height });
        }
        const pdfBlob = window.FileBoxPDF.createPdfFromJpegs(pages, {
          pageSize: s.pdfPageSize,
          marginPt: s.pdfMargin
        });
        state.lastCombinedBlob = pdfBlob;
        state.lastCombinedName = `filebox_document_${pages.length}str.pdf`;
        state.lastCombinedUrl = URL.createObjectURL(pdfBlob);
        showStatus(
          `PDF готов! Страниц: ${pages.length}, размер: ${formatBytes(pdfBlob.size)}.`,
          "success"
        );
      } else if (t === "collage") {
        const canvas = await buildCollageCanvas();
        const blob = await canvasToBlob(canvas, s.collageFormat, s.collageQuality / 100);
        state.lastCombinedBlob = blob;
        state.lastCombinedName = `filebox_collage.${extFromMime(s.collageFormat)}`;
        state.lastCombinedUrl = URL.createObjectURL(blob);
        showStatus(
          `Изображения объединены! Размер: ${canvas.width}×${canvas.height} px (${formatBytes(blob.size)}).`,
          "success"
        );
      } else {
        for (const item of state.files) {
          let blob, w, h, ext;
          if (t === "compress") {
            const res = await compressSingle(item);
            blob = res.blob;
            w = res.w;
            h = res.h;
            ext = extFromMime(s.compressFormat);
          } else if (t === "convert") {
            const canvas = document.createElement("canvas");
            canvas.width = item.width;
            canvas.height = item.height;
            const ctx = canvas.getContext("2d");
            if (s.convertFormat === "image/jpeg") {
              ctx.fillStyle = s.convertBg || "#ffffff";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            ctx.drawImage(item.img, 0, 0);
            blob = await canvasToBlob(canvas, s.convertFormat, s.convertQuality / 100);
            w = canvas.width;
            h = canvas.height;
            ext = extFromMime(s.convertFormat);
          } else if (t === "resize") {
            const tw = Math.max(16, Number(s.resizeWidth) || 900);
            const th = Math.max(16, Number(s.resizeHeight) || 1200);
            const bg = s.resizeMode === "contain" || s.resizeFormat === "image/jpeg" ? s.resizeBg : null;
            const canvas = await drawResized(item, tw, th, s.resizeMode, bg);
            blob = await canvasToBlob(canvas, s.resizeFormat, s.resizeQuality / 100);
            w = tw;
            h = th;
            ext = extFromMime(s.resizeFormat);
          } else if (t === "watermark") {
            const canvas = await processWatermarkOnCanvas(item);
            blob = await canvasToBlob(canvas, s.wmFormat, s.wmQuality / 100);
            w = canvas.width;
            h = canvas.height;
            ext = extFromMime(s.wmFormat);
          } else if (t === "exif") {
            // Re-drawing onto Canvas strips ALL EXIF, GPS, camera model, and XMP metadata cleanly
            const canvas = document.createElement("canvas");
            canvas.width = item.width;
            canvas.height = item.height;
            const ctx = canvas.getContext("2d");
            if (s.exifFormat === "image/jpeg") {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            ctx.drawImage(item.img, 0, 0);
            blob = await canvasToBlob(canvas, s.exifFormat, s.exifQuality / 100);
            w = canvas.width;
            h = canvas.height;
            ext = extFromMime(s.exifFormat);
          }
          item.resultBlob = blob;
          item.resultWidth = w;
          item.resultHeight = h;
          item.resultName = uniqueName(stripExt(item.name), ext, usedNames);
          item.resultUrl = URL.createObjectURL(blob);
        }
        showStatus(`Готово! Обработано файлов: ${state.files.length}. Можно скачивать.`, "success");
      }
    } catch (err) {
      showStatus(err?.message || "Произошла ошибка при обработке.", "error");
    } finally {
      state.processing = false;
      render();
    }
  }

  async function downloadAllAsZip() {
    const ready = state.files.filter((f) => f.resultBlob);
    if (!ready.length) return;
    if (ready.length === 1) {
      downloadBlob(ready[0].resultBlob, ready[0].resultName);
      return;
    }
    const zipFiles = [];
    for (const item of ready) {
      zipFiles.push({
        name: item.resultName,
        data: new Uint8Array(await item.resultBlob.arrayBuffer())
      });
    }
    const zipBlob = window.FileBoxZIP.createZip(zipFiles);
    downloadBlob(zipBlob, `filebox_${state.activeTool}_${ready.length}files.zip`);
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */

  const TAB_ICONS = {
    compress: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
    convert: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    resize: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M3 9h18"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>',
    watermark: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    collage: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    exif: '<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>'
  };

  function tabSvg(id) {
    return `<svg class="fb-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_ICONS[id] || TAB_ICONS.compress}</svg>`;
  }

  function renderTabs() {
    const el = $("#toolTabs");
    if (!el) return;
    el.innerHTML = TOOLS.map(
      (t) => `
      <button type="button" class="tool-tab ${state.activeTool === t.id ? "active" : ""}" data-tool="${t.id}">
        <span class="tool-tab-icon" aria-hidden="true">${tabSvg(t.id)}</span>
        <span>
          <span class="tool-tab-title">${t.title}</span>
          <span class="tool-tab-sub">${t.sub}</span>
        </span>
      </button>
    `
    ).join("");
    el.querySelectorAll("[data-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTool = btn.dataset.tool;
        resetResults();
        clearStatus();
        render();
        const activeBtn = el.querySelector(".tool-tab.active");
        if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
          activeBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    });
  }

  function renderControls() {
    const el = $("#controlsPanel");
    if (!el) return;
    const s = state.settings;
    const t = state.activeTool;
    let html = "";

    if (t === "compress") {
      html = `
        <h3 class="controls-title">Настройки сжатия</h3>
        <div class="field">
          <label for="compressFormat">Формат на выходе</label>
          <select id="compressFormat" class="select">
            <option value="image/jpeg" ${s.compressFormat === "image/jpeg" ? "selected" : ""}>JPG (универсальный, Госуслуги)</option>
            <option value="image/webp" ${s.compressFormat === "image/webp" ? "selected" : ""}>WebP (минимальный размер для сайта)</option>
            <option value="image/png" ${s.compressFormat === "image/png" ? "selected" : ""}>PNG (без потерь, с прозрачностью)</option>
          </select>
        </div>
        ${
          s.compressFormat !== "image/png"
            ? `
        <div class="field">
          <div class="field-row">
            <label for="compressQuality">Качество</label>
            <span class="field-value" id="compressQualityVal">${s.compressQuality}%</span>
          </div>
          <input type="range" id="compressQuality" class="range" min="20" max="98" value="${s.compressQuality}">
        </div>`
            : `<p style="font-size:0.82rem;color:var(--text-muted);margin:0;">Для PNG сжатие идёт за счёт уменьшения ширины. Чтобы сильно уменьшить вес — выберите JPG или WebP.</p>`
        }
        <div class="field">
          <label for="compressMaxWidth">Макс. ширина (px, 0 = не менять)</label>
          <input type="number" id="compressMaxWidth" class="input" min="0" max="8000" step="50" value="${s.compressMaxWidth}">
        </div>
        <div class="field">
          <label for="compressTargetKb">Ограничить размер (КБ, 0 = выкл.)</label>
          <input type="number" id="compressTargetKb" class="input" min="0" max="20000" step="50" value="${s.compressTargetKb}">
          <div class="preset-chips">
            <button type="button" class="chip ${s.compressTargetKb === 300 ? "active" : ""}" data-target-kb="300">≤ 300 КБ</button>
            <button type="button" class="chip ${s.compressTargetKb === 500 ? "active" : ""}" data-target-kb="500">≤ 500 КБ (Госуслуги)</button>
            <button type="button" class="chip ${s.compressTargetKb === 1024 ? "active" : ""}" data-target-kb="1024">≤ 1 МБ</button>
            <button type="button" class="chip ${s.compressTargetKb === 0 ? "active" : ""}" data-target-kb="0">Без лимита</button>
          </div>
        </div>
      `;
    } else if (t === "convert") {
      html = `
        <h3 class="controls-title">Настройки конвертации</h3>
        <div class="field">
          <label for="convertFormat">Конвертировать в</label>
          <select id="convertFormat" class="select">
            <option value="image/webp" ${s.convertFormat === "image/webp" ? "selected" : ""}>WebP (быстрый для веба)</option>
            <option value="image/jpeg" ${s.convertFormat === "image/jpeg" ? "selected" : ""}>JPG (фото, документы)</option>
            <option value="image/png" ${s.convertFormat === "image/png" ? "selected" : ""}>PNG (с прозрачностью)</option>
          </select>
        </div>
        ${
          s.convertFormat !== "image/png"
            ? `
        <div class="field">
          <div class="field-row">
            <label for="convertQuality">Качество</label>
            <span class="field-value" id="convertQualityVal">${s.convertQuality}%</span>
          </div>
          <input type="range" id="convertQuality" class="range" min="30" max="100" value="${s.convertQuality}">
        </div>`
            : ""
        }
        ${
          s.convertFormat === "image/jpeg"
            ? `
        <div class="field">
          <label>Фон для прозрачных PNG</label>
          <div class="color-row">
            <input type="color" id="convertBg" class="color-picker" value="${s.convertBg}">
            <span style="font-size:0.84rem;color:var(--text-muted);">${s.convertBg}</span>
          </div>
        </div>`
            : ""
        }
      `;
    } else if (t === "resize") {
      html = `
        <h3 class="controls-title">Размер и площадки</h3>
        <div class="preset-chips">
          ${RESIZE_PRESETS.map(
            (p) =>
              `<button type="button" class="chip ${
                s.resizeWidth === p.w && s.resizeHeight === p.h ? "active" : ""
              }" data-preset-w="${p.w}" data-preset-h="${p.h}" data-preset-mode="${p.mode}">${p.label}</button>`
          ).join("")}
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="resizeWidth">Ширина (px)</label>
            <input type="number" id="resizeWidth" class="input" min="16" max="8000" value="${s.resizeWidth}">
          </div>
          <div class="field">
            <label for="resizeHeight">Высота (px)</label>
            <input type="number" id="resizeHeight" class="input" min="16" max="8000" value="${s.resizeHeight}">
          </div>
        </div>
        <div class="field">
          <label for="resizeMode">Режим подгонки</label>
          <select id="resizeMode" class="select">
            <option value="cover" ${s.resizeMode === "cover" ? "selected" : ""}>Заполнить и обрезать края</option>
            <option value="contain" ${s.resizeMode === "contain" ? "selected" : ""}>Вписать целиком (с полями)</option>
            <option value="stretch" ${s.resizeMode === "stretch" ? "selected" : ""}>Растянуть точно в размер</option>
          </select>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="resizeFormat">Формат</label>
            <select id="resizeFormat" class="select">
              <option value="image/jpeg" ${s.resizeFormat === "image/jpeg" ? "selected" : ""}>JPG</option>
              <option value="image/webp" ${s.resizeFormat === "image/webp" ? "selected" : ""}>WebP</option>
              <option value="image/png" ${s.resizeFormat === "image/png" ? "selected" : ""}>PNG</option>
            </select>
          </div>
          <div class="field">
            <label for="resizeBg">Цвет полей</label>
            <input type="color" id="resizeBg" class="color-picker" style="width:100%" value="${s.resizeBg}">
          </div>
        </div>
      `;
    } else if (t === "pdf") {
      html = `
        <h3 class="controls-title">Параметры PDF</h3>
        <div class="field">
          <label for="pdfPageSize">Размер страницы</label>
          <select id="pdfPageSize" class="select">
            <option value="a4-portrait" ${s.pdfPageSize === "a4-portrait" ? "selected" : ""}>A4 книжная (документы)</option>
            <option value="a4-landscape" ${s.pdfPageSize === "a4-landscape" ? "selected" : ""}>A4 альбомная</option>
            <option value="auto" ${s.pdfPageSize === "auto" ? "selected" : ""}>По размеру фото (без полей)</option>
          </select>
        </div>
        ${
          s.pdfPageSize !== "auto"
            ? `
        <div class="field">
          <div class="field-row">
            <label for="pdfMargin">Отступы от краёв</label>
            <span class="field-value" id="pdfMarginVal">${s.pdfMargin} pt</span>
          </div>
          <input type="range" id="pdfMargin" class="range" min="0" max="60" value="${s.pdfMargin}">
        </div>`
            : ""
        }
        <div class="field">
          <div class="field-row">
            <label for="pdfQuality">Качество сжатия</label>
            <span class="field-value" id="pdfQualityVal">${s.pdfQuality}%</span>
          </div>
          <input type="range" id="pdfQuality" class="range" min="40" max="95" value="${s.pdfQuality}">
        </div>
        <p style="font-size:0.82rem;color:var(--text-muted);margin:0;">Порядок страниц можно менять стрелками ↑ ↓ прямо в списке файлов.</p>
      `;
    } else if (t === "watermark") {
      html = `
        <h3 class="controls-title">Настройки водяного знака</h3>
        <div class="field">
          <label for="wmText">Текст</label>
          <input type="text" id="wmText" class="input" maxlength="60" value="${s.wmText.replace(/"/g, "&quot;")}" placeholder="Например: Авито @name">
        </div>
        <div class="field">
          <label for="wmMode">Расположение</label>
          <select id="wmMode" class="select">
            <option value="grid" ${s.wmMode === "grid" ? "selected" : ""}>Сетка по всему фото</option>
            <option value="center" ${s.wmMode === "center" ? "selected" : ""}>По центру</option>
            <option value="corner" ${s.wmMode === "corner" ? "selected" : ""}>Правый нижний угол</option>
          </select>
        </div>
        <div class="field">
          <div class="field-row">
            <label for="wmOpacity">Прозрачность</label>
            <span class="field-value" id="wmOpacityVal">${s.wmOpacity}%</span>
          </div>
          <input type="range" id="wmOpacity" class="range" min="10" max="95" value="${s.wmOpacity}">
        </div>
        <div class="field">
          <div class="field-row">
            <label for="wmSize">Размер шрифта</label>
            <span class="field-value" id="wmSizeVal">${s.wmSize}</span>
          </div>
          <input type="range" id="wmSize" class="range" min="16" max="90" value="${s.wmSize}">
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="wmColor">Цвет текста</label>
            <input type="color" id="wmColor" class="color-picker" style="width:100%" value="${s.wmColor}">
          </div>
          <div class="field">
            <label for="wmAngle">Угол (°)</label>
            <input type="number" id="wmAngle" class="input" min="-90" max="90" value="${s.wmAngle}">
          </div>
        </div>
        <div class="field">
          <label for="wmFormat">Формат на выходе</label>
          <select id="wmFormat" class="select">
            <option value="image/jpeg" ${s.wmFormat === "image/jpeg" ? "selected" : ""}>JPG</option>
            <option value="image/webp" ${s.wmFormat === "image/webp" ? "selected" : ""}>WebP</option>
            <option value="image/png" ${s.wmFormat === "image/png" ? "selected" : ""}>PNG</option>
          </select>
        </div>
      `;
    } else if (t === "collage") {
      html = `
        <h3 class="controls-title">Как склеить файлы</h3>
        <div class="field">
          <label for="collageLayout">Схема расположения</label>
          <select id="collageLayout" class="select">
            <option value="a4-2" ${s.collageLayout === "a4-2" ? "selected" : ""}>Лист A4 (сканы друг под другом)</option>
            <option value="horizontal" ${s.collageLayout === "horizontal" ? "selected" : ""}>В ряд (горизонтально)</option>
            <option value="vertical" ${s.collageLayout === "vertical" ? "selected" : ""}>В столбец (вертикально)</option>
            <option value="grid" ${s.collageLayout === "grid" ? "selected" : ""}>Сетка 2 колонки</option>
          </select>
        </div>
        <div class="field">
          <div class="field-row">
            <label for="collageGap">Отступ между фото</label>
            <span class="field-value" id="collageGapVal">${s.collageGap} px</span>
          </div>
          <input type="range" id="collageGap" class="range" min="0" max="80" value="${s.collageGap}">
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="collageFormat">Формат</label>
            <select id="collageFormat" class="select">
              <option value="image/jpeg" ${s.collageFormat === "image/jpeg" ? "selected" : ""}>JPG</option>
              <option value="image/png" ${s.collageFormat === "image/png" ? "selected" : ""}>PNG</option>
              <option value="image/webp" ${s.collageFormat === "image/webp" ? "selected" : ""}>WebP</option>
            </select>
          </div>
          <div class="field">
            <label for="collageBg">Цвет фона</label>
            <input type="color" id="collageBg" class="color-picker" style="width:100%" value="${s.collageBg}">
          </div>
        </div>
      `;
    } else if (t === "exif") {
      html = `
        <h3 class="controls-title">Удаление метаданных (EXIF)</h3>
        <p style="font-size:0.84rem;color:var(--text-secondary);margin:0;">
          Пересохранение полностью удаляет <strong>GPS-координаты</strong>, модель телефона, дату съёмки, серийный номер камеры и скрытые теги.
        </p>
        <div class="field">
          <label for="exifFormat">Формат чистого файла</label>
          <select id="exifFormat" class="select">
            <option value="image/jpeg" ${s.exifFormat === "image/jpeg" ? "selected" : ""}>JPG (рекомендуется для фото)</option>
            <option value="image/png" ${s.exifFormat === "image/png" ? "selected" : ""}>PNG (без потерь)</option>
            <option value="image/webp" ${s.exifFormat === "image/webp" ? "selected" : ""}>WebP (лёгкий)</option>
          </select>
        </div>
        ${
          s.exifFormat !== "image/png"
            ? `
        <div class="field">
          <div class="field-row">
            <label for="exifQuality">Качество</label>
            <span class="field-value" id="exifQualityVal">${s.exifQuality}%</span>
          </div>
          <input type="range" id="exifQuality" class="range" min="70" max="100" value="${s.exifQuality}">
        </div>`
            : ""
        }
      `;
    }

    const actionText =
      t === "pdf"
        ? "Собрать PDF"
        : t === "collage"
        ? "Склеить изображения"
        : t === "compress"
        ? "Сжать файлы"
        : t === "convert"
        ? "Конвертировать"
        : t === "resize"
        ? "Изменить размер"
        : t === "exif"
        ? "Очистить метаданные"
        : "Наложить знак";

    html += `
      <button type="button" id="processBtn" class="btn btn-primary btn-block" ${
        state.processing || !state.files.length ? "disabled" : ""
      }>
        ${state.processing ? "Обработка..." : actionText}
      </button>
    `;

    el.innerHTML = html;

    // Bind controls cleanly
    const bindInput = (id, key, isNum = false, labelId = null, suffix = "", rerender = false) => {
      const node = $(`#${id}`);
      if (!node) return;
      node.addEventListener("input", () => {
        state.settings[key] = isNum ? Number(node.value) : node.value;
        if (labelId && $(`#${labelId}`)) $(`#${labelId}`).textContent = `${node.value}${suffix}`;
        if (rerender) renderControls();
      });
      node.addEventListener("change", () => {
        state.settings[key] = isNum ? Number(node.value) : node.value;
        if (rerender) renderControls();
      });
    };

    bindInput("compressFormat", "compressFormat", false, null, "", true);
    bindInput("compressQuality", "compressQuality", true, "compressQualityVal", "%");
    bindInput("compressMaxWidth", "compressMaxWidth", true);
    bindInput("compressTargetKb", "compressTargetKb", true);

    bindInput("convertFormat", "convertFormat", false, null, "", true);
    bindInput("convertQuality", "convertQuality", true, "convertQualityVal", "%");
    bindInput("convertBg", "convertBg");

    bindInput("resizeWidth", "resizeWidth", true);
    bindInput("resizeHeight", "resizeHeight", true);
    bindInput("resizeMode", "resizeMode");
    bindInput("resizeFormat", "resizeFormat");
    bindInput("resizeBg", "resizeBg");

    bindInput("pdfPageSize", "pdfPageSize", false, null, "", true);
    bindInput("pdfMargin", "pdfMargin", true, "pdfMarginVal", " pt");
    bindInput("pdfQuality", "pdfQuality", true, "pdfQualityVal", "%");

    bindInput("wmText", "wmText");
    bindInput("wmMode", "wmMode");
    bindInput("wmOpacity", "wmOpacity", true, "wmOpacityVal", "%");
    bindInput("wmSize", "wmSize", true, "wmSizeVal", "");
    bindInput("wmColor", "wmColor");
    bindInput("wmAngle", "wmAngle", true);
    bindInput("wmFormat", "wmFormat");

    bindInput("collageLayout", "collageLayout");
    bindInput("collageGap", "collageGap", true, "collageGapVal", " px");
    bindInput("collageFormat", "collageFormat");
    bindInput("collageBg", "collageBg");

    bindInput("exifFormat", "exifFormat", false, null, "", true);
    bindInput("exifQuality", "exifQuality", true, "exifQualityVal", "%");

    el.querySelectorAll("[data-target-kb]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.settings.compressTargetKb = Number(chip.dataset.targetKb);
        renderControls();
      });
    });

    el.querySelectorAll("[data-preset-w]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.settings.resizeWidth = Number(chip.dataset.presetW);
        state.settings.resizeHeight = Number(chip.dataset.presetH);
        state.settings.resizeMode = chip.dataset.presetMode;
        renderControls();
      });
    });

    $("#processBtn")?.addEventListener("click", runProcessing);
  }

  function renderResultsArea() {
    const summaryEl = $("#actionBar");
    const listEl = $("#fileList");
    const previewEl = $("#combinedPreview");
    if (!summaryEl || !listEl || !previewEl) return;

    if (!state.files.length) {
      summaryEl.classList.add("hidden");
      listEl.innerHTML = "";
      previewEl.classList.add("hidden");
      previewEl.innerHTML = "";
      return;
    }

    summaryEl.classList.remove("hidden");
    const totalOrig = state.files.reduce((acc, f) => acc + f.size, 0);
    const readyFiles = state.files.filter((f) => f.resultBlob);
    const totalOut = readyFiles.reduce((acc, f) => acc + f.resultBlob.size, 0);

    let statsHtml = `Файлов: <strong>${state.files.length}</strong> (${formatBytes(totalOrig)})`;
    if (readyFiles.length > 0 && state.activeTool !== "pdf" && state.activeTool !== "collage") {
      const diffPct = Math.round(((totalOrig - totalOut) / totalOrig) * 100);
      statsHtml += ` → <strong>${formatBytes(totalOut)}</strong>`;
      if (diffPct > 0) {
        statsHtml += `<span class="savings-tag">−${diffPct}%</span>`;
      } else if (diffPct < 0) {
        statsHtml += `<span class="savings-tag warn">+${Math.abs(diffPct)}%</span>`;
      }
    }

    let rightButtons = `<button type="button" class="btn btn-danger-ghost" id="clearAllBtn">Очистить</button>`;
    if (state.lastCombinedBlob) {
      rightButtons =
        `<button type="button" class="btn btn-success btn-sm" id="downloadCombinedBtn">⬇ Скачать ${
          state.activeTool === "pdf" ? "PDF" : "результат"
        } (${formatBytes(state.lastCombinedBlob.size)})</button>` + rightButtons;
    } else if (readyFiles.length > 0) {
      rightButtons =
        `<button type="button" class="btn btn-success btn-sm" id="downloadZipBtn">⬇ Скачать ${
          readyFiles.length === 1 ? "файл" : `все (${readyFiles.length} шт.) ZIP`
        }</button>` + rightButtons;
    }

    summaryEl.innerHTML = `<div class="summary-stats">${statsHtml}</div><div style="display:flex;gap:8px;flex-wrap:wrap;">${rightButtons}</div>`;

    $("#clearAllBtn")?.addEventListener("click", clearAllFiles);
    $("#downloadZipBtn")?.addEventListener("click", downloadAllAsZip);
    $("#downloadCombinedBtn")?.addEventListener("click", () => {
      if (state.lastCombinedBlob) downloadBlob(state.lastCombinedBlob, state.lastCombinedName);
    });

    // Combined preview for collage / PDF notice
    if (state.lastCombinedBlob && state.activeTool === "collage") {
      previewEl.classList.remove("hidden");
      previewEl.innerHTML = `
        <p style="margin:0 0 10px;font-size:0.86rem;color:var(--text-secondary);font-weight:600;">Предпросмотр результата:</p>
        <img src="${state.lastCombinedUrl}" alt="Результат склейки изображений">
      `;
    } else if (state.lastCombinedBlob && state.activeTool === "pdf") {
      previewEl.classList.remove("hidden");
      previewEl.innerHTML = `
        <p style="margin:0;font-size:0.94rem;font-weight:700;color:var(--success);">
          📄 Готовый PDF сформирован (${state.files.length} стр., ${formatBytes(state.lastCombinedBlob.size)})
        </p>
        <p style="margin:6px 0 0;font-size:0.84rem;color:var(--text-muted);">
          Файл полностью создан на вашем устройстве и никуда не отправлялся.
        </p>
      `;
    } else {
      previewEl.classList.add("hidden");
      previewEl.innerHTML = "";
    }

    // Individual items list
    listEl.innerHTML = state.files
      .map((item, idx) => {
        const resInfo = item.resultBlob
          ? (() => {
              const pct = Math.round(((item.size - item.resultBlob.size) / item.size) * 100);
              const badge =
                pct > 0
                  ? `<span class="savings-tag">−${pct}%</span>`
                  : pct < 0
                  ? `<span class="savings-tag warn">+${Math.abs(pct)}%</span>`
                  : "";
              return `<strong style="color:var(--success);">→ ${formatBytes(item.resultBlob.size)} (${item.resultWidth}×${item.resultHeight})</strong>${badge}`;
            })()
          : "";

        const moveBtns =
          state.files.length > 1 && (state.activeTool === "pdf" || state.activeTool === "collage")
            ? `
              <button type="button" class="btn btn-secondary btn-sm" data-move-up="${idx}" ${idx === 0 ? "disabled" : ""} title="Выше">↑</button>
              <button type="button" class="btn btn-secondary btn-sm" data-move-down="${idx}" ${idx === state.files.length - 1 ? "disabled" : ""} title="Ниже">↓</button>
            `
            : "";

        const dlBtn = item.resultBlob
          ? `<button type="button" class="btn btn-primary btn-sm" data-dl="${idx}">⬇ Скачать</button>`
          : "";

        return `
          <div class="file-item">
            <img class="file-thumb" src="${item.resultUrl || item.url}" alt="${item.name.replace(/"/g, "&quot;")}">
            <div class="file-meta">
              <div class="file-name" title="${item.name.replace(/"/g, "&quot;")}">${item.name}</div>
              <div class="file-details">
                <span>${item.width}×${item.height} px</span>
                <span>${formatBytes(item.size)}</span>
                ${resInfo}
              </div>
            </div>
            <div class="file-actions">
              ${moveBtns}
              ${dlBtn}
              <button type="button" class="btn btn-danger-ghost" data-remove="${idx}" title="Удалить">✕</button>
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-dl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.files[Number(btn.dataset.dl)];
        if (item?.resultBlob) downloadBlob(item.resultBlob, item.resultName);
      });
    });

    listEl.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.remove);
        const [removed] = state.files.splice(idx, 1);
        if (removed?.url) URL.revokeObjectURL(removed.url);
        if (removed?.resultUrl) URL.revokeObjectURL(removed.resultUrl);
        render();
      });
    });

    listEl.querySelectorAll("[data-move-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.moveUp);
        if (idx > 0) {
          [state.files[idx - 1], state.files[idx]] = [state.files[idx], state.files[idx - 1]];
          resetResults();
          render();
        }
      });
    });

    listEl.querySelectorAll("[data-move-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.moveDown);
        if (idx < state.files.length - 1) {
          [state.files[idx], state.files[idx + 1]] = [state.files[idx + 1], state.files[idx]];
          resetResults();
          render();
        }
      });
    });
  }

  function render() {
    renderTabs();
    renderControls();
    renderResultsArea();
  }

  function init() {
    const dropzone = $("#dropzone");
    const fileInput = $("#fileInput");

    if (dropzone && fileInput) {
      dropzone.addEventListener("click", () => fileInput.click());
      dropzone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fileInput.click();
        }
      });
      fileInput.addEventListener("change", () => {
        if (fileInput.files?.length) addFiles(fileInput.files);
        fileInput.value = "";
      });

      ["dragenter", "dragover"].forEach((ev) => {
        dropzone.addEventListener(ev, (e) => {
          e.preventDefault();
          dropzone.classList.add("dragover");
        });
      });

      ["dragleave", "drop"].forEach((ev) => {
        dropzone.addEventListener(ev, (e) => {
          e.preventDefault();
          dropzone.classList.remove("dragover");
        });
      });

      dropzone.addEventListener("drop", (e) => {
        if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
      });
    }

    // Paste image straight from clipboard (Ctrl+V)
    document.addEventListener("paste", (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files = [];
      for (const it of items) {
        if (it.kind === "file" && it.type.startsWith("image/")) {
          const f = it.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length) addFiles(files);
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
