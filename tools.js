/* ==========================================================================
   ФайлБокс — Unified Navigation, Catalog, Search & Related Tools (tools.js)
   Single source of truth for all groups, subgroups, search (Ctrl+K),
   desktop dropdowns, mobile accordion menu, recent tools, and footer.
   ========================================================================== */

(function () {
  "use strict";

  const GROUPS = [
    {
      id: "photo",
      name: "Фото",
      icon: "🖼️",
      subgroups: [
        { id: "compress", name: "Сжатие и размер" },
        { id: "convert", name: "Конвертация" },
        { id: "edit", name: "Обработка и защита" }
      ]
    },
    {
      id: "pdf",
      name: "PDF",
      icon: "📄",
      subgroups: [
        { id: "assemble", name: "Сборка и сканы" }
      ]
    },
    {
      id: "media",
      name: "Аудио и видео",
      icon: "🎧",
      subgroups: [
        { id: "audio", name: "Аудио" },
        { id: "video", name: "Видео" }
      ]
    },
    {
      id: "text",
      name: "Текст",
      icon: "✍️",
      subgroups: [
        { id: "analyze", name: "Анализ и очистка" },
        { id: "format", name: "Оформление и документы" }
      ]
    },
    {
      id: "codes",
      name: "Коды и генераторы",
      icon: "⚡",
      subgroups: [
        { id: "gen", name: "QR, пароли и ссылки" }
      ]
    },
    {
      id: "data",
      name: "Данные и расчёты",
      icon: "🧮",
      subgroups: [
        { id: "calc", name: "Форматы и калькуляторы" }
      ]
    }
  ];

  const TOOLS = [
    // PHOTO — Сжатие и размер
    {
      url: "szhatie-foto-gosuslugi.html",
      group: "photo",
      sub: "compress",
      icon: "🪪",
      title: "Сжать фото для Госуслуг",
      desc: "Автоподбор качества JPG до 500 КБ или 300 КБ для заявлений",
      badge: "Хит",
      keywords: "сжать сжатие фото госуслуги 500 кб 300 кб размер документа jpg"
    },
    {
      url: "szhatie-foto-200kb.html",
      group: "photo",
      sub: "compress",
      icon: "🗜️",
      title: "Сжать фото до 200 КБ",
      desc: "Автоматическое уменьшение веса для анкет, резюме и сайтов",
      badge: "≤ 200 КБ",
      keywords: "сжать фото до 200 кб 100 кб уменьшить вес онлайн"
    },
    {
      url: "foto-wb-ozon.html",
      group: "photo",
      sub: "compress",
      icon: "🛍️",
      title: "Размер фото для WB и Ozon",
      desc: "Пакетная подгонка карточек под 900×1200 и 1200×1600 (3:4)",
      badge: "3:4",
      keywords: "вайлдберриз озон wb ozon карточка товара размер 900 1200 обрезка zip"
    },
    {
      url: "obrezka-foto-telegram.html",
      group: "photo",
      sub: "compress",
      icon: "📐",
      title: "Размер для Telegram, VK, YouTube",
      desc: "Готовые пресеты 1080×1080, 1280×720 и Full HD 1920×1080",
      badge: "Соцсети",
      keywords: "размер фото телеграм telegram вк vk ютуб youtube превью аватарка обложка"
    },
    // PHOTO — Конвертация
    {
      url: "webp-v-jpg.html",
      group: "photo",
      sub: "convert",
      icon: "🔄",
      title: "WebP в JPG онлайн",
      desc: "Пакетный перевод WebP в совместимый JPG со скачиванием ZIP",
      badge: "ZIP",
      keywords: "webp в jpg конвертер вебп перевести картинку"
    },
    {
      url: "png-v-jpg.html",
      group: "photo",
      sub: "convert",
      icon: "🖼️",
      title: "PNG в JPG на белом фоне",
      desc: "Замена прозрачного фона на белый и уменьшение веса скриншотов",
      badge: "Конвертер",
      keywords: "png в jpg белый фон прозрачный скриншот конвертер"
    },
    {
      url: "favicon-generator.html",
      group: "photo",
      sub: "convert",
      icon: "✨",
      title: "Генератор Favicon",
      desc: "Набор иконок 16×16, 32×32, 180×180 и 512×512 PNG в одном ZIP",
      badge: "Для сайта",
      keywords: "favicon фавикон иконка сайта png zip генератор"
    },
    // PHOTO — Обработка и защита
    {
      url: "blur-foto.html",
      group: "photo",
      sub: "edit",
      icon: "🕵️",
      title: "Размытие части фото",
      desc: "Замазать лицо, номер машины или личные данные мышкой и пальцем",
      badge: "Новое",
      keywords: "размыть замазать скрыть цензура блюр blur лицо номер авто скриншот"
    },
    {
      url: "rotate-foto.html",
      group: "photo",
      sub: "edit",
      icon: "🔁",
      title: "Поворот и отражение фото",
      desc: "Повернуть на 90°/180° и отразить по горизонтали или вертикали",
      badge: "Пакетно",
      keywords: "повернуть отразить перевернуть фото 90 180 зеркально"
    },
    {
      url: "avito-watermark.html",
      group: "photo",
      sub: "edit",
      icon: "🛡️",
      title: "Водяной знак для Авито",
      desc: "Наложение полупрозрачной сетки текста сразу на всю пачку фото",
      badge: "Защита",
      keywords: "водяной знак авито avito защитить фото текст сеткой"
    },
    {
      url: "ochistka-exif.html",
      group: "photo",
      sub: "edit",
      icon: "🧹",
      title: "Удалить EXIF и геолокацию",
      desc: "Стирает GPS-координаты, модель телефона и дату съёмки",
      badge: "Приват",
      keywords: "удалить очистить exif gps геолокация метаданные дата телефон"
    },
    // PDF
    {
      url: "skany-v-pdf.html",
      group: "pdf",
      sub: "assemble",
      icon: "📄",
      title: "Фото и сканы в один PDF",
      desc: "Сборка страниц в аккуратный A4 с изменением порядка ↑ ↓",
      badge: "Хит",
      keywords: "фото в pdf пдф объединить сканы документ a4 а4"
    },
    {
      url: "pasport-na-liste-a4.html",
      group: "pdf",
      sub: "assemble",
      icon: "🧩",
      title: "Две стороны паспорта на A4",
      desc: "Разворот и прописка аккуратно на одном белом листе A4",
      badge: "A4",
      keywords: "паспорт на одном листе а4 a4 две стороны прописка склеить сканы"
    },
    // AUDIO & VIDEO
    {
      url: "audio-cutter.html",
      group: "media",
      sub: "audio",
      icon: "✂️",
      title: "Обрезать аудио онлайн",
      desc: "Вырезать фрагмент из MP3/WAV/OGG/M4A для рингтона или подкаста",
      badge: "Аудио",
      keywords: "обрезать аудио mp3 wav вырезать рингтон звук"
    },
    {
      url: "uskorit-audio.html",
      group: "media",
      sub: "audio",
      icon: "⏩",
      title: "Ускорить и усилить звук",
      desc: "Скорость 0.5×–2× и увеличение громкости тихих записей до 300%",
      badge: "Аудио",
      keywords: "ускорить замедлить усилить громкость аудио голосовое mp3 wav"
    },
    {
      url: "zvuk-iz-video.html",
      group: "media",
      sub: "video",
      icon: "🎵",
      title: "Извлечь звук из видео",
      desc: "Чистая WAV-дорожка из MP4, WebM или MOV без отправки в сеть",
      badge: "Видео",
      keywords: "извлечь вытащить звук аудио из видео mp4 webm mov wav"
    },
    {
      url: "skrinshot-iz-video.html",
      group: "media",
      sub: "video",
      icon: "🎬",
      title: "Кадр из видео в PNG/JPG",
      desc: "Стоп-кадр в оригинальном HD-разрешении без кнопок плеера",
      badge: "HD",
      keywords: "скриншот кадр стоп-кадр из видео png jpg превью обложка"
    },
    // TEXT
    {
      url: "schetchik-simvolov.html",
      group: "text",
      sub: "analyze",
      icon: "🔢",
      title: "Счётчик символов и слов",
      desc: "Знаки с пробелами и без, слова, абзацы и время чтения",
      badge: "Хит",
      keywords: "счетчик символов знаков слов текст количество время чтения seo"
    },
    {
      url: "registr-teksta.html",
      group: "text",
      sub: "analyze",
      icon: "Aa",
      title: "Регистр и очистка текста",
      desc: "Заглавные, строчные, убрать дубли строк, лишние пробелы и сортировка",
      badge: "Текст",
      keywords: "регистр текста заглавные строчные удалить дубликаты строки сортировка очистка"
    },
    {
      url: "translit.html",
      group: "text",
      sub: "format",
      icon: "🔤",
      title: "Транслитерация и ЧПУ",
      desc: "Кириллица ↔ латиница по ГОСТ и генератор красивых URL-адресов",
      badge: "URL",
      keywords: "транслитерация транслит чпу slug url латиница кириллица гост"
    },
    {
      url: "typograf.html",
      group: "text",
      sub: "format",
      icon: "«»",
      title: "Типограф онлайн",
      desc: "Автозамена кавычек на «ёлочки», дефисов на тире — и лишних пробелов",
      badge: "Текст",
      keywords: "типограф кавычки елочки тире пробелы оформление текста"
    },
    {
      url: "chislo-propisyu.html",
      group: "text",
      sub: "format",
      icon: "₽",
      title: "Сумма прописью",
      desc: "Цифры в текст для договоров, счетов и актов (рубли и копейки)",
      badge: "Бизнес",
      keywords: "число сумма прописью договор счет акт рубли копейки ндс"
    },
    // CODES & GENERATORS
    {
      url: "qr-generator.html",
      group: "codes",
      sub: "gen",
      icon: "📱",
      title: "Генератор QR-кодов",
      desc: "QR-код для ссылки, Wi-Fi, текста или телефона — скачать в PNG",
      badge: "Хит",
      keywords: "qr куар код генератор создать ссылка wifi png скачать"
    },
    {
      url: "password-generator.html",
      group: "codes",
      sub: "gen",
      icon: "🔑",
      title: "Генератор паролей",
      desc: "Криптостойкие пароли нужной длины с оценкой надёжности",
      badge: "Безопасно",
      keywords: "генератор паролей надежный пароль создать случайный"
    },
    {
      url: "utm-generator.html",
      group: "codes",
      sub: "gen",
      icon: "🔗",
      title: "Генератор UTM-меток",
      desc: "Быстрая сборка рекламных ссылок для Яндекс Директ, VK и Telegram",
      badge: "Маркетинг",
      keywords: "utm ютм метки генератор ссылка реклама директ телеграм вк"
    },
    // DATA & CALC
    {
      url: "json-formatter.html",
      group: "data",
      sub: "calc",
      icon: "{ }",
      title: "JSON форматтер и CSV",
      desc: "Форматирование, проверка ошибок и выгрузка массива JSON в CSV",
      badge: "Dev",
      keywords: "json джейсон форматтер валидатор csv excel таблица минификация"
    },
    {
      url: "nds-calculator.html",
      group: "data",
      sub: "calc",
      icon: "%",
      title: "Калькулятор НДС и процентов",
      desc: "Начислить/выделить НДС (5%, 7%, 10%, 20%), скидки и наценка",
      badge: "Расчёт",
      keywords: "ндс калькулятор процентов скидка наценка маржа выделить начислить"
    }
  ];

  const RECENT_KEY = "filebox_recent_tools_v1";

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
    } catch {
      return [];
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ------------------------------------------------------------------------
     Header & Mobile Accordion Drawer (auto-injected into any .site-header)
     ------------------------------------------------------------------------ */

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
                    <span class="dd-item-icon">${it.icon}</span>
                    <span class="dd-item-text">
                      <strong>${escapeHtml(it.title)}</strong>
                      <span>${escapeHtml(it.desc)}</span>
                    </span>
                  </a>`
                )
                .join("")}
            </div>
          `;
        })
        .join("");

      return `
        <div class="nav-dd ${items.length > 6 ? "nav-dd-wide" : ""}">
          <button type="button" class="nav-dd-trigger ${isCurrentGroup ? "active-link" : ""}" aria-expanded="false">
            <span>${escapeHtml(g.name)}</span>
            <span class="nav-caret" aria-hidden="true">▾</span>
          </button>
          <div class="nav-dd-panel" role="menu">
            ${menuContent}
          </div>
        </div>
      `;
    }).join("");

    const mobileAccordion = GROUPS.map((g) => {
      const items = TOOLS.filter((t) => t.group === g.id);
      const isOpen = currentTool && currentTool.group === g.id;
      return `
        <details class="mob-acc" ${isOpen ? "open" : ""}>
          <summary><span>${g.icon} ${escapeHtml(g.name)}</span><span class="mob-count">${items.length}</span></summary>
          <div class="mob-acc-body">
            ${items
              .map(
                (it) => `
                <a href="${it.url}" class="${it.url === current ? "is-current" : ""}">
                  <span>${it.icon} ${escapeHtml(it.title)}</span>
                  <span>→</span>
                </a>`
              )
              .join("")}
          </div>
        </details>
      `;
    }).join("");

    header.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand" aria-label="ФайлБокс — на главную">
          <img src="favicon.svg" alt="" class="brand-mark" width="36" height="36">
          <span class="brand-word">Файл<span class="brand-accent">Бокс</span></span>
        </a>
        <nav class="header-nav" aria-label="Категории инструментов">
          ${desktopNav}
        </nav>
        <div class="header-right">
          <button type="button" id="openSearchBtn" class="search-trigger" aria-label="Поиск инструмента">
            <span aria-hidden="true">🔍</span>
            <span class="search-trigger-label">Поиск</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button type="button" id="menuToggle" class="menu-toggle" aria-label="Открыть меню" aria-expanded="false">☰</button>
        </div>
      </div>
      <div id="mobileMenu" class="mobile-menu" aria-label="Мобильное меню">
        <button type="button" id="mobileSearchBtn" class="mob-search-btn">🔍 Найти инструмент...</button>
        <a href="index.html" class="mob-home-link ${current === "index.html" ? "is-current" : ""}">
          <span>🏠 Все инструменты (${TOOLS.length})</span><span>→</span>
        </a>
        ${mobileAccordion}
      </div>
    `;

    // Dropdown open/close handlers
    const dds = Array.from(header.querySelectorAll(".nav-dd"));
    const closeAll = () => {
      dds.forEach((d) => {
        d.classList.remove("open");
        d.querySelector(".nav-dd-trigger")?.setAttribute("aria-expanded", "false");
      });
    };

    dds.forEach((dd) => {
      const btn = dd.querySelector(".nav-dd-trigger");
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasOpen = dd.classList.contains("open");
        closeAll();
        if (!wasOpen) {
          dd.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-dd")) closeAll();
    });

    // Mobile drawer
    const menuBtn = header.querySelector("#menuToggle");
    const mobileMenu = header.querySelector("#mobileMenu");
    menuBtn?.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? "✕" : "☰";
      document.body.classList.toggle("menu-locked", open);
    });

    // Search triggers
    header.querySelector("#openSearchBtn")?.addEventListener("click", openSearchModal);
    header.querySelector("#mobileSearchBtn")?.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      menuBtn.textContent = "☰";
      document.body.classList.remove("menu-locked");
      openSearchModal();
    });
  }

  /* ------------------------------------------------------------------------
     Global Quick Search Modal (Ctrl+K / /)
     ------------------------------------------------------------------------ */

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
          <span aria-hidden="true">🔍</span>
          <input type="search" id="modalSearchInput" class="search-modal-input" placeholder="Например: сжать, паспорт, qr, звук, ндс, json..." autocomplete="off">
          <button type="button" class="btn btn-secondary btn-sm" data-close>Esc</button>
        </div>
        <div id="modalSearchResults" class="search-modal-results"></div>
      </div>
    `;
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
    return TOOLS.filter((t) => {
      const hay = `${t.title} ${t.desc} ${t.keywords} ${t.badge}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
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
            <span class="search-res-icon">${it.icon}</span>
            <span class="search-res-body">
              <strong>${escapeHtml(it.title)}</strong>
              <span>${escapeHtml(it.desc)}</span>
            </span>
            <span class="search-res-cat">${grp ? escapeHtml(grp.name) : ""}</span>
          </a>
        `;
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

  function closeSearchModal() {
    modalEl?.classList.add("hidden");
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearchModal();
    } else if (e.key === "Escape") {
      closeSearchModal();
      document.querySelectorAll(".nav-dd.open").forEach((d) => d.classList.remove("open"));
    }
  });

  /* ------------------------------------------------------------------------
     Homepage Catalog (with Category Filter + Subgroups + Search + Recent)
     ------------------------------------------------------------------------ */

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
          ? `
          <div class="recent-bar">
            <span class="recent-label">Недавние:</span>
            ${recent
              .slice(0, 4)
              .map((t) => `<a href="${t.url}" class="recent-chip">${t.icon} ${escapeHtml(t.title)}</a>`)
              .join("")}
          </div>`
          : "";

      let bodyHtml = "";
      if (!filtered.length) {
        bodyHtml = `<div class="catalog-empty">По запросу «${escapeHtml(query)}» ничего не найдено.</div>`;
      } else {
        const groupsToShow = GROUPS.filter((g) => activeGroup === "all" || g.id === activeGroup);
        bodyHtml = groupsToShow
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
                    <div class="seo-links-grid">
                      ${sItems
                        .map(
                          (it, idx) => `
                          <a href="${it.url}" class="seo-link-card">
                            <div class="card-top-row">
                              <span class="card-emoji" aria-hidden="true">${it.icon}</span>
                              <span class="seo-card-badge ${idx % 2 === 1 ? "teal" : ""}">${escapeHtml(it.badge)}</span>
                            </div>
                            <strong>${escapeHtml(it.title)}</strong>
                            <span class="desc">${escapeHtml(it.desc)}</span>
                            <span class="seo-card-arrow">Открыть →</span>
                          </a>`
                        )
                        .join("")}
                    </div>
                  </div>
                `;
              })
              .join("");

            return `
              <div class="catalog-group">
                <div class="catalog-group-head">
                  <h2>${g.icon} ${escapeHtml(g.name)}</h2>
                  <span class="catalog-count">${gItems.length}</span>
                </div>
                ${subsHtml}
              </div>
            `;
          })
          .join("");
      }

      root.querySelector("#catalogDynamic").innerHTML = recentHtml + bodyHtml;
    };

    root.innerHTML = `
      <div class="catalog-toolbar">
        <div class="catalog-search-box">
          <span aria-hidden="true">🔍</span>
          <input type="search" id="catalogSearchInput" placeholder="Найти среди ${TOOLS.length} инструментов (например: паспорт, qr, звук, ндс)..." aria-label="Поиск по каталогу">
        </div>
        <div class="catalog-filters" role="tablist" aria-label="Фильтр по категориям">
          <button type="button" class="chip active" data-cat="all">Все (${TOOLS.length})</button>
          ${GROUPS.map((g) => {
            const c = TOOLS.filter((t) => t.group === g.id).length;
            return `<button type="button" class="chip" data-cat="${g.id}">${g.icon} ${escapeHtml(g.name)} (${c})</button>`;
          }).join("")}
        </div>
      </div>
      <div id="catalogDynamic"></div>
    `;

    root.querySelector("#catalogSearchInput").addEventListener("input", (e) => {
      query = e.target.value;
      draw();
    });

    root.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGroup = btn.dataset.cat;
        root.querySelectorAll("[data-cat]").forEach((b) => b.classList.toggle("active", b === btn));
        draw();
      });
    });

    draw();
  }

  /* ------------------------------------------------------------------------
     Related Tools (auto-injected on every individual tool page)
     ------------------------------------------------------------------------ */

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
      <div class="seo-links-grid">
        ${picks
          .map(
            (it, idx) => `
            <a href="${it.url}" class="seo-link-card">
              <div class="card-top-row">
                <span class="card-emoji" aria-hidden="true">${it.icon}</span>
                <span class="seo-card-badge ${idx % 2 === 1 ? "teal" : ""}">${escapeHtml(it.badge)}</span>
              </div>
              <strong>${escapeHtml(it.title)}</strong>
              <span class="desc">${escapeHtml(it.desc)}</span>
              <span class="seo-card-arrow">Открыть →</span>
            </a>`
          )
          .join("")}
      </div>
    `;
    main.appendChild(section);
  }

  /* ------------------------------------------------------------------------
     Consistent Grouped Footer
     ------------------------------------------------------------------------ */

  function renderFooter() {
    const footer = document.querySelector(".site-footer");
    if (!footer) return;
    const cols = GROUPS.map((g) => {
      const items = TOOLS.filter((t) => t.group === g.id).slice(0, 4);
      return `
        <div class="footer-col">
          <h4>${escapeHtml(g.name)}</h4>
          ${items.map((it) => `<a href="${it.url}">${escapeHtml(it.title)}</a>`).join("")}
        </div>
      `;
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
          <a href="index.html" class="footer-home-btn">Все ${TOOLS.length} инструментов →</a>
        </div>
      </div>
    `;
  }

  function init() {
    recordRecent(getCurrentPage());
    renderHeader();
    renderHomeCatalog();
    renderRelatedTools();
    renderFooter();
  }

  window.FileBoxCatalog = { GROUPS, TOOLS, openSearchModal };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
