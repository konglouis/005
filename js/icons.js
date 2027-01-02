window.__CCNA_START_ICONS__ = function () {
/* =====================================================================
   APPLE MONOCHROME ICON LAYER (SF-Symbols-inspired 1.8px stroke SVGs)
   Replaces decorative emojis in UI chrome with crisp monochrome line
   icons while keeping study content, CLI code, and the 🔥 streak intact.
   ===================================================================== */
(function () {
  "use strict";

  function svg(body) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  var ICONS = {
    layers:      svg('<path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>'),
    target:      svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>'),
    bookClosed:  svg('<path d="M5.5 4.5A2 2 0 0 1 7.5 2.5H19v17H7.5a2 2 0 0 0-2 2v-17Z"/><path d="M5.5 19.5A2 2 0 0 0 7.5 21.5H19"/><path d="M9.5 7h5.5"/>'),
    bookOpen:    svg('<path d="M2.5 5.5a2 2 0 0 1 2-2h5A2.5 2.5 0 0 1 12 6v14a2 2 0 0 0-2-2H4.5a2 2 0 0 1-2-2V5.5Z"/><path d="M21.5 5.5a2 2 0 0 0-2-2h-5A2.5 2.5 0 0 0 12 6v14a2 2 0 0 1 2-2h5.5a2 2 0 0 0 2-2V5.5Z"/>'),
    timer:       svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9.5 2.5h5"/><path d="M12 2.5V5"/>'),
    examShield:  svg('<path d="M12 2.8 4.8 6v5.6c0 5 3.1 8.8 7.2 10 4.1-1.2 7.2-5 7.2-10V6L12 2.8Z"/><path d="m9 12.2 2.1 2.1 4.2-4.4"/>'),
    clipboard:   svg('<rect x="8.5" y="2.5" width="7" height="3.5" rx="1.2"/><path d="M8.5 4.2H6.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-13a2 2 0 0 0-2-2h-2"/><path d="M9 11h6"/><path d="M9 15h4.5"/>'),
    search:      svg('<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>'),
    star:        svg('<path d="m12 3.3 2.6 5.3 5.9.85-4.25 4.15 1 5.85L12 16.7l-5.25 2.75 1-5.85L3.5 9.45l5.9-.85L12 3.3Z"/>'),
    starFill:    svg('<path fill="currentColor" stroke="currentColor" stroke-width="1.2" d="m12 3.3 2.6 5.3 5.9.85-4.25 4.15 1 5.85L12 16.7l-5.25 2.75 1-5.85L3.5 9.45l5.9-.85L12 3.3Z"/>'),
    sparkles:    svg('<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="m18.5 16 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>'),
    gear:        svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>'),
    dict:        svg('<path d="M5 4.5A2 2 0 0 1 7 2.5h11.5v17H7a2 2 0 0 0-2 2v-17Z"/><path d="M5 19.5A2 2 0 0 0 7 21.5h11.5"/><path d="M9.5 14 12 7.5 14.5 14"/><path d="M10.3 12h3.4"/>'),
    bolt:        svg('<path d="M13 2.5 5.5 13h5.5l-1 8.5L18.5 11H13V2.5Z"/>'),
    flame:       svg('<path d="M12 3c.5 3.2-2 4.8-2 7.5a2.5 2.5 0 0 0 5 0c0-1.4-.6-2.5-1.2-3.5 2.8 1.2 4.7 4 4.7 7.2a6.5 6.5 0 1 1-13 0c0-3.8 2.7-7.4 6.5-11.2Z"/>'),
    upload:      svg('<path d="M12 15V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 16.5v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
    download:    svg('<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4 16.5v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
    pulse:       svg('<path d="M3 12h3.5l2.3-5.5 4.2 11 2.5-5.5H21"/>'),
    pin:         svg('<path d="M9 3.5h6l-1 5.5 3 2.5V13H7v-1.5l3-2.5-1-5.5Z"/><path d="M12 13v7.5"/>'),
    shuffle:     svg('<path d="M16 4h4v4"/><path d="M4 19 20 4"/><path d="M20 16v4h-4"/><path d="m14.5 14.5 5.5 5.5"/><path d="m4 5 5.5 5.5"/>'),
    dice:        svg('<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>'),
    iphone:      svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 5.5h3"/>'),
    laptop:      svg('<rect x="4" y="4.5" width="16" height="11" rx="1.8"/><path d="M2 18.5h20"/>'),
    compass:     svg('<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>'),
    grid:        svg('<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>'),
    pencil:      svg('<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7.5 18.5 3 20l1.5-4.5L16.5 3.5Z"/>'),
    terminal:    svg('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7.5 9.5 3 2.5-3 2.5"/><path d="M12.5 14.5h4"/>'),
    photo:       svg('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15.5-5-5L6 19.5"/>'),
    play:        svg('<polygon points="6.5 4.5 19 12 6.5 19.5 6.5 4.5"/>'),
    speaker:     svg('<polygon points="11 5 6 9 3 9 3 15 6 15 11 19 11 5"/><path d="M15 9a4.5 4.5 0 0 1 0 6"/><path d="M17.8 6.5a8 8 0 0 1 0 11"/>'),
    note:        svg('<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M17.5 3.5a1.9 1.9 0 0 1 2.7 2.7L12 14.4l-3.4.8.8-3.4 8.1-8.3Z"/>'),
    cards:       svg('<rect x="6.5" y="3" width="13" height="16" rx="2.2"/><path d="M4.5 7v11.5A2.5 2.5 0 0 0 7 21h10"/>'),
    checkCircle: svg('<circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>'),
    xCircle:     svg('<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>'),
    warn:        svg('<path d="M10.3 4.2 2.9 17.5a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5v4"/><circle cx="12" cy="16.8" r="0.9" fill="currentColor" stroke="none"/>'),
    alertCircle: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5"/><circle cx="12" cy="16" r="0.9" fill="currentColor" stroke="none"/>'),
    trophy:      svg('<path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4.5a2 2 0 0 0 0 4H7"/><path d="M17 6h2.5a2 2 0 0 1 0 4H17"/><path d="M12 14v5"/><path d="M8.5 19h7"/>'),
    globe:       svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>'),
    bulb:        svg('<path d="M9 18h6"/><path d="M10 21h4"/><path d="M8.5 14.5a5.8 5.8 0 1 1 7 0c-.6.6-1 1.4-1 2.2V17h-5v-.3c0-.8-.4-1.6-1-2.2Z"/>'),
    calendar:    svg('<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M8 2.5v4"/><path d="M16 2.5v4"/><path d="M3.5 9.5h17"/>'),
    grad:        svg('<path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z"/><path d="M6.5 11.5v5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-5"/><path d="M21.5 9.5v6"/>'),
    doc:         svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5"/><path d="M9 13h6"/><path d="M9 16.5h4"/>'),
    chart:       svg('<path d="M4 19.5h16"/><path d="M7.5 16v-5"/><path d="M12 16V7"/><path d="M16.5 16v-8"/>'),
    trash:       svg('<path d="M4.5 6.5h15"/><path d="M9.5 6.5V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/><path d="M6.5 6.5 7.3 19a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8l.8-12.5"/>'),
    cloud:       svg('<path d="M6.5 18.5h11a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7.2 9a4.5 4.5 0 0 0-.7 9.5Z"/>'),
    help:        svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.8c0 1.7-2.3 2.2-2.3 3.5"/><circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none"/>'),
    cw:          svg('<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>'),
    ccw:         svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
    undo:        svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    folder:      svg('<path d="M3 6.5A2 2 0 0 1 5 4.5h4.2l2 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11Z"/>'),
    flag:        svg('<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>'),
    link:        svg('<path d="M10 13a5 5 0 0 0 7.1 0l2.1-2.1a5 5 0 0 0-7.1-7.1L10.8 5"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.1 2.1a5 5 0 0 0 7.1 7.1L13.2 19"/>'),
    save:        svg('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3h9.6a1.5 1.5 0 0 1 1.06.44l2.4 2.4a1.5 1.5 0 0 1 .44 1.06V19.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 5 19.5v-15Z"/><path d="M8.5 3v5.5h7V3"/><path d="M8.5 21v-6.5h7V21"/>')
  };

  var MAP = {
    "📚": ["layers"],
    "🎯": ["target", "ctx-exam"],
    "📘": ["bookClosed", "ctx-jeremy"],
    "📖": ["bookOpen"],
    "⏱":  ["timer"],
    "⏱️": ["timer"],
    "🕒": ["timer"],
    "⏳": ["timer"],
    "📋": ["clipboard"],
    "🔍": ["search"],
    "☆":  ["star"],
    "★":  ["starFill", "i-star"],
    "⭐": ["starFill", "i-star"],
    "✨": ["sparkles"],
    "⚙":  ["gear"],
    "⚙️": ["gear"],
    "🔤": ["dict"],
    "⚡": ["bolt"],
    "🔥": ["flame"],
    "⬆":  ["upload"],
    "⬆️": ["upload"],
    "📤": ["upload"],
    "⬇":  ["download"],
    "⬇️": ["download"],
    "📥": ["download"],
    "🩺": ["pulse"],
    "📌": ["pin"],
    "📍": ["pin"],
    "🔀": ["shuffle"],
    "🎲": ["dice"],
    "📱": ["iphone"],
    "💻": ["laptop"],
    "🧭": ["compass"],
    "🧩": ["grid"],
    "✏️": ["pencil"],
    "✏":  ["pencil"],
    "✍️": ["pencil"],
    "🧪": ["terminal"],
    "🖼️": ["photo"],
    "🖼": ["photo"],
    "🚀": ["play"],
    "🔊": ["speaker"],
    "📝": ["note"],
    "🃏": ["cards"],
    "✅": ["checkCircle", "i-ok"],
    "❌": ["xCircle", "i-bad"],
    "⚠️": ["warn", "i-warn"],
    "⚠":  ["warn", "i-warn"],
    "🚨": ["warn", "i-warn"],
    "🎉": ["trophy"],
    "🏆": ["trophy"],
    "🌟": ["sparkles"],
    "💯": ["trophy"],
    "🌐": ["globe"],
    "💡": ["bulb"],
    "📅": ["calendar"],
    "📆": ["calendar"],
    "🎓": ["grad"],
    "💾": ["save"],
    "📄": ["doc"],
    "🧠": ["sparkles"],
    "📊": ["chart"],
    "📈": ["chart"],
    "🗑": ["trash"],
    "🗑️": ["trash"],
    "☁️": ["cloud"],
    "☁":  ["cloud"],
    "😕": ["help"],
    "🗂": ["folder"],
    "🗂️": ["folder"],
    "🌲": ["layers"],
    "🏁": ["flag"],
    "🚩": ["flag"],
    "🏳": ["flag"],
    "🔗": ["link"],
    "🔄": ["cw"],
    "↻":  ["cw"],
    "↺":  ["ccw"],
    "↩":  ["undo"]
  };

  var DOTS = {
    "🔴": "var(--red-solid)",
    "🟠": "var(--amber-solid)",
    "🟡": "#FFCC00",
    "⚫": "var(--muted)"
  };

  var KEYS = Object.keys(MAP).concat(Object.keys(DOTS)).sort(function (a, b) { return b.length - a.length; });
  var ESC = KEYS.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
  var RE = new RegExp("(" + ESC.join("|") + ")", "g");

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, PRE: 1, CODE: 1, SVG: 1, PATH: 1, CIRCLE: 1, RECT: 1, POLYGON: 1, LINE: 1, TEXT: 1, TSPAN: 1, G: 1, DEFS: 1, MARKER: 1 };
  var SKIP_SEL = "svg, .cv-svg, .cv-svg-wrap, #cvSvgLightbox, .ic, [data-ctx], .q-title, .ch-en, .zh-drawer, .sol-zh-drawer, .core-en-text, .core-zh-block, " +
                 ".bd-reason-en, .bd-reason-zh, .fc-answer-body, .fc-answer-zh, .trap-zh-sub, .vc-word, .vc-zh, " +
                 ".vc-quote, .sfb-word, .sfb-zh-preview, .ai-prompt-pre, .exhibit-ocr-pre, .cli-pre, .sim-topo-pre";

  function shouldSkip(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.namespaceURI === "http://www.w3.org/2000/svg") return true;
    var tag = String(el.tagName || "").toUpperCase();
    if (SKIP_TAGS[tag]) return true;
    if (el.closest && el.closest(SKIP_SEL)) return true;
    return false;
  }

  function resolveCls(spec, parent, fullText, afterIdx) {
    var cls = "ic";
    var tag = spec[1] || "";
    if (!tag) return cls;
    if (tag === "ctx-exam") {
      var tail = fullText.slice(afterIdx, afterIdx + 14);
      var isExamRef = /考古|紫色|CCNA/.test(tail) ||
        (parent && parent.closest && parent.closest('.src-pill.exam, [data-lib="EXAM"], .sb-lib-divider.exam, .decks-lib-banner.exam, [data-bflt="SRC_EXAM"]'));
      if (isExamRef) cls += " i-exam";
    } else if (tag === "ctx-jeremy") {
      var tailJ = fullText.slice(afterIdx, afterIdx + 14);
      var isJerRef = /Jeremy|藍色/i.test(tailJ) ||
        (parent && parent.closest && parent.closest('.src-pill.jeremy, [data-lib="JEREMY"], .sb-lib-divider.jeremy, .decks-lib-banner.jeremy, [data-bflt="SRC_JEREMY"]'));
      if (isJerRef) cls += " i-jeremy";
    } else if (tag === "i-star") {
      var inPlainBtn = parent && parent.closest && parent.closest(".smart-ico, .sfb-btn, #vmTitle");
      if (!inPlainBtn) cls += " i-star";
    } else {
      cls += " " + tag;
    }
    return cls;
  }

  function upgradeTextNode(node) {
    var txt = node.nodeValue;
    if (!txt) return;
    var parent = node.parentElement;
    if (!parent || shouldSkip(parent)) return;

    // Native <option> cannot contain SVG elements; strip decorative emojis cleanly instead.
    if (parent.tagName === "OPTION") {
      if (RE.test(txt)) {
        RE.lastIndex = 0;
        node.nodeValue = txt.replace(RE, "").replace(/^\s+/, "");
      }
      return;
    }

    // Special case: smart-tile Wrong icon uses plain "!"
    if (txt.trim() === "!" && parent.classList && parent.classList.contains("smart-ico")) {
      parent.innerHTML = '<span class="ic">' + ICONS.alertCircle + '</span>';
      return;
    }

    var keepStreakFlame = !!(parent.closest && parent.closest("#streakText"));
    RE.lastIndex = 0;
    if (!RE.test(txt)) return;

    RE.lastIndex = 0;
    var frag = document.createDocumentFragment();
    var last = 0;
    var changed = false;
    var m;
    while ((m = RE.exec(txt)) !== null) {
      var sym = m[0];
      if (sym === "🔥" && (keepStreakFlame || /^\s*(?:連續|\d+\s*天)/.test(txt.slice(m.index + sym.length)))) continue;
      if (m.index > last) {
        frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
      }
      if (DOTS[sym]) {
        var dot = document.createElement("span");
        dot.className = "ic-dot";
        dot.style.background = DOTS[sym];
        frag.appendChild(dot);
      } else {
        var spec = MAP[sym];
        var iconKey = spec[0];
        if (iconKey === "timer" && parent && parent.closest && parent.closest("#openExamModalBtn, #statsStartExamBtn, #statsLaunchExamBtn")) {
          iconKey = "examShield";
        }
        var wrap = document.createElement("span");
        wrap.className = resolveCls(spec, parent, txt, m.index + sym.length);
        wrap.innerHTML = ICONS[iconKey];
        frag.appendChild(wrap);
      }
      last = m.index + sym.length;
      changed = true;
    }
    if (!changed) return;
    if (last < txt.length) {
      frag.appendChild(document.createTextNode(txt.slice(last)));
    }
    parent.replaceChild(frag, node);
  }

  function cleanSearchPlaceholders(root) {
    if (!root || !root.querySelectorAll) return;
    var inputs = root.querySelectorAll('input[type="search"]');
    for (var i = 0; i < inputs.length; i++) {
      var ph = inputs[i].getAttribute("placeholder");
      if (ph && ph.indexOf("🔍") !== -1) {
        inputs[i].setAttribute("placeholder", ph.replace(/🔍\s*/g, ""));
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      upgradeTextNode(root);
      return;
    }
    if (root.nodeType !== 1 || shouldSkip(root)) return;
    cleanSearchPlaceholders(root);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var cur;
    while ((cur = walker.nextNode())) nodes.push(cur);
    for (var i = 0; i < nodes.length; i++) upgradeTextNode(nodes[i]);
  }

  var busy = false;
  function run(targets) {
    if (busy) return;
    busy = true;
    try {
      for (var i = 0; i < targets.length; i++) walk(targets[i]);
    } finally {
      busy = false;
    }
  }

  if (document.body) run([document.body]);
  else document.addEventListener("DOMContentLoaded", function () { run([document.body]); });

  var obs = new MutationObserver(function (mutations) {
    if (busy) return;
    var targets = [];
    for (var i = 0; i < mutations.length; i++) {
      var mu = mutations[i];
      if (mu.type === "characterData" && mu.target) {
        targets.push(mu.target);
      } else if (mu.addedNodes && mu.addedNodes.length) {
        for (var j = 0; j < mu.addedNodes.length; j++) targets.push(mu.addedNodes[j]);
      }
    }
    if (targets.length) run(targets);
  });

  function startObserver() {
    if (!document.body) return;
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) startObserver();
  else document.addEventListener("DOMContentLoaded", startObserver);
})();


};
