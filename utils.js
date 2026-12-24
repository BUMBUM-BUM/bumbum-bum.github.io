/* ==========================================================================
   ФайлБокс — Client-Side Utility Tools Engine (utils.js)
   Zero external dependencies. Handles text, business, dev, generator & image
   tools via window.FILEBOX_UTIL_MODE.
   ========================================================================== */

(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);

  function setStatus(msg, type = "success") {
    const el = $("#statusBanner");
    if (!el) return;
    el.textContent = msg;
    el.className = `status-banner show ${type}`;
  }

  function copyText(text, btn) {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      if (btn) {
        const old = btn.textContent;
        btn.textContent = "✓ Скопировано";
        setTimeout(() => (btn.textContent = old), 1400);
      }
      setStatus("Скопировано в буфер обмена!", "success");
    }).catch(() => setStatus("Не удалось скопировать — выделите текст вручную.", "error"));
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

  function stripExt(name) {
    const i = name.lastIndexOf(".");
    return i > 0 ? name.slice(0, i) : name;
  }

  /* ------------------------------------------------------------------------
     1. Счётчик символов и слов
     ------------------------------------------------------------------------ */
  function initCounter() {
    const input = $("#textInput");
    if (!input) return;
    const update = () => {
      const t = input.value;
      const chars = t.length;
      const noSpaces = t.replace(/\s+/g, "").length;
      const words = t.trim() ? t.trim().split(/\s+/).length : 0;
      const lines = t ? t.split(/\r?\n/).length : 0;
      const paras = t.trim() ? t.trim().split(/\n\s*\n/).length : 0;
      const readMin = Math.max(words > 0 ? 1 : 0, Math.ceil(words / 200));
      $("#stChars").textContent = chars;
      $("#stNoSpaces").textContent = noSpaces;
      $("#stWords").textContent = words;
      $("#stLines").textContent = lines;
      $("#stParas").textContent = paras;
      $("#stRead").textContent = `${readMin} мин`;
    };
    input.addEventListener("input", update);
    $("#clearBtn")?.addEventListener("click", () => { input.value = ""; update(); input.focus(); });
    $("#copyBtn")?.addEventListener("click", (e) => copyText(input.value, e.target));
    update();
  }

  /* ------------------------------------------------------------------------
     2. Транслитерация (ГОСТ / URL-ЧПУ)
     ------------------------------------------------------------------------ */
  const GOST_MAP = {
    а:"a", б:"b", в:"v", г:"g", д:"d", е:"e", ё:"yo", ж:"zh", з:"z", и:"i", й:"y",
    к:"k", л:"l", м:"m", н:"n", о:"o", п:"p", р:"r", с:"s", т:"t", у:"u", ф:"f",
    х:"kh", ц:"ts", ч:"ch", ш:"sh", щ:"shch", ъ:"", ы:"y", ь:"", э:"e", ю:"yu", я:"ya"
  };

  function transliterate(str, asSlug) {
    let out = "";
    for (const ch of str) {
      const low = ch.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(GOST_MAP, low)) {
        const rep = GOST_MAP[low];
        if (!rep) continue;
        out += ch === low ? rep : rep[0].toUpperCase() + rep.slice(1);
      } else {
        out += ch;
      }
    }
    if (asSlug) {
      out = out.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    }
    return out;
  }

  function initTranslit() {
    const inp = $("#textInput"), out = $("#textOutput"), slug = $("#slugMode");
    const run = () => { out.value = transliterate(inp.value, slug.checked); };
    inp?.addEventListener("input", run);
    slug?.addEventListener("change", run);
    $("#copyBtn")?.addEventListener("click", (e) => copyText(out.value, e.target));
    $("#clearBtn")?.addEventListener("click", () => { inp.value = ""; run(); });
    run();
  }

  /* ------------------------------------------------------------------------
     3. Регистр и очистка текста
     ------------------------------------------------------------------------ */
  function initRegistr() {
    const inp = $("#textInput");
    if (!inp) return;
    const apply = (fn, msg) => {
      inp.value = fn(inp.value);
      setStatus(msg, "success");
    };
    $("#btnUpper")?.addEventListener("click", () => apply((s) => s.toUpperCase(), "Переведено в ЗАГЛАВНЫЕ."));
    $("#btnLower")?.addEventListener("click", () => apply((s) => s.toLowerCase(), "Переведено в строчные."));
    $("#btnTitle")?.addEventListener("click", () =>
      apply((s) => s.toLowerCase().replace(/(^|[\s\-«("])([a-zа-яё])/gi, (_, p, c) => p + c.toUpperCase()), "Каждое слово с заглавной.")
    );
    $("#btnSentence")?.addEventListener("click", () =>
      apply((s) => s.toLowerCase().replace(/(^\s*|[.!?…]\s+)([a-zа-яё])/g, (_, p, c) => p + c.toUpperCase()), "Первая буква предложений — заглавная.")
    );
    $("#btnSpaces")?.addEventListener("click", () =>
      apply((s) => s.replace(/[ \t]+/g, " ").replace(/^ +| +$/gm, "").replace(/\n{3,}/g, "\n\n").trim(), "Лишние пробелы и пустые строки удалены.")
    );
    $("#btnDedupe")?.addEventListener("click", () =>
      apply((s) => {
        const seen = new Set();
        return s.split(/\r?\n/).filter((l) => {
          const k = l.trim();
          if (!k || seen.has(k)) return false;
          seen.add(k);
          return true;
        }).join("\n");
      }, "Дубликаты строк удалены.")
    );
    $("#btnSort")?.addEventListener("click", () =>
      apply((s) => s.split(/\r?\n/).filter((l) => l.trim()).sort((a, b) => a.localeCompare(b, "ru")).join("\n"), "Отсортировано по алфавиту (А→Я).")
    );
    $("#copyBtn")?.addEventListener("click", (e) => copyText(inp.value, e.target));
    $("#clearBtn")?.addEventListener("click", () => { inp.value = ""; });
  }

  /* ------------------------------------------------------------------------
     4. Типограф онлайн
     ------------------------------------------------------------------------ */
  function typographText(raw) {
    let t = raw;
    t = t.replace(/\r\n/g, "\n");
    t = t.replace(/[ \t]{2,}/g, " ");
    t = t.replace(/\.{3,}/g, "…");
    t = t.replace(/ +- +/g, " — ");
    t = t.replace(/ *-- */g, " — ");
    // Straight quotes to Russian «ёлочки»
    t = t.replace(/(^|[\s(\[—–])"([^"]+)"/g, "$1«$2»");
    t = t.replace(/"([^"]+)"/g, "«$1»");
    // Space before punctuation
    t = t.replace(/ +([,.;:!?])/g, "$1");
    t = t.replace(/([,;:!?])([А-Яа-яЁёA-Za-z])/g, "$1 $2");
    t = t.replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
    return t.trim();
  }

  function initTypograf() {
    const inp = $("#textInput"), out = $("#textOutput");
    $("#runBtn")?.addEventListener("click", () => {
      out.value = typographText(inp.value);
      setStatus("Текст оформлен по правилам русской типографики.", "success");
    });
    $("#copyBtn")?.addEventListener("click", (e) => copyText(out.value, e.target));
  }

  /* ------------------------------------------------------------------------
     5. Сумма прописью (рубли и копейки)
     ------------------------------------------------------------------------ */
  function plural(n, forms) {
    const m = Math.abs(n) % 100;
    const m1 = m % 10;
    if (m > 10 && m < 20) return forms[2];
    if (m1 > 1 && m1 < 5) return forms[1];
    if (m1 === 1) return forms[0];
    return forms[2];
  }

  function numberToWordsRu(amount) {
    const unitsM = ["", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"];
    const unitsF = ["", "одна", "две", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"];
    const teens = ["десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"];
    const tens = ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"];
    const hundreds = ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"];
    const scales = [
      { f: false, names: ["рубль", "рубля", "рублей"] },
      { f: true, names: ["тысяча", "тысячи", "тысяч"] },
      { f: false, names: ["миллион", "миллиона", "миллионов"] },
      { f: false, names: ["миллиард", "миллиарда", "миллиардов"] }
    ];

    const num = Number(String(amount).replace(/\s+/g, "").replace(",", "."));
    if (!Number.isFinite(num) || num < 0 || num >= 1e12) return "Введите корректную сумму от 0 до 999 999 999 999.";

    let rub = Math.floor(num);
    let kop = Math.round((num - rub) * 100);
    if (kop === 100) { rub += 1; kop = 0; }

    const triplet = (n, fem) => {
      const h = Math.floor(n / 100);
      const t = Math.floor((n % 100) / 10);
      const u = n % 10;
      const parts = [];
      if (h) parts.push(hundreds[h]);
      if (t === 1) parts.push(teens[u]);
      else {
        if (t > 1) parts.push(tens[t]);
        if (u > 0) parts.push((fem ? unitsF : unitsM)[u]);
      }
      return parts.join(" ");
    };

    const words = [];
    if (rub === 0) {
      words.push("ноль рублей");
    } else {
      let tmp = rub;
      const chunks = [];
      while (tmp > 0) { chunks.push(tmp % 1000); tmp = Math.floor(tmp / 1000); }
      for (let i = chunks.length - 1; i >= 0; i--) {
        const c = chunks[i];
        if (c === 0 && i !== 0) continue;
        const sc = scales[i];
        if (c > 0) words.push(triplet(c, sc.f));
        words.push(plural(c, sc.names));
      }
    }
    const res = `${words.join(" ")} ${String(kop).padStart(2, "0")} ${plural(kop, ["копейка", "копейки", "копеек"])}`;
    return res[0].toUpperCase() + res.slice(1);
  }

  function initPropisyu() {
    const inp = $("#sumInput"), out = $("#sumOutput"), vatSel = $("#vatSelect");
    const run = () => {
      const raw = inp.value;
      let txt = numberToWordsRu(raw);
      const num = Number(String(raw).replace(/\s+/g, "").replace(",", "."));
      const vat = Number(vatSel?.value || 0);
      if (Number.isFinite(num) && num > 0 && vat > 0) {
        const vatVal = (num * vat) / (100 + vat);
        txt += `, в том числе НДС ${vat}% — ${vatVal.toFixed(2).replace(".", ",")} руб.`;
      }
      out.textContent = txt;
    };
    inp?.addEventListener("input", run);
    vatSel?.addEventListener("change", run);
    $("#copyBtn")?.addEventListener("click", (e) => copyText(out.textContent, e.target));
    run();
  }

  /* ------------------------------------------------------------------------
     6. Генератор паролей
     ------------------------------------------------------------------------ */
  function initPassword() {
    const out = $("#pwOutput"), len = $("#pwLen"), lenVal = $("#pwLenVal"), fill = $("#strengthFill"), label = $("#strengthLabel");
    const gen = () => {
      const n = Number(len.value);
      lenVal.textContent = n;
      let chars = "";
      if ($("#chkLower").checked) chars += "abcdefghijklmnopqrstuvwxyz";
      if ($("#chkUpper").checked) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if ($("#chkNums").checked) chars += "0123456789";
      if ($("#chkSyms").checked) chars += "!@#$%^&*()-_=+[]{}?";
      if (!chars) chars = "abcdefghijklmnopqrstuvwxyz0123456789";
      const arr = new Uint32Array(n);
      crypto.getRandomValues(arr);
      let pw = "";
      for (let i = 0; i < n; i++) pw += chars[arr[i] % chars.length];
      out.value = pw;
      const entropy = Math.round(n * Math.log2(chars.length));
      const pct = Math.min(100, Math.round((entropy / 90) * 100));
      fill.style.width = `${pct}%`;
      fill.style.background = entropy < 45 ? "#dc2626" : entropy < 68 ? "#d97706" : "#0d9488";
      label.textContent = entropy < 45 ? `Слабый (~${entropy} бит)` : entropy < 68 ? `Хороший (~${entropy} бит)` : `Очень надёжный (~${entropy} бит)`;
    };
    ["pwLen", "chkLower", "chkUpper", "chkNums", "chkSyms"].forEach((id) => $(`#${id}`)?.addEventListener("input", gen));
    $("#genBtn")?.addEventListener("click", gen);
    $("#copyBtn")?.addEventListener("click", (e) => copyText(out.value, e.target));
    gen();
  }

  /* ------------------------------------------------------------------------
     7. Генератор UTM-меток
     ------------------------------------------------------------------------ */
  function initUtm() {
    const out = $("#utmOutput");
    const build = () => {
      let base = ($("#utmUrl").value || "").trim();
      if (!base) { out.value = ""; return; }
      if (!/^https?:\/\//i.test(base)) base = "https://" + base;
      try {
        const u = new URL(base);
        const set = (k, id) => { const v = ($(`#${id}`).value || "").trim(); if (v) u.searchParams.set(k, v); };
        set("utm_source", "utmSource");
        set("utm_medium", "utmMedium");
        set("utm_campaign", "utmCampaign");
        set("utm_content", "utmContent");
        set("utm_term", "utmTerm");
        out.value = u.toString();
      } catch {
        out.value = "Проверьте корректность ссылки.";
      }
    };
    document.querySelectorAll(".utm-input").forEach((el) => el.addEventListener("input", build));
    document.querySelectorAll("[data-utm-preset]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const [src, med] = btn.dataset.utmPreset.split("|");
        $("#utmSource").value = src;
        $("#utmMedium").value = med;
        build();
      })
    );
    $("#copyBtn")?.addEventListener("click", (e) => copyText(out.value, e.target));
    build();
  }

  /* ------------------------------------------------------------------------
     8. JSON форматтер и CSV
     ------------------------------------------------------------------------ */
  function initJson() {
    const inp = $("#jsonInput");
    const parse = () => {
      try {
        const data = JSON.parse(inp.value);
        setStatus("JSON валиден!", "success");
        return data;
      } catch (e) {
        setStatus(`Ошибка JSON: ${e.message}`, "error");
        return null;
      }
    };
    $("#btnPretty")?.addEventListener("click", () => { const d = parse(); if (d !== null) inp.value = JSON.stringify(d, null, 2); });
    $("#btnMinify")?.addEventListener("click", () => { const d = parse(); if (d !== null) inp.value = JSON.stringify(d); });
    $("#btnValidate")?.addEventListener("click", parse);
    $("#btnCsv")?.addEventListener("click", () => {
      const d = parse();
      if (!Array.isArray(d) || !d.length || typeof d[0] !== "object") {
        setStatus("Для выгрузки в CSV нужен массив объектов JSON (например, [{\"имя\":\"Иван\"}]).", "error");
        return;
      }
      const cols = Array.from(new Set(d.flatMap((o) => Object.keys(o))));
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const csv = [cols.map(esc).join(";"), ...d.map((r) => cols.map((c) => esc(r[c])).join(";"))].join("\r\n");
      downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }), "filebox_export.csv");
    });
    $("#copyBtn")?.addEventListener("click", (e) => copyText(inp.value, e.target));
  }

  /* ------------------------------------------------------------------------
     9. Калькулятор НДС и процентов
     ------------------------------------------------------------------------ */
  function initNds() {
    const fmt = (n) => `${n.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽`;
    const run = () => {
      const sum = Number(String($("#ndsSum").value).replace(/\s+/g, "").replace(",", ".")) || 0;
      const rate = Number($("#ndsRate").value) || 20;
      const mode = $("#ndsMode").value;
      let without, vat, total;
      if (mode === "add") {
        without = sum;
        vat = sum * (rate / 100);
        total = sum + vat;
      } else {
        total = sum;
        vat = (sum * rate) / (100 + rate);
        without = sum - vat;
      }
      $("#resWithout").textContent = fmt(without);
      $("#resVat").textContent = fmt(vat);
      $("#resTotal").textContent = fmt(total);

      const base = Number($("#pctBase").value) || 0;
      const pct = Number($("#pctVal").value) || 0;
      $("#pctOf").textContent = ((base * pct) / 100).toLocaleString("ru-RU", { maximumFractionDigits: 2 });
      $("#pctMinus").textContent = (base * (1 - pct / 100)).toLocaleString("ru-RU", { maximumFractionDigits: 2 });
      $("#pctPlus").textContent = (base * (1 + pct / 100)).toLocaleString("ru-RU", { maximumFractionDigits: 2 });
    };
    ["ndsSum", "ndsRate", "ndsMode", "pctBase", "pctVal"].forEach((id) => $(`#${id}`)?.addEventListener("input", run));
    run();
  }

  /* ------------------------------------------------------------------------
     10. Поворот и отражение фото (пакетно + ZIP)
     ------------------------------------------------------------------------ */
  function initRotate() {
    let files = [];
    let angle = 0;
    let flipX = false;
    let flipY = false;

    const preview = () => {
      const box = $("#rotatePreview");
      if (!files.length) { box.classList.add("hidden"); return; }
      box.classList.remove("hidden");
      const it = files[0];
      const canvas = document.createElement("canvas");
      const swap = angle % 180 !== 0;
      canvas.width = swap ? it.img.naturalHeight : it.img.naturalWidth;
      canvas.height = swap ? it.img.naturalWidth : it.img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      ctx.drawImage(it.img, -it.img.naturalWidth / 2, -it.img.naturalHeight / 2);
      box.innerHTML = `<p style="margin:0 0 8px;font-size:0.86rem;color:var(--text-secondary);font-weight:600;">Предпросмотр (файлов: ${files.length}, угол: ${angle}°)</p>`;
      canvas.style.maxHeight = "380px";
      canvas.style.margin = "0 auto";
      canvas.style.borderRadius = "8px";
      box.appendChild(canvas);
    };

    const loadFiles = async (list) => {
      files = [];
      for (const f of Array.from(list).filter((x) => x.type.startsWith("image/"))) {
        const url = URL.createObjectURL(f);
        const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
        files.push({ name: f.name, img });
      }
      $("#downloadBtn").disabled = !files.length;
      preview();
      setStatus(`Загружено файлов: ${files.length}.`, "success");
    };

    $("#dropzone")?.addEventListener("click", () => $("#fileInput").click());
    $("#fileInput")?.addEventListener("change", (e) => loadFiles(e.target.files));
    $("#rotLeft")?.addEventListener("click", () => { angle = (angle + 270) % 360; preview(); });
    $("#rotRight")?.addEventListener("click", () => { angle = (angle + 90) % 360; preview(); });
    $("#rot180")?.addEventListener("click", () => { angle = (angle + 180) % 360; preview(); });
    $("#flipH")?.addEventListener("click", () => { flipX = !flipX; preview(); });
    $("#flipV")?.addEventListener("click", () => { flipY = !flipY; preview(); });

    $("#downloadBtn")?.addEventListener("click", async () => {
      if (!files.length) return;
      const zipEntries = [];
      for (const it of files) {
        const c = document.createElement("canvas");
        const swap = angle % 180 !== 0;
        c.width = swap ? it.img.naturalHeight : it.img.naturalWidth;
        c.height = swap ? it.img.naturalWidth : it.img.naturalHeight;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate((angle * Math.PI) / 180);
        ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
        ctx.drawImage(it.img, -it.img.naturalWidth / 2, -it.img.naturalHeight / 2);
        const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.92));
        if (files.length === 1) { downloadBlob(blob, `${stripExt(it.name)}_rotated.jpg`); return; }
        zipEntries.push({ name: `${stripExt(it.name)}_rotated.jpg`, data: new Uint8Array(await blob.arrayBuffer()) });
      }
      downloadBlob(window.FileBoxZIP.createZip(zipEntries), `filebox_rotated_${files.length}.zip`);
    });
  }

  /* ------------------------------------------------------------------------
     11. Размытие части фото (цензура — мышь + касание)
     ------------------------------------------------------------------------ */
  function initBlur() {
    const canvas = $("#blurCanvas");
    const stage = $("#blurStage");
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    let origCanvas = null;
    let fileName = "image";
    let drawing = false;
    let startX = 0, startY = 0;

    const load = (file) => {
      if (!file || !file.type.startsWith("image/")) return;
      fileName = stripExt(file.name);
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const maxW = 1400;
        const sc = Math.min(1, maxW / img.naturalWidth);
        canvas.width = Math.round(img.naturalWidth * sc);
        canvas.height = Math.round(img.naturalHeight * sc);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        origCanvas = document.createElement("canvas");
        origCanvas.width = canvas.width;
        origCanvas.height = canvas.height;
        origCanvas.getContext("2d").drawImage(canvas, 0, 0);
        stage.classList.remove("hidden");
        $("#downloadBtn").disabled = false;
        $("#resetBtn").disabled = false;
        setStatus("Выделите прямоугольник прямо на фото мышкой или пальцем.", "success");
      };
      img.src = url;
    };

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((cx - r.left) / r.width) * canvas.width,
        y: ((cy - r.top) / r.height) * canvas.height
      };
    };

    const applyBlurRect = (x, y, w, h) => {
      const rx = Math.max(0, Math.round(Math.min(x, x + w)));
      const ry = Math.max(0, Math.round(Math.min(y, y + h)));
      const rw = Math.min(canvas.width - rx, Math.round(Math.abs(w)));
      const rh = Math.min(canvas.height - ry, Math.round(Math.abs(h)));
      if (rw < 4 || rh < 4) return;
      const strength = Number($("#blurPower")?.value || 14);
      const tmp = document.createElement("canvas");
      tmp.width = Math.max(1, Math.round(rw / strength));
      tmp.height = Math.max(1, Math.round(rh / strength));
      tmp.getContext("2d").drawImage(canvas, rx, ry, rw, rh, 0, 0, tmp.width, tmp.height);
      ctx.save();
      ctx.imageSmoothingEnabled = $("#blurMode")?.value !== "pixel";
      ctx.drawImage(tmp, 0, 0, tmp.width, tmp.height, rx, ry, rw, rh);
      ctx.restore();
    };

    const start = (e) => { e.preventDefault(); drawing = true; const p = getPos(e); startX = p.x; startY = p.y; };
    const end = (e) => {
      if (!drawing) return;
      drawing = false;
      const pt = e.changedTouches ? { clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY } : e;
      const p = getPos(pt);
      applyBlurRect(startX, startY, p.x - startX, p.y - startY);
    };

    canvas.addEventListener("mousedown", start);
    window.addEventListener("mouseup", end);
    canvas.addEventListener("touchstart", start, { passive: false });
    canvas.addEventListener("touchend", end);

    $("#dropzone")?.addEventListener("click", () => $("#fileInput").click());
    $("#fileInput")?.addEventListener("change", (e) => load(e.target.files[0]));
    $("#resetBtn")?.addEventListener("click", () => { if (origCanvas) ctx.drawImage(origCanvas, 0, 0); });
    $("#downloadBtn")?.addEventListener("click", () => canvas.toBlob((b) => downloadBlob(b, `${fileName}_censored.jpg`), "image/jpeg", 0.92));
  }

  /* ------------------------------------------------------------------------
     12. Генератор Favicon (16, 32, 180, 512 PNG в ZIP)
     ------------------------------------------------------------------------ */
  function initFavicon() {
    let img = null;
    $("#dropzone")?.addEventListener("click", () => $("#fileInput").click());
    $("#fileInput")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f || !f.type.startsWith("image/")) return;
      const url = URL.createObjectURL(f);
      const im = new Image();
      im.onload = () => {
        img = im;
        const sizes = [16, 32, 180, 512];
        const wrap = $("#favPreview");
        wrap.classList.remove("hidden");
        wrap.innerHTML = sizes
          .map((sz) => {
            const c = document.createElement("canvas");
            c.width = sz; c.height = sz;
            const ctx = c.getContext("2d");
            const r = Math.min(sz / im.naturalWidth, sz / im.naturalHeight);
            const dw = im.naturalWidth * r, dh = im.naturalHeight * r;
            ctx.drawImage(im, (sz - dw) / 2, (sz - dh) / 2, dw, dh);
            return `<div style="display:inline-flex;flex-direction:column;align-items:center;gap:6px;margin:8px 14px;"><img src="${c.toDataURL("image/png")}" width="${Math.min(64, sz)}" height="${Math.min(64, sz)}" style="border:1px solid var(--border);border-radius:6px;background:#fff;"><span style="font-size:0.78rem;color:var(--text-muted);">${sz}×${sz}</span></div>`;
          })
          .join("");
        $("#downloadBtn").disabled = false;
        setStatus("Иконки готовы! Скачайте пакет ZIP.", "success");
      };
      im.src = url;
    });
    $("#downloadBtn")?.addEventListener("click", async () => {
      if (!img) return;
      const sizes = [16, 32, 48, 180, 192, 512];
      const entries = [];
      for (const sz of sizes) {
        const c = document.createElement("canvas");
        c.width = sz; c.height = sz;
        const ctx = c.getContext("2d");
        const r = Math.min(sz / img.naturalWidth, sz / img.naturalHeight);
        const dw = img.naturalWidth * r, dh = img.naturalHeight * r;
        ctx.drawImage(img, (sz - dw) / 2, (sz - dh) / 2, dw, dh);
        const blob = await new Promise((res) => c.toBlob(res, "image/png"));
        const name = sz === 180 ? "apple-touch-icon.png" : `favicon-${sz}x${sz}.png`;
        entries.push({ name, data: new Uint8Array(await blob.arrayBuffer()) });
      }
      downloadBlob(window.FileBoxZIP.createZip(entries), "filebox_favicons.zip");
    });
  }

  function init() {
    const mode = window.FILEBOX_UTIL_MODE;
    const map = {
      counter: initCounter,
      translit: initTranslit,
      registr: initRegistr,
      typograf: initTypograf,
      propisyu: initPropisyu,
      password: initPassword,
      utm: initUtm,
      json: initJson,
      nds: initNds,
      rotate: initRotate,
      blur: initBlur,
      favicon: initFavicon
    };
    if (map[mode]) map[mode]();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
