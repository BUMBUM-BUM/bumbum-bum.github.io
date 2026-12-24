/* ==========================================================================
   ФайлБокс — Client-Side Audio & Video Engine (Zero external dependencies)
   Uses Web Audio API + HTML5 Video + Canvas + pure-JS 16-bit PCM WAV encoder.
   100% browser-local: files never leave the user's device.
   ========================================================================== */

(function () {
  "use strict";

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

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const d = Math.floor((sec - Math.floor(sec)) * 10);
    return `${m}:${String(s).padStart(2, "0")}.${d}`;
  }

  function stripExt(name) {
    const idx = name.lastIndexOf(".");
    return idx > 0 ? name.slice(0, idx) : name;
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

  /**
   * Encodes an AudioBuffer into a valid 16-bit PCM WAV Blob.
   */
  function audioBufferToWav(buffer) {
    const numChannels = Math.min(2, buffer.numberOfChannels);
    const sampleRate = buffer.sampleRate;
    const length = buffer.length;
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const dataSize = length * blockAlign;
    const arrayBuffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(arrayBuffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true); // bits per sample
    writeStr(36, "data");
    view.setUint32(40, dataSize, true);

    const channels = [];
    for (let c = 0; c < numChannels; c++) {
      channels.push(buffer.getChannelData(c));
    }

    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let c = 0; c < numChannels; c++) {
        let sample = channels[c][i];
        if (sample > 1) sample = 1;
        else if (sample < -1) sample = -1;
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([arrayBuffer], { type: "audio/wav" });
  }

  /**
   * Decodes an audio or video File into an AudioBuffer.
   */
  async function decodeMediaFile(file) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) throw new Error("Браузер не поддерживает Web Audio API.");
    const ctx = new AudioCtx();
    try {
      const arrayBuf = await file.arrayBuffer();
      return await ctx.decodeAudioData(arrayBuf);
    } finally {
      try { await ctx.close(); } catch {}
    }
  }

  /**
   * Trims and/or processes an AudioBuffer with speed & volume gain.
   */
  async function renderProcessedAudio(buffer, { startSec = 0, endSec = null, rate = 1, gain = 1 }) {
    const s = Math.max(0, Math.min(startSec, buffer.duration));
    const e = endSec !== null ? Math.max(s + 0.05, Math.min(endSec, buffer.duration)) : buffer.duration;
    const clipLen = Math.max(0.05, e - s);
    const outDuration = Math.max(0.05, clipLen / rate);
    const numChannels = Math.min(2, buffer.numberOfChannels);
    const sampleRate = buffer.sampleRate;
    const frameCount = Math.max(1, Math.ceil(outDuration * sampleRate));

    const offline = new OfflineAudioContext(numChannels, frameCount, sampleRate);
    const src = offline.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;

    const gainNode = offline.createGain();
    gainNode.gain.value = gain;

    src.connect(gainNode);
    gainNode.connect(offline.destination);
    src.start(0, s, clipLen);

    return await offline.startRendering();
  }

  function setStatus(msg, type = "success") {
    const el = $("#statusBanner");
    if (!el) return;
    el.textContent = msg;
    el.className = `status-banner show ${type}`;
  }

  function initMobileMenu() {
    const btn = $("#menuToggle");
    const menu = $("#mobileMenu");
    if (!btn || !menu) return;
    btn.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "✕" : "☰";
    });
  }

  function wireDropzone(onFile) {
    const dz = $("#dropzone");
    const input = $("#fileInput");
    if (!dz || !input) return;
    dz.addEventListener("click", () => input.click());
    dz.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        input.click();
      }
    });
    input.addEventListener("change", () => {
      if (input.files?.[0]) onFile(input.files[0]);
      input.value = "";
    });
    ["dragenter", "dragover"].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.add("dragover");
      })
    );
    ["dragleave", "drop"].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.remove("dragover");
      })
    );
    dz.addEventListener("drop", (e) => {
      if (e.dataTransfer?.files?.[0]) onFile(e.dataTransfer.files[0]);
    });
  }

  /* ------------------------------------------------------------------------
     Mode Initializers (configured via window.FILEBOX_MEDIA_MODE)
     Modes: "trim" | "extract" | "speed" | "frame"
     ------------------------------------------------------------------------ */

  function initAudioModes(mode) {
    let loadedFile = null;
    let audioBuffer = null;
    let mediaUrl = null;
    let resultBlob = null;
    let resultName = null;

    const handleFile = async (file) => {
      try {
        setStatus("Декодирование файла в браузере...", "success");
        audioBuffer = await decodeMediaFile(file);
        loadedFile = file;
        resultBlob = null;
        if (mediaUrl) URL.revokeObjectURL(mediaUrl);
        mediaUrl = URL.createObjectURL(file);

        const dur = audioBuffer.duration;
        const startEl = $("#startSec");
        const endEl = $("#endSec");
        if (startEl) {
          startEl.max = dur.toFixed(1);
          startEl.value = "0";
        }
        if (endEl) {
          endEl.max = dur.toFixed(1);
          endEl.value = dur.toFixed(1);
        }

        const playerWrap = $("#mediaPreview");
        if (playerWrap) {
          playerWrap.classList.remove("hidden");
          const isVideo = file.type.startsWith("video/");
          playerWrap.innerHTML = `
            <p style="margin:0 0 8px;font-weight:700;font-size:0.94rem;">${file.name}</p>
            <p style="margin:0 0 12px;font-size:0.84rem;color:var(--text-muted);">
              Длительность: <strong>${formatTime(dur)}</strong> • ${audioBuffer.sampleRate} Гц • каналов: ${audioBuffer.numberOfChannels} • ${formatBytes(file.size)}
            </p>
            ${
              isVideo
                ? `<video controls src="${mediaUrl}" style="width:100%;max-height:300px;border-radius:10px;background:#000;"></video>`
                : `<audio controls src="${mediaUrl}" style="width:100%;"></audio>`
            }
          `;
        }

        const processBtn = $("#processBtn");
        if (processBtn) processBtn.disabled = false;
        const dlWrap = $("#resultBox");
        if (dlWrap) { dlWrap.classList.add("hidden"); dlWrap.innerHTML = ""; }
        setStatus("Файл готов! Настройте параметры и нажмите кнопку обработки.", "success");
      } catch (err) {
        setStatus(
          "Не удалось прочитать аудиодорожку. Попробуйте файл MP3, WAV, OGG, M4A, MP4 или WebM.",
          "error"
        );
      }
    };

    wireDropzone(handleFile);

    const speedEl = $("#speedRate");
    const speedVal = $("#speedRateVal");
    if (speedEl && speedVal) {
      speedEl.addEventListener("input", () => {
        speedVal.textContent = `${Number(speedEl.value).toFixed(2)}×`;
      });
    }

    const volEl = $("#gainVol");
    const volVal = $("#gainVolVal");
    if (volEl && volVal) {
      volEl.addEventListener("input", () => {
        volVal.textContent = `${Math.round(Number(volEl.value) * 100)}%`;
      });
    }

    const processBtn = $("#processBtn");
    if (processBtn) {
      processBtn.addEventListener("click", async () => {
        if (!audioBuffer || !loadedFile) return;
        processBtn.disabled = true;
        const oldText = processBtn.textContent;
        processBtn.textContent = "Обработка...";
        try {
          const startSec = mode === "trim" ? Number($("#startSec")?.value || 0) : 0;
          const endSec = mode === "trim" ? Number($("#endSec")?.value || audioBuffer.duration) : audioBuffer.duration;
          const rate = mode === "speed" ? Number($("#speedRate")?.value || 1) : 1;
          const gain = mode === "speed" ? Number($("#gainVol")?.value || 1) : 1;

          const outBuf = await renderProcessedAudio(audioBuffer, { startSec, endSec, rate, gain });
          resultBlob = audioBufferToWav(outBuf);
          const suffix =
            mode === "trim" ? "cut" : mode === "extract" ? "audio" : "processed";
          resultName = `${stripExt(loadedFile.name)}_${suffix}.wav`;

          const resUrl = URL.createObjectURL(resultBlob);
          const box = $("#resultBox");
          if (box) {
            box.classList.remove("hidden");
            box.innerHTML = `
              <p style="margin:0 0 8px;font-weight:700;color:var(--accent);">
                ✓ Готово! Длительность: ${formatTime(outBuf.duration)} • Размер: ${formatBytes(resultBlob.size)} (WAV)
              </p>
              <audio controls src="${resUrl}" style="width:100%;margin-bottom:12px;"></audio>
              <button type="button" id="downloadResultBtn" class="btn btn-success btn-block">⬇ Скачать ${resultName}</button>
            `;
            $("#downloadResultBtn")?.addEventListener("click", () => downloadBlob(resultBlob, resultName));
          }
          setStatus("Готово! Можно прослушать и скачать WAV-файл.", "success");
        } catch (err) {
          setStatus(err?.message || "Ошибка при обработке аудио.", "error");
        } finally {
          processBtn.disabled = false;
          processBtn.textContent = oldText;
        }
      });
    }
  }

  function initVideoFrameMode() {
    let loadedFile = null;
    let videoEl = null;
    let videoUrl = null;

    const handleFile = (file) => {
      if (!file.type.startsWith("video/")) {
        setStatus("Выберите видеофайл (MP4, WebM, MOV).", "error");
        return;
      }
      loadedFile = file;
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      videoUrl = URL.createObjectURL(file);

      const preview = $("#mediaPreview");
      if (preview) {
        preview.classList.remove("hidden");
        preview.innerHTML = `
          <p style="margin:0 0 8px;font-weight:700;font-size:0.94rem;">${file.name}</p>
          <video id="activeVideo" controls playsinline src="${videoUrl}" style="width:100%;max-height:420px;border-radius:10px;background:#000;"></video>
          <p style="margin:8px 0 0;font-size:0.84rem;color:var(--text-muted);">Перемотайте на нужный момент и нажмите «Сохранить текущий кадр».</p>
        `;
        videoEl = $("#activeVideo");
        videoEl.onloadedmetadata = () => {
          $("#captureBtn").disabled = false;
          setStatus(
            `Видео загружено: ${videoEl.videoWidth}×${videoEl.videoHeight} px, длительность ${formatTime(videoEl.duration)}.`,
            "success"
          );
        };
      }
    };

    wireDropzone(handleFile);

    $("#captureBtn")?.addEventListener("click", () => {
      if (!videoEl || !videoEl.videoWidth) return;
      const fmt = $("#frameFormat")?.value || "image/png";
      const canvas = document.createElement("canvas");
      canvas.width = videoEl.videoWidth;
      canvas.height = videoEl.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

      const ext = fmt === "image/jpeg" ? "jpg" : fmt === "image/webp" ? "webp" : "png";
      const secTag = Math.round(videoEl.currentTime * 10) / 10;
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const outName = `${stripExt(loadedFile.name)}_frame_${secTag}s.${ext}`;
          const imgUrl = URL.createObjectURL(blob);
          const box = $("#resultBox");
          if (box) {
            box.classList.remove("hidden");
            box.innerHTML = `
              <p style="margin:0 0 10px;font-weight:700;color:var(--accent);">
                ✓ Кадр сохранён (${canvas.width}×${canvas.height} px • ${formatBytes(blob.size)})
              </p>
              <img src="${imgUrl}" alt="Кадр из видео" style="margin:0 auto 12px;border-radius:10px;max-height:360px;">
              <button type="button" id="downloadResultBtn" class="btn btn-success btn-block">⬇ Скачать ${outName}</button>
            `;
            $("#downloadResultBtn")?.addEventListener("click", () => downloadBlob(blob, outName));
          }
          setStatus("Кадр готов к скачиванию в оригинальном разрешении!", "success");
        },
        fmt,
        fmt === "image/png" ? undefined : 0.94
      );
    });
  }

  function init() {
    initMobileMenu();
    const mode = window.FILEBOX_MEDIA_MODE || "trim";
    if (mode === "frame") initVideoFrameMode();
    else initAudioModes(mode);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
