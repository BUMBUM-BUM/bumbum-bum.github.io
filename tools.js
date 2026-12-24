/* ==========================================================================
   ФайлБокс — Unified Navigation, SVG Icons, Search, Breadcrumbs & Theme
   Authorial studio UX: consistent crisp inline SVG icons (no OS emojis),
   instant Ctrl+K search, 2-col mega-menu, breadcrumbs, theme switcher,
   scroll-shadow header, and floating scroll-to-top control.
   ========================================================================== */

(function () {
  "use strict";

  // Crisp Lucide-style 24x24 inline SVG icon library
  const ICONS = {
    photo: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    compress: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
    convert: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    resize: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M3 9h18"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    collage: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    clean: '<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>',
    blur: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18"/><path d="M12 7h.01M12 12h.01M12 17h.01M16 9.5h.01M16 14.5h.01"/>',
    rotate: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/>',
    media: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
    speed: '<polygon points="13 19 22 12 13 5 13 19"/><polygon points="2 19 11 12 2 5 2 19"/>',
    video: '<rect x="2" y="5" width="15" height="14" rx="2"/><polygon points="17 10 22 7 22 17 17 14 17 10"/>',
    text: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    hash: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
    globe: '<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    quote: '<path d="M3 21c3 0 7-1 7-8V5H3v8h4c0 2-1 4-4 4v4zM14 21c3 0 7-1 7-8V5h-7v8h4c0 2-1 4-4 4v4z"/>',
    bank: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 19h2"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    percent: '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    menu: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    id: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4M14 14h4"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'
  };

  function iconSvg(name, size = 18, cls = "") {
    const body = ICONS[name] || ICONS.sparkle;
    return `<svg class="fb-icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  const GROUPS = [
    {
      id: "photo",
      name: "Фото",
      icon: "photo",
      subgroups: [
        { id: "compress", name: "Сжатие и размер" },
        { id: "convert", name: "Конвертация" },
        { id: "edit", name: "Обработка и защита" }
      ]
    },
    { id: "pdf", name: "PDF", icon: "pdf", subgroups: [{ id: "assemble", name: "Сборка и сканы" }] },
    {
      id: "media",
      name: "Аудио и видео",
      icon: "media",
      subgroups: [
        { id: "audio", name: "Аудио" },
        { id: "video", name: "Видео" }
      ]
    },
    {
      id: "text",
      name: "Текст",
      icon: "text",
      subgroups: [
        { id: "analyze", name: "Анализ и очистка" },
        { id: "format", name: "Оформление и документы" }
      ]
    },
    { id: "codes", name: "Коды и генераторы", icon: "zap", subgroups: [{ id: "gen", name: "QR, пароли и ссылки" }] },
    { id: "data", name: "Данные и расчёты", icon: "percent", subgroups: [{ id: "calc", name: "Форматы и калькуляторы" }] }
  ];

  const TOOLS = [
    { url: "szhatie-foto-gosuslugi.html", group: "photo", sub: "compress", icon: "id", title: "Сжать фото для Госуслуг", desc: "Автоподбор качества JPG до 500 КБ или 300 КБ для заявлений", badge: "Хит", keywords: "сжать сжатие фото госуслуги 500 кб 300 кб размер документа jpg" },
    { url: "szhatie-foto-200kb.html", group: "photo", sub: "compress", icon: "compress", title: "Сжать фото до 200 КБ", desc: "Автоматическое уменьшение веса для анкет, резюме и сайтов", badge: "≤ 200 КБ", keywords: "сжать фото до 200 кб 100 кб уменьшить вес онлайн" },
    { url: "foto-wb-ozon.html", group: "photo", sub: "compress", icon: "bag", title: "Размер фото для WB и Ozon", desc: "Пакетная подгонка карточек под 900×1200 и 1200×1600 (3:4)", badge: "3:4", keywords: "вайлдберриз озон wb ozon карточка товара размер 900 1200 обрезка zip" },
    { url: "obrezka-foto-telegram.html", group: "photo", sub: "compress", icon: "resize", title: "Размер для Telegram, VK, YouTube", desc: "Готовые пресеты 1080×1080, 1280×720 и Full HD 1920×1080", badge: "Соцсети", keywords: "размер фото телеграм telegram вк vk ютуб youtube превью аватарка обложка" },
    { url: "webp-v-jpg.html", group: "photo", sub: "convert", icon: "convert", title: "WebP в JPG онлайн", desc: "Пакетный перевод WebP в совместимый JPG со скачиванием ZIP", badge: "ZIP", keywords: "webp в jpg конвертер вебп перевести картинку" },
    { url: "png-v-jpg.html", group: "photo", sub: "convert", icon: "photo", title: "PNG в JPG на белом фоне", desc: "Замена прозрачного фона на белый и уменьшение веса скриншотов", badge: "Конвертер", keywords: "png в jpg белый фон прозрачный скриншот конвертер" },
    { url: "favicon-generator.html", group: "photo", sub: "convert", icon: "sparkle", title: "Генератор Favicon", desc: "Набор иконок 16×16, 32×32, 180×180 и 512×512 PNG в одном ZIP", badge: "Для сайта", keywords: "favicon фавикон иконка сайта png zip генератор" },
    { url: "blur-foto.html", group: "photo", sub: "edit", icon: "blur", title: "Размытие части фото", desc: "Замазать лицо, номер машины или личные данные мышкой и пальцем", badge: "Новое", keywords: "размыть замазать скрыть цензура блюр blur лицо номер авто скриншот" },
    { url: "rotate-foto.html", group: "photo", sub: "edit", icon: "rotate", title: "Поворот и отражение фото", desc: "Повернуть на 90°/180° и отразить по горизонтали или вертикали", badge: "Пакетно", keywords: "повернуть отразить перевернуть фото 90 180 зеркально" },
    { url: "avito-watermark.html", group: "photo", sub: "edit", icon: "shield", title: "Водяной знак для Авито", desc: "Наложение полупрозрачной сетки текста сразу на всю пачку фото", badge: "Защита", keywords: "водяной знак авито avito защитить фото текст сеткой" },
    { url: "ochistka-exif.html", group: "photo", sub: "edit", icon: "clean", title: "Удалить EXIF и геолокацию", desc: "Стирает GPS-координаты, модель телефона и дату съёмки", badge: "Приват", keywords: "удалить очистить exif gps геолокация метаданные дата телефон" },
    { url: "skany-v-pdf.html", group: "pdf", sub: "assemble", icon: "pdf", title: "Фото и сканы в один PDF", desc: "Сборка страниц в аккуратный A4 с изменением порядка ↑ ↓", badge: "Хит", keywords: "фото в pdf пдф объединить сканы документ a4 а4" },
    { url: "pasport-na-liste-a4.html", group: "pdf", sub: "assemble", icon: "collage", title: "Две стороны паспорта на A4", desc: "Разворот и прописка аккуратно на одном белом листе A4", badge: "A4", keywords: "паспорт на одном листе а4 a4 две стороны прописка склеить сканы" },
    { url: "audio-cutter.html", group: "media", sub: "audio", icon: "scissors", title: "Обрезать аудио онлайн", desc: "Вырезать фрагмент из MP3/WAV/OGG/M4A для рингтона или подкаста", badge: "Аудио", keywords: "обрезать аудио mp3 wav вырезать рингтон звук" },
    { url: "uskorit-audio.html", group: "media", sub: "audio", icon: "speed", title: "Ускорить и усилить звук", desc: "Скорость 0.5×–2× и увеличение громкости тихих записей до 300%", badge: "Аудио", keywords: "ускорить замедлить усилить громкость аудио голосовое mp3 wav" },
    { url: "zvuk-iz-video.html", group: "media", sub: "video", icon: "media", title: "Извлечь звук из видео", desc: "Чистая WAV-дорожка из MP4, WebM или MOV без отправки в сеть", badge: "Видео", keywords: "извлечь вытащить звук аудио из видео mp4 webm mov wav" },
    { url: "skrinshot-iz-video.html", group: "media", sub: "video", icon: "video", title: "Кадр из видео в PNG/JPG", desc: "Стоп-кадр в оригинальном HD-разрешении без кнопок плеера", badge: "HD", keywords: "скриншот кадр стоп-кадр из видео png jpg превью обложка" },
    { url: "schetchik-simvolov.html", group: "text", sub: "analyze", icon: "hash", title: "Счётчик символов и слов", desc: "Знаки с пробелами и без, слова, абзацы и время чтения", badge: "Хит", keywords: "счетчик символов знаков слов текст количество время чтения seo" },
    { url: "registr-teksta.html", group: "text", sub: "analyze", icon: "text", title: "Регистр и очистка текста", desc: "Заглавные, строчные, убрать дубли строк, лишние пробелы и сортировка", badge: "Текст", keywords: "регистр текста заглавные строчные удалить дубликаты строки сортировка очистка" },
    { url: "translit.html", group: "text", sub: "format", icon: "globe", title: "Транслитерация и ЧПУ", desc: "Кириллица ↔ латиница по ГОСТ и генератор красивых URL-адресов", badge: "URL", keywords: "транслитерация транслит чпу slug url латиница кириллица гост" },
    { url: "typograf.html", group: "text", sub: "format", icon: "quote", title: "Типограф онлайн", desc: "Автозамена кавычек на «ёлочки», дефисов на тире — и лишних пробелов", badge: "Текст", keywords: "типограф кавычки елочки тире пробелы оформление текста" },
    { url: "chislo-propisyu.html", group: "text", sub: "format", icon: "bank", title: "Сумма прописью", desc: "Цифры в текст для договоров, счетов и актов (рубли и копейки)", badge: "Бизнес", keywords: "число сумма прописью договор счет акт рубли копейки ндс" },
    { url: "qr-generator.html", group: "codes", sub: "gen", icon: "qr", title: "Генератор QR-кодов", desc: "QR-код для ссылки, Wi-Fi, текста или телефона — скачать в PNG", badge: "Хит", keywords: "qr куар код генератор создать ссылка wifi png скачать" },
    { url: "password-generator.html", group: "codes", sub: "gen", icon: "key", title: "Генератор паролей", desc: "Криптостойкие пароли нужной длины с оценкой надёжности", badge: "Безопасно", keywords: "генератор паролей надежный пароль создать случайный" },
    { url: "utm-generator.html", group: "codes", sub: "gen", icon: "link", title: "Генератор UTM-меток", desc: "Быстрая сборка рекламных ссылок для Яндекс Директ, VK и Telegram", badge: "Маркетинг", keywords: "utm ютм метки генератор ссылка реклама директ телеграм вк" },
    { url: "json-formatter.html", group: "data", sub: "calc", icon: "code", title: "JSON форматтер и CSV", desc: "Форматирование, проверка ошибок и выгрузка массива JSON в CSV", badge: "Dev", keywords: "json джейсон форматтер валидатор csv excel таблица минификация" },
    { url: "nds-calculator.html", group: "data", sub: "calc", icon: "percent", title: "Калькулятор НДС и процентов", desc: "Начислить/выделить НДС (5%, 7%, 10%, 20%), скидки и наценка", badge: "Расчёт", keywords: "ндс калькулятор процентов скидка наценка маржа выделить начислить" }
  ];

  const RECENT_KEY = "filebox_recent_tools_v1";
  const THEME_KEY = "filebox_theme_v1";

  function applySavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") {
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch {}
  }

  function isDarkActive() {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr) return attr === "dark";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function toggleTheme() {
    const next = isDarkActive() ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    document.querySelectorAll("#themeToggleBtn").forEach((b) => {
      b.innerHTML = iconSvg(next === "dark" ? "sun" : "moon", 18);
      b.setAttribute("title", next === "dark" ? "Светлая тема" : "Тёмная тема");
    });
  }

  function getCurrentPage() {
    const p = location.pathname.split("/").pop();
    return p || "index.html";
  }

  function recordRecent(page) {
    if (!page || page === "index.html") return;
    if (!TOOLS.some((t) => t.url === page)) return;
    try {
      const list = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").filter((u) => u !== page);
      list.unshift(page);
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
    } catch {}
  }

  function getRecentTools() {
    try {
      const urls = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      return urls.map((u) => TOOLS.find((t) => t.url === u)).filter(Boolean);
    } catch { return []; }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const current = getCurrentPage();
    const currentTool = TOOLS.find((t) => t.url === current);

    const desktopNav = GROUPS.map((g) => {
      const items = TOOLS.filter((t) => t.group === g.id);
      const isCurrentGroup = currentTool && currentTool.group === g.id;
      const menuContent = g.subgroups
        .map((sg) => {
          const sgItems = items.filter((t) => t.sub === sg.id);
          if (!sgItems.length) return "";
          return `
            <div class="dd-group">
              <div class="dd-group-title">${escapeHtml(sg.name)}</div>
              ${sgItems
                .map(
                  (it) => `
                  <a href="${it.url}" class="dd-item ${it.url === current ? "is-current" : ""}">
                    <span class="dd-item-icon">${iconSvg(it.icon, 16)}</span>
                    <span class="dd-item-text">
                      <strong>${escapeHtml(it.title)}</strong>
                      <span>${escapeHtml(it.desc)}</span>
                    </span>
                  </a>`
                )
                .join("")}
            </div>`;
        })
        .join("");

      return `
        <div class="nav-dd ${items.length > 6 ? "nav-dd-wide" : ""}">
          <button type="button" class="nav-dd-trigger ${isCurrentGroup ? "active-link" : ""}" aria-expanded="false">
            <span>${escapeHtml(g.name)}</span>
            <span class="nav-caret" aria-hidden="true">▾</span>
          </button>
          <div class="nav-dd-panel" role="menu">${menuContent}</div>
        </div>`;
    }).join("");

    const mobileAccordion = GROUPS.map((g) => {
      const items = TOOLS.filter((t) => t.group === g.id);
      const isOpen = currentTool && currentTool.group === g.id;
      return `
        <details class="mob-acc" ${isOpen ? "open" : ""}>
          <summary>
            <span class="mob-acc-label">${iconSvg(g.icon, 17)} ${escapeHtml(g.name)}</span>
          </summary>
          <div class="mob-acc-body">
            ${items
              .map(
                (it) => `
                <a href="${it.url}" class="${it.url === current ? "is-current" : ""}">
                  <span class="mob-item-label">${iconSvg(it.icon, 16)} ${escapeHtml(it.title)}</span>
                  ${iconSvg("arrowRight", 15, "mob-arrow")}
                </a>`
              )
              .join("")}
          </div>
        </details>`;
    }).join("");

    header.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand" aria-label="ФайлБокс — на главную">
          <img src="favicon.svg" alt="" class="brand-mark" width="36" height="36">
          <span class="brand-word">Файл<span class="brand-accent">Бокс</span></span>
        </a>
        <nav class="header-nav" aria-label="Категории инструментов">${desktopNav}</nav>
        <div class="header-right">
          <button type="button" id="openSearchBtn" class="search-trigger" aria-label="Поиск инструмента">
            ${iconSvg("search", 16)}
            <span class="search-trigger-label">Поиск</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button type="button" id="themeToggleBtn" class="icon-btn" aria-label="Переключить тему" title="${isDarkActive() ? "Светлая тема" : "Тёмная тема"}">
            ${iconSvg(isDarkActive() ? "sun" : "moon", 18)}
          </button>
          <button type="button" id="menuToggle" class="menu-toggle" aria-label="Открыть меню" aria-expanded="false">
            ${iconSvg("menu", 20)}
          </button>
        </div>
      </div>
      <div id="mobileMenu" class="mobile-menu" aria-label="Мобильное меню">
        <button type="button" id="mobileSearchBtn" class="mob-search-btn">
          ${iconSvg("search", 16)} <span>Найти инструмент...</span>
        </button>
        <a href="index.html" class="mob-home-link ${current === "index.html" ? "is-current" : ""}">
          <span class="mob-item-label">${iconSvg("home", 17)} Все инструменты</span>
          ${iconSvg("arrowRight", 16)}
        </a>
        ${mobileAccordion}
      </div>`;

    const dds = Array.from(header.querySelectorAll(".nav-dd"));
    const closeAll = () => dds.forEach((d) => {
      d.classList.remove("open");
      d.querySelector(".nav-dd-trigger")?.setAttribute("aria-expanded", "false");
    });

    dds.forEach((dd) => {
      dd.querySelector(".nav-dd-trigger").addEventListener("click", (e) => {
        e.stopPropagation();
        const wasOpen = dd.classList.contains("open");
        closeAll();
        if (!wasOpen) {
          dd.classList.add("open");
          dd.querySelector(".nav-dd-trigger").setAttribute("aria-expanded", "true");
        }
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-dd")) closeAll();
    });

    const menuBtn = header.querySelector("#menuToggle");
    const mobileMenu = header.querySelector("#mobileMenu");
    menuBtn?.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.innerHTML = iconSvg(open ? "close" : "menu", 20);
      document.body.classList.toggle("menu-locked", open);
    });

    header.querySelector("#themeToggleBtn")?.addEventListener("click", toggleTheme);
    header.querySelector("#openSearchBtn")?.addEventListener("click", openSearchModal);
    header.querySelector("#mobileSearchBtn")?.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      menuBtn.innerHTML = iconSvg("menu", 20);
      document.body.classList.remove("menu-locked");
      openSearchModal();
    });
  }

  function renderBreadcrumbs() {
    const main = document.querySelector("main .container");
    if (!main) return;
    const current = getCurrentPage();
    if (current === "index.html") return;
    const tool = TOOLS.find((t) => t.url === current);
    if (!tool) return;
    const grp = GROUPS.find((g) => g.id === tool.group);
    const sub = grp?.subgroups.find((s) => s.id === tool.sub);

    const nav = document.createElement("nav");
    nav.className = "breadcrumbs";
    nav.setAttribute("aria-label", "Навигация");
    nav.innerHTML = `
      <a href="index.html">ФайлБокс</a>
      <span class="bc-sep" aria-hidden="true">/</span>
      <a href="index.html#catalog">${escapeHtml(grp?.name || "")}</a>
      ${sub ? `<span class="bc-sep" aria-hidden="true">/</span><span class="bc-mid">${escapeHtml(sub.name)}</span>` : ""}
      <span class="bc-sep" aria-hidden="true">/</span>
      <span class="bc-cur">${escapeHtml(tool.title)}</span>
    `;
    main.insertBefore(nav, main.firstChild);
  }

  let modalEl = null;
  function ensureSearchModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.className = "search-modal hidden";
    modalEl.id = "searchModal";
    modalEl.innerHTML = `
      <div class="search-modal-backdrop" data-close></div>
      <div class="search-modal-dialog" role="dialog" aria-modal="true" aria-label="Поиск по инструментам">
        <div class="search-modal-head">
          <span class="search-head-icon">${iconSvg("search", 18)}</span>
          <input type="search" id="modalSearchInput" class="search-modal-input" placeholder="Например: сжать, паспорт, qr, звук, ндс, json..." autocomplete="off">
          <button type="button" class="btn btn-secondary btn-sm" data-close>Esc</button>
        </div>
        <div id="modalSearchResults" class="search-modal-results"></div>
      </div>`;
    document.body.appendChild(modalEl);
    modalEl.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeSearchModal));
    const input = modalEl.querySelector("#modalSearchInput");
    input.addEventListener("input", () => renderSearchResults(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const first = modalEl.querySelector(".search-res-item");
        if (first) location.href = first.getAttribute("href");
      }
    });
    return modalEl;
  }

  function matchTools(query, limit = 0) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return limit > 0 ? TOOLS.slice(0, limit) : TOOLS;
    const words = q.split(/\s+/);
    return TOOLS.filter((t) => words.every((w) => `${t.title} ${t.desc} ${t.keywords} ${t.badge}`.toLowerCase().includes(w)));
  }

  function renderSearchResults(query) {
    const wrap = ensureSearchModal().querySelector("#modalSearchResults");
    const matches = matchTools(query, 10);
    if (!matches.length) {
      wrap.innerHTML = `<div class="search-empty">Ничего не найдено по запросу «${escapeHtml(query)}». Попробуйте: «фото», «pdf», «аудио», «qr», «текст».</div>`;
      return;
    }
    wrap.innerHTML = matches
      .map((it) => {
        const grp = GROUPS.find((g) => g.id === it.group);
        return `
          <a href="${it.url}" class="search-res-item">
            <span class="search-res-icon">${iconSvg(it.icon, 18)}</span>
            <span class="search-res-body">
              <strong>${escapeHtml(it.title)}</strong>
              <span>${escapeHtml(it.desc)}</span>
            </span>
            <span class="search-res-cat">${grp ? escapeHtml(grp.name) : ""}</span>
          </a>`;
      })
      .join("");
  }

  function openSearchModal() {
    const m = ensureSearchModal();
    m.classList.remove("hidden");
    const input = m.querySelector("#modalSearchInput");
    input.value = "";
    renderSearchResults("");
    setTimeout(() => input.focus(), 20);
  }

  function closeSearchModal() { modalEl?.classList.add("hidden"); }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearchModal();
    } else if (e.key === "Escape") {
      closeSearchModal();
      document.querySelectorAll(".nav-dd.open").forEach((d) => d.classList.remove("open"));
    }
  });

  function renderToolCard(it, idx) {
    return `
      <a href="${it.url}" class="seo-link-card">
        <div class="card-top-row">
          <span class="card-emoji">${iconSvg(it.icon, 18)}</span>
          <span class="seo-card-badge ${idx % 2 === 1 ? "teal" : ""}">${escapeHtml(it.badge)}</span>
        </div>
        <strong>${escapeHtml(it.title)}</strong>
        <span class="desc">${escapeHtml(it.desc)}</span>
        <span class="seo-card-arrow"><span>Открыть</span>${iconSvg("arrowRight", 15, "card-arrow-svg")}</span>
      </a>`;
  }

  function renderHomeCatalog() {
    const root = document.querySelector("#catalogRoot");
    if (!root) return;
    let activeGroup = "all";
    let query = "";

    const draw = () => {
      const recent = getRecentTools();
      const filtered = matchTools(query).filter((t) => activeGroup === "all" || t.group === activeGroup);

      const recentHtml =
        recent.length > 0 && !query && activeGroup === "all"
          ? `<div class="recent-bar"><span class="recent-label">Недавние:</span>${recent
              .slice(0, 4)
              .map((t) => `<a href="${t.url}" class="recent-chip">${iconSvg(t.icon, 14)} ${escapeHtml(t.title)}</a>`)
              .join("")}</div>`
          : "";

      let bodyHtml = "";
      if (!filtered.length) {
        bodyHtml = `<div class="catalog-empty">По запросу «${escapeHtml(query)}» ничего не найдено.</div>`;
      } else {
        bodyHtml = GROUPS.filter((g) => activeGroup === "all" || g.id === activeGroup)
          .map((g) => {
            const gItems = filtered.filter((t) => t.group === g.id);
            if (!gItems.length) return "";
            const subsHtml = g.subgroups
              .map((sg) => {
                const sItems = gItems.filter((t) => t.sub === sg.id);
                if (!sItems.length) return "";
                return `
                  <div class="catalog-subgroup">
                    <h3 class="catalog-sub-title">${escapeHtml(sg.name)}</h3>
                    <div class="seo-links-grid">${sItems.map((it, i) => renderToolCard(it, i)).join("")}</div>
                  </div>`;
              })
              .join("");
            return `
              <div class="catalog-group">
                <div class="catalog-group-head">
                  <h2><span class="group-head-icon">${iconSvg(g.icon, 20)}</span>${escapeHtml(g.name)}</h2>
                </div>
                ${subsHtml}
              </div>`;
          })
          .join("");
      }
      root.querySelector("#catalogDynamic").innerHTML = recentHtml + bodyHtml;
    };

    root.innerHTML = `
      <div class="catalog-toolbar">
        <div class="catalog-search-box">
          ${iconSvg("search", 18)}
          <input type="search" id="catalogSearchInput" placeholder="Найти инструмент (например: паспорт, qr, звук, ндс)..." aria-label="Поиск по каталогу">
        </div>
        <div class="catalog-filters" role="tablist" aria-label="Фильтр по категориям">
          <button type="button" class="chip active" data-cat="all">Все</button>
          ${GROUPS.map((g) => `<button type="button" class="chip" data-cat="${g.id}">${iconSvg(g.icon, 14)} ${escapeHtml(g.name)}</button>`).join("")}
        </div>
      </div>
      <div id="catalogDynamic"></div>`;

    root.querySelector("#catalogSearchInput").addEventListener("input", (e) => { query = e.target.value; draw(); });
    root.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGroup = btn.dataset.cat;
        root.querySelectorAll("[data-cat]").forEach((b) => b.classList.toggle("active", b === btn));
        draw();
      });
    });
    draw();
  }

  function renderRelatedTools() {
    const main = document.querySelector("main .container");
    if (!main) return;
    const current = getCurrentPage();
    if (current === "index.html") return;
    const currentTool = TOOLS.find((t) => t.url === current);
    if (!currentTool) return;

    const sameSub = TOOLS.filter((t) => t.url !== current && t.group === currentTool.group && t.sub === currentTool.sub);
    const sameGroup = TOOLS.filter((t) => t.url !== current && t.group === currentTool.group && t.sub !== currentTool.sub);
    const others = TOOLS.filter((t) => t.url !== current && t.group !== currentTool.group);
    const picks = [...sameSub, ...sameGroup, ...others].slice(0, 4);

    const section = document.createElement("section");
    section.className = "section related-section";
    section.innerHTML = `
      <div class="section-head">
        <h2>Похожие инструменты</h2>
        <p class="section-sub">Ещё больше бесплатных утилит в разделе «${escapeHtml(GROUPS.find((g) => g.id === currentTool.group)?.name || "")}» и других категориях.</p>
      </div>
      <div class="seo-links-grid">${picks.map((it, i) => renderToolCard(it, i)).join("")}</div>`;
    main.appendChild(section);
  }

  function renderFooter() {
    const footer = document.querySelector(".site-footer");
    if (!footer) return;
    const cols = GROUPS.map((g) => {
      const items = TOOLS.filter((t) => t.group === g.id).slice(0, 4);
      return `<div class="footer-col"><h4>${escapeHtml(g.name)}</h4>${items.map((it) => `<a href="${it.url}">${escapeHtml(it.title)}</a>`).join("")}</div>`;
    }).join("");

    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">${cols}</div>
        <div class="footer-bottom">
          <div class="footer-brand">
            <img src="favicon.svg" alt="" width="24" height="24">
            <span>ФайлБокс</span>
            <span class="footer-copy">© 2026 — 100% локальные утилиты без серверов и подписок</span>
          </div>
          <a href="index.html" class="footer-home-btn">Все инструменты →</a>
        </div>
      </div>`;
  }

  function initScrollEnhancements() {
    const header = document.querySelector(".site-header");
    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "scroll-top-btn";
    topBtn.setAttribute("aria-label", "Наверх");
    topBtn.innerHTML = iconSvg("arrowUp", 19);
    topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(topBtn);

    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      header?.classList.toggle("is-scrolled", y > 12);
      topBtn.classList.toggle("is-visible", y > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  applySavedTheme();

  function init() {
    recordRecent(getCurrentPage());
    renderHeader();
    renderBreadcrumbs();
    renderHomeCatalog();
    renderRelatedTools();
    renderFooter();
    initScrollEnhancements();
  }

  window.FileBoxCatalog = { GROUPS, TOOLS, openSearchModal, iconSvg };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
