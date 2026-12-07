// Общие утилиты интерфейса, векторные иконки (Lucide, stroke 1.6) и графика 4 тематических карточек
(function () {
  const ICON_PATHS = {
    monitor:
      '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    sliders:
      '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    printer:
      '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    home:
      '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    images:
      '<path d="M18 22H4a2 2 0 0 1-2-2V6"/><path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"/><circle cx="12" cy="8" r="2"/><rect width="16" height="16" x="6" y="2" rx="2"/>',
    cards:
      '<rect x="4" y="5" width="10" height="14" rx="2" transform="rotate(-9 9 12)"/><rect x="10" y="5" width="10" height="14" rx="2" transform="rotate(8 15 12)"/><path d="M15 10.2 16.4 12 15 13.8 13.6 12Z" fill="currentColor" stroke="none"/>',
    grid:
      '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>',
    tile:
      '<rect width="16" height="16" x="4" y="4" rx="3.2"/>',
    table:
      '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
    message:
      '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    bubbleDots:
      '<path d="M6.5 18.5 3.5 20.5l.8-3.4A8 8 0 1 1 20 12a8 8 0 0 1-13.5 6.5Z"/><circle cx="9.2" cy="11.6" r="0.9" fill="currentColor" stroke="none"/><circle cx="12.2" cy="11.6" r="0.9" fill="currentColor" stroke="none"/><circle cx="15.2" cy="11.6" r="0.9" fill="currentColor" stroke="none"/>',
    trophy:
      '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    volume2:
      '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
    volumeX:
      '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
    maximize:
      '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/>',
    minimize:
      '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/>',
    arrowRight:
      '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowLeft:
      '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    arrowUp:
      '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    arrowDown:
      '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    arrowLeftRight:
      '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    check:
      '<path d="M20 6 9 17l-5-5"/>',
    x:
      '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    eye:
      '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    eyeOff:
      '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
    lightbulb:
      '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    eraser:
      '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    rotateCcw:
      '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    play:
      '<polygon points="6 3 20 12 6 21 6 3"/>',
    pause:
      '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    plus:
      '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus:
      '<path d="M5 12h14"/>',
    shuffle:
      '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
    edit:
      '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
    trash:
      '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    upload:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    download:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    megaphone:
      '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    music:
      '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    users:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    save:
      '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
    zoomIn:
      '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
    skipForward:
      '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
    undo:
      '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    clock:
      '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    externalLink:
      '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    database:
      '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    image:
      '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    award:
      '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
    alertCircle:
      '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'
  };

  // Единый реестр 4 карточных миров (основа дизайна всех страниц и вкладок)
  const ROUND_THEMES = {
    round1: {
      index: "01",
      title: "4 Pics 1 Word",
      desc: "Найдите общее английское слово по четырём картинкам и числу букв.",
      sealFill: "#9fe4ff",
      sealStroke: "#112f72",
      accent: "#2154c9",
      accentLight: "#9fe4ff",
      icon: "images"
    },
    round2: {
      index: "02",
      title: "Lucky 9 Cards",
      desc: "Откройте карточку с вопросом, бонусом или блиц-заданием.",
      sealFill: "#e5f596",
      sealStroke: "#124722",
      accent: "#1f783d",
      accentLight: "#e5f596",
      icon: "cards"
    },
    round3: {
      index: "03",
      title: "Jeopardy Quiz",
      desc: "Выберите тему и вопрос стоимостью от 100 до 400 баллов.",
      sealFill: "#fbd479",
      sealStroke: "#5e1c0c",
      accent: "#bf4622",
      accentLight: "#fbd479",
      icon: "tile"
    },
    round4: {
      index: "04",
      title: "Explain the Word",
      desc: "Объясните слово игроку, который сидит спиной к доске.",
      sealFill: "#ebb7fc",
      sealStroke: "#411363",
      accent: "#7e36b3",
      accentLight: "#ebb7fc",
      icon: "bubbleDots"
    },
    podium: {
      index: "★",
      title: "Итоги игры",
      desc: "Финальный пьедестал команд",
      sealFill: "#fbd479",
      sealStroke: "#5e3609",
      accent: "#b56a12",
      accentLight: "#fbd479",
      icon: "trophy"
    }
  };

  // Генерирует точный 16-лучевой зубчатый медальон (starburst seal), как на эталонных карточках
  function buildStarburstPoints(points = 16, outerR = 47, innerR = 37, cx = 50, cy = 50) {
    const coords = [];
    const total = points * 2;
    for (let i = 0; i < total; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
      const x = (cx + Math.cos(angle) * r).toFixed(2);
      const y = (cy + Math.sin(angle) * r).toFixed(2);
      coords.push(`${x},${y}`);
    }
    return coords.join(" ");
  }

  const STARBURST_16 = buildStarburstPoints(16, 47, 37.5, 50, 50);

  // Специальные крупноформатные векторные иконки внутри зубчатого медальона карточек
  const SEAL_ICONS = {
    round1: `
      <g stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <rect x="29" y="39" width="24" height="19" rx="2.5" transform="rotate(-11 41 48.5)" fill="rgba(255,255,255,0.28)"/>
        <rect x="44" y="34" width="26" height="21" rx="2.5" transform="rotate(6 57 44.5)" fill="rgba(255,255,255,0.45)"/>
        <circle cx="51.5" cy="41.2" r="2.1" fill="currentColor" stroke="none"/>
        <path d="M45.5 51.5 52.8 45.2 57.5 49.4 61.8 46.2 67.5 52.2"/>
      </g>
    `,
    round2: `
      <g stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <rect x="36" y="36" width="17" height="24" rx="2.6" transform="rotate(-14 44.5 48)" fill="rgba(255,255,255,0.28)"/>
        <rect x="47" y="36" width="17" height="24" rx="2.6" transform="rotate(10 55.5 48)" fill="rgba(255,255,255,0.45)"/>
        <path d="M55.5 44.2 58.6 48.2 55.5 52.2 52.4 48.2Z" fill="currentColor" stroke="none"/>
      </g>
    `,
    round3: `
      <g stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <rect x="37" y="37" width="26" height="26" rx="5.5" fill="rgba(255,255,255,0.3)"/>
      </g>
    `,
    round4: `
      <g stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M35 44c0-5 4.2-8.5 15-8.5s15 3.5 15 8.5v5.5c0 5-4.2 8.5-15 8.5-2.2 0-4.3-.2-6.1-.5L36.5 62l1.6-5.4C36.1 54.8 35 52.4 35 49.5Z" fill="rgba(255,255,255,0.32)"/>
        <circle cx="43.5" cy="46.8" r="1.9" fill="currentColor" stroke="none"/>
        <circle cx="50" cy="46.8" r="1.9" fill="currentColor" stroke="none"/>
        <circle cx="56.5" cy="46.8" r="1.9" fill="currentColor" stroke="none"/>
      </g>
    `,
    podium: `
      <g stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M40 37h20v11a10 10 0 0 1-20 0V37Z" fill="rgba(255,255,255,0.34)"/>
        <path d="M40 41h-4.5a3.5 3.5 0 0 0 0 7H40"/>
        <path d="M60 41h4.5a3.5 3.5 0 0 1 0 7H60"/>
        <path d="M50 58v6"/>
        <path d="M42 64h16"/>
      </g>
    `
  };

  function starburstSeal(roundKey, size = 76, cls = "") {
    const t = ROUND_THEMES[roundKey] || ROUND_THEMES.round1;
    const innerIcon = SEAL_ICONS[roundKey] || SEAL_ICONS.round1;
    const classAttr = cls ? ` class="starburst-seal ${cls}"` : ' class="starburst-seal"';
    return `
      <svg${classAttr} width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" style="color:${t.sealStroke}">
        <polygon points="${STARBURST_16}" fill="${t.sealFill}" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" stroke-linejoin="round"/>
        ${innerIcon}
      </svg>
    `;
  }

  // Чёткий геометрический фасетный фон-солнце (low-poly crystal rays) + деликатные искры
  function facetBg(variant = 0, includeSparkles = true) {
    // Разные лёгкие углы преломления для каждой из 4 карточек, чтобы они читались как живые грани
    const shift = (variant % 4) * 9 - 12;
    const cx = 130 + shift;
    const cy = 92;
    const sparkles = includeSparkles
      ? `
        <g fill="rgba(255,255,255,0.78)">
          <path d="M204 54l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z"/>
          <path d="M56 122l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2Z" opacity="0.72"/>
          <path d="M214 146l1 2.7 2.7 1-2.7 1-1 2.7-1-2.7-2.7-1 2.7-1Z" opacity="0.58"/>
        </g>
      `
      : "";

    return `
      <svg class="card-facets" viewBox="0 0 260 280" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="${cx},${cy} 0,0 92,0" fill="rgba(255,255,255,0.13)"/>
        <polygon points="${cx},${cy} 92,0 176,0" fill="rgba(0,0,0,0.06)"/>
        <polygon points="${cx},${cy} 176,0 260,0" fill="rgba(255,255,255,0.16)"/>
        <polygon points="${cx},${cy} 260,0 260,104" fill="rgba(255,255,255,0.06)"/>
        <polygon points="${cx},${cy} 260,104 260,214" fill="rgba(0,0,0,0.14)"/>
        <polygon points="${cx},${cy} 260,214 260,280 184,280" fill="rgba(0,0,0,0.22)"/>
        <polygon points="${cx},${cy} 184,280 76,280" fill="rgba(0,0,0,0.10)"/>
        <polygon points="${cx},${cy} 76,280 0,280 0,196" fill="rgba(0,0,0,0.19)"/>
        <polygon points="${cx},${cy} 0,196 0,94" fill="rgba(255,255,255,0.07)"/>
        <polygon points="${cx},${cy} 0,94 0,0" fill="rgba(0,0,0,0.09)"/>
        <polygon points="0,0 260,0 260,72 0,118" fill="rgba(255,255,255,0.07)"/>
        <polygon points="0,196 260,152 260,280 0,280" fill="rgba(0,0,0,0.11)"/>
        ${sparkles}
      </svg>
    `;
  }

  function icon(name, size = 16, cls = "") {
    const body = ICON_PATHS[name] || "";
    const classAttr = cls ? ` class="ui-icon ${cls}"` : ' class="ui-icon"';
    return `<svg${classAttr} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  // Фирменная 4-карточная эмблема продукта (4 цветных мини-карточки)
  function brandMark(size = 20) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="8.5" height="8.5" rx="2.2" fill="#2559cf"/>
      <rect x="13" y="2.5" width="8.5" height="8.5" rx="2.2" fill="#237e42"/>
      <rect x="2.5" y="13" width="8.5" height="8.5" rx="2.2" fill="#c34b25"/>
      <rect x="13" y="13" width="8.5" height="8.5" rx="2.2" fill="#843bb8"/>
    </svg>`;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Убирает декоративные эмодзи и лишние восклицательные знаки из меток интерфейса и бейджей
  function cleanLabel(str) {
    if (!str) return "";
    return String(str)
      .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")
      .replace(/\s+/g, " ")
      .replace(/!+$/g, "")
      .trim();
  }

  // Извлекает текстовую подпись из старого data:image/svg+xml fallback-изображения
  function extractFallbackLabel(fallbackUrl, index) {
    if (typeof fallbackUrl === "string" && fallbackUrl.startsWith("data:image/svg+xml")) {
      try {
        const decoded = decodeURIComponent(fallbackUrl.replace(/^data:image\/svg\+xml[^,]*,/, ""));
        const matches = [...decoded.matchAll(/<text[^>]*>([^<]+)<\/text>/g)];
        for (let i = matches.length - 1; i >= 0; i--) {
          const text = cleanLabel(matches[i][1]);
          if (text) return text;
        }
      } catch (_) {}
    }
    return `Clue ${String(index + 1).padStart(2, "0")}`;
  }

  function formatIndex(idx) {
    return String(idx + 1).padStart(2, "0");
  }

  window.UIKit = {
    icon,
    brandMark,
    starburstSeal,
    facetBg,
    ROUND_THEMES,
    escapeHtml,
    cleanLabel,
    extractFallbackLabel,
    formatIndex
  };
})();
