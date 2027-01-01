/* =====================================================================
   CCNA 200-301 All-in-One — Per-Question Visual & Explanation Engine
   3-Tier Architecture (ZERO generic recycled chapter analogies):
   - Tier 1: Data-Driven Structural & Math Visualizers
     (Drag & Drop, IOS CLI Dissector, Live IPv4 LPM & Subnet Calculators,
      Acronym Expander)
   - Tier 2: Surgical Parametric Micro-Concept Visualizers
     (Exact sub-topic match only — highlights THIS card's exact field,
      bit range, speed/cost row, severity, state, protocol, port, or term)
   - Tier 3: Universal Per-Question Card-Data Engines
     (MCQ Option Contrast, Multi-Item Branch Map, A-vs-B Split, Cloze Map)
   - Safe inline Markdown renderer (zero raw ** or ` artifacts)
   - 100% offline, zero external API calls, uses CSS design tokens only
   ===================================================================== */
window.__CCNA_START_CONCEPT_VISUALS__ = function () {
  "use strict";

  var TAB_PREF_KEY = "ccna_cv_tab_v1";
  var activeTabPref = "SVG"; // "SVG" | "ANALOGY"
  try {
    var saved = localStorage.getItem(TAB_PREF_KEY);
    if (saved === "SVG" || saved === "ANALOGY") activeTabPref = saved;
    else if (saved === "STEPS") activeTabPref = "SVG";
  } catch (e) {}

  var LETTERS = ["A", "B", "C", "D", "E", "F"];
  var FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','PingFang TC','Noto Sans TC',sans-serif";
  var MONO = "'JetBrains Mono',ui-monospace,'SF Mono',Menlo,Consolas,monospace";

  /* =====================================================================
     1. Safe Text, Markdown & CJK-Aware SVG Geometry Helpers
     ===================================================================== */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripMd(s) {
    return String(s == null ? "" : s)
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+?)\*\*/g, "$1")
      .replace(/\*\*/g, "")
      .replace(/(^|[\s(（【：:,;])\*([^*\s\n][^*\n]*?)\*(?=$|[\s).,，。；：！？)】])/g, "$1$2")
      .replace(/^\*+|\*+$/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function mdInline(s) {
    var raw = String(s == null ? "" : s);
    if (!raw) return "";
    // Protect inline code spans first using placeholders
    var codes = [];
    raw = raw.replace(/`([^`\n]+)`/g, function (_, code) {
      var idx = codes.length;
      codes.push('<code class="cv-code">' + esc(code) + "</code>");
      return "\u0000CODE" + idx + "\u0000";
    });
    // Escape remaining HTML safely
    var out = esc(raw);
    // Bold **...** (non-greedy, allows single * inside)
    out = out.replace(/\*\*((?:(?!\*\*).)+?)\*\*/g, "<strong>$1</strong>");
    // Handle malformed adjacent *** from Anki exports (e.g. **cmd ***arg*)
    out = out.replace(/\*\*/g, "");
    // Italic *...* when wrapped properly (avoid standalone route flag S* or math)
    out = out.replace(/(^|[\s(（【：:,;>])\*([^*\s\n][^*\n]*?)\*(?=$|[\s).,，。；：！？)】<])/g, "$1<em>$2</em>");
    // Restore code spans
    out = out.replace(/\u0000CODE(\d+)\u0000/g, function (_, i) {
      return codes[Number(i)] || "";
    });
    return out;
  }

  function clip(s, n) {
    var t = String(s || "").replace(/\s+/g, " ").trim();
    if (!t) return "";
    return t.length > n ? (t.slice(0, n - 1) + "…") : t;
  }

  function charVisualWidth(ch) {
    var code = ch.charCodeAt(0);
    if (code > 0x2E7F) return 1.85;
    if (code >= 65 && code <= 90) return 1.12;
    if (ch === "i" || ch === "l" || ch === "1" || ch === "." || ch === ":" || ch === " ") return 0.55;
    if (ch === "W" || ch === "M" || ch === "m" || ch === "w") return 1.25;
    return 0.96;
  }

  function visualLen(s) {
    var t = String(s || "");
    var sum = 0;
    for (var i = 0; i < t.length; i++) sum += charVisualWidth(t[i]);
    return sum;
  }

  function clipSvg(s, maxUnits) {
    var t = stripMd(s);
    if (!t) return "";
    if (visualLen(t) <= maxUnits) return t;
    var sum = 0;
    var out = "";
    var limit = Math.max(4, maxUnits - 1.4);
    for (var i = 0; i < t.length; i++) {
      var w = charVisualWidth(t[i]);
      if (sum + w > limit) break;
      out += t[i];
      sum += w;
    }
    return out.replace(/[\s,;:–—-]+$/, "") + "…";
  }

  function splitSentences(s, maxItems) {
    var raw = String(s || "").replace(/\r\n/g, "\n").trim();
    if (!raw) return [];
    // Split on newlines, bullet markers, or Chinese/English sentence ends
    var chunks = raw
      .split(/\n+|(?<=[。！？；])\s*|(?<=\.)\s+(?=[A-Z0-9\u4e00-\u9fff])/g)
      .map(function (x) { return x.replace(/^[•\-–—·\s]+/, "").trim(); })
      .filter(function (x) { return x.length >= 4; });
    if (!chunks.length) return [raw];
    return chunks.slice(0, maxItems || 4);
  }

  function firstSentence(s, maxLen) {
    var t = stripMd(s);
    if (!t) return "";
    var m = t.match(/^.{6,}?[。！？.!?](?:\s|$)/);
    if (m && m[0].trim().length <= maxLen) return m[0].trim();
    return clip(t, maxLen);
  }

  function fillClozeBlankHTML(enQ, ansText) {
    var raw = String(enQ || "").replace(/\s+/g, " ").trim();
    var ans = stripMd(String(ansText || "").split(/\r?\n/)[0].trim());
    if (!raw || !ans || !/\[\s*\.{2,}\s*\]/.test(raw)) return "";
    var parts = raw.split(/\[\s*\.{2,}\s*\]/);
    var out = "";
    for (var i = 0; i < parts.length; i++) {
      out += mdInline(parts[i]);
      if (i < parts.length - 1) {
        out += '<span class="cv-blank-ans">' + esc(clip(ans, 42)) + "</span>";
      }
    }
    return out;
  }

  /* =====================================================================
     2. SVG Drawing Primitives (Theme CSS Design Tokens Only)
     ===================================================================== */
  function svgOpen(ariaLabel, h) {
    var height = h || 212;
    return '<svg class="cv-svg" viewBox="0 0 640 ' + height + '" width="640" height="' + height + '" role="img" aria-label="' + esc(ariaLabel) + '" xmlns="http://www.w3.org/2000/svg">'
      + "<defs>"
      + '<marker id="cvArrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/></marker>'
      + '<marker id="cvArrGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--green-solid)"/></marker>'
      + '<marker id="cvArrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--amber-solid)"/></marker>'
      + '<marker id="cvArrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--red-solid)"/></marker>'
      + '<marker id="cvArrMuted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5L9 5L1 8.5z" fill="var(--muted)"/></marker>'
      + "</defs>"
      + '<rect x="1" y="1" width="638" height="' + (height - 2) + '" rx="14" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>';
  }

  function box(x, y, w, h, title, sub, tone, opts) {
    opts = opts || {};
    var fill = "var(--bg-panel)", stroke = "var(--border-strong)", tCol = "var(--text)", sCol = "var(--muted)", sw = "1.35";
    if (tone === "accent") { fill = "var(--accent-soft)"; stroke = "var(--accent)"; tCol = "var(--accent-text)"; sw = "1.6"; }
    else if (tone === "green") { fill = "var(--green-bg)"; stroke = "var(--green-solid)"; tCol = "var(--green)"; sw = "1.7"; }
    else if (tone === "amber") { fill = "var(--amber-bg)"; stroke = "var(--amber-solid)"; tCol = "var(--amber)"; sw = "1.6"; }
    else if (tone === "red") { fill = "var(--red-bg)"; stroke = "var(--red-solid)"; tCol = "var(--red)"; sw = "1.6"; }
    else if (tone === "purple") { fill = "var(--purple-bg)"; stroke = "var(--purple)"; tCol = "var(--purple)"; sw = "1.6"; }
    if (opts.hi) sw = "2.3";
    var fs = opts.fs || 12.0;
    var sfs = opts.sfs || 10.0;
    var maxT = Math.max(6, (w - 14) / (fs * 0.65));
    var maxS = Math.max(6, (w - 12) / (sfs * 0.62));
    var tTxt = clipSvg(title, opts.maxT || maxT);
    var sTxt = sub ? clipSvg(sub, opts.maxS || maxS) : "";
    var cy = sTxt ? (y + h / 2 - 4) : (y + h / 2 + 4);
    var fam = opts.mono ? MONO : FONT;
    var out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (opts.rx || 10) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + (opts.dash ? ' stroke-dasharray="' + opts.dash + '"' : "") + "/>"
      + '<text x="' + (x + w / 2) + '" y="' + cy + '" text-anchor="middle" font-family="' + fam + '" font-size="' + fs + '" font-weight="700" fill="' + tCol + '">' + esc(tTxt) + "</text>";
    if (sTxt) {
      out += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 12.5) + '" text-anchor="middle" font-family="' + (opts.subMono !== false ? MONO : FONT) + '" font-size="' + sfs + '" fill="' + sCol + '">' + esc(sTxt) + "</text>";
    }
    return out;
  }

  function headerTitle(text, rightTag) {
    var rightUnits = rightTag ? Math.min(24, visualLen(stripMd(rightTag)) + 2) : 0;
    var leftMax = Math.max(24, 68 - rightUnits * 1.05);
    var out = '<text x="20" y="25" font-family="' + FONT + '" font-size="12.1" font-weight="800" fill="var(--text)">' + esc(clipSvg(text, leftMax)) + "</text>";
    if (rightTag) {
      out += '<text x="620" y="25" text-anchor="end" font-family="' + MONO + '" font-size="10.4" font-weight="700" fill="var(--accent-text)">' + esc(clipSvg(rightTag, 24)) + "</text>";
    }
    return out;
  }

  function pill(x, y, w, text, tone, mono) {
    var fill = "var(--bg-inset)", tCol = "var(--muted)", stroke = "var(--border)";
    if (tone === "accent") { fill = "var(--accent-soft)"; tCol = "var(--accent-text)"; stroke = "var(--accent-border)"; }
    else if (tone === "green") { fill = "var(--green-bg)"; tCol = "var(--green)"; stroke = "var(--green-border)"; }
    else if (tone === "amber") { fill = "var(--amber-bg)"; tCol = "var(--amber)"; stroke = "var(--amber-border)"; }
    else if (tone === "red") { fill = "var(--red-bg)"; tCol = "var(--red)"; stroke = "var(--red-border)"; }
    else if (tone === "purple") { fill = "var(--purple-bg)"; tCol = "var(--purple)"; stroke = "var(--purple-border)"; }
    var maxU = Math.max(4, (w - 12) / 6.2);
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="23" rx="11.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>'
      + '<text x="' + (x + w / 2) + '" y="' + (y + 15.2) + '" text-anchor="middle" font-family="' + (mono ? MONO : FONT) + '" font-size="10.1" font-weight="700" fill="' + tCol + '">' + esc(clipSvg(text, maxU)) + "</text>";
  }

  function arrow(x1, y1, x2, y2, color, marker, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (color || "var(--accent)") + '" stroke-width="2"'
      + (dashed ? ' stroke-dasharray="5 4"' : "")
      + (marker ? (' marker-end="url(#' + marker + ')"') : "") + "/>";
  }

  function footNote(text, y) {
    return '<text x="320" y="' + (y || 197) + '" text-anchor="middle" font-family="' + FONT + '" font-size="10.3" font-weight="600" fill="var(--muted)">' + esc(clipSvg(text, 72)) + "</text>";
  }

  function optNoteText(n) {
    if (!n) return "";
    if (typeof n === "string") return stripMd(n);
    return stripMd(n.zh || n.en || "");
  }

  function optText(o) {
    if (!o) return "";
    if (typeof o === "string") return stripMd(o);
    return stripMd(o.zh || o.en || "");
  }

  function buildOrder(c, optOrder) {
    if (!c.options || !c.options.length) return [];
    if (optOrder && optOrder.length === c.options.length) return optOrder;
    var arr = [];
    for (var i = 0; i < c.options.length; i++) arr.push(i);
    return arr;
  }

  function resolveAnswerSummary(c, optOrder) {
    if (c.options && c.options.length && c.answer && c.answer.length) {
      var ord = buildOrder(c, optOrder);
      return c.answer.map(function (oi) {
        var dp = ord.indexOf(oi);
        var opt = c.options[oi];
        return (dp !== -1 ? (LETTERS[dp] + ". ") : "") + clip(optText(opt), 68);
      }).join(" ／ ");
    }
    if (c.is_dd && c.dd_visual) {
      var v = c.dd_visual;
      if (v.mode === "pairs" && v.pairs && v.pairs.length) {
        return v.pairs.slice(0, 3).map(function (p) { return stripMd(p.left) + " → " + stripMd(p.right); }).join(" ； ") + (v.pairs.length > 3 ? " …" : "");
      }
      if (v.mode === "buckets" && v.buckets && v.buckets.length) {
        return v.buckets.map(function (b) { return "[" + stripMd(b.title_zh || b.title) + "] " + ((b.items || []).length) + " 項"; }).join(" · ");
      }
      if (v.mode === "steps" && v.steps && v.steps.length) {
        return "共 " + v.steps.length + " 步：" + clip(v.steps.map(function (st) { return stripMd(st.zh || st.en || ""); }).join(" → "), 68);
      }
    }
    return clip(stripMd(c.ans_zh || c.ans_en || c.core_zh || c.core_en || ""), 96);
  }

  function extractDynContext(c) {
    var raw = [c.topic || "", c.core_en || "", c.cli || "", c.en_q || ""].join(" ");
    var cidrs = [];
    var mCidr = raw.match(/\b(?:\d{1,3}\.){3}\d{1,3}\/\d{1,2}\b/g) || [];
    for (var i = 0; i < mCidr.length; i++) {
      if (cidrs.indexOf(mCidr[i]) === -1) cidrs.push(mCidr[i]);
      if (cidrs.length >= 2) break;
    }
    var ips = [];
    var mIp = raw.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || [];
    for (var j = 0; j < mIp.length; j++) {
      var ip = mIp[j];
      if (ip === "0.0.0.0" || ip === "255.255.255.255") continue;
      if (ips.indexOf(ip) === -1) ips.push(ip);
      if (ips.length >= 3) break;
    }
    var cliLine = "";
    if (c.cli && String(c.cli).trim()) {
      cliLine = clip(stripMd(String(c.cli).split(/\r?\n/)[0].trim()), 50);
    }
    var v6Match = raw.match(/\b(?:fe80|ff02|fc00|fd00|2001):[0-9a-fA-F:]{0,20}(?:\/\d{1,3})?/i);
    var v6 = v6Match ? clip(v6Match[0], 26) : "";
    var vlanMatch = raw.match(/\bvlan\s+(\d{1,4})\b/i);
    var vlan = vlanMatch ? ("VLAN " + vlanMatch[1]) : "";
    return { cidrs: cidrs, ips: ips, cli: cliLine, v6: v6, vlan: vlan };
  }

  /* =====================================================================
     3. Unsigned 32-Bit IPv4 Math Helpers
     ===================================================================== */
  function isValidIpv4(ipStr) {
    var m = String(ipStr || "").match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return false;
    for (var i = 1; i <= 4; i++) {
      var n = Number(m[i]);
      if (isNaN(n) || n < 0 || n > 255) return false;
    }
    return true;
  }

  function ipToInt(ipStr) {
    var p = String(ipStr).split(".").map(Number);
    return (((p[0] << 24) >>> 0) + ((p[1] << 16) >>> 0) + ((p[2] << 8) >>> 0) + p[3]) >>> 0;
  }

  function intToIp(n) {
    n = n >>> 0;
    return [((n >>> 24) & 255), ((n >>> 16) & 255), ((n >>> 8) & 255), (n & 255)].join(".");
  }

  function prefixToMaskInt(prefix) {
    if (prefix <= 0) return 0;
    if (prefix >= 32) return 0xFFFFFFFF >>> 0;
    return (0xFFFFFFFF << (32 - prefix)) >>> 0;
  }

  function calcCidr(cidrStr) {
    var m = String(cidrStr || "").match(/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\/(\d{1,2})$/);
    if (!m) return null;
    var ip = m[1], prefix = Number(m[2]);
    if (!isValidIpv4(ip) || prefix < 0 || prefix > 32) return null;
    var ipInt = ipToInt(ip);
    var maskInt = prefixToMaskInt(prefix);
    var netInt = (ipInt & maskInt) >>> 0;
    var size = Math.pow(2, 32 - prefix);
    var bcastInt = (netInt + size - 1) >>> 0;
    var firstInt = prefix >= 31 ? netInt : ((netInt + 1) >>> 0);
    var lastInt = prefix >= 31 ? bcastInt : ((bcastInt - 1) >>> 0);
    var hosts = prefix === 32 ? 1 : (prefix === 31 ? 2 : Math.max(0, size - 2));
    var maskParts = intToIp(maskInt).split(".").map(Number);
    var octetIdx = prefix === 0 ? 0 : Math.min(3, Math.floor((prefix - 1) / 8));
    var blockSize = prefix === 32 ? 1 : (prefix === 0 ? 256 : (256 - maskParts[octetIdx]));
    var wildInt = (~maskInt) >>> 0;
    return {
      raw: intToIp(netInt) + "/" + prefix,
      origRaw: cidrStr,
      ip: ip,
      ipInt: ipInt,
      prefix: prefix,
      mask: intToIp(maskInt),
      wildcard: intToIp(wildInt),
      netInt: netInt,
      bcastInt: bcastInt,
      net: intToIp(netInt),
      bcast: intToIp(bcastInt),
      first: intToIp(firstInt),
      last: intToIp(lastInt),
      size: size,
      hosts: hosts,
      octetIdx: octetIdx,
      maskOctet: maskParts[octetIdx],
      blockSize: blockSize
    };
  }

  function ipInCidr(ipInt, info) {
    return ipInt >= info.netInt && ipInt <= info.bcastInt;
  }

  /* =====================================================================
     4. Shared Plain-Language Explanation Builder (Card-Specific, No Fluff)
     ===================================================================== */
  function buildCardPlainHTML(c, opts) {
    opts = opts || {};
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var zhQ = stripMd(c.zh_q || "");
    var ansShort = stripMd(String(c.ans_zh || c.ans_en || "").split(/\r?\n/)[0].trim());
    var coreSentences = splitSentences(c.core_zh || c.core_en || "", 4);
    var trapRaw = String(c.trap_zh || "").trim();
    var showOpts = opts.showOpts !== false && c.options && c.options.length && c.answer && c.answer.length;

    var html = '<div class="cv-plain-box">';
    if (opts.head) {
      html += '<div class="cv-plain-head">' + mdInline(opts.head) + "</div>";
    }
    if (opts.leadHTML) {
      html += '<div class="cv-plain-lead">' + opts.leadHTML + "</div>";
    } else if (isCloze && (c.ans_en || c.ans_zh)) {
      html += '<div class="cv-plain-lead">' + fillClozeBlankHTML(c.en_q, c.ans_en || c.ans_zh) + "</div>";
    } else if (zhQ) {
      html += '<div class="cv-plain-lead">' + mdInline(clip(zhQ, 160)) + (ansShort ? (' → <span class="cv-blank-ans">' + esc(clip(ansShort, 44)) + "</span>") : "") + "</div>";
    }
    html += "</div>";

    if (opts.extraHTML) html += opts.extraHTML;

    if (coreSentences.length && !opts.hideCore) {
      html += '<ul class="cv-takeaways">';
      for (var i = 0; i < coreSentences.length; i++) {
        html += "<li>" + mdInline(coreSentences[i]) + "</li>";
      }
      html += "</ul>";
    }

    if (showOpts) {
      var ord = buildOrder(c, opts.optOrder);
      html += '<div class="cv-opt-list">';
      for (var k = 0; k < ord.length; k++) {
        var oi = ord[k];
        var isOk = c.answer.indexOf(oi) !== -1;
        var note = c.opt_notes && c.opt_notes[oi] ? optNoteText(c.opt_notes[oi]) : "";
        html += '<div class="cv-opt-row ' + (isOk ? "is-ok" : "is-no") + '">'
          + '<span class="cv-opt-tag">' + LETTERS[k] + " " + (isOk ? "✓" : "✗") + "</span>"
          + '<span class="cv-opt-txt">' + mdInline(clip(optText(c.options[oi]), 52))
          + (note ? (' <span class="cv-opt-note">— ' + mdInline(clip(note, 96)) + "</span>") : "")
          + "</span></div>";
      }
      html += "</div>";
    }

    if (trapRaw && !opts.hideTrap && stripMd(trapRaw) !== stripMd(c.core_zh || "")) {
      html += '<div class="cv-cli-note"><b>⚡ 易混淆 / 速記：</b>' + mdInline(trapRaw) + "</div>";
    }
    return html;
  }

  function makeAnalogyHTML(title, story, bullets) {
    var html = '<div class="cv-analogy-box">'
      + '<div class="cv-analogy-title">' + mdInline(title) + "</div>"
      + '<div class="cv-analogy-story">' + mdInline(story) + "</div>"
      + "</div>";
    if (bullets && bullets.length) {
      html += '<ul class="cv-takeaways">'
        + bullets.map(function (b) { return "<li>" + mdInline(b) + "</li>"; }).join("")
        + "</ul>";
    }
    return html;
  }

  /* =====================================================================
     5. TIER 1 — Data-Driven Structural & Math Visualizers
     ===================================================================== */
  function tryDragDropVisual(c) {
    if (!c.is_dd || !c.dd_visual) return null;
    var v = c.dd_visual;
    var svg = "";
    var extra = "";
    var subLabel = "拖拉配對 · 本題圖解";

    if (v.mode === "buckets" && v.buckets && v.buckets.length) {
      var bs = v.buckets.slice(0, 3);
      var gap = 14;
      var colW = Math.floor((600 - gap * (bs.length - 1)) / bs.length);
      var tones = ["accent", "green", "purple"];
      var maxItems = 0;
      for (var bi = 0; bi < bs.length; bi++) maxItems = Math.max(maxItems, (bs[bi].items || []).length);
      var shownRows = Math.min(4, Math.max(1, maxItems));
      var h = Math.max(198, 96 + shownRows * 30 + (maxItems > 4 ? 22 : 0));
      svg = svgOpen("拖拉分類配對圖解", h)
        + headerTitle("拖拉分類配對（依本題正確答案繪製）", c.badge || "");
      for (var b = 0; b < bs.length; b++) {
        var bx = 20 + b * (colW + gap);
        var bTitle = stripMd(bs[b].title_zh || bs[b].title || ("群組 " + (b + 1)));
        var items = bs[b].items || [];
        var t = tones[b % tones.length];
        svg += box(bx, 40, colW, 34, bTitle, "", t, { hi: true, fs: 11.2 });
        for (var j = 0; j < Math.min(4, items.length); j++) {
          var it = items[j];
          var txt = stripMd(it.zh || it.en || it);
          svg += '<rect x="' + bx + '" y="' + (82 + j * 30) + '" width="' + colW + '" height="25" rx="7" fill="var(--bg-panel)" stroke="var(--border)" stroke-width="1"/>'
            + '<text x="' + (bx + colW / 2) + '" y="' + (98.5 + j * 30) + '" text-anchor="middle" font-family="' + FONT + '" font-size="9.8" font-weight="600" fill="var(--text)">'
            + esc(clipSvg(txt, Math.max(8, (colW - 14) / 5.9))) + "</text>";
        }
        if (items.length > 4) {
          svg += pill(bx + Math.max(0, (colW - 76) / 2), 82 + 4 * 30, Math.min(colW, 76), "＋另外 " + (items.length - 4) + " 項", t);
        }
      }
      svg += footNote(c.trap_zh || c.topic || "點上方「白話精講」查看完整分類說明", h - 14) + "</svg>";
      extra = '<div class="cv-opt-list">' + v.buckets.map(function (bk, idx) {
        var listTxt = (bk.items || []).map(function (it) { return stripMd(it.zh || it.en || it); }).join("｜");
        return '<div class="cv-opt-row ' + (idx % 2 === 0 ? "is-ok" : "is-info") + '">'
          + '<span class="cv-opt-tag">' + esc(clip(stripMd(bk.title_zh || bk.title), 16)) + "</span>"
          + '<span class="cv-opt-txt">' + mdInline(listTxt) + "</span></div>";
      }).join("") + "</div>";
      subLabel = "拖拉分類 · " + bs.length + " 組對照";
    } else if (v.mode === "pairs" && v.pairs && v.pairs.length) {
      var ps = v.pairs.slice(0, 5);
      var hp = Math.max(198, 76 + ps.length * 32);
      svg = svgOpen("拖拉一對一配對圖解", hp)
        + headerTitle("一對一配對關係（依本題正確答案繪製）", c.badge || "");
      for (var p = 0; p < ps.length; p++) {
        var py = 42 + p * 32;
        svg += box(20, py, 250, 26, stripMd(ps[p].left), "", "accent", { fs: 10.2, rx: 7 })
          + arrow(272, py + 13, 304, py + 13, "var(--green-solid)", "cvArrGreen")
          + box(308, py, 312, 26, stripMd(ps[p].right), "", "green", { fs: 10.2, rx: 7 });
      }
      svg += footNote(v.pairs.length > 5 ? ("（圖表顯示前 5 組，共 " + v.pairs.length + " 組；完整見「白話精講」）") : (c.trap_zh || c.topic || "逐條配對記憶"), hp - 12) + "</svg>";
      extra = '<div class="cv-opt-list">' + v.pairs.map(function (pr) {
        return '<div class="cv-opt-row is-ok">'
          + '<span class="cv-opt-tag">配對</span>'
          + '<span class="cv-opt-txt"><strong>' + mdInline(pr.left) + "</strong> → " + mdInline(pr.right)
          + (pr.zh ? (' <span class="cv-opt-note">（' + mdInline(pr.zh) + "）</span>") : "")
          + "</span></div>";
      }).join("") + "</div>";
      subLabel = "拖拉配對 · " + v.pairs.length + " 組";
    } else if (v.mode === "steps" && v.steps && v.steps.length) {
      var ss = v.steps.slice(0, 6);
      var hs = Math.max(204, 78 + ss.length * 30);
      svg = svgOpen("拖拉步驟流程圖解", hs)
        + headerTitle(v.ordered ? "有序流程步驟（順序必背）" : "流程步驟總覽（依本題正解）", c.badge || "");
      for (var s = 0; s < ss.length; s++) {
        var sy = 42 + s * 30;
        var stTxt = stripMd(ss[s].zh || ss[s].en || "");
        svg += pill(22, sy, 48, "步驟 " + (ss[s].num || (s + 1)), s === 0 ? "accent" : (s === ss.length - 1 ? "green" : "purple"))
          + box(80, sy - 1, 538, 24, stTxt, "", s === ss.length - 1 ? "green" : "", { fs: 10.1, rx: 7 });
      }
      svg += footNote(c.trap_zh || c.topic || "按順序追蹤每一步的輸入與輸出", hs - 12) + "</svg>";
      subLabel = "拖拉步驟 · 共 " + v.steps.length + " 步";
    } else {
      return null;
    }

    return {
      id: "DD_VISUAL",
      badge: subLabel,
      tab2Label: "💡 白話精講",
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, {
        head: "🧩 本題拖拉配對速記",
        extraHTML: extra
      }),
      hideLinkBox: true
    };
  }

  function iosModeName(prompt) {
    var p = String(prompt || "");
    if (/\(config-ext-nacl\)#/i.test(p)) return "延伸 ACL 設定模式";
    if (/\(config-std-nacl\)#/i.test(p)) return "標準 ACL 設定模式";
    if (/\(config-router\)#/i.test(p)) return "路由協定設定模式";
    if (/\(config-subif\)#/i.test(p)) return "子介面設定模式";
    if (/\(config-if(?:-range)?\)#/i.test(p)) return "介面設定模式";
    if (/\(config-line\)#/i.test(p)) return "線路設定模式（Console/VTY）";
    if (/\(config-vlan\)#/i.test(p)) return "VLAN 設定模式";
    if (/\(dhcp-config\)#/i.test(p)) return "DHCP 池設定模式";
    if (/\(config\)#/i.test(p)) return "全域設定模式（Global Config）";
    if (/#\s*$/.test(p)) return "特權模式（Privileged EXEC）";
    if (/>\s*$/.test(p)) return "使用者模式（User EXEC）";
    return "Cisco IOS CLI 模式";
  }

  function parseCliTokens(rawLine) {
    // Detect *param* markers in original Jeremy markdown BEFORE stripping
    var s = String(rawLine || "").trim();
    if (!s) return [];
    // Mark italic params as __PARAM__token__
    var marked = s
      .replace(/^\*\*|\*\*$/g, "")
      .replace(/\*\*\*/g, "** __P__")
      .replace(/\*([^*\n]+?)\*/g, function (_, inner) {
        var cleaned = inner.trim();
        if (!cleaned) return "";
        return cleaned.split(/\s+/).map(function (w) { return "__P__" + w; }).join(" ");
      })
      .replace(/\*\*/g, "")
      .replace(/\s+/g, " ")
      .trim();

    var parts = marked.split(/\s+/).filter(Boolean);
    var paramRe = /^(__P__|<[^>]+>|\[[^\]]+\]|vlan-id|ip-address|wildcard-mask|subnet-mask|password|number|secret|prefix|metric|as-number|seconds|minutes|community|hostname|next-hop|exit-int)$/i;
    return parts.map(function (tok) {
      var isParam = tok.indexOf("__P__") === 0 || paramRe.test(tok);
      return {
        text: tok.replace(/^__P__/, ""),
        isParam: isParam
      };
    });
  }

  function tryCliDissector(c) {
    var enQ = String(c.en_q || "");
    var mPrompt = enQ.match(/(?:^|\n)\s*([A-Za-z0-9_.-]+(?:\([a-z0-9_-]+\))?[>#])\s*\[\s*\.{2,}\s*\]/i);
    var isSim = !!c.is_sim;
    if (!mPrompt && !isSim) return null;

    var promptStr = mPrompt ? mPrompt[1] : "";
    var cmdLines = [];
    if (mPrompt && c.ans_en) {
      cmdLines = String(c.ans_en).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    } else if (c.cli) {
      cmdLines = String(c.cli).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && !/^show\s|^!/.test(l) ? true : true; });
    }
    if (!cmdLines.length) return null;

    var primaryRaw = cmdLines[0];
    // Strip leading prompt if duplicated inside cli
    var mInCmd = primaryRaw.match(/^([A-Za-z0-9_.-]+(?:\([a-z0-9_-]+\))?[>#])\s*(.+)$/);
    if (mInCmd) {
      if (!promptStr) promptStr = mInCmd[1];
      primaryRaw = mInCmd[2];
    }
    if (!promptStr) promptStr = "Router(config)#";
    var modeName = iosModeName(promptStr);
    var tokens = parseCliTokens(primaryRaw);
    if (!tokens.length) return null;

    // Layout token chips into up to 2 rows inside terminal canvas
    var shown = tokens.slice(0, 7);
    var row1 = [], row2 = [];
    var curX = 28;
    var rowIdx = 0;
    for (var i = 0; i < shown.length; i++) {
      var tk = shown[i];
      var estW = Math.min(180, Math.max(48, Math.round(visualLen(tk.text) * 7.4 + 22)));
      if (rowIdx === 0 && curX + estW > 612 && row1.length > 0) {
        rowIdx = 1;
        curX = 28;
      }
      var item = { text: tk.text, isParam: tk.isParam, x: curX, w: estW, row: rowIdx };
      if (rowIdx === 0) row1.push(item);
      else row2.push(item);
      curX += estW + 8;
    }

    var h = row2.length ? 222 : 196;
    var svg = svgOpen("Cisco IOS CLI 指令語法拆解圖", h)
      + headerTitle(isSim ? "實戰 Simlet 核心設定指令拆解" : "CLI 指令解剖：" + modeName, promptStr)
      + '<rect x="18" y="38" width="604" height="' + (row2.length ? 116 : 88) + '" rx="12" fill="var(--bg-inset)" stroke="var(--border-strong)" stroke-width="1.2"/>'
      + '<text x="30" y="57" font-family="' + MONO + '" font-size="10.2" font-weight="700" fill="var(--green)">' + esc(clipSvg(promptStr, 36)) + "</text>"
      + '<text x="608" y="57" text-anchor="end" font-family="' + FONT + '" font-size="9.2" font-weight="700" fill="var(--muted)">藍框＝固定關鍵字 · 橘框＝自訂參數</text>';

    var allPlaced = row1.concat(row2);
    for (var t = 0; t < allPlaced.length; t++) {
      var pl = allPlaced[t];
      var ty = pl.row === 0 ? 68 : 108;
      svg += box(pl.x, ty, pl.w, 32, pl.text, "", pl.isParam ? "amber" : "accent", { mono: true, fs: 10.6, rx: 7 });
    }
    if (tokens.length > 7) {
      svg += '<text x="606" y="' + (row2.length ? 148 : 118) + '" text-anchor="end" font-family="' + FONT + '" font-size="9.2" fill="var(--muted)">…另有 ' + (tokens.length - 7) + " 個參數</text>";
    }

    var altPillY = row2.length ? 162 : 135;
    svg += pill(22, altPillY, 210, "模式：" + modeName, "purple");
    if (cmdLines.length > 1) {
      svg += pill(242, altPillY, 376, "另支援 " + (cmdLines.length - 1) + " 種寫法（見下方「白話精講」）", "green");
    } else {
      var hintKey = tokens.some(function (x) { return x.isParam; }) ? "務必注意參數順序與輸入層級" : "此指令為固定關鍵字，無需自訂參數";
      svg += pill(242, altPillY, 376, hintKey, "accent");
    }
    svg += footNote(c.trap_zh || c.core_zh || "先確認提示字元位置，再敲指令才不會出現 Invalid input", h - 13) + "</svg>";

    var extra = '<div class="cv-opt-list">';
    for (var cl = 0; cl < Math.min(5, cmdLines.length); cl++) {
      extra += '<div class="cv-opt-row is-ok">'
        + '<span class="cv-opt-tag">' + (cl === 0 ? "指令" : ("寫法 " + (cl + 1))) + "</span>"
        + '<span class="cv-opt-txt"><code class="cv-code">' + esc(promptStr + " " + stripMd(cmdLines[cl])) + "</code></span></div>";
    }
    extra += "</div>";

    return {
      id: "CLI_DISSECTOR",
      badge: "IOS 指令解剖 · " + modeName,
      tab2Label: "💡 白話精講",
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, {
        head: "⌨️ 在「" + modeName + "」執行這道指令",
        extraHTML: extra
      }),
      hideLinkBox: true
    };
  }

  function tryLiveIpv4Math(c, optOrder) {
    if (c.is_dd) return null;
    var deck = String(c.deck || "");
    var topicL = String(c.topic || "").toLowerCase();
    var stemL = String(c.en_q || "").toLowerCase();
    var coreL = String(c.core_en || "").toLowerCase();
    var full = [c.topic || "", c.en_q || "", c.zh_q || "", c.core_en || "", c.cli || ""].join(" ");
    var isRoutingOrSubnet = /^(W2D1|W2D2|W2D5|W2D6|W3D1|W5D1|W5D2|JW2D07|JW2D08|JW2D11|JW2D13)$/.test(deck)
      || /\b(longest prefix|prefix match|routing table|route|subnet|vlsm|cidr|broadcast address|network address|usable host|block size|wildcard|forwarding|reach(?:es)? host)\b/.test(topicL + " " + stemL);
    if (!isRoutingOrSubnet) return null;

    // Gather unique CIDRs: prefer options first for MCQs
    var optCidrs = [];
    if (c.options && c.options.length) {
      var ord = buildOrder(c, optOrder);
      for (var oi = 0; oi < ord.length; oi++) {
        var ot = optText(c.options[ord[oi]]);
        var om = ot.match(/\b(\d{1,3}(?:\.\d{1,3}){3}\/\d{1,2})\b/);
        if (om) {
          var ci = calcCidr(om[1]);
          if (ci) {
            ci.letter = LETTERS[oi];
            ci.isAns = c.answer && c.answer.indexOf(ord[oi]) !== -1;
            optCidrs.push(ci);
          }
        }
      }
    }

    var bodyCidrs = [];
    var mAll = full.match(/\b(?:\d{1,3}\.){3}\d{1,3}\/\d{1,2}\b/g) || [];
    var seenC = {};
    for (var mi = 0; mi < mAll.length; mi++) {
      var rawC = mAll[mi];
      if (seenC[rawC]) continue;
      seenC[rawC] = 1;
      var info = calcCidr(rawC);
      if (info) bodyCidrs.push(info);
    }

    // Find target host IPv4 (avoid subnet masks, network .0, default 0.0.0.0)
    var candidateIps = [];
    var ipScan = [c.topic || "", c.zh_q || "", c.en_q || "", c.core_en || ""].join(" ");
    var ipRe = /\b(\d{1,3}(?:\.\d{1,3}){3})(?!\/\d)/g;
    var im;
    while ((im = ipRe.exec(ipScan)) !== null) {
      var ipS = im[1];
      if (!isValidIpv4(ipS)) continue;
      if (/^(0\.0\.0\.0|255\.|224\.|127\.)/.test(ipS)) continue;
      if (/\.0$/.test(ipS)) continue;
      if (candidateIps.indexOf(ipS) === -1) candidateIps.push(ipS);
    }
    var targetIp = candidateIps[0] || "";

    // 3A: Live Longest Prefix Match (need target IP + >=2 distinct candidate CIDRs matching routing/LPM)
    var lpmPool = optCidrs.length >= 2 ? optCidrs : (bodyCidrs.length >= 2 ? bodyCidrs : []);
    var looksLpm = /\b(longest prefix|prefix|routing table|show ip route|forwarding|matches|which route|which prefix)\b/.test(topicL + " " + stemL + " " + coreL) || optCidrs.length >= 2;
    if (targetIp && lpmPool.length >= 2 && looksLpm) {
      var tInt = ipToInt(targetIp);
      var evaluated = lpmPool.slice(0, 6).map(function (ci) {
        return { info: ci, hit: ipInCidr(tInt, ci) };
      });
      var hitCount = evaluated.filter(function (e) { return e.hit; }).length;
      if (hitCount >= 1) {
        var maxPref = -1;
        evaluated.forEach(function (e) {
          if (e.hit && e.info.prefix > maxPref) maxPref = e.info.prefix;
        });
        // Sort: winning longest first, then other hits, then misses
        evaluated.sort(function (a, b) {
          var aScore = a.hit ? (a.info.prefix === maxPref ? 3 : 2) : 1;
          var bScore = b.hit ? (b.info.prefix === maxPref ? 3 : 2) : 1;
          if (aScore !== bScore) return bScore - aScore;
          return b.info.prefix - a.info.prefix;
        });
        var shownE = evaluated.slice(0, 5);
        var h = Math.max(204, 78 + shownE.length * 30);
        var winner = shownE.find(function (e) { return e.hit && e.info.prefix === maxPref; });
        var svg = svgOpen("IPv4 最長前綴匹配即時驗算圖", h)
          + headerTitle("即時算給你看：LPM 最長前綴比對（前綴越長越精確）", targetIp)
          + box(20, Math.round(h / 2 - 30), 146, 60, "目標主機 IP", targetIp, "accent", { hi: true, mono: false, fs: 10.6 });
        for (var k = 0; k < shownE.length; k++) {
          var row = shownE[k];
          var ry = 42 + k * 30;
          var isWin = row.hit && row.info.prefix === maxPref;
          var labelP = (row.info.letter ? (row.info.letter + ". ") : "") + row.info.origRaw;
          var rangeTxt = row.info.octetIdx === 3
            ? ("." + row.info.net.split(".")[3] + "–." + row.info.bcast.split(".")[3])
            : (row.info.net + "–" + row.info.bcast);
          var status = isWin ? (rangeTxt + " ✓ 最長勝出") : (row.hit ? (rangeTxt + " △ 命中但較短") : (rangeTxt + " ✗ 範圍外"));
          var tone = isWin ? "green" : (row.hit ? "amber" : "");
          svg += arrow(166, Math.round(h / 2), 192, ry + 12, isWin ? "var(--green-solid)" : (row.hit ? "var(--amber-solid)" : "var(--border-strong)"), isWin ? "cvArrGreen" : "")
            + box(194, ry, 210, 24, labelP, "", tone, { hi: isWin, mono: true, fs: 9.8, rx: 6 })
            + pill(412, ry + 1, 208, status, isWin ? "green" : (row.hit ? "amber" : "red"), false);
        }
        var fn = winner
          ? ("/" + winner.info.prefix + " 遮罩 " + winner.info.mask + "｜區塊大小 " + winner.info.blockSize + "｜可用 " + winner.info.first + " – " + winner.info.last)
          : "先比對前綴長度（LPM），再比 AD 與 Metric";
        svg += footNote(fn, h - 13) + "</svg>";

        var winMath = winner
          ? ('<div class="cv-analogy-box">'
              + '<div class="cv-analogy-title">🧮 ' + esc(winner.info.origRaw) + " 怎麼算出涵蓋 " + esc(targetIp) + "？</div>"
              + '<div class="cv-analogy-story">'
              + "子網遮罩是 <code class=\"cv-code\">" + esc(winner.info.mask) + "</code>，區塊大小 = 256 − " + winner.info.maskOctet + " = <strong>" + winner.info.blockSize + "</strong>。<br>"
              + "網段起點（Network ID）<code class=\"cv-code\">" + esc(winner.info.net) + "</code> ～ 廣播位址（Broadcast）<code class=\"cv-code\">" + esc(winner.info.bcast) + "</code>，可用主機 <code class=\"cv-code\">" + esc(winner.info.first) + " – " + esc(winner.info.last) + "</code>，剛好把 <strong>" + esc(targetIp) + "</strong> 包在裡面，而且前綴長度（/" + winner.info.prefix + "）最長！"
              + "</div></div>")
          : "";

        return {
          id: "SUBNET_LPM_LIVE",
          badge: "即時驗算 · LPM 最長前綴匹配",
          tab2Label: "💡 白話精講",
          svg: svg,
          tab2HTML: buildCardPlainHTML(c, { extraHTML: winMath, optOrder: optOrder }),
          hideLinkBox: true
        };
      }
    }

    // 3B: Live Single Subnet Block Ruler (exclude pure RFC 1918 class examples)
    var singlePool = bodyCidrs.filter(function (ci) {
      if (ci.prefix < 8 || ci.prefix > 30) return false;
      if (/^(10\.0\.0\.0\/8|172\.16\.0\.0\/12|192\.168\.0\.0\/16)$/.test(ci.raw) && !/\b(broadcast|usable|first|last|hosts?|how many)\b/.test(stemL)) return false;
      return true;
    });
    if (singlePool.length >= 1 && (deck.indexOf("D13") !== -1 || deck === "W2D1" || deck === "W2D2" || deck === "W2D6" || deck === "W3D1" || /\b(subnet|cidr|broadcast|usable|network address|block size|first host|last host|hosts?)\b/.test(topicL + " " + stemL))) {
      var info = singlePool[0];
      var svgB = svgOpen("IPv4 子網區塊即時切分圖", 214)
        + headerTitle("子網即時拆解：" + info.origRaw + "（遮罩 " + info.mask + "）", "Block = " + info.blockSize)
        + box(22, 46, 146, 54, "Network ID", info.net, "amber", { hi: true, fs: 10.6 })
        + box(178, 46, 284, 54, "可用主機範圍（共 " + info.hosts.toLocaleString() + " 台）", info.first + " ～ " + info.last, "green", { hi: true, fs: 10.6 })
        + box(472, 46, 146, 54, "Broadcast ID", info.bcast, "red", { hi: true, fs: 10.6 })
        + pill(22, 118, 192, "Magic Number：256 − " + info.maskOctet + " = " + info.blockSize, "accent", false)
        + pill(224, 118, 196, "Wildcard：" + info.wildcard, "purple", true)
        + pill(430, 118, 188, "主機位元：" + (32 - info.prefix) + " bits（2^" + (32 - info.prefix) + " − 2）", "green", false)
        + footNote("計算公式：總位址 2^" + (32 - info.prefix) + " = " + info.size.toLocaleString() + "，扣掉頭（網段）尾（廣播）＝ " + info.hosts.toLocaleString() + " 個可用 IP", 188)
        + "</svg>";

      return {
        id: "SUBNET_BLOCK_LIVE",
        badge: "即時驗算 · " + info.raw + " 子網切分",
        tab2Label: "💡 白話精講",
        svg: svgB,
        tab2HTML: makeAnalogyHTML(
          "🍰 " + info.origRaw + " 就是切出一塊寬度 " + info.blockSize + " 的區塊",
          "把第 " + (info.octetIdx + 1) + " 組數字照 **" + info.blockSize + "** 一格一格跳，`" + info.ip + "` 落在 **`" + info.net + "` ～ `" + info.bcast + "`** 這塊！頭（`" + info.net + "`）當網段名牌、尾（`" + info.bcast + "`）當廣播喇叭，中間 **`" + info.first + "` ～ `" + info.last + "`** 共 **" + info.hosts.toLocaleString() + "** 個 IP 才是能分給設備用的。",
          splitSentences(c.core_zh || c.core_en || "", 3)
        ),
        hideLinkBox: true
      };
    }

    return null;
  }

  function tryAcronymExpander(c) {
    var q = String(c.en_q || "").trim();
    var m = q.match(/what does\s+([A-Za-z0-9/+\-]{2,8})\s+stand for/i);
    if (!m) return null;
    var acr = m[1].toUpperCase();
    var ansFirst = stripMd(String(c.ans_en || "").split(/\r?\n/)[0].trim());
    var words = ansFirst.replace(/[()]/g, " ").split(/\s+/).filter(Boolean);
    var letters = acr.replace(/[^A-Z0-9]/g, "").split("");
    if (letters.length < 2 || letters.length > 6 || !words.length) return null;

    var gap = 10;
    var boxW = Math.floor((600 - gap * (letters.length - 1)) / letters.length);
    var svg = svgOpen(acr + " 縮寫逐字展開圖解", 206)
      + headerTitle("縮寫逐字拆解：" + acr + " ＝ " + ansFirst, c.badge || "");
    for (var i = 0; i < letters.length; i++) {
      var bx = 20 + i * (boxW + gap);
      var wd = words[i] || "";
      svg += box(bx, 48, boxW, 56, letters[i], wd, i % 2 === 0 ? "accent" : "purple", { hi: true, fs: 18, sfs: 9.8, subMono: false });
    }
    svg += box(20, 122, 600, 44, c.ans_zh || ansFirst, c.topic || "", "green", { fs: 11.4, subMono: false })
      + footNote(c.trap_zh || c.core_zh || ("記住首字母 " + letters.join("-") + " 即可秒殺全稱"), 190)
      + "</svg>";

    return {
      id: "ACRONYM_EXPANDER",
      badge: "縮寫拆解 · " + acr,
      tab2Label: "💡 白話精講",
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: "🔤 " + acr + " 完整意思與實戰用途" }),
      hideLinkBox: true
    };
  }

  /* =====================================================================
     6. TIER 2 — Surgical Parametric Micro-Concept Visualizers
        (Strict sub-topic match + highlights THIS card's exact value!)
     ===================================================================== */
  function tryStpMicroVisual(c, ctx) {
    if (ctx.isCopperStp) return null;
    if (!ctx.isStpDeck && !/\b(stp|rstp|pvst|rapid-pvst|spanning-tree|root bridge|root port|designated port|non-designated|bpdu|portfast|bridge id|802\.1d|802\.1w)\b/.test(ctx.qAndT)) {
      return null;
    }
    var q = ctx.enQ.toLowerCase();
    var ans = stripMd(String(c.ans_en || "").split(/\r?\n/)[0]).toLowerCase();
    var full = (q + " " + ctx.topicL + " " + ans + " " + ctx.coreL);

    // 2.1 STP Broadcast Storm (D20 #1)
    if (/\bbroadcast storm\b|looped layer 2 broadcast/.test(q + " " + ans)) {
      var svgS = svgOpen("Layer 2 廣播風暴成因圖解", 212)
        + headerTitle("L2 迴圈 → 廣播風暴（Ethernet 表頭沒有 TTL，永遠停不下來！）", c.badge || "")
        + box(240, 42, 160, 42, "SW1", "複製廣播 → ×2", "red", { hi: true })
        + box(70, 126, 150, 42, "SW2", "收到再轉 → ×4", "amber")
        + box(420, 126, 150, 42, "SW3", "CPU 飆到 100%", "red", { hi: true })
        + arrow(256, 84, 158, 124, "var(--red-solid)", "cvArrRed")
        + arrow(220, 147, 418, 147, "var(--red-solid)", "cvArrRed")
        + arrow(482, 124, 384, 84, "var(--red-solid)", "cvArrRed")
        + pill(224, 102, 192, "FFFF.FFFF.FFFF 無限繞圈！", "red")
        + footNote("L3 IP 有 TTL 每跳 −1 防死循環；L2 Ethernet 沒有 TTL，只能靠 STP 斷開備援鏈路！");
      return {
        id: "STP_BROADCAST_STORM",
        badge: "STP 微觀念 · 廣播風暴",
        tab2Label: "💡 白話比喻",
        svg: svgS,
        tab2HTML: makeAnalogyHTML(
          "🎤 麥克風對著喇叭尖叫（正回饋迴圈）",
          "把麥克風擺在喇叭前面，聲音進去出來再進去，一秒內就爆音震破耳朵！交換器一旦接成一圈又沒有 STP，廣播訊框就像那聲尖叫：**沒 TTL 會一直複製繞圈**，瞬間吃光頻寬把整個 LAN 塞癱。",
          splitSentences(c.core_zh || "", 3)
        )
      };
    }

    // 2.2 MAC Address Flapping (D20 #2)
    if (/\bmac address flapping\b|\bmac flapping\b/.test(q + " " + ans)) {
      var svgF = svgOpen("MAC Address Flapping 抖動圖解", 212)
        + headerTitle("MAC Flapping：同一個來源 MAC 瘋狂在不同埠之間來回改寫", c.badge || "")
        + box(26, 56, 174, 86, "同一個 Src MAC", "AAAA.BBBB.CCCC", "accent")
        + arrow(200, 82, 260, 82, "var(--amber-solid)", "cvArrAmber")
        + arrow(200, 118, 260, 118, "var(--red-solid)", "cvArrRed")
        + box(262, 48, 352, 102, "SW1 MAC 位址表（CAM Table）", "Gi0/1 ↔ Gi0/2 每毫秒反覆覆寫！", "red", { hi: true })
        + pill(286, 118, 134, "前一刻：Gi0/1", "amber")
        + pill(440, 118, 150, "下一毫秒：Gi0/2", "red")
        + footNote("原因：L2 迴圈讓同一張訊框從左邊門進來又從右邊門繞回來，交換器表紀錄不斷跳動");
      return {
        id: "STP_MAC_FLAPPING",
        badge: "STP 微觀念 · MAC Flapping",
        tab2Label: "💡 白話比喻",
        svg: svgF,
        tab2HTML: makeAnalogyHTML(
          "🚪 同一位訪客同時從前門和後門衝進來，櫃台改名單改到手抽筋",
          "L2 迴圈會讓同一個來源 MAC 的影格一會兒從 Gi0/1 進來、一會兒從 Gi0/2 進來，交換器只好瘋狂把他的座位改寫來、改寫去，造成轉發大亂與 CPU 飆高，這就是 **MAC address flapping**。",
          splitSentences(c.core_zh || "", 3)
        )
      };
    }

    // 2.3 Bridge ID 64-bit Anatomy & 4096 Step Size (D20 #11-17, #20)
    if (/\b(4096|32768|bridge priority|extended system id|three fields of the stp bridge id|bridge id)\b/.test(q + " " + ctx.topicL) && !/\broot port selection\b|\bwhich field in the stp bpdu\b|\blowest \[/.test(q)) {
      var is4096 = /units of|4096|multiples/.test(q + " " + ans);
      var is32768 = /default bridge priority|32768/.test(q + " " + ans);
      var hiField = "ALL";
      if (/extended system id/.test(ans) || /\(\[\.{2,}\] bits\)\s*mac address/i.test(q) || (/12/.test(ans) && /extended/.test(q))) hiField = "EXT";
      else if (/bridge priority/.test(ans) || /\[\.{2,}\] bits.*extended/i.test(q) || is4096 || is32768) hiField = "PRI";
      else if (/mac address/.test(ans) || (/48/.test(ans) && /mac/.test(q))) hiField = "MAC";

      var svgB = svgOpen("STP 64-bit Bridge ID 結構與 4096 跳階圖", is4096 ? 228 : 206)
        + headerTitle("STP Bridge ID（共 8 Bytes = 64 bits）：前 16 bits 被切兩段！", is4096 ? "2^12 = 4096" : "64 bits Total")
        + box(22, 46, 126, 56, "Bridge Priority", "4 bits（0–61440）", hiField === "PRI" || is4096 || is32768 ? "green" : "accent", { hi: hiField === "PRI" || is4096 || is32768, fs: 10.6 })
        + box(156, 46, 174, 56, "Extended System ID", "12 bits（VLAN ID）", hiField === "EXT" ? "green" : "purple", { hi: hiField === "EXT", fs: 10.4 })
        + box(338, 46, 280, 56, "MAC Address", "48 bits（硬體唯一碼）", hiField === "MAC" ? "green" : "", { hi: hiField === "MAC", fs: 10.8 });

      if (is4096) {
        svgB += '<text x="320" y="124" text-anchor="middle" font-family="' + FONT + '" font-size="10.2" font-weight="800" fill="var(--accent-text)">低 12 bits 被 VLAN ID 佔走 → 前 4 bits 每 +1，數值固定跳 +2¹² = +4096！</text>'
          + '<line x1="36" y1="154" x2="604" y2="154" stroke="var(--border-strong)" stroke-width="2.5"/>';
        var ticks = [
          { x: 52, lbl: "0", tone: "" },
          { x: 140, lbl: "4096", tone: "green" },
          { x: 228, lbl: "8192", tone: "" },
          { x: 320, lbl: "32768 預設", tone: "accent" },
          { x: 422, lbl: "36864", tone: "" },
          { x: 512, lbl: "…", tone: "" },
          { x: 586, lbl: "61440", tone: "amber" }
        ];
        for (var tk = 0; tk < ticks.length; tk++) {
          var t0 = ticks[tk];
          svgB += '<circle cx="' + t0.x + '" cy="154" r="5" fill="' + (t0.tone === "green" ? "var(--green-solid)" : (t0.tone === "accent" ? "var(--accent)" : (t0.tone === "amber" ? "var(--amber-solid)" : "var(--muted)"))) + '"/>'
            + '<text x="' + t0.x + '" y="176" text-anchor="middle" font-family="' + MONO + '" font-size="9.5" font-weight="700" fill="' + (t0.tone === "green" ? "var(--green)" : (t0.tone === "accent" ? "var(--accent-text)" : "var(--text-2)")) + '">' + esc(t0.lbl) + "</text>";
        }
        svgB += footNote("共 16 個合法值（0, 4096 … 32768 … 61440）· 例：vlan 10 priority 4096", 206);
      } else if (is32768) {
        svgB += pill(22, 122, 276, "預設 Priority：32768（＝ 8 × 4096，正中間）", "green")
          + pill(310, 122, 308, "PVST+ VLAN 1 實際值：32768 + 1 = 32769", "purple")
          + footNote("設在 0–65535 中間值 32768，讓管理者能調低（搶 Root）或調高（避開 Root）", 184);
      } else {
        svgB += pill(22, 122, 126, "4 bits → 16 階", hiField === "PRI" ? "green" : "")
          + pill(156, 122, 174, "12 bits → VLAN 1–4094", hiField === "EXT" ? "green" : "")
          + pill(338, 122, 280, "48 bits → Priority 相同時比 MAC 最小", hiField === "MAC" ? "green" : "")
          + footNote("4 + 12 + 48 = 64 bits（8 bytes）；優先順序：Priority 最小 → 比較 MAC 最小", 184);
      }
      svgB += "</svg>";

      var aTitle, aStory, aBullets;
      if (is4096) {
        aTitle = "🔢 16 格密碼鎖：後 12 格刻了 VLAN 門牌，前 4 格每 +1 就跳 4096";
        aStory = "Bridge Priority 原本整整有 16 個位元（0–65535），但 PVST+ 把**最低的 12 個位元拿去填 VLAN ID（1–4094）**了！所以你只剩下**最前面 4 個位元**能改——就像里程表被鎖死最後 12 格，前面每轉一格，實際數字一定跳 **`2¹² = 4096`**。";
        aBullets = [
          "必記公式：低 12 bits 給 VLAN → 最小調整單位 **`2¹² = 4096`**。",
          "合法值只有 16 個（`2⁴ = 16`）：`0, 4096, 8192, …, 32768（預設）, …, 61440`。",
          "設成 `spanning-tree vlan 10 priority 4096` 後，VLAN 10 的實際 Priority 值會是 **`4096 + 10 = 4106`**。"
        ];
      } else if (is32768) {
        aTitle = "⚖️ 起跑線設在正中間（32768 = 8 × 4096），往上往下都有空間";
        aStory = "所有交換器出廠的 Priority 預設都站在中間值 **32768**（`65536 ÷ 2`）。想指定某台當 Root 就調低（例如 24576、4096、0）；加上 PVST+ 的 VLAN ID 後，VLAN 1 會顯示為 **`32769`**（`32768 + 1`）。";
        aBullets = [
          "預設 Priority（不含 Extended System ID）＝ **`32768`**。",
          "PVST+ 會把 VLAN ID 加進低 12 bits：例如 VLAN 10 → `32768 + 10 = 32778`。",
          "全部都是預設 32768 時，會退而求其次比對 **48-bit MAC 位址（越小越贏）**。"
        ];
      } else if (hiField === "EXT") {
        aTitle = "🏷️ 中間 12 格是 VLAN 識別標籤（讓每組 VLAN 各自選 Root）";
        aStory = "因為 Cisco 跑 **PVST+**，每個 VLAN 都有自己獨立的生成樹。12-bit Extended System ID 就是專門塞入 VLAN 編號（`2¹² = 4096`，扣除保留值剛好容納 VLAN 1–4094）。";
        aBullets = [
          "總長 64 bits ＝ Priority (**4 bits**) + Extended System ID (**12 bits**) + MAC (**48 bits**)。",
          "VLAN 1 的有效 Priority＝`32768 + 1 = 32769`。"
        ];
      } else if (hiField === "MAC") {
        aTitle = "🪪 最後 48 格是出廠身分證：大家都沒改 Priority 時靠它分勝負";
        aStory = "所有新買來的交換器預設 Priority 都是 32768，所以開箱即插時，最後決定誰當 Root Bridge 的就是 **48-bit MAC 位址最小**的那一台（老機器 MAC 通常比較小）。";
        aBullets = [
          "48 bits = 6 bytes（12 位十六進位），位於 Bridge ID 最低段。",
          "Priority 完全相同時，**MAC 越小越容易變成 Root Bridge**。"
        ];
      } else {
        aTitle = "🧱 Bridge ID 由三塊拼起來：4 + 12 + 48 = 64 bits";
        aStory = "把 64-bit Bridge ID 想成一張「競選編號卡」：最左 **4-bit Priority** 是你手動喊的排名（越小越贏），中間 **12-bit Extended System ID** 寫著是哪個 VLAN，最右 **48-bit MAC** 是終極平手決勝卡！";
        aBullets = [
          "**Bridge Priority（4 bits）**：預設 `32768`，必須為 `4096` 的倍數。",
          "**Extended System ID（12 bits）**：存放 VLAN ID（1–4094）。",
          "**MAC Address（48 bits）**：Priority 相同時比較大小。"
        ];
      }
      return {
        id: "STP_BRIDGE_ID_4096",
        badge: is4096 ? "STP · Priority 4096 倍數原理" : "STP · 64-bit Bridge ID 結構",
        tab2Label: "💡 白話比喻",
        svg: svgB,
        tab2HTML: makeAnalogyHTML(aTitle, aStory, aBullets)
      };
    }

    // 2.4 STP / RSTP Port Cost Ladder (D20 #24-31, D22 #28-35)
    if (/\b(stp cost|port cost|802\.1d.*cost|path cost)\b/.test(full) && /\b(10\s*mbps|100\s*mbps|1\s*gbps|10\s*gbps|100|19|4|2|2,?000|20,?000|200,?000|2,?000,?000)\b/.test(q + " " + ans)) {
      var isRstpCost = /rstp|802\.1w|2,?000/.test(q + " " + ans + " " + ctx.deck);
      var rows = isRstpCost
        ? [
            { sp: "10 Mbps", cost: "2,000,000", w: 420, match: /\b10\s*mbps\b|2,?000,?000/.test(q + " " + ans) },
            { sp: "100 Mbps", cost: "200,000", w: 290, match: /\b100\s*mbps\b|200,?000/.test(q + " " + ans) },
            { sp: "1 Gbps", cost: "20,000", w: 175, match: /\b1\s*gbps\b|20,?000/.test(q + " " + ans) },
            { sp: "10 Gbps", cost: "2,000", w: 92, match: /\b10\s*gbps\b|\b2,?000\b/.test(q + " " + ans) }
          ]
        : [
            { sp: "10 Mbps", cost: "100", w: 410, match: /\b10\s*mbps\b|\b100\b/.test(q + " " + ans) },
            { sp: "100 Mbps", cost: "19", w: 195, match: /\b100\s*mbps\b|\b19\b/.test(q + " " + ans) },
            { sp: "1 Gbps", cost: "4", w: 108, match: /\b1\s*gbps\b|\b4\b/.test(q + " " + ans) },
            { sp: "10 Gbps", cost: "2", w: 66, match: /\b10\s*gbps\b|\b2\b/.test(q + " " + ans) }
          ];
      // Prevent "100" inside "100 Mbps" false-highlighting 10 Mbps row!
      if (/\b10\s*mbps\b/.test(q) || /^10\s*mbps$/i.test(ans)) rows.forEach(function (r) { r.match = r.sp === "10 Mbps"; });
      else if (/\b100\s*mbps\b/.test(q) || /^100\s*mbps$/i.test(ans)) rows.forEach(function (r) { r.match = r.sp === "100 Mbps"; });
      else if (/\b1\s*gbps\b/.test(q) || /^1\s*gbps$/i.test(ans)) rows.forEach(function (r) { r.match = r.sp === "1 Gbps"; });
      else if (/\b10\s*gbps\b/.test(q) || /^10\s*gbps$/i.test(ans)) rows.forEach(function (r) { r.match = r.sp === "10 Gbps"; });
      var hit = rows.find(function (r) { return r.match; }) || rows[0];

      var svgC = svgOpen("STP 介面速率與路徑成本對照表", 214)
        + headerTitle((isRstpCost ? "RSTP (802.1w) 32-bit 路徑成本表" : "傳統 STP (802.1D) 16-bit 路徑成本表") + "：越快越便宜", hit.sp + " = " + hit.cost);
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        var ry = 46 + r * 32;
        svgC += '<text x="108" y="' + (ry + 16) + '" text-anchor="end" font-family="' + MONO + '" font-size="11" font-weight="' + (row.match ? "800" : "600") + '" fill="' + (row.match ? "var(--green)" : "var(--text)") + '">' + esc(row.sp) + "</text>"
          + '<rect x="120" y="' + ry + '" width="' + row.w + '" height="22" rx="7" fill="' + (row.match ? "var(--green-bg)" : "var(--bg-panel)") + '" stroke="' + (row.match ? "var(--green-solid)" : "var(--border-strong)") + '" stroke-width="' + (row.match ? "2" : "1") + '"/>'
          + '<text x="' + (120 + row.w + 10) + '" y="' + (ry + 15.5) + '" font-family="' + MONO + '" font-size="11" font-weight="800" fill="' + (row.match ? "var(--green)" : "var(--muted)") + '">' + esc(row.cost + (row.match ? "  ★ 本題" : "")) + "</text>";
      }
      svgC += footNote(isRstpCost ? "RSTP 必背：10M=2M｜100M=200k｜1G=20k｜10G=2k（剛好都是 2 乘 10 的次方！）" : "802.1D 必背：10M=100｜100M=19｜1G=4｜10G=2", 193) + "</svg>";

      return {
        id: "STP_PORT_COST",
        badge: (isRstpCost ? "RSTP 成本表 · " : "STP 成本表 · ") + hit.sp + " = " + hit.cost,
        tab2Label: "💡 白話比喻",
        svg: svgC,
        tab2HTML: makeAnalogyHTML(
          "🛣️ 路越寬越快，過路費（Cost）越便宜：" + hit.sp + " ＝ " + hit.cost,
          "STP 挑 Root Port 會挑「累計過路費最低」的路線，所以**頻寬越高，Cost 數字越小**！本題考的就是 **`" + hit.sp + "` 對應 Cost `" + hit.cost + "`**。",
          [
            isRstpCost ? "RSTP (802.1w) 改用 32-bit 避免 10G/100G 塞不下：10M=`2,000,000`、100M=`200,000`、1G=`20,000`、10G=`2,000`。" : "經典 802.1D 用 16-bit 短表格：10M=`100`、100M=`19`、1G=`4`、10G=`2`。",
            "總成本＝從自己出發一路走到 Root Bridge **沿途所有入口 Cost 加總**。"
          ]
        )
      };
    }

    // 2.5 STP Root Port 3-Step Tie-Breaker (D20 #32)
    if (/root port selection|lowest root cost|neighbor bridge id|neighbor port id/.test(full)) {
      var svgRP = svgOpen("STP Root Port 三關選舉流程圖", 206)
        + headerTitle("Non-Root Switch 選唯一 Root Port (RP) 的 3 關淘汰賽", "小者勝出")
        + box(22, 54, 178, 72, "① 最低 Root Path Cost", "沿途累計成本加總最小", "green", { hi: true })
        + arrow(200, 90, 228, 90, "var(--accent)", "cvArrBlue")
        + box(230, 54, 180, 72, "② 最低鄰居 Bridge ID", "上游送出 BPDU 的交換器", "accent")
        + arrow(410, 90, 438, 90, "var(--accent)", "cvArrBlue")
        + box(440, 54, 178, 72, "③ 最低鄰居 Port ID", "對端發送埠（非本地埠！）", "purple")
        + pill(154, 144, 332, "⚠️ 平手才往下一關比 · 第 3 關看「對端」Port ID", "amber")
        + footNote("Port ID = Port Priority（預設 128）+ 埠編號（例如 128.1 勝過 128.2）", 190) + "</svg>";
      return {
        id: "STP_RP_TIEBREAKER",
        badge: "STP 微觀念 · RP 三關選舉",
        tab2Label: "💡 白話比喻",
        svg: svgRP,
        tab2HTML: makeAnalogyHTML(
          "🏁 挑最快的門回總站：先比總路程 → 再比對方老闆牌階 → 最後比對方幾號窗口",
          "每台非根交換器只能挑 **1 個 Root Port** 當回家的最佳大門。如果兩條路**成本一樣**，就比「送 BPDU 給我的那位鄰居」誰 Bridge ID 小；再一樣就比「對端那個孔」的 Port ID 誰小！",
          [
            "第 1 關：累計 **Root Path Cost**（越低越好）。",
            "第 2 關：對端 **Sender Bridge ID**（越小越好）。",
            "第 3 關：對端 **Sender Port ID**（易錯陷阱：不是比自己這邊的埠號！）。"
          ]
        )
      };
    }

    // 2.6 Single Collision Domain = 1 Designated Port (D20 #33, #34)
    if (/\bdesignated\b/.test(q + " " + ans) && /\b(collision domain|segment|per link|shared segment)\b/.test(q + " " + ctx.coreL)) {
      var svgDP = svgOpen("STP 每個碰撞域唯一 1 個 Designated Port 圖解", 206)
        + headerTitle("單一碰撞域（鏈路）放大鏡：兩端必選出唯一 1 個 DP 負責轉發", "1 DP / Segment")
        + box(22, 56, 134, 72, "SW-A", "離 Root 較近（Cost 低）", "accent")
        + box(166, 68, 96, 48, "DP ✓", "Forwarding", "green", { hi: true })
        + arrow(262, 92, 376, 92, "var(--green-solid)", "cvArrGreen")
        + pill(268, 46, 104, "同一個碰撞域", "amber")
        + box(378, 68, 96, 48, "RP 或 BLK", "轉發或阻斷", "purple")
        + box(484, 56, 134, 72, "SW-B", "離 Root 較遠（Cost 高）", "")
        + pill(146, 140, 348, "DP 負責「把流量從 Root 方向往這段鏈路放行」", "green")
        + footNote("整段連線只有 1 個 DP；另一端若是往 Root 的最佳口就是 RP，否則 Blocking/Alternate", 188) + "</svg>";
      return {
        id: "STP_DP_PER_SEGMENT",
        badge: "STP 微觀念 · 每段碰撞域 1 DP",
        tab2Label: "💡 白話比喻",
        svg: svgDP,
        tab2HTML: makeAnalogyHTML(
          "🚦 單行道兩頭只准「離總站較近」那邊派 1 位指揮放行",
          "每一條交換器之間的連線（碰撞域），STP 都會把較靠近 Root Bridge 的那一端封為 **Designated Port（DP）**，只有它負責把流量送進這段路；若兩頭都開著不選唯一負責人，影格就會互打成迴圈！",
          [
            "每一個 **Collision Domain（網段）** 必須有且僅有 **1 個 DP**。",
            "Root Bridge 上的所有連接埠因為 Cost 都是 0，所以**全部都是 DP**。"
          ]
        )
      };
    }

    // 2.7 STP / RSTP Port States & Timers (D20 #21, #35, #36, D21 #1-25, D22 #5)
    if (/\b(blocking|listening|learning|forwarding|discarding|stable|hello timer|forward delay|max age)\b/.test(q + " " + ans)) {
      var isRstpSt = /rstp|802\.1w|discarding/.test(q + " " + ans + " " + ctx.deck);
      var hiState = "";
      if (/blocking/.test(q + " " + ans)) hiState = "Blocking";
      else if (/listening/.test(q + " " + ans)) hiState = "Listening";
      else if (/learning/.test(q + " " + ans)) hiState = "Learning";
      else if (/discarding/.test(q + " " + ans)) hiState = "Discarding";
      else if (/forwarding/.test(q + " " + ans)) hiState = "Forwarding";

      var stateRows = isRstpSt
        ? [
            { name: "Discarding", bpdu: "收 / 不轉", mac: "✗", fwd: "✗", note: "整合舊 BLK+LIS" },
            { name: "Learning", bpdu: "收 / 送", mac: "✓", fwd: "✗", note: "只學 MAC 不轉" },
            { name: "Forwarding", bpdu: "收 / 送", mac: "✓", fwd: "✓", note: "正常轉發流量" }
          ]
        : [
            { name: "Blocking", bpdu: "只收不送", mac: "✗", fwd: "✗", note: "穩定阻斷 (Max 20s)" },
            { name: "Listening", bpdu: "收 / 送", mac: "✗", fwd: "✗", note: "過渡 15s" },
            { name: "Learning", bpdu: "收 / 送", mac: "✓", fwd: "✗", note: "過渡 15s" },
            { name: "Forwarding", bpdu: "收 / 送", mac: "✓", fwd: "✓", note: "穩定轉發" }
          ];
      var svgSt = svgOpen("STP 連接埠狀態能力矩陣", 214)
        + headerTitle((isRstpSt ? "RSTP (802.1w) 三大狀態" : "傳統 STP (802.1D) 四大狀態") + "能力對照", hiState ? ("本題：" + hiState) : "Timers: 2/15/20s")
        + '<text x="90" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="9.6" font-weight="700" fill="var(--muted)">狀態</text>'
        + '<text x="232" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="9.6" font-weight="700" fill="var(--muted)">BPDU</text>'
        + '<text x="348" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="9.6" font-weight="700" fill="var(--muted)">學 MAC</text>'
        + '<text x="438" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="9.6" font-weight="700" fill="var(--muted)">轉發資料</text>'
        + '<text x="550" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="9.6" font-weight="700" fill="var(--muted)">備註</text>';
      for (var sr = 0; sr < stateRows.length; sr++) {
        var srow = stateRows[sr];
        var sy = 62 + sr * 31;
        var isHi = srow.name === hiState || (hiState === "Forwarding" && /designated|root/.test(q) && srow.name === "Forwarding");
        svgSt += '<rect x="20" y="' + sy + '" width="600" height="25" rx="7" fill="' + (isHi ? "var(--green-bg)" : "var(--bg-panel)") + '" stroke="' + (isHi ? "var(--green-solid)" : "var(--border)") + '" stroke-width="' + (isHi ? "1.9" : "1") + '"/>'
          + '<text x="90" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + MONO + '" font-size="10.2" font-weight="800" fill="' + (isHi ? "var(--green)" : "var(--text)") + '">' + esc(srow.name + (isHi ? " ★" : "")) + "</text>"
          + '<text x="232" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="9.8" font-weight="600" fill="var(--text)">' + esc(srow.bpdu) + "</text>"
          + '<text x="348" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="10.5" font-weight="800" fill="' + (srow.mac === "✓" ? "var(--green)" : "var(--red)") + '">' + srow.mac + "</text>"
          + '<text x="438" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="10.5" font-weight="800" fill="' + (srow.fwd === "✓" ? "var(--green)" : "var(--red)") + '">' + srow.fwd + "</text>"
          + '<text x="550" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="9.3" fill="var(--muted)">' + esc(srow.note) + "</text>";
      }
      svgSt += footNote(isRstpSt ? "RSTP 把 Disabled + Blocking + Listening 合併為 Discarding（收斂秒級）" : "預設 STP 計時器：Hello 2s · Forward Delay 15s (LIS+LRN=30s) · Max Age 20s", 198) + "</svg>";

      var stTip = {
        Blocking: "Blocking 就像「拉下鐵門但留對講機」：不轉發資料、不學 MAC，但會**持續聽 BPDU** 隨時準備在斷線時救場！",
        Listening: "Listening 是「只聽哨聲不抄名單」：會收發 BPDU 確認拓撲穩了沒，但**還不學 MAC 也不轉發資料**（15 秒）。",
        Learning: "Learning 是「先偷偷背名單還不開閘」：開始學習來源 MAC 寫入表內，但**仍然不轉發資料訊框**（15 秒）。",
        Forwarding: "Forwarding 是「綠燈全開」：收發 BPDU、學 MAC、轉發資料樣樣來（Root Port 與 Designated Port 的穩定狀態）。",
        Discarding: "RSTP 的 Discarding 一次包辦舊版 Disabled + Blocking + Listening，不學 MAC 也不轉發資料。"
      }[hiState] || "口訣記法：Blocking 只聽 BPDU；Listening 收發 BPDU；Learning 加學 MAC；Forwarding 才真正轉發！";

      return {
        id: "STP_PORT_STATES",
        badge: "STP 狀態矩陣" + (hiState ? (" · " + hiState) : ""),
        tab2Label: "💡 白話比喻",
        svg: svgSt,
        tab2HTML: makeAnalogyHTML("🚪 " + (hiState || "STP") + " 狀態就像分階段開門安檢", stTip, splitSentences(c.core_zh || "", 3))
      };
    }

    // 2.8 PortFast / BPDU Guard / Root Guard / Loop Guard (D21 #26+, Q256)
    if (/\b(portfast|bpdu ?guard|root ?guard|loop ?guard|bpdu ?filter)\b/.test(q + " " + ctx.topicL)) {
      var isGuard = /bpdu ?guard/.test(q + " " + ans + " " + ctx.topicL);
      var isRootG = /root ?guard/.test(q + " " + ans + " " + ctx.topicL);
      var svgPF = svgOpen("STP PortFast 與 BPDU Guard 保護機制圖", 206)
        + headerTitle(isRootG ? "Root Guard：防止外來交換器搶走 Root Bridge" : "接終端電腦黃金組合：PortFast（秒通）＋ BPDU Guard（防私接）", c.badge || "")
        + box(22, 62, 118, 60, "PC / 印表機", "Access Edge 埠", "")
        + arrow(140, 92, 178, 92, "var(--green-solid)", "cvArrGreen")
        + box(180, 50, 172, 84, "PortFast", "跳過 LIS/LRN (30s)｜秒進 Forwarding", !isGuard && !isRootG ? "green" : "accent", { hi: !isGuard && !isRootG })
        + arrow(352, 92, 392, 92, "var(--red-solid)", "cvArrRed")
        + box(394, 50, 224, 84, isRootG ? "Root Guard" : "BPDU Guard", isRootG ? "收到更優 BPDU → Root-Inconsistent" : "收到任何 BPDU → 立即 Err-Disable", isGuard || isRootG ? "red" : "amber", { hi: isGuard || isRootG })
        + footNote("PortFast 另一大好處：終端插拔開關機不會發送 TCN，避免全網清空 MAC 表！", 184) + "</svg>";
      return {
        id: "STP_PORTFAST_GUARDS",
        badge: "STP 防護 · " + (isRootG ? "Root Guard" : (isGuard ? "BPDU Guard" : "PortFast")),
        tab2Label: "💡 白話比喻",
        svg: svgPF,
        tab2HTML: makeAnalogyHTML(
          "⚡ 員工走快速通道（PortFast），偷帶交換器就當場鎖門（BPDU Guard）",
          isGuard ? "PortFast 接電腦本來不該收到交換器才發的 BPDU；一旦**BPDU Guard** 偵測到有人偷插小交換器送進 BPDU，立刻把該孔打成 **err-disable** 保護全網！" : "電腦開機不該傻等 30 秒 Listening+Learning（會讓 DHCP 逾時）！開啟 **PortFast** 直接跳進 Forwarding，而且電腦插拔也不會觸發 TCN 驚動全網交換器。",
          splitSentences(c.core_zh || "", 3)
        )
      };
    }

    // 2.9 PVST / RSTP Link Types / Alternate-vs-Backup / BPDU / Root Bridge
    if (/\bpvst\b/.test(full)) {
      var svgPV = svgOpen("PVST Per-VLAN 生成樹圖解", 204)
        + headerTitle("PVST+（Cisco 專有）：每個 VLAN 各自跑一棵獨立的生成樹", "Load Balancing")
        + box(24, 54, 272, 102, "VLAN 10 的生成樹", "SW1 當 Root · 走左線轉發／右線阻斷", "accent", { hi: true })
        + box(344, 54, 272, 102, "VLAN 20 的生成樹", "SW2 當 Root · 走右線轉發／左線阻斷", "green", { hi: true })
        + footNote("優點：兩條上連都能承載不同 VLAN 流量，達到 L2 負載平衡不浪費備援頻寬！", 186) + "</svg>";
      return {
        id: "STP_PVST_ROOT_RSTP",
        badge: "STP · PVST 分 VLAN 運作",
        tab2Label: "💡 白話比喻",
        svg: svgPV,
        tab2HTML: makeAnalogyHTML("🌳 每個部門各自畫一條避難動線（VLAN 10 走左門，VLAN 20 走右門）", "傳統 CST 全部 VLAN 共用一棵樹，備援線永遠空閒；Cisco **PVST+** 讓每個 VLAN 獨立選自己的 Root Bridge，左右兩條線都能分流利用！", splitSentences(c.core_zh || "", 3))
      };
    }
    if (/rstp.*link type|edge.*point-to-point.*shared/.test(q + " " + ans)) {
      var hiLt = /shared|half-duplex/.test(q + " " + ans) ? "Shared" : (/edge/.test(q + " " + ans) ? "Edge" : (/point-to-point|full-duplex/.test(q + " " + ans) ? "Point-to-point" : ""));
      var svgLT = svgOpen("RSTP 三種鏈路類型圖解", 204)
        + headerTitle("RSTP 三大 Link Type（依雙工模式／接終端自動判斷）", hiLt || "3 Types")
        + box(22, 54, 186, 86, "Edge 邊緣埠", "接 PC / 終端（等同 PortFast）", hiLt === "Edge" ? "green" : "", { hi: hiLt === "Edge" })
        + box(227, 54, 186, 86, "Point-to-point", "Full-Duplex 接交換器（秒交握）", hiLt === "Point-to-point" ? "green" : "accent", { hi: hiLt === "Point-to-point" })
        + box(432, 54, 186, 86, "Shared 共享型", "Half-Duplex 接舊 Hub", hiLt === "Shared" ? "green" : "amber", { hi: hiLt === "Shared" })
        + footNote("只有 Point-to-point（全雙工）能執行 RSTP Proposal/Agreement 秒速同步交握！", 180) + "</svg>";
      return {
        id: "STP_PVST_ROOT_RSTP",
        badge: "RSTP · 鏈路類型" + (hiLt ? (" · " + hiLt) : ""),
        tab2Label: "💡 白話精講",
        svg: svgLT,
        tab2HTML: buildCardPlainHTML(c, { head: "🔗 RSTP 判斷鏈路是否能秒速收斂的依據" })
      };
    }
    if (/\b(alternate|backup)\b/.test(q + " " + ans) && /rstp|port role|designated/.test(q + " " + ctx.coreL)) {
      var isBk = /backup/.test(q + " " + ans);
      var svgAR = svgOpen("RSTP Alternate vs Backup 埠角色圖解", 204)
        + headerTitle("RSTP 備援雙角色：看清它當「誰」的備胎！", isBk ? "Backup = 備 DP" : "Alternate = 備 RP")
        + box(24, 52, 276, 98, "Alternate Port（替代埠）", "Root Port (RP) 的備胎｜收到別台 SW 較優 BPDU", !isBk ? "green" : "accent", { hi: !isBk })
        + box(340, 52, 276, 98, "Backup Port（備份埠）", "Designated Port (DP) 的備胎｜同一段 Hub 收到自己 BPDU", isBk ? "green" : "purple", { hi: isBk })
        + footNote("口訣：Alt 替 RP（對別台），Bk 備 DP（接 Hub 自己對自己）！兩者皆屬 Discarding 狀態", 182) + "</svg>";
      return {
        id: "STP_PVST_ROOT_RSTP",
        badge: "RSTP · " + (isBk ? "Backup Port" : "Alternate Port"),
        tab2Label: "💡 白話比喻",
        svg: svgAR,
        tab2HTML: makeAnalogyHTML("🧩 備胎分工：Alternate 是 RP 的副駕駛，Backup 是 DP 的影子", "記住這對秒殺考點：**Alternate Port** 接別台交換器，替換 **Root Port**；**Backup Port** 接在共享 Hub 上收到自己送出的 BPDU，替換 **Designated Port**。", splitSentences(c.core_zh || "", 3))
      };
    }
    if (/\bbpdu\b/.test(q) && /send|only|originate|root bridge/.test(q + " " + ans)) {
      var svgBP = svgOpen("802.1D STP BPDU 發送方向圖解", 204)
        + headerTitle("傳統 802.1D：只有 Root Bridge 主動產生 BPDU，其餘只負責轉發！", "Every 2s")
        + box(238, 42, 164, 46, "👑 Root Bridge", "每 2 秒發出 Hello BPDU", "green", { hi: true })
        + arrow(272, 88, 174, 128, "var(--green-solid)", "cvArrGreen")
        + arrow(368, 88, 466, 128, "var(--green-solid)", "cvArrGreen")
        + box(64, 128, 176, 44, "Non-Root SW2", "收到後轉發（不自造）", "accent")
        + box(400, 128, 176, 44, "Non-Root SW3", "收到後轉發（不自造）", "accent")
        + footNote("對比：RSTP (802.1w) 每台交換器都會每 2 秒自己發 Hello BPDU 給鄰居（3 次沒收到即斷線＝6s）", 192) + "</svg>";
      return {
        id: "STP_PVST_ROOT_RSTP",
        badge: "STP · BPDU 發送規則",
        tab2Label: "💡 白話比喻",
        svg: svgBP,
        tab2HTML: makeAnalogyHTML("📣 傳統 802.1D 像總部廣播傳話：只有老大發號施令，小弟接力轉傳", "在經典 **802.1D STP** 中，穩定後只有 **Root Bridge** 會每 2 秒產生 Hello BPDU；Non-Root 交換器收到後更新成本再向下轉送。到了 **RSTP (802.1w)** 才改成大家每 2 秒互相點名！", splitSentences(c.core_zh || "", 3))
      };
    }

    return null;
  }

  function tryIpv4HeaderField(c, ctx) {
    if (ctx.deck !== "JW2D10" && ctx.deck !== "W2D4" && !/\bipv4 header\b|\bip header\b/.test(ctx.qAndT)) return null;
    var q = (ctx.enQ + " " + ctx.topicL + " " + stripMd(c.ans_en || "")).toLowerCase();
    var hi = "";
    if (/\bversion\b/.test(q) && !/ipv6/.test(q)) hi = "VER";
    else if (/\bihl\b|internet header length/.test(q)) hi = "IHL";
    else if (/\bdscp\b|diffserv/.test(q)) hi = "DSCP";
    else if (/\becn\b|explicit congestion/.test(q)) hi = "ECN";
    else if (/\btotal length\b/.test(q)) hi = "LEN";
    else if (/\bidentification\b/.test(q)) hi = "ID";
    else if (/\bflags?\b|\bdf\b|\bmf\b|don't fragment|more fragments/.test(q)) hi = "FLAGS";
    else if (/\bfragment offset\b/.test(q)) hi = "FRAG";
    else if (/\bttl\b|time to live/.test(q)) hi = "TTL";
    else if (/\bprotocol\b/.test(q)) hi = "PROTO";
    else if (/\bchecksum\b/.test(q)) hi = "CHK";
    else if (/\bsource ip\b/.test(q)) hi = "SRC";
    else if (/\bdestination ip\b/.test(q)) hi = "DST";
    else return null;

    var t = function (k, base) { return hi === k ? "green" : (base || ""); };
    var svg = svgOpen("IPv4 20-Byte 表頭欄位定位圖", 214)
      + headerTitle("IPv4 封包表頭（20 Bytes）— 本題考點已亮綠框", hi)
      + box(20, 40, 82, 30, "Ver (4b)", "", t("VER", "accent"), { hi: hi === "VER", fs: 9.8, rx: 6 })
      + box(106, 40, 82, 30, "IHL (4b)", "", t("IHL", "accent"), { hi: hi === "IHL", fs: 9.8, rx: 6 })
      + box(192, 40, 122, 30, "DSCP (6b)", "", t("DSCP", "purple"), { hi: hi === "DSCP", fs: 9.8, rx: 6 })
      + box(318, 40, 92, 30, "ECN (2b)", "", t("ECN", "purple"), { hi: hi === "ECN", fs: 9.8, rx: 6 })
      + box(414, 40, 206, 30, "Total Length (16b)", "", t("LEN"), { hi: hi === "LEN", fs: 9.8, rx: 6 })
      + box(20, 76, 290, 30, "Identification (16b)", "", t("ID"), { hi: hi === "ID", fs: 9.8, rx: 6 })
      + box(314, 76, 118, 30, "Flags (3b)", "0 | DF | MF", t("FLAGS", "amber"), { hi: hi === "FLAGS", fs: 9.6, rx: 6 })
      + box(436, 76, 184, 30, "Frag Offset (13b)", "", t("FRAG"), { hi: hi === "FRAG", fs: 9.6, rx: 6 })
      + box(20, 112, 178, 30, "TTL (8b)", "每跳 −1", t("TTL", "amber"), { hi: hi === "TTL", fs: 9.8, rx: 6 })
      + box(202, 112, 204, 30, "Protocol (8b)", "TCP=6 · UDP=17", t("PROTO", "purple"), { hi: hi === "PROTO", fs: 9.8, rx: 6 })
      + box(410, 112, 210, 30, "Header Checksum (16b)", "", t("CHK"), { hi: hi === "CHK", fs: 9.6, rx: 6 })
      + box(20, 148, 296, 28, "Source IP Address (32b)", "", t("SRC", "accent"), { hi: hi === "SRC", fs: 9.8, rx: 6 })
      + box(324, 148, 296, 28, "Destination IP Address (32b)", "", t("DST", "accent"), { hi: hi === "DST", fs: 9.8, rx: 6 })
      + footNote(c.trap_zh || c.core_zh || "最小 IPv4 表頭 20 Bytes（IHL=5）；最大 60 Bytes（含 Options）", 197) + "</svg>";

    return {
      id: "IPV4_HEADER_FIELD",
      badge: "IPv4 表頭 · " + hi + " 欄位",
      tab2Label: "💡 白話精講",
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: "📦 IPv4 表頭亮燈欄位：" + hi })
    };
  }

  function tryIpProtocolNumber(c, ctx) {
    if (!/\bip protocol number\b/.test(ctx.qAndT)) return null;
    var protos = [
      { n: "1", p: "ICMP" },
      { n: "6", p: "TCP" },
      { n: "17", p: "UDP" },
      { n: "88", p: "EIGRP" },
      { n: "89", p: "OSPF" }
    ];
    var qAns = (ctx.enQ + " " + stripMd(c.ans_en || "")).toUpperCase();
    var hi = protos.find(function (x) { return new RegExp("\\b" + x.p + "\\b|\\b" + x.n + "\\b").test(qAns); });
    var svg = svgOpen("IP 協定編號速查表", 198)
      + headerTitle("IPv4 表頭 Protocol 欄位必背編號（用來指明上層內容）", hi ? (hi.p + " = " + hi.n) : "RFC 790");
    for (var i = 0; i < protos.length; i++) {
      var pr = protos[i];
      var isHi = hi && hi.p === pr.p;
      svg += box(20 + i * 122, 54, 112, 82, pr.n, pr.p, isHi ? "green" : "accent", { hi: isHi, fs: 22, sfs: 11.5 });
    }
    svg += footNote("IP 收到封包後看這個號碼決定交給 ICMP(1)、TCP(6)、UDP(17)、EIGRP(88) 或 OSPF(89)", 172) + "</svg>";
    return {
      id: "IP_PROTO_NUM",
      badge: "IP 協定編號" + (hi ? (" · " + hi.p + " = " + hi.n) : ""),
      tab2Label: "💡 白話精講",
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: "🔢 記住號碼 " + (hi ? (hi.n + " ↔ " + hi.p) : "") + "，避免跟 TCP/UDP Port 搞混！" })
    };
  }

  function tryIpv4ClassBits(c, ctx) {
    if (!/\bclass\s+[abcde]\b/.test(ctx.qAndT) || !/\b(binary|octet|bit|range|first|leading)\b/.test(ctx.qAndT)) return null;
    var classes = [
      { cls: "A", bits: "0xxxxxxx", rng: "1 – 126" },
      { cls: "B", bits: "10xxxxxx", rng: "128 – 191" },
      { cls: "C", bits: "110xxxxx", rng: "192 – 223" },
      { cls: "D", bits: "1110xxxx", rng: "224 – 239 (群播)" },
      { cls: "E", bits: "1111xxxx", rng: "240 – 255 (保留)" }
    ];
    var mC = (ctx.enQ + " " + stripMd(c.ans_en || "")).match(/\bclass\s+([a-e])\b/i);
    var hi = mC ? mC[1].toUpperCase() : "";
    var svg = svgOpen("IPv4 Class A-E 前導位元圖解", 204)
      + headerTitle("IPv4 Class A–E 規律：『0』每次往右移一格！", hi ? ("Class " + hi) : "First Octet");
    for (var i = 0; i < classes.length; i++) {
      var cl = classes[i];
      var isHi = cl.cls === hi;
      svg += box(20 + i * 122, 48, 112, 86, "Class " + cl.cls, cl.bits, isHi ? "green" : "", { hi: isHi, fs: 13.5, sfs: 10.2 })
        + pill(20 + i * 122, 144, 112, cl.rng, isHi ? "green" : "accent");
    }
    svg += footNote("127.0.0.0/8（01111111）保留給本機迴路 Loopback 測試", 188) + "</svg>";
    return {
      id: "IPV4_CLASS_BITS",
      badge: "IPv4 Class " + (hi || "A–E") + " 位元規則",
      tab2Label: "💡 白話比喻",
      svg: svg,
      tab2HTML: makeAnalogyHTML("👉 超好背規律：第一個 `0` 每次右移一格", "A=`0`、B=`10`、C=`110`、D=`1110`、E=`1111`！記住這個規律，任何一個 Class 的十進位範圍都能當場換算出來。", splitSentences(c.core_zh || "", 3))
    };
  }

  var PORT_DB = [
    { key: "ftp data", proto: "TCP", port: "20", desc: "FTP 主動模式資料通道", tip: "FTP 雙埠：20 資料（Data）、21 控制（Control）" },
    { key: "ftp control", proto: "TCP", port: "21", desc: "FTP 控制與指令通道", tip: "登入帳號與 cd/get 指令走 TCP 21；實際檔案資料走 TCP 20" },
    { key: "ssh", proto: "TCP", port: "22", desc: "加密遠端終端管理（取代 Telnet）", tip: "加密管理首選 TCP 22；SCP/SFTP 也走這個埠！" },
    { key: "telnet", proto: "TCP", port: "23", desc: "明文遠端終端管理（不安全）", tip: "帳密全程明文易被竊聽，考試一律推薦改用 SSH (22)" },
    { key: "smtp", proto: "TCP", port: "25", desc: "簡易郵件傳送（寄信）", tip: "SMTP 寄信 TCP 25；POP3 收信 110；IMAP 同步 143" },
    { key: "dns", proto: "UDP/TCP", port: "53", desc: "網域名稱解析", tip: "一般查詢 UDP 53；Zone Transfer / 超大封包 TCP 53" },
    { key: "dhcp server", proto: "UDP", port: "67", desc: "DHCP 伺服器監聽埠", tip: "Server=67、Client=68（記法：S 在後但數字較小 67）" },
    { key: "dhcp client", proto: "UDP", port: "68", desc: "DHCP 用戶端監聽埠", tip: "Client=68 接收 Server=67 發回的 Offer / ACK" },
    { key: "tftp", proto: "UDP", port: "69", desc: "簡易檔傳（免驗證、盡力傳送）", tip: "TFTP 輕量免帳密走 UDP 69；FTP 需驗證可靠走 TCP 20/21" },
    { key: "http", proto: "TCP", port: "80", desc: "明文網頁傳輸", tip: "不加密網頁走 TCP 80；加密 HTTPS 走 TCP 443" },
    { key: "pop3", proto: "TCP", port: "110", desc: "郵件收取（下載）", tip: "POP3 = TCP 110；IMAP = TCP 143" },
    { key: "ntp", proto: "UDP", port: "123", desc: "網路時間同步協定", tip: "記口訣 1-2-3 對時鐘（UDP 123）！" },
    { key: "imap", proto: "TCP", port: "143", desc: "郵件同步收取協定", tip: "IMAP 支援資料夾雙向同步（TCP 143）" },
    { key: "snmp agent", proto: "UDP", port: "161", desc: "SNMP 代理（被監控設備輪詢）", tip: "161 收 NMS 的 Get/Set；162 由 Agent 主動送 Trap 給 Manager！" },
    { key: "snmp manager", proto: "UDP", port: "162", desc: "SNMP 管理端接收 Trap/Inform", tip: "161 被動查詢、162 主動警報（Trap）" },
    { key: "https", proto: "TCP", port: "443", desc: "TLS/SSL 加密網頁傳輸", tip: "HTTPS = HTTP + TLS 加密，固定 TCP 443" },
    { key: "syslog", proto: "UDP", port: "514", desc: "系統日誌回報", tip: "Syslog 預設走 UDP 514 追求低開銷" },
    { key: "tacacs", proto: "TCP", port: "49", desc: "Cisco AAA（全封包加密）", tip: "TACACS+ = TCP 49；RADIUS = UDP 1812/1813" },
    { key: "radius", proto: "UDP", port: "1812/1813", desc: "開放標準 AAA（認證/計費）", tip: "1812 認證授權、1813 計費；只加密密碼欄位" },
    { key: "capwap", proto: "UDP", port: "5246/5247", desc: "AP ↔ WLC 隧道協定", tip: "5246 控制通道（DTLS 加密）、5247 資料通道（預設明文）" }
  ];

  function tryPortVisuals(c, ctx) {
    // IANA Port Range Bar (D30 #57-60)
    if (/\b(well-known|registered|dynamic|ephemeral)\b/.test(ctx.qAndT) && /\bport\b/.test(ctx.qAndT) && /1023|1024|49151|49152|65535/.test(ctx.enQ + " " + stripMd(c.ans_en || ""))) {
      var hiR = /registered/.test(ctx.qAndT) ? "REG" : (/dynamic|ephemeral|private/.test(ctx.qAndT) ? "DYN" : "WK");
      var svgR = svgOpen("IANA TCP/UDP 埠號範圍分區圖", 204)
        + headerTitle("IANA 三大 Port 範圍（16-bit：0 ～ 65535）", hiR === "WK" ? "0–1023" : (hiR === "REG" ? "1024–49151" : "49152–65535"))
        + box(22, 56, 178, 76, "Well-Known 系統埠", "0 – 1023", hiR === "WK" ? "green" : "accent", { hi: hiR === "WK", fs: 10.6 })
        + box(212, 56, 216, 76, "Registered 註冊埠", "1024 – 49151", hiR === "REG" ? "green" : "purple", { hi: hiR === "REG", fs: 10.6 })
        + box(440, 56, 178, 76, "Dynamic / Ephemeral", "49152 – 65535", hiR === "DYN" ? "green" : "amber", { hi: hiR === "DYN", fs: 10.6 })
        + footNote("Client 主動連線會隨機挑 Dynamic 埠當「來源埠」，目的地連向 Server 的 Well-Known 埠", 178) + "</svg>";
      return {
        id: "IANA_PORT_RANGE",
        badge: "IANA 埠號範圍",
        tab2Label: "💡 白話精講",
        svg: svgR,
        tab2HTML: buildCardPlainHTML(c, { head: "🏷️ 16-bit Port 號三區分類速記" })
      };
    }

    // Specific Well-Known Service Port (e.g. D30 #34 SNMP agent = UDP 161)
    if (!/\b(stand for|enable|configure)\b/.test(ctx.enQ.toLowerCase()) && /\bport\s*\d{2,5}\b|\bport\s*\[\.{2,}\]/.test(ctx.enQ.toLowerCase())) {
      var probe = (ctx.enQ + " " + stripMd(c.ans_en || "")).toLowerCase();
      var hit = null;
      for (var i = 0; i < PORT_DB.length; i++) {
        var pd = PORT_DB[i];
        var keyRe = new RegExp("\\b" + pd.key.replace(/\s+/g, "\\s+") + "\\b");
        if (keyRe.test(probe)) { hit = pd; break; }
      }
      if (hit) {
        var svgP = svgOpen(hit.key.toUpperCase() + " 埠號圖解", 206)
          + headerTitle(hit.key.toUpperCase() + " 傳輸層規格：" + hit.proto + " Port " + hit.port, c.badge || "")
          + box(26, 60, 146, 72, "Client / NMS", "動態來源埠", "accent")
          + arrow(172, 96, 464, 96, "var(--green-solid)", "cvArrGreen")
          + pill(226, 64, 186, hit.proto + " · Port " + hit.port, "green", true)
          + pill(226, 108, 186, hit.desc, "purple", false)
          + box(466, 60, 148, 72, hit.key.toUpperCase(), "監聽 Port " + hit.port, "green", { hi: true })
          + footNote(hit.tip, 184) + "</svg>";
        return {
          id: "L4_PORT_NUM",
          badge: hit.proto + " Port " + hit.port + " · " + hit.key.toUpperCase(),
          tab2Label: "💡 白話精講",
          svg: svgP,
          tab2HTML: makeAnalogyHTML("☎️ 專線分機號碼：" + hit.key.toUpperCase() + " ＝ " + hit.proto + " " + hit.port, hit.tip, splitSentences(c.core_zh || "", 3))
        };
      }
    }
    return null;
  }

  function trySyslogVisuals(c, ctx) {
    if (ctx.deck !== "JW6D41" && !/\bsyslog\b/.test(ctx.qAndT)) return null;
    var q = (ctx.enQ + " " + stripMd(c.ans_en || "")).toLowerCase();

    // Severity 0–7 Thermometer (D41 #16–30)
    if (/\bseverity\b/.test(q) || /\b(emergencies|emergency|alert|critical|error|warning|notification|informational|debugging)\b/.test(q)) {
      var levels = [
        { lv: "0", nm: "Emergency", zh: "緊急", tone: "red" },
        { lv: "1", nm: "Alert", zh: "警報", tone: "red" },
        { lv: "2", nm: "Critical", zh: "嚴重", tone: "red" },
        { lv: "3", nm: "Error", zh: "錯誤", tone: "amber" },
        { lv: "4", nm: "Warning", zh: "警告", tone: "amber" },
        { lv: "5", nm: "Notice", zh: "通知", tone: "purple" },
        { lv: "6", nm: "Info", zh: "資訊", tone: "accent" },
        { lv: "7", nm: "Debug", zh: "除錯", tone: "" }
      ];
      var hitLv = levels.find(function (x) {
        return new RegExp("\\b" + x.lv + "\\s*=|=\\s*" + x.lv + "\\b|\\b" + x.nm.toLowerCase() + "s?\\b").test(q)
          || stripMd(c.ans_en || "").trim().toLowerCase().indexOf(x.nm.toLowerCase()) === 0
          || stripMd(c.ans_en || "").trim() === x.lv;
      });
      var svgLv = svgOpen("Syslog 嚴重度 0 到 7 階梯圖", 210)
        + headerTitle("Syslog Severity 等級：數字越小越嚴重（0 最緊急 → 7 最詳細）", hitLv ? (hitLv.lv + " = " + hitLv.nm) : "0–7 Scale");
      for (var i = 0; i < levels.length; i++) {
        var lv = levels[i];
        var isHi = hitLv && hitLv.lv === lv.lv;
        var bx = 20 + i * 75.5;
        svgLv += box(bx, isHi ? 44 : 58, 69, isHi ? 98 : 84, lv.lv, lv.nm, isHi ? "green" : lv.tone, { hi: isHi, fs: 18, sfs: 8.8, subMono: false });
        if (isHi) svgLv += pill(bx, 149, 69, "本題 ★", "green");
      }
      svgLv += footNote("必背口訣：Every Awesome Cisco Engineer Will Need Icecream Daily (0→7)", 194) + "</svg>";
      return {
        id: "SYSLOG_SEVERITY",
        badge: "Syslog 嚴重度" + (hitLv ? (" · " + hitLv.lv + " " + hitLv.nm) : ""),
        tab2Label: "💡 白話比喻",
        svg: svgLv,
        tab2HTML: makeAnalogyHTML(
          "🚨 數字越小越火燒屁股：" + (hitLv ? ("Level " + hitLv.lv + " = " + hitLv.nm + "（" + hitLv.zh + "）") : "0–7 級"),
          "設 `logging trap 4` 時會收集 **0～4** 所有比 4 更嚴重（數字 ≤ 4）的訊息！口訣：**E**very(0) **A**wesome(1) **C**isco(2) **E**ngineer(3) **W**ill(4) **N**eed(5) **I**cecream(6) **D**aily(7)。",
          splitSentences(c.core_zh || "", 3)
        )
      };
    }

    // Syslog Message Format Anatomy (D41 #1–15)
    if (/\b(syslog message format|seq:timestamp|facility|mnemonic|description)\b/.test(q)) {
      var fields = [
        { k: "seq", lbl: "seq", sub: "序號" },
        { k: "timestamp", lbl: "timestamp", sub: "時間戳" },
        { k: "facility", lbl: "%facility", sub: "硬體/協定" },
        { k: "severity", lbl: "severity", sub: "0–7 級別" },
        { k: "mnemonic", lbl: "mnemonic", sub: "事件代碼" },
        { k: "description", lbl: "description", sub: "詳細說明" }
      ];
      var hiF = fields.find(function (f) { return stripMd(c.ans_en || "").toLowerCase().indexOf(f.k) !== -1; });
      if (!hiF) hiF = fields.find(function (f) { return q.indexOf(f.k) !== -1 && q.indexOf("seq:timestamp") === -1; });
      var svgFmt = svgOpen("Syslog 訊息格式結構圖", 200)
        + headerTitle("Cisco Syslog 訊息標準格式拆解", hiF ? ("本題：" + hiF.k) : "6 Fields");
      for (var fi = 0; fi < fields.length; fi++) {
        var fd = fields[fi];
        var isHiF = hiF && hiF.k === fd.k;
        svgFmt += box(20 + fi * 101, 56, 94, 72, fd.lbl, fd.sub, isHiF ? "green" : "accent", { hi: isHiF, fs: 10.2, sfs: 9.2, subMono: false });
      }
      svgFmt += footNote("範例：*Mar 1 00:01:02: %LINK-3-UPDOWN: Interface Gi0/1, changed state to down", 174) + "</svg>";
      return {
        id: "SYSLOG_FORMAT",
        badge: "Syslog 格式" + (hiF ? (" · " + hiF.k) : ""),
        tab2Label: "💡 白話精講",
        svg: svgFmt,
        tab2HTML: buildCardPlainHTML(c, { head: "📜 Syslog 欄位：" + (hiF ? (hiF.k + "（" + hiF.sub + "）") : "6 大組成") })
      };
    }

    return null;
  }

  function tryOspfMicroVisual(c, ctx) {
    if (ctx.isStpDeck || ctx.isStpText) return null;
    if (!ctx.isOspfDeck && !/\b(ospf|lsdb|lsa|dr\/bdr|area 0|reference-bandwidth|router-id|exstart|2-way|dijkstra|spf)\b/.test(ctx.qAndT)) return null;
    var q = (ctx.enQ + " " + stripMd(c.ans_en || "")).toLowerCase();

    // OSPF 7 Neighbor States (D27 #24)
    if (/\b(neighbor state|down|init|2-way|exstart|exchange|loading|full)\b/.test(q) && /\bstate|elect|dbd|lsr|lsu|hello\b/.test(q + " " + ctx.coreL)) {
      var states = [
        { k: "down", lbl: "Down" },
        { k: "init", lbl: "Init" },
        { k: "2-way", lbl: "2-Way" },
        { k: "exstart", lbl: "ExStart" },
        { k: "exchange", lbl: "Exchange" },
        { k: "loading", lbl: "Loading" },
        { k: "full", lbl: "Full" }
      ];
      var hiS = states.find(function (s) { return stripMd(c.ans_en || "").toLowerCase().indexOf(s.k) !== -1; });
      if (!hiS) hiS = states.find(function (s) { return new RegExp("\\b" + s.k + "\\b").test(ctx.enQ.toLowerCase()); });
      var svgO = svgOpen("OSPF 七大鄰居狀態圖解", 206)
        + headerTitle("OSPF 鄰居狀態機：Down → Full（DROther 彼此正常停在 2-Way）", hiS ? ("本題：" + hiS.lbl) : "7 States");
      for (var i = 0; i < states.length; i++) {
        var st = states[i];
        var isHi = hiS && hiS.k === st.k;
        var sx = 18 + i * 87;
        svgO += box(sx, 58, 76, 56, st.lbl, (i + 1) + "/7", isHi ? "green" : (st.k === "2-way" ? "amber" : "accent"), { hi: isHi, fs: 10.2 });
        if (i < states.length - 1) svgO += arrow(sx + 76, 86, sx + 87, 86, "var(--accent)", "cvArrBlue");
      }
      svgO += pill(22, 134, 186, "2-Way：選 DR / BDR", hiS && hiS.k === "2-way" ? "green" : "amber")
        + pill(222, 134, 198, "ExStart/Exchange：比 MTU 與 DBD", hiS && (hiS.k === "exstart" || hiS.k === "exchange") ? "green" : "purple")
        + pill(434, 134, 186, "Full：LSDB 完整同步 ✓", hiS && hiS.k === "full" ? "green" : "accent")
        + footNote("卡在 ExStart/Exchange 通常是兩端介面 MTU 不一致！", 188) + "</svg>";
      return {
        id: "OSPF_STATES",
        badge: "OSPF 狀態機" + (hiS ? (" · " + hiS.lbl) : ""),
        tab2Label: "💡 白話精講",
        svg: svgO,
        tab2HTML: buildCardPlainHTML(c, { head: "🔄 OSPF 鄰居進入 " + (hiS ? hiS.lbl : "下一狀態") + " 的關鍵條件" })
      };
    }

    // OSPF Area Router Roles (D26 #9-20)
    if (/\b(internal router|backbone router|abr|asbr|area border|autonomous system boundary)\b/.test(q + " " + ctx.topicL)) {
      var role = /asbr|boundary/.test(q) ? "ASBR" : (/abr|border/.test(q) ? "ABR" : (/backbone/.test(q) ? "Backbone" : "Internal"));
      var svgA = svgOpen("OSPF 區域路由器角色圖", 206)
        + headerTitle("OSPF 路由器四大角色定位（所有非零區必須連上 Area 0）", "本題：" + role)
        + box(22, 54, 136, 76, "Internal", "全介面在同 1 區", role === "Internal" ? "green" : "", { hi: role === "Internal" })
        + box(172, 54, 136, 76, "Backbone", "至少 1 介面在 Area 0", role === "Backbone" ? "green" : "accent", { hi: role === "Backbone" })
        + box(322, 54, 136, 76, "ABR", "跨 Area 0 與其他區", role === "ABR" ? "green" : "purple", { hi: role === "ABR" })
        + box(472, 54, 146, 76, "ASBR", "接外部路由協定重分布", role === "ASBR" ? "green" : "amber", { hi: role === "ASBR" })
        + footNote("同一台路由器可以同時身兼 Backbone Router ＋ ABR（如 Area 0 與 Area 1 之間）", 178) + "</svg>";
      return {
        id: "OSPF_AREA_ROLES",
        badge: "OSPF 角色 · " + role,
        tab2Label: "💡 白話精講",
        svg: svgA,
        tab2HTML: buildCardPlainHTML(c, { head: "🗺️ OSPF 區域角色：" + role })
      };
    }

    // OSPF Router-ID & DR/BDR Election
    if (/\b(router-id|router id|dr\/bdr|designated router|bdr|preempt)\b/.test(q + " " + ctx.topicL)) {
      var svgDR = svgOpen("OSPF Router-ID 與 DR 選舉順位圖", 204)
        + headerTitle("OSPF Router-ID 決定順位 ＋ DR/BDR 選舉鐵律（不搶佔！）", c.badge || "")
        + box(22, 52, 184, 62, "① 手動設定 router-id", "最高優先權", "green", { hi: true })
        + arrow(206, 83, 226, 83, "var(--accent)", "cvArrBlue")
        + box(228, 52, 184, 62, "② 最高 Loopback IP", "虛擬介面最穩定", "accent")
        + arrow(412, 83, 432, 83, "var(--accent)", "cvArrBlue")
        + box(434, 52, 184, 62, "③ 最高實體 UP 介面 IP", "若無 Loopback 才用", "purple")
        + pill(22, 134, 596, "DR 選舉：Interface Priority 最大（0 = 永不參與選舉）→ 再比 Router-ID 最大", "amber")
        + footNote("DR 選舉為非搶佔式（Non-preemptive），需 clear ip ospf process 才會重新選舉", 188) + "</svg>";
      return {
        id: "OSPF_RID_DR",
        badge: "OSPF · Router-ID / DR",
        tab2Label: "💡 白話精講",
        svg: svgDR,
        tab2HTML: buildCardPlainHTML(c, { head: "👑 記住『DR 不搶佔』與 Router-ID 三階順序" })
      };
    }

    // OSPF Cost / Hello-Dead Timers / Multicast
    if (/\b(reference-bandwidth|cost|hello|dead|224\.0\.0\.5|224\.0\.0\.6|lsa|lsdb)\b/.test(q)) {
      var svgCT = svgOpen("OSPF 成本、計時器與群播位址圖", 200)
        + headerTitle("OSPF 核心運行參數速查（AD = 110 · IP 協定 89）", c.badge || "")
        + box(22, 54, 186, 82, "Cost 計算公式", "參考頻寬 ÷ 介面頻寬", "accent", { hi: /cost|bandwidth/.test(q) })
        + box(227, 54, 186, 82, "Hello / Dead", "LAN 預設 10s / 40s", "purple", { hi: /hello|dead/.test(q) })
        + box(432, 54, 186, 82, "多播位址", "224.0.0.5 / .6 (DR)", "green", { hi: /224\.0\.0/.test(q) })
        + footNote("預設參考頻寬 100 Mbps，建議調大為 auto-cost reference-bandwidth 10000（區分 1G/10G）", 178) + "</svg>";
      return {
        id: "OSPF_COST_TIMERS",
        badge: "OSPF · 成本與計時器",
        tab2Label: "💡 白話精講",
        svg: svgCT,
        tab2HTML: buildCardPlainHTML(c, { head: "⏱️ OSPF 成本／計時器／群播重點" })
      };
    }

    return null;
  }

  function tryAdLadder(c, ctx) {
    if (!/\b(administrative distance|floating static|\bad\b)\b/.test(ctx.qAndT)) return null;
    var items = [
      { k: "Connected", v: "0", re: /\bconnected\b/ },
      { k: "Static", v: "1", re: /\bstatic\b/ },
      { k: "eBGP", v: "20", re: /\bebgp\b/ },
      { k: "EIGRP", v: "90", re: /\beigrp\b/ },
      { k: "OSPF", v: "110", re: /\bospf\b/ },
      { k: "IS-IS", v: "115", re: /\bis-is\b/ },
      { k: "RIP", v: "120", re: /\brip\b/ },
      { k: "iBGP", v: "200", re: /\bibgp\b/ }
    ];
    var probe = ctx.qAndT + " " + ctx.coreL;
    var anyHi = items.some(function (it) { return it.re.test(probe); });
    var svg = svgOpen("Administrative Distance 可信度排行圖", 206)
      + headerTitle("AD 管理距離排行：數字越小越可信（前綴相同時才比 AD！）", "Smaller Wins");
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var hi = anyHi ? it.re.test(probe) : false;
      svg += box(20 + i * 75.5, hi ? 44 : 58, 69, hi ? 96 : 82, it.v, it.k, hi ? "green" : "accent", { hi: hi, fs: 16, sfs: 9.2, subMono: false });
      if (hi) svg += pill(20 + i * 75.5, 148, 69, "本題", "green");
    }
    svg += footNote("Floating Static Route：把靜態 AD 調高（如 > 110），平時被 OSPF 壓住、斷線才接手！", 190) + "</svg>";
    return {
      id: "AD_LADDER",
      badge: "路由可信度 · AD 排行",
      tab2Label: "💡 白話比喻",
      svg: svg,
      tab2HTML: makeAnalogyHTML("🏆 相同路名才比誰講話可信：直連(0) > 靜態(1) > EIGRP(90) > OSPF(110) > RIP(120)", "Floating Static Route 就像「備用司機」：故意把自己的 AD 設得比 OSPF(110) 還大，平常讓 OSPF 開，哪天 OSPF 熄火它才會補位進路由表！", splitSentences(c.core_zh || "", 3))
    };
  }

  function tryOsiLayerPdu(c, ctx) {
    if (ctx.isStpDeck || ctx.isOspfDeck || ctx.deck === "JW2D10" || ctx.deck === "JW1D02") return null;
    var qLower = ctx.enQ.toLowerCase();
    var isOsiDeck = (ctx.deck === "JW1D03" || ctx.deck === "W1D3");
    var isOsiQuestion = /\b(osi model|osi layer|tcp\/ip model|tcp\/ip suite|which layer|what layer|name of the layer|\bpdu\b|de-?encapsulat|encapsulat(?:e|ion))\b/.test(qLower);
    if (!isOsiDeck && !isOsiQuestion) return null;
    var layers = [
      { l: "L7", name: "Application", pdu: "Data" },
      { l: "L6", name: "Presentation", pdu: "Data" },
      { l: "L5", name: "Session", pdu: "Data" },
      { l: "L4", name: "Transport", pdu: "Segment" },
      { l: "L3", name: "Network", pdu: "Packet" },
      { l: "L2", name: "Data Link", pdu: "Frame" },
      { l: "L1", name: "Physical", pdu: "Bits" }
    ];
    var probe = (qLower + " " + stripMd(c.ans_en || "").toLowerCase());
    var hi = layers.find(function (ly) {
      return new RegExp("\\blayer\\s*" + ly.l[1] + "\\b|\\b" + ly.name.toLowerCase() + "\\b").test(probe);
    });
    if (!hi) {
      hi = layers.find(function (ly) { return ly.pdu !== "Data" && new RegExp("\\b" + ly.pdu.toLowerCase() + "\\b").test(probe); });
    }
    if (!hi) return null;
    var svg = svgOpen("OSI 七層與 PDU 對照圖", 210)
      + headerTitle("OSI 七層模型與 PDU 打包名稱", hi.l + " " + hi.name + " = " + hi.pdu);
    for (var i = 0; i < layers.length; i++) {
      var ly = layers[i];
      var isHi = ly.l === hi.l;
      svg += box(20 + i * 86, isHi ? 44 : 58, 79, isHi ? 100 : 86, ly.l, ly.pdu, isHi ? "green" : "accent", { hi: isHi, fs: 14, sfs: 9.8, subMono: false });
      svg += '<text x="' + (20 + i * 86 + 39.5) + '" y="162" text-anchor="middle" font-family="' + FONT + '" font-size="8.7" fill="var(--muted)">' + esc(ly.name.slice(0, 10)) + "</text>";
    }
    svg += footNote("口訣（L1→L7）：Please Do Not Throw Sausage Pizza Away｜L4→L1：Segment/Packet/Frame/Bits", 190) + "</svg>";
    return {
      id: "OSI_LAYER_PDU",
      badge: "OSI · " + hi.l + " " + hi.name + " (" + hi.pdu + ")",
      tab2Label: "💡 白話精講",
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: "📚 " + hi.l + " " + hi.name + " 對應資料單元：" + hi.pdu })
    };
  }

  function tryIpv6MicroVisual(c, ctx) {
    if (!/^JW5D3[123]$|^W7D[123]$/.test(ctx.deck) && !/\b(ipv6|ndp|eui-64|fe80|ff02|fc00|fd00|2001:)\b/.test(ctx.qAndT)) return null;
    var q = (ctx.enQ + " " + stripMd(c.ans_en || "") + " " + ctx.topicL).toLowerCase();

    // NDP ICMPv6 Types 133-136 (D33 #23)
    if (/\b(ndp|icmpv6 type|133|134|135|136)\b/.test(q)) {
      var types = [
        { num: "133", code: "RS", desc: "Router Solicitation" },
        { num: "134", code: "RA", desc: "Router Advertisement" },
        { num: "135", code: "NS", desc: "Neighbor Solicitation" },
        { num: "136", code: "NA", desc: "Neighbor Advertisement" }
      ];
      var hiN = types.find(function (t) { return new RegExp("\\b" + t.num + "\\b|\\b" + t.code.toLowerCase() + "\\b").test(q); });
      var svgN = svgOpen("IPv6 NDP ICMPv6 Type 對照圖", 206)
        + headerTitle("IPv6 NDP（鄰居探索）四大 ICMPv6 Type 編號", hiN ? (hiN.code + " = Type " + hiN.num) : "133–136");
      for (var i = 0; i < types.length; i++) {
        var tp = types[i];
        var isHi = hiN && hiN.num === tp.num;
        svgN += box(22 + i * 151, isHi ? 46 : 58, 138, isHi ? 92 : 80, "Type " + tp.num, tp.code + " · " + tp.desc.split(" ")[1], isHi ? "green" : "accent", { hi: isHi, fs: 14, sfs: 9.6, subMono: false });
      }
      svgN += footNote("RS(133) 問路由器在哪 → RA(134) 回前綴與閘道｜NS(135) 問鄰居 MAC（取代 ARP）→ NA(136) 回覆", 184) + "</svg>";
      return {
        id: "IPV6_NDP_TYPES",
        badge: "IPv6 NDP" + (hiN ? (" · Type " + hiN.num + " " + hiN.code) : ""),
        tab2Label: "💡 白話精講",
        svg: svgN,
        tab2HTML: buildCardPlainHTML(c, { head: "📡 必背成對編號：RS 133 ↔ RA 134｜NS 135 ↔ NA 136" })
      };
    }

    // IPv6 Multicast Groups (Q11)
    if (/ff02::|multicast group/.test(q)) {
      var grps = [
        { a: "FF02::1", d: "所有節點 All Nodes" },
        { a: "FF02::2", d: "所有路由器 All Routers" },
        { a: "FF02::5 / ::6", d: "OSPFv3 / DR" },
        { a: "FF02::1:2", d: "DHCPv6 伺服器/中繼" }
      ];
      var probe = q + " " + ctx.coreL;
      var svgM = svgOpen("IPv6 常用鏈路本地群播位址圖", 208)
        + headerTitle("IPv6 Multicast 必背群播群組（無廣播，改用 FF02::）", "Link-Local Scope");
      for (var gi = 0; gi < grps.length; gi++) {
        var g = grps[gi];
        var gHi = probe.indexOf(g.a.toLowerCase().split(" ")[0]) !== -1;
        svgM += box(22 + gi * 151, 52, 138, 86, g.a, g.d, gHi ? "green" : "purple", { hi: gHi, fs: 12.2, sfs: 9.2, subMono: false });
      }
      svgM += footNote("啟用 IPv6 路由器介面會自動加入 FF02::1、FF02::2 與 Solicited-Node 群組！", 180) + "</svg>";
      return {
        id: "IPV6_MULTICAST",
        badge: "IPv6 · 群播群組 FF02::",
        tab2Label: "💡 白話精講",
        svg: svgM,
        tab2HTML: buildCardPlainHTML(c, { head: "📢 IPv6 群播速查（FF02::1 節點 / ::2 路由器）" })
      };
    }

    // EUI-64 3-step (JW5D32)
    if (/eui-64|fffe|7th bit/.test(q)) {
      var svgE = svgOpen("IPv6 EUI-64 三步驟計算圖", 204)
        + headerTitle("EUI-64：將 48-bit MAC 自動擴充為 64-bit Interface ID", "3 Steps")
        + box(22, 54, 178, 72, "① 48-bit MAC 切半", "前 24b ｜ 後 24b", "accent")
        + arrow(200, 90, 228, 90, "var(--accent)", "cvArrBlue")
        + box(230, 54, 180, 72, "② 正中間插入 FFFE", "變 64 bits", "purple", { hi: true })
        + arrow(410, 90, 438, 90, "var(--green-solid)", "cvArrGreen")
        + box(440, 54, 178, 72, "③ 反轉第 7 個 bit", "U/L 位元 0 ↔ 1", "green", { hi: true })
        + footNote("口訣：切一半 → 塞 FFFE → 第 7 位反轉（0x02 ⇄ 0x00）", 178) + "</svg>";
      return {
        id: "IPV6_EUI64",
        badge: "IPv6 · EUI-64 算法",
        tab2Label: "💡 白話比喻",
        svg: svgE,
        tab2HTML: makeAnalogyHTML("✂️ 切一半、塞 FFFE、第 7 格開關反撥一下", "MAC 只有 48 bits，Interface ID 要 64 bits，中間塞 `FFFE` 剛好補滿 16 bits，再把左起第 7 個 bit（U/L 位元）由 0 改 1 或由 1 改 0 即完成！", splitSentences(c.core_zh || "", 3))
      };
    }

    // IPv6 Prefix Scopes
    if (/2000::\/3|fc00::\/7|fd00::\/8|fe80::\/10|link-local|unique local|global unicast/.test(q)) {
      var prefs = [
        { p: "2000::/3", d: "Global Unicast (公網)", re: /2000::|global unicast/ },
        { p: "FC00::/7", d: "Unique Local (私有)", re: /fc00::|fd00::|unique local|\bula\b/ },
        { p: "FE80::/10", d: "Link-Local (同鏈路)", re: /fe80::|link-local/ },
        { p: "FF00::/8", d: "Multicast (群播)", re: /ff00::|multicast/ }
      ];
      var svgPr = svgOpen("IPv6 位址前綴範圍圖", 204)
        + headerTitle("IPv6 四大前綴範圍分類（128 bits = 8 組 16 進位）", "Prefix Scope");
      for (var pi = 0; pi < prefs.length; pi++) {
        var pf = prefs[pi];
        var pHi = pf.re.test(q);
        svgPr += box(22 + pi * 151, 52, 138, 86, pf.p, pf.d, pHi ? "green" : "accent", { hi: pHi, fs: 13.5, sfs: 9.2, subMono: false });
      }
      svgPr += footNote("所有啟用 IPv6 的介面都會自動生成 FE80:: Link-Local 位址（不可跨路由器）", 178) + "</svg>";
      return {
        id: "IPV6_PREFIX_SCOPE",
        badge: "IPv6 · 位址前綴範圍",
        tab2Label: "💡 白話精講",
        svg: svgPr,
        tab2HTML: buildCardPlainHTML(c, { head: "🌐 IPv6 前綴範圍與使用場景" })
      };
    }

    return null;
  }

  function tryOtherMicroVisuals(c, ctx) {
    var q = (ctx.enQ + " " + stripMd(c.ans_en || "") + " " + ctx.topicL).toLowerCase();

    // DHCP DORA (D39 #14) — exclude unrelated WLC virtual interface questions
    var qStem = ctx.enQ.toLowerCase();
    if ((ctx.deck === "JW6D39" || ctx.deck === "W8D3" || /\bdhcp\b/.test(qStem)) && !/\bwlc\b|\bvirtual\b.*interface/.test(qStem) && /\b(dora|discover|offer|request|ack|relay|helper-address)\b/.test(qStem + " " + stripMd(c.ans_en || "").toLowerCase())) {
      var steps = [
        { k: "discover", lbl: "1. Discover", dir: "C → S 廣播" },
        { k: "offer", lbl: "2. Offer", dir: "S → C 單/廣" },
        { k: "request", lbl: "3. Request", dir: "C → S 廣播" },
        { k: "ack", lbl: "4. ACK", dir: "S → C 單/廣" }
      ];
      var svgD = svgOpen("DHCP DORA 四步驟流程圖", 206)
        + headerTitle("DHCP DORA 流程（Client UDP 68 ↔ Server UDP 67）", "D → O → R → A");
      for (var di = 0; di < steps.length; di++) {
        var st = steps[di];
        var dHi = new RegExp("\\b" + st.k + "\\b").test(stripMd(c.ans_en || "").toLowerCase() + " " + ctx.enQ.toLowerCase());
        svgD += box(20 + di * 152, 54, 138, 72, st.lbl, st.dir, dHi ? "green" : "accent", { hi: dHi, fs: 11.4, sfs: 9.4, subMono: false });
        if (di < 3) svgD += arrow(158 + di * 152, 90, 172 + di * 152, 90, "var(--accent)", "cvArrBlue");
      }
      svgD += pill(22, 144, 596, "跨網段中繼：在面向 Client 的 Router 介面設 ip helper-address <Server-IP>", "purple")
        + footNote("Client→Server（D, R）為廣播；Server→Client（O, A）可為單播或廣播！", 190) + "</svg>";
      return {
        id: "DHCP_DORA",
        badge: "DHCP · DORA 步驟",
        tab2Label: "💡 白話精講",
        svg: svgD,
        tab2HTML: buildCardPlainHTML(c, { head: "🏨 DHCP DORA 方向與廣播/單播速記" })
      };
    }

    // MAC Address Structure 24+24 (Q51) & Ethernet Frame
    if (/\b(oui|burned-in|mac address structure|nic serial)\b/.test(q + " " + ctx.coreL)) {
      var svgM = svgOpen("48-bit MAC 位址結構圖", 202)
        + headerTitle("MAC 位址（48 bits = 12 位十六進位）：前一半廠商、後一半序號", "Layer 2")
        + box(26, 56, 286, 76, "OUI（組織唯一識別碼）", "前 24 bits（硬體製造商）", "accent", { hi: true, fs: 12 })
        + box(328, 56, 286, 76, "NIC Serial（網卡序號）", "後 24 bits（廠商自訂唯一號）", "green", { hi: true, fs: 12 })
        + footNote("對比：MAC＝OUI＋序號（L2 固定）；IP＝Network＋Host（L3 邏輯位址）", 178) + "</svg>";
      return {
        id: "ETH_FRAME_MAC",
        badge: "MAC 位址結構 · 24 + 24 bits",
        tab2Label: "💡 白話比喻",
        svg: svgM,
        tab2HTML: makeAnalogyHTML("🪪 出廠刻死在網卡上的雙段身分證", "前 24 bits（**OUI**）告訴別人「哪家工廠做的（如 Cisco / Apple）」，後 24 bits 才是「這張卡的流水序號」。", splitSentences(c.core_zh || "", 3))
      };
    }

    // VTP Modes (D19 #23)
    if (/\bvtp\b/.test(ctx.qAndT) && /\b(server|client|transparent|off|revision)\b/.test(q)) {
      var modes = [
        { k: "server", lbl: "Server", desc: "可增刪 · 同步 · 轉發" },
        { k: "client", lbl: "Client", desc: "不可改 · 同步 · 轉發" },
        { k: "transparent", lbl: "Transparent", desc: "獨立改 · 不同步 · 轉發" }
      ];
      var svgV = svgOpen("VTP 三種模式比較圖", 204)
        + headerTitle("VTP 模式比較（Cisco 專有 VLAN 同步協定）", c.badge || "");
      for (var vi = 0; vi < modes.length; vi++) {
        var vm = modes[vi];
        var vHi = q.indexOf(vm.k) !== -1;
        svgV += box(22 + vi * 204, 54, 188, 86, vm.lbl, vm.desc, vHi ? "green" : "accent", { hi: vHi, fs: 13.5, sfs: 9.8, subMono: false });
      }
      svgV += footNote("⚠️ 新交換器若 Revision 號較高，接入現網可能覆蓋全公司 VLAN 資料庫！", 180) + "</svg>";
      return {
        id: "VTP_MODES",
        badge: "VTP · 模式比較",
        tab2Label: "💡 白話精講",
        svg: svgV,
        tab2HTML: buildCardPlainHTML(c, { head: "🔁 VTP 角色權限一次看清" })
      };
    }

    // NAT 4-Term Matrix
    if (/\b(inside local|inside global|outside local|outside global)\b/.test(q)) {
      var hiN = /inside local/.test(q) ? "IL" : (/inside global/.test(q) ? "IG" : (/outside local/.test(q) ? "OL" : "OG"));
      var svgNat = svgOpen("NAT 四大術語 2x2 對照矩陣", 210)
        + headerTitle("NAT 術語矩陣：Local＝轉換前/私網 · Global＝轉換後/公網", hiN)
        + box(26, 48, 286, 62, "Inside Local", "我方真實私網 IP（如 192.168.1.10）", hiN === "IL" ? "green" : "accent", { hi: hiN === "IL" })
        + box(328, 48, 286, 62, "Inside Global", "我方對外公網 IP（NAT 轉換後）", hiN === "IG" ? "green" : "accent", { hi: hiN === "IG" })
        + box(26, 122, 286, 62, "Outside Local", "對方在我方眼中的 IP", hiN === "OL" ? "green" : "purple", { hi: hiN === "OL" })
        + box(328, 122, 286, 62, "Outside Global", "對方真實公網 IP（如 8.8.8.8）", hiN === "OG" ? "green" : "purple", { hi: hiN === "OG" })
        + footNote("口訣：Inside＝我方主機、Outside＝對方主機｜PAT 必加 overload 關鍵字", 199) + "</svg>";
      return {
        id: "NAT_4_TERMS",
        badge: "NAT · 四大位址術語",
        tab2Label: "💡 白話精講",
        svg: svgNat,
        tab2HTML: buildCardPlainHTML(c, { head: "🏢 NAT 2×2 四格定位（亮綠框為本題考點）" })
      };
    }

    // PoE Wattage Ladder — match only true PoE standard / wattage / class questions
    var poeProbe = (ctx.enQ + " " + stripMd(c.ans_en || "")).toLowerCase();
    if (/\b(802\.3af|802\.3at|802\.3bt|15\.4\s*w|30\s*w|60\s*w|90\s*w|100\s*w)\b/.test(poeProbe)
        || (/\bpoe\+?/.test(poeProbe) && /\b(type\s*[1-4]|watt|standard|class|powered wire|budget|how much|max(?:imum)?)\b/.test(poeProbe))) {
      var poe = [
        { k: "802.3af", t: "PoE (Type 1)", w: "15.4 W", re: /802\.3af|type\s*1|15\.4/ },
        { k: "802.3at", t: "PoE+ (Type 2)", w: "30 W", re: /802\.3at|type\s*2|30\s*w|poe\+/ },
        { k: "802.3bt T3", t: "PoE++ (Type 3)", w: "60 W", re: /802\.3bt|type\s*3|60\s*w/ },
        { k: "802.3bt T4", t: "PoE++ (Type 4)", w: "90–100 W", re: /type\s*4|90\s*w|100\s*w/ }
      ];
      var svgPo = svgOpen("PoE 供電標準瓦數階梯圖", 204)
        + headerTitle("IEEE PoE 供電等級：af(15.4W) → at(30W) → bt(60W / 100W)", c.badge || "");
      for (var pi = 0; pi < poe.length; pi++) {
        var pw = poe[pi];
        var pHi = pw.re.test(q);
        svgPo += box(22 + pi * 151, 52, 138, 86, pw.w, pw.k + " · " + pw.t, pHi ? "green" : "accent", { hi: pHi, fs: 15.5, sfs: 9.2, subMono: false });
      }
      svgPo += footNote("數字越高供電越強，供電設備為 PSE（Switch），受電設備為 PD（AP/IP 電話）", 180) + "</svg>";
      return {
        id: "POE_STANDARDS",
        badge: "PoE 供電標準",
        tab2Label: "💡 白話精講",
        svg: svgPo,
        tab2HTML: buildCardPlainHTML(c, { head: "🔌 PoE 瓦數與 IEEE 標準對照" })
      };
    }

    // Port Security Violation Modes
    if (/\bport[- ]security\b/.test(ctx.qAndT) && /\b(protect|restrict|shutdown)\b/.test(q)) {
      var pModes = [
        { k: "protect", lbl: "Protect", desc: "靜默丟包 · 無 Log/計數" },
        { k: "restrict", lbl: "Restrict", desc: "丟包 · 計數 · 發 Syslog/SNMP" },
        { k: "shutdown", lbl: "Shutdown (預設)", desc: "直接 err-disable 斷埠" }
      ];
      var svgPS = svgOpen("Port Security 違規處置三模式比較圖", 204)
        + headerTitle("Port Security 三大 Violation 模式比較（預設為 Shutdown）", c.badge || "");
      for (var mi = 0; mi < pModes.length; mi++) {
        var pm = pModes[mi];
        var pmHi = q.indexOf(pm.k) !== -1;
        svgPS += box(22 + mi * 204, 54, 188, 86, pm.lbl, pm.desc, pmHi ? "green" : (pm.k === "shutdown" ? "red" : "amber"), { hi: pmHi, fs: 12.2, sfs: 9.4, subMono: false });
      }
      svgPS += footNote("恢復 err-disable 埠：先 shutdown 再 no shutdown", 180) + "</svg>";
      return {
        id: "PORT_SEC_VIOLATIONS",
        badge: "Port Security · 違規處置",
        tab2Label: "💡 白話精講",
        svg: svgPS,
        tab2HTML: buildCardPlainHTML(c, { head: "🔒 Port Security 違規模式差異（預設 Shutdown）" })
      };
    }

    // AAA TACACS+ vs RADIUS
    if (/\b(tacacs\+?|radius)\b/.test(q) && /\b(port|49|1812|1813|tcp|udp|encrypt|aaa|authentication|authorization)\b/.test(q + " " + ctx.coreL)) {
      var isT = /tacacs/.test(q) && !/radius/.test(q);
      var isR = /radius/.test(q) && !/tacacs/.test(q);
      var svgA = svgOpen("TACACS+ vs RADIUS 對照圖", 206)
        + headerTitle("AAA 認證雙協定：TACACS+（設備管理）vs RADIUS（網路接入）", "TCP 49 vs UDP 1812")
        + box(26, 52, 286, 98, "TACACS+（Cisco 專有）", "TCP 49 · 全封包加密 · AAA 三權分離", isT ? "green" : "accent", { hi: isT, fs: 12.4, sfs: 9.6, subMono: false })
        + box(328, 52, 286, 98, "RADIUS（開放標準）", "UDP 1812/1813 · 僅密碼加密 · 驗證授權合併", isR ? "green" : "purple", { hi: isR, fs: 12.4, sfs: 9.6, subMono: false })
        + footNote("記憶法：TACACS+ 兩個 A（細管指令、全加密）；RADIUS 適合 Wi-Fi / 802.1X 接入", 184) + "</svg>";
      return {
        id: "AAA_COMPARE",
        badge: "AAA · TACACS+ vs RADIUS",
        tab2Label: "💡 白話比喻",
        svg: svgA,
        tab2HTML: makeAnalogyHTML("🪪 機房特勤（TACACS+）vs 大樓刷卡門禁（RADIUS）", "登入路由器每個指令都要加密稽核用 **TACACS+ (TCP 49)**；員工連 Wi-Fi 只需要刷過驗證進網段，用開放標準 **RADIUS (UDP 1812/1813)**。", splitSentences(c.core_zh || "", 3))
      };
    }

    // EtherChannel Negotiation Matrix
    if (/\b(lacp|pagp)\b/.test(q) && /\b(active|passive|desirable|auto|on)\b/.test(q)) {
      var isL = /lacp/.test(q) && !/pagp/.test(q);
      var isP = /pagp/.test(q) && !/lacp/.test(q);
      var svgEC = svgOpen("EtherChannel LACP 與 PAgP 協商模式圖", 206)
        + headerTitle("EtherChannel 協商組合：不可兩邊都處於被動模式！", isL ? "LACP" : (isP ? "PAgP" : "LACP / PAgP"))
        + box(26, 52, 286, 96, "LACP（IEEE 802.3ad 開放）", "Active + Active/Passive ✓｜Passive+Passive ✗", isL ? "green" : "accent", { hi: isL, fs: 12, sfs: 9.2, subMono: false })
        + box(328, 52, 286, 96, "PAgP（Cisco 專有）", "Desirable + Desirable/Auto ✓｜Auto+Auto ✗", isP ? "green" : "purple", { hi: isP, fs: 12, sfs: 9.2, subMono: false })
        + footNote("靜態 mode on 不做協商（WLC LAG 必用 mode on），且不可混用 LACP 與 PAgP！", 184) + "</svg>";
      return {
        id: "ETHERCHANNEL_MATRIX",
        badge: "EtherChannel · 協商組合",
        tab2Label: "💡 白話精講",
        svg: svgEC,
        tab2HTML: buildCardPlainHTML(c, { head: "🔗 至少一邊要「主動」（Active / Desirable）才能成功捆綁" })
      };
    }

    // REST API CRUD Mapping
    if (/\b(rest api|crud|http)\b/.test(ctx.qAndT) && /\b(post|get|put|patch|delete|create|read|update)\b/.test(q)) {
      var cruds = [
        { c: "Create", h: "POST" },
        { c: "Read", h: "GET" },
        { c: "Update", h: "PUT / PATCH" },
        { c: "Delete", h: "DELETE" }
      ];
      var svgCR = svgOpen("REST API CRUD HTTP 方法對照圖", 200)
        + headerTitle("REST API 四大動作：CRUD ↔ HTTP Method 一對一對應", "REST / JSON");
      for (var ci = 0; ci < cruds.length; ci++) {
        var cr = cruds[ci];
        var cHi = new RegExp("\\b" + cr.c.toLowerCase() + "\\b|\\b" + cr.h.toLowerCase().split(" ")[0] + "\\b").test(q);
        svgCR += box(22 + ci * 151, 56, 138, 82, cr.h, cr.c, cHi ? "green" : "purple", { hi: cHi, fs: 13.5, sfs: 11, subMono: false });
      }
      svgCR += footNote("記法：PUT 整筆覆蓋取代；PATCH 只修改部分欄位", 174) + "</svg>";
      return {
        id: "SDN_VISUAL",
        badge: "REST API · CRUD 對應",
        tab2Label: "💡 白話精講",
        svg: svgCR,
        tab2HTML: buildCardPlainHTML(c, { head: "🔌 CRUD 對應 HTTP 動詞秒背" })
      };
    }

    return null;
  }

  /* =====================================================================
     7. TIER 3 — Universal Per-Question Card-Data Engines
        (ZERO generic chapter fluff — 100% built from THIS card!)
     ===================================================================== */
  function tryMcqContrast(c, optOrder) {
    if (!c.options || !c.options.length || !c.answer || !c.answer.length) return null;
    var ord = buildOrder(c, optOrder);
    var ansItems = [];
    for (var i = 0; i < ord.length; i++) {
      var oi = ord[i];
      if (c.answer.indexOf(oi) !== -1) {
        ansItems.push({
          letter: LETTERS[i],
          text: optText(c.options[oi]),
          note: c.opt_notes && c.opt_notes[oi] ? optNoteText(c.opt_notes[oi]) : ""
        });
      }
    }
    if (!ansItems.length) return null;

    var trapRaw = String(c.trap_zh || "").trim();
    var coreRaw = stripMd(c.core_zh || "");
    var showTrap = Boolean(trapRaw && stripMd(trapRaw) !== coreRaw);
    var visualHTML = '<div class="cv-html-vis">'
      + (c.topic ? ('<div class="cv-hv-head">🎯 核心考點：' + mdInline(stripMd(c.topic)) + "</div>") : "")
      + ansItems.map(function (a) {
          var cleanReason = a.note ? a.note.replace(/^(正確|Correct)\s*[—\-:：]?\s*/i, "") : "";
          return '<div class="cv-hv-win">'
            + '<div class="cv-hv-win-top"><span class="cv-hv-badge">✓ 正解 ' + esc(a.letter) + "</span><span class=\"cv-hv-win-txt\">" + mdInline(a.text) + "</span></div>"
            + (cleanReason ? ('<div class="cv-hv-win-why">' + mdInline(cleanReason) + "</div>") : "")
            + "</div>";
        }).join("")
      + (showTrap ? ('<div class="cv-hv-trap"><b>⚡ 秒殺關鍵：</b>' + mdInline(trapRaw) + "</div>") : "")
      + "</div>";

    return {
      id: "MCQ_CONTRAST",
      badge: "本題秒殺摘要 · " + ansItems.map(function (x) { return x.letter; }).join("+"),
      isHtmlVisual: true,
      singlePane: true,
      visualHTML: visualHTML,
      tab2Label: "💡 白話精講",
      tab2HTML: visualHTML,
      hideLinkBox: true
    };
  }

  function tryMultiItemMap(c) {
    if (c.options && c.options.length) return null;
    var rawAns = String(c.ans_en || "").trim();
    var rawZh = String(c.ans_zh || "").trim();
    if (!rawAns) return null;
    var parts = rawAns.split(/\r?\n|\s+\/\s+|,\s+/).map(stripMd).filter(function (x) { return x.length >= 2; });
    if (parts.length < 2 || parts.length > 5 || parts[0].length > 34) return null;
    // Skip prose notes like "4096\nPossible values..."
    if (/possible values|you don't have/i.test(rawAns)) return null;

    var zhParts = rawZh.split(/\r?\n|／|、/).map(stripMd).filter(Boolean);
    var gap = 10;
    var w = Math.floor((600 - gap * (parts.length - 1)) / parts.length);
    var svg = svgOpen("本題多項要點展開圖", 206)
      + headerTitle(c.zh_q || c.en_q || "本題關鍵要點", parts.length + " 項要點")
      + pill(190, 40, 260, stripMd(c.topic || c.deckLabel || "本題核心答案"), "accent");
    for (var i = 0; i < parts.length; i++) {
      var bx = 20 + i * (w + gap);
      var cx = bx + w / 2;
      svg += arrow(320, 62, cx, 84, "var(--green-solid)", "cvArrGreen")
        + box(bx, 86, w, 72, parts[i], zhParts[i] && zhParts[i] !== parts[i] ? zhParts[i] : "", "green", { hi: true, fs: 10.6, sfs: 9.2, subMono: false });
    }
    svg += footNote(c.trap_zh || c.core_zh || ("一次記齊這 " + parts.length + " 個項目"), 186) + "</svg>";

    return {
      id: "MULTI_ITEM_MAP",
      badge: "本題要點 · " + parts.length + " 項記憶",
      tab2Label: "💡 白話精講",
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: "🧩 這題包含 " + parts.length + " 個關鍵項目" }),
      hideLinkBox: true
    };
  }

  function tryComparisonSplit(c) {
    var trap = stripMd(c.trap_zh || "");
    if (!trap) return null;
    // Match crisp "A ＝ X｜B ＝ Y" contrast pairs
    var segs = trap.split(/[｜|]/).map(function (s) { return s.replace(/^(必考對比|考場對比陷阱|秒背對照|秒分對照|易錯對比|對比|記法|口訣)[：:]\s*/, "").trim(); }).filter(Boolean);
    if (segs.length !== 2 || segs[0].length < 5 || segs[1].length < 5 || segs[0].length > 52 || segs[1].length > 52) return null;

    var splitPair = function (s) {
      var m = s.match(/^([^＝=→：:]+)[＝=→：:](.+)$/);
      return m ? { h: m[1].trim(), b: m[2].trim() } : { h: s, b: "" };
    };
    var L = splitPair(segs[0]), R = splitPair(segs[1]);
    var svg = svgOpen("本題雙概念對比圖", 202)
      + headerTitle("易混淆對比秒記（直接取自本題考點）", c.badge || "")
      + box(24, 52, 272, 92, L.h, L.b, "accent", { hi: true, fs: 12.2, sfs: 10.2, subMono: false })
      + '<circle cx="320" cy="98" r="18" fill="var(--bg-inset)" stroke="var(--border-strong)" stroke-width="1.4"/>'
      + '<text x="320" y="102" text-anchor="middle" font-family="' + FONT + '" font-size="10.5" font-weight="800" fill="var(--amber)">VS</text>'
      + box(344, 52, 272, 92, R.h, R.b, "green", { hi: true, fs: 12.2, sfs: 10.2, subMono: false })
      + footNote("考場看到題幹關鍵字，立刻用這組 VS 分辨不要選反！", 178) + "</svg>";

    return {
      id: "COMPARISON_SPLIT",
      badge: "易混對比 · 本題 VS",
      tab2Label: "💡 白話精講",
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: "⚖️ 把這兩個容易搞反的概念一次分開" })
    };
  }

  function buildClozeConceptMap(c, optOrder) {
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var ansTxt = stripMd(String(c.ans_zh || c.ans_en || resolveAnswerSummary(c, optOrder) || "見右側正解").split(/\r?\n/)[0]);
    var qShort = stripMd(c.zh_q || c.en_q || c.topic || "本題考點");
    var trapRaw = String(c.trap_zh || "").trim();
    var coreClean = stripMd(c.core_zh || "");
    var showTrap = Boolean(trapRaw && stripMd(trapRaw) !== coreClean);
    var bullets = splitSentences(c.core_zh || c.core_en || "", 3);

    var flowHTML = isCloze && (c.ans_en || c.ans_zh)
      ? '<div class="cv-hv-flow">' + fillClozeBlankHTML(c.en_q, c.ans_en || c.ans_zh) + "</div>"
      : '<div class="cv-hv-flow">' + mdInline(qShort) + ' <span class="cv-hv-arrow">→</span> <span class="cv-blank-ans">' + esc(ansTxt) + "</span></div>";

    var visualHTML = '<div class="cv-html-vis">'
      + flowHTML
      + (bullets.length ? ('<ul class="cv-takeaways cv-hv-ul">' + bullets.map(function (b) { return "<li>" + mdInline(b) + "</li>"; }).join("") + "</ul>") : "")
      + (showTrap ? ('<div class="cv-hv-trap"><b>⚡ 考場避坑：</b>' + mdInline(trapRaw) + "</div>") : "")
      + "</div>";

    return {
      id: "CLOZE_CONCEPT_MAP",
      badge: "本題專屬精解",
      isHtmlVisual: true,
      singlePane: true,
      visualHTML: visualHTML,
      tab2Label: "💡 白話精講",
      tab2HTML: visualHTML,
      hideLinkBox: true
    };
  }

  /* =====================================================================
     8. Unified 3-Tier Resolver
     ===================================================================== */
  function resolveCardVisual(c, selOrig, optOrder) {
    if (!c) return buildClozeConceptMap({}, optOrder);
    var enQ = String(c.en_q || "");
    var topicL = String(c.topic || "").toLowerCase();
    var deck = String(c.deck || "");
    var qAndT = (topicL + " " + enQ.toLowerCase());
    var coreL = String(c.core_en || "").toLowerCase();
    var isCopperStp = /shielded twisted|utp\s*(?:vs\.?|\/|and)\s*stp/.test(qAndT);
    var isStpDeck = /^(W4D1|W4D2|W4D3|W4D4|JW3D20|JW3D21|JW3D22)$/.test(deck);
    var isStpText = !isCopperStp && /\b(stp|rstp|pvst|spanning-tree|bpdu|root bridge|designated port)\b/.test(qAndT);
    var ctx = {
      deck: deck,
      enQ: enQ,
      topicL: topicL,
      qAndT: qAndT,
      coreL: coreL,
      isCopperStp: isCopperStp,
      isStpDeck: isStpDeck,
      isStpText: isStpText,
      isOspfDeck: /^(W6D[1-6]|JW4D2[6-8])$/.test(deck)
    };

    // Tier 1: Data-Driven Structural & Math Visualizers
    var r = tryDragDropVisual(c)
      || tryCliDissector(c)
      || tryLiveIpv4Math(c, optOrder)
      || tryAcronymExpander(c);
    if (r) return r;

    // Tier 2: Surgical Parametric Micro-Concept Visualizers
    r = tryStpMicroVisual(c, ctx)
      || tryIpv4HeaderField(c, ctx)
      || tryIpProtocolNumber(c, ctx)
      || tryIpv4ClassBits(c, ctx)
      || tryPortVisuals(c, ctx)
      || trySyslogVisuals(c, ctx)
      || tryOspfMicroVisual(c, ctx)
      || tryAdLadder(c, ctx)
      || tryOsiLayerPdu(c, ctx)
      || tryIpv6MicroVisual(c, ctx)
      || tryOtherMicroVisuals(c, ctx);
    if (r) return r;

    // Tier 3: Universal Per-Question Card-Data Engines (NEVER generic chapter fluff!)
    return tryMcqContrast(c, optOrder)
      || tryMultiItemMap(c)
      || tryComparisonSplit(c)
      || buildClozeConceptMap(c, optOrder);
  }

  function classifyCard(c) {
    var v = resolveCardVisual(c, null, null);
    return { id: v.id, badge: v.badge };
  }

  /* =====================================================================
     9. Card-Link Callout & Step Breakdown Builders
     ===================================================================== */
  function buildCardLinkBoxHTML(c, optOrder) {
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var rawAns = stripMd(String(c.ans_en || c.ans_zh || "").split(/\r?\n/)[0].trim());
    var takeaway = firstSentence(c.trap_zh || c.core_zh || c.trap_en || c.core_en || "", 124);

    var headLine = "";
    if (isCloze && rawAns) {
      headLine = '<div class="cv-cl-sentence">' + fillClozeBlankHTML(c.en_q, rawAns) + "</div>";
    } else {
      var ansSum = resolveAnswerSummary(c, optOrder);
      if (ansSum) headLine = '<div class="cv-cl-ans"><strong>正解：</strong>' + mdInline(ansSum) + "</div>";
    }
    if (!headLine && !takeaway) return "";
    return '<div class="cv-card-link-box">'
      + '<div class="cv-cl-lbl">📌 本題直接對照</div>'
      + headLine
      + (takeaway ? ('<div class="cv-cl-take">' + mdInline(takeaway) + "</div>") : "")
      + "</div>";
  }

  function buildStepBreakdown(c, optOrder) {
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var qExcerpt = clip(stripMd(c.zh_q || c.en_q || ""), 110);
    var ansSum = resolveAnswerSummary(c, optOrder);
    var coreClean = String(c.core_zh || c.core_en || "").trim();

    var step2Body = "";
    if (isCloze && (c.ans_en || c.ans_zh)) {
      step2Body = '<div style="margin-bottom:5px;">' + fillClozeBlankHTML(c.en_q, c.ans_en || c.ans_zh) + "</div>"
        + (coreClean ? mdInline(coreClean) : "");
    } else {
      step2Body = (ansSum ? ("<strong>正解：" + mdInline(ansSum) + "</strong><br>") : "")
        + mdInline(coreClean || "請對照上方本題圖解掌握核心原因。");
    }

    var trapParts = [];
    if (c.options && c.options.length && c.answer && c.answer.length && c.opt_notes && c.opt_notes.length) {
      var ord = buildOrder(c, optOrder);
      for (var i = 0; i < ord.length; i++) {
        var oi = ord[i];
        if (c.answer.indexOf(oi) === -1 && c.opt_notes[oi]) {
          var nt = optNoteText(c.opt_notes[oi]);
          if (nt) trapParts.push("排除 " + LETTERS[i] + "：" + clip(nt, 110));
        }
      }
    }
    var trapClean = String(c.trap_zh || "").trim();
    if (trapClean && stripMd(trapClean) !== stripMd(c.core_zh || "")) {
      trapParts.unshift("避坑關鍵：" + trapClean);
    }
    if (c.cli && String(c.cli).trim()) {
      trapParts.push("指令參考：`" + stripMd(String(c.cli).split(/\r?\n/)[0].trim()) + "`");
    }
    if (!trapParts.length) {
      trapParts.push("複習重點：抓緊上方「" + stripMd(c.topic || c.deckLabel || "本題關鍵字") + "」直接反射對應答案。");
    }

    return [
      { cls: "s1", lbl: "1 · 🔍 題目真正問什麼", body: (c.topic ? ("<strong>" + esc(clip(stripMd(c.topic), 56)) + "</strong> — ") : "") + mdInline(qExcerpt || "請回顧左側題幹與關鍵字。") },
      { cls: "s2", lbl: "2 · ✅ 為什麼是這個正解", body: step2Body },
      { cls: "s3", lbl: "3 · 🛡️ 排除干擾與考場避坑", body: trapParts.map(function (p) { return mdInline(p); }).join("<br>") }
    ];
  }

  /* =====================================================================
     10. Interactive Micro-Labs, SVG Lightbox & Same-Concept Siblings
     ===================================================================== */
  function toBin8(n) {
    var s = (Number(n) & 255).toString(2);
    while (s.length < 8) s = "0" + s;
    return s;
  }

  function toBinN(n, bits) {
    var s = (Number(n) >>> 0).toString(2);
    while (s.length < bits) s = "0" + s;
    return s.slice(-bits);
  }

  function buildMicroLabHTML(c, vis) {
    if (!c || !vis) return "";
    var probe = (String(c.en_q || "") + " " + String(c.topic || "") + " " + String(c.core_en || "")).toLowerCase();

    // Lab A: STP 4096 Bridge Priority + VLAN Calculator
    if (vis.id === "STP_BRIDGE_ID_4096") {
      var initPri = /4096/.test(String(c.ans_en || "")) && /units/.test(probe) ? 4096 : 32768;
      var vm = String(c.cli || "").match(/\bvlan\s+(\d{1,4})\b/i);
      var initVlan = vm ? Math.max(1, Math.min(4094, Number(vm[1]))) : 1;
      return '<div class="cv-lab" data-cv-lab="STP4096" data-pri="' + initPri + '" data-vlan="' + initVlan + '">'
        + '<div class="cv-lab-head"><span>🎛️ 5 秒動手玩：Bridge Priority + VLAN 即時試算</span><span class="cv-lab-hint">點一下就懂 4096</span></div>'
        + '<div class="cv-lab-ctrls">'
        + '<button type="button" class="cv-lab-btn" data-stp-step="-4096">−4096</button>'
        + '<span class="cv-lab-val" data-stp-pri-val>' + initPri + "</span>"
        + '<button type="button" class="cv-lab-btn" data-stp-step="4096">+4096</button>'
        + '<label class="cv-lab-lbl">VLAN <input type="number" class="cv-lab-input" data-stp-vlan min="1" max="4094" value="' + initVlan + '"></label>'
        + '<button type="button" class="cv-lab-chip" data-stp-set="0">0</button>'
        + '<button type="button" class="cv-lab-chip" data-stp-set="4096">4096</button>'
        + '<button type="button" class="cv-lab-chip" data-stp-set="24576">24576</button>'
        + '<button type="button" class="cv-lab-chip" data-stp-set="32768">32768</button>'
        + "</div>"
        + '<div class="cv-lab-out" data-stp-out></div>'
        + "</div>";
    }

    // Lab B: IPv4 LPM & Subnet Binary / Prefix Explorer
    if (vis.id === "SUBNET_LPM_LIVE" || vis.id === "SUBNET_BLOCK_LIVE") {
      var dyn = extractDynContext(c);
      var targetIp = dyn.ips.find(function (ip) { return !/\.0$/.test(ip); }) || "";
      var allScan = [c.options ? c.options.map(optText).join(" ") : "", c.cli || "", c.core_en || "", c.en_q || ""].join(" ");
      var mCidrs = allScan.match(/\b(?:\d{1,3}\.){3}\d{1,3}\/\d{1,2}\b/g) || dyn.cidrs || [];
      var bestCi = null;
      if (targetIp && isValidIpv4(targetIp)) {
        var tInt = ipToInt(targetIp);
        for (var mc = 0; mc < mCidrs.length; mc++) {
          var cand = calcCidr(mCidrs[mc]);
          if (cand && cand.prefix >= 24 && cand.prefix <= 30 && ipInCidr(tInt, cand)) {
            if (!bestCi || cand.prefix > bestCi.prefix) bestCi = cand;
          }
        }
      }
      var ci = bestCi || calcCidr(dyn.cidrs[0] || "10.10.13.208/29") || calcCidr("10.10.13.208/29");
      if (!targetIp) targetIp = ci.first;
      var initP = (ci.prefix >= 24 && ci.prefix <= 30) ? ci.prefix : 28;
      var prefBtns = [24, 25, 26, 27, 28, 29, 30].map(function (p) {
        return '<button type="button" class="cv-lab-chip' + (p === initP ? " active" : "") + '" data-sub-p="' + p + '">/' + p + "</button>";
      }).join("");
      return '<div class="cv-lab" data-cv-lab="SUBNET" data-base-ip="' + esc(targetIp) + '" data-cur-p="' + initP + '" data-bin="0">'
        + '<div class="cv-lab-head"><span>🎛️ 5 秒動手玩：切換遮罩看區塊與二進位對齊</span><span class="cv-lab-hint">目標 IP：' + esc(targetIp) + "</span></div>"
        + '<div class="cv-lab-ctrls">' + prefBtns
        + '<button type="button" class="cv-lab-btn" data-sub-bin-tog="1">🔢 顯示二進位</button>'
        + "</div>"
        + '<div class="cv-lab-out" data-sub-out></div>'
        + "</div>";
    }

    // Lab C: IPv6 EUI-64 3-Step Interactive Stepper
    if (vis.id === "IPV6_EUI64") {
      var mm = (String(c.en_q || "") + " " + String(c.core_en || "")).match(/\b([0-9a-fA-F]{2}[:-][0-9a-fA-F]{2}[:-][0-9a-fA-F]{2}[:-][0-9a-fA-F]{2}[:-][0-9a-fA-F]{2}[:-][0-9a-fA-F]{2}|[0-9a-fA-F]{4}\.[0-9a-fA-F]{4}\.[0-9a-fA-F]{4})\b/);
      var macRaw = mm ? mm[1].replace(/[^0-9a-fA-F]/g, "").toUpperCase() : "001A2B3C4D5E";
      if (macRaw.length !== 12) macRaw = "001A2B3C4D5E";
      return '<div class="cv-lab" data-cv-lab="EUI64" data-mac="' + macRaw + '" data-step="1">'
        + '<div class="cv-lab-head"><span>🎛️ 5 秒動手玩：EUI-64 三步位元翻轉演示</span><span class="cv-lab-hint">點步驟看變化</span></div>'
        + '<div class="cv-lab-ctrls">'
        + '<button type="button" class="cv-lab-chip active" data-eui-step="1">① 原始 48-bit MAC</button>'
        + '<button type="button" class="cv-lab-chip" data-eui-step="2">② 切半塞 FFFE</button>'
        + '<button type="button" class="cv-lab-chip" data-eui-step="3">③ 第 7 位反轉 (U/L)</button>'
        + "</div>"
        + '<div class="cv-lab-out" data-eui-out></div>'
        + "</div>";
    }

    // Lab D: ACL Wildcard Mask Live Inverter
    if (/\bwildcard\b/.test(probe)) {
      var wmP = 24;
      var mp = probe.match(/\/(2[4-9]|30)\b/);
      if (mp) wmP = Number(mp[1]);
      var wBtns = [24, 25, 26, 27, 28, 29, 30].map(function (p) {
        return '<button type="button" class="cv-lab-chip' + (p === wmP ? " active" : "") + '" data-wc-p="' + p + '">/' + p + "</button>";
      }).join("");
      return '<div class="cv-lab" data-cv-lab="WILDCARD" data-cur-p="' + wmP + '">'
        + '<div class="cv-lab-head"><span>🎛️ 5 秒動手玩：Subnet Mask ↔ Wildcard 反相器</span><span class="cv-lab-hint">0=必同 · 1=忽略</span></div>'
        + '<div class="cv-lab-ctrls">' + wBtns + "</div>"
        + '<div class="cv-lab-out" data-wc-out></div>'
        + "</div>";
    }

    return "";
  }

  function wireMicroLab(cardEl) {
    var lab = cardEl.querySelector("[data-cv-lab]");
    if (!lab) return;
    var stop = function (e) { e.stopPropagation(); };
    lab.addEventListener("click", stop);
    lab.addEventListener("keydown", stop);

    var type = lab.getAttribute("data-cv-lab");
    if (type === "STP4096") {
      var renderStp = function () {
        var pri = Math.max(0, Math.min(61440, Number(lab.getAttribute("data-pri")) || 0));
        pri = Math.round(pri / 4096) * 4096;
        if (pri > 61440) pri = 61440;
        var vlan = Math.max(1, Math.min(4094, Number(lab.getAttribute("data-vlan")) || 1));
        lab.setAttribute("data-pri", String(pri));
        lab.setAttribute("data-vlan", String(vlan));
        var pVal = lab.querySelector("[data-stp-pri-val]");
        if (pVal) pVal.textContent = String(pri);
        var vInp = lab.querySelector("[data-stp-vlan]");
        if (vInp && Number(vInp.value) !== vlan) vInp.value = String(vlan);
        lab.querySelectorAll("[data-stp-set]").forEach(function (b) {
          b.classList.toggle("active", Number(b.getAttribute("data-stp-set")) === pri);
        });
        var eff = pri + vlan;
        var hi4 = toBinN(pri / 4096, 4);
        var lo12 = toBinN(vlan, 12);
        var out = lab.querySelector("[data-stp-out]");
        if (out) {
          out.innerHTML =
            '<div class="cv-lab-bits"><span class="cv-bit-net" title="前 4-bit Priority">' + hi4 + '</span><span class="cv-bit-host" title="後 12-bit VLAN ID">' + lo12 + "</span>"
            + '<span class="cv-lab-eq"> → 實際有效值 <strong>' + pri + " + " + vlan + " = " + eff + "</strong></span></div>"
            + '<div class="cv-lab-cli">SW1(config)# spanning-tree vlan ' + vlan + " priority " + pri + "</div>";
        }
      };
      lab.querySelectorAll("[data-stp-step]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          lab.setAttribute("data-pri", String((Number(lab.getAttribute("data-pri")) || 0) + Number(this.getAttribute("data-stp-step"))));
          renderStp();
        });
      });
      lab.querySelectorAll("[data-stp-set]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          lab.setAttribute("data-pri", this.getAttribute("data-stp-set"));
          renderStp();
        });
      });
      var vEl = lab.querySelector("[data-stp-vlan]");
      if (vEl) vEl.addEventListener("input", function () {
        lab.setAttribute("data-vlan", this.value || "1");
        renderStp();
      });
      renderStp();
    } else if (type === "SUBNET") {
      var renderSub = function () {
        var ip = lab.getAttribute("data-base-ip") || "10.10.13.214";
        var p = Number(lab.getAttribute("data-cur-p")) || 28;
        var showBin = lab.getAttribute("data-bin") === "1";
        var info = calcCidr(ip + "/" + p);
        if (!info) return;
        lab.querySelectorAll("[data-sub-p]").forEach(function (b) {
          b.classList.toggle("active", Number(b.getAttribute("data-sub-p")) === p);
        });
        var bTog = lab.querySelector("[data-sub-bin-tog]");
        if (bTog) {
          bTog.classList.toggle("active", showBin);
          bTog.textContent = showBin ? "🔢 隱藏二進位" : "🔢 顯示二進位";
        }
        var lastOctIp = Number(ip.split(".")[3]);
        var lastOctNet = Number(info.net.split(".")[3]);
        var netBits = Math.max(0, Math.min(8, p - 24));
        var ipB = toBin8(lastOctIp);
        var netB = toBin8(lastOctNet);
        var binHTML = showBin
          ? '<div class="cv-lab-bits" style="margin-top:6px;">末位組 IP：'
            + '<span class="cv-bit-net">' + ipB.slice(0, netBits) + '</span><span class="cv-bit-host">' + ipB.slice(netBits) + "</span>"
            + '　網段起點：<span class="cv-bit-net">' + netB.slice(0, netBits) + '</span><span class="cv-bit-host">' + netB.slice(netBits) + "</span></div>"
          : "";
        var out = lab.querySelector("[data-sub-out]");
        if (out) {
          out.innerHTML =
            '<div class="cv-lab-cli">遮罩 ' + info.mask + "｜區塊大小 <strong>" + info.blockSize + "</strong>｜可用 <strong>" + info.hosts + "</strong> 台</div>"
            + '<div class="cv-lab-cli">網段 ' + info.net + " ～ 廣播 " + info.bcast + "（可用 " + info.first + " – " + info.last + "）</div>"
            + binHTML;
        }
      };
      lab.querySelectorAll("[data-sub-p]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          lab.setAttribute("data-cur-p", this.getAttribute("data-sub-p"));
          renderSub();
        });
      });
      var bt = lab.querySelector("[data-sub-bin-tog]");
      if (bt) bt.addEventListener("click", function () {
        lab.setAttribute("data-bin", lab.getAttribute("data-bin") === "1" ? "0" : "1");
        renderSub();
      });
      renderSub();
    } else if (type === "EUI64") {
      var renderEui = function () {
        var mac = lab.getAttribute("data-mac") || "001A2B3C4D5E";
        var step = Number(lab.getAttribute("data-step")) || 1;
        lab.querySelectorAll("[data-eui-step]").forEach(function (b) {
          b.classList.toggle("active", Number(b.getAttribute("data-eui-step")) === step);
        });
        var firstByte = parseInt(mac.slice(0, 2), 16);
        var flippedByte = firstByte ^ 2;
        var origBin = toBin8(firstByte);
        var flipBin = toBin8(flippedByte);
        var fHex = flippedByte.toString(16).toUpperCase();
        if (fHex.length < 2) fHex = "0" + fHex;
        var out = lab.querySelector("[data-eui-out]");
        if (!out) return;
        if (step === 1) {
          out.innerHTML = '<div class="cv-lab-cli">48-bit MAC：<strong>' + mac.slice(0, 4) + "." + mac.slice(4, 8) + "." + mac.slice(8, 12) + "</strong>（前半 " + mac.slice(0, 6) + "｜後半 " + mac.slice(6, 12) + "）</div>";
        } else if (step === 2) {
          out.innerHTML = '<div class="cv-lab-cli">插入 FFFE → <strong>' + mac.slice(0, 4) + ":" + mac.slice(4, 6) + "FF:FE" + mac.slice(6, 8) + ":" + mac.slice(8, 12) + "</strong>（補滿 64 bits！）</div>";
        } else {
          out.innerHTML = '<div class="cv-lab-bits">首字元 0x' + mac.slice(0, 2) + "：" + origBin.slice(0, 6) + '<span class="cv-bit-flip">' + origBin[6] + "</span>" + origBin[7]
            + " → 0x" + fHex + "：" + flipBin.slice(0, 6) + '<span class="cv-bit-flip">' + flipBin[6] + "</span>" + flipBin[7] + "</div>"
            + '<div class="cv-lab-cli">完成 EUI-64：<strong>' + fHex + mac.slice(2, 4) + ":" + mac.slice(4, 6) + "FF:FE" + mac.slice(6, 8) + ":" + mac.slice(8, 12) + "</strong></div>";
        }
      };
      lab.querySelectorAll("[data-eui-step]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          lab.setAttribute("data-step", this.getAttribute("data-eui-step"));
          renderEui();
        });
      });
      renderEui();
    } else if (type === "WILDCARD") {
      var renderWc = function () {
        var p = Number(lab.getAttribute("data-cur-p")) || 24;
        var info = calcCidr("192.168.1.0/" + p);
        if (!info) return;
        lab.querySelectorAll("[data-wc-p]").forEach(function (b) {
          b.classList.toggle("active", Number(b.getAttribute("data-wc-p")) === p);
        });
        var out = lab.querySelector("[data-wc-out]");
        if (out) {
          out.innerHTML =
            '<div class="cv-lab-cli">255.255.255.255 − ' + info.mask + " ＝ <strong>" + info.wildcard + "</strong></div>"
            + '<div class="cv-lab-cli">ACL 寫法：<code>permit 192.168.1.0 ' + info.wildcard + "</code>（涵蓋 " + info.size + " 個位址）</div>";
        }
      };
      lab.querySelectorAll("[data-wc-p]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          lab.setAttribute("data-cur-p", this.getAttribute("data-wc-p"));
          renderWc();
        });
      });
      renderWc();
    }
  }

  /* ---------- Full-Screen SVG Zoom Lightbox ---------- */
  function openSvgLightbox(svgHtml, title) {
    var lb = document.getElementById("cvSvgLightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "cvSvgLightbox";
      lb.className = "cv-lb-backdrop";
      lb.innerHTML =
        '<div class="cv-lb-card" role="dialog" aria-modal="true" aria-label="圖解放大檢視">'
        + '<div class="cv-lb-head"><span class="cv-lb-title" id="cvLbTitle"></span><button type="button" class="cv-lb-close" id="cvLbClose" aria-label="關閉放大檢視">✕</button></div>'
        + '<div class="cv-lb-body" id="cvLbBody"></div>'
        + "</div>";
      document.body.appendChild(lb);
      lb.addEventListener("click", function (e) {
        if (e.target === lb) lb.classList.remove("open");
      });
      document.getElementById("cvLbClose").addEventListener("click", function () {
        lb.classList.remove("open");
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && lb.classList.contains("open")) {
          e.stopPropagation();
          lb.classList.remove("open");
        }
      });
    }
    var tEl = document.getElementById("cvLbTitle");
    var bEl = document.getElementById("cvLbBody");
    if (tEl) tEl.textContent = title || "圖解放大檢視";
    if (bEl) bEl.innerHTML = svgHtml || "";
    lb.classList.add("open");
  }

  /* ---------- Lazy Same-Micro-Concept Sibling Index ---------- */
  var siblingIndex = null;
  var siblingBuilding = false;
  function ensureSiblingIndex() {
    if (siblingIndex || siblingBuilding) return siblingIndex;
    if (!window.__CCNA_BRIDGE__ || typeof window.__CCNA_BRIDGE__.getAllCards !== "function") return null;
    var all = window.__CCNA_BRIDGE__.getAllCards() || [];
    if (!all.length) return null;
    siblingBuilding = true;
    var byVisDeck = {};
    var byVis = {};
    var byDeck = {};
    var byId = {};
    for (var i = 0; i < all.length; i++) {
      var card = all[i];
      if (!card || !card.id) continue;
      var v = resolveCardVisual(card, null, null);
      var rec = { id: card.id, badge: card.badge || card.id, deck: card.deck || "", visId: v.id, ans: clip(stripMd(String(card.ans_zh || card.ans_en || card.topic || "")), 14), card: card };
      byId[card.id] = rec;
      var vdKey = v.id + "|" + rec.deck;
      (byVisDeck[vdKey] = byVisDeck[vdKey] || []).push(rec);
      (byVis[v.id] = byVis[v.id] || []).push(rec);
      (byDeck[rec.deck] = byDeck[rec.deck] || []).push(rec);
    }
    siblingIndex = { byVisDeck: byVisDeck, byVis: byVis, byDeck: byDeck, byId: byId };
    siblingBuilding = false;
    return siblingIndex;
  }

  function findMicroSiblings(c, vis) {
    if (!c || !c.id || !vis) return [];
    var idx = ensureSiblingIndex();
    if (!idx) return [];
    var out = [];
    var seen = {};
    seen[c.id] = 1;
    var isGeneric = (vis.id === "MCQ_CONTRAST" || vis.id === "CLOZE_CONCEPT_MAP" || vis.id === "DD_VISUAL");
    var addFrom = function (arr) {
      if (!arr) return;
      for (var i = 0; i < arr.length && out.length < 3; i++) {
        if (!seen[arr[i].id]) { seen[arr[i].id] = 1; out.push(arr[i]); }
      }
    };
    if (!isGeneric) {
      addFrom(idx.byVisDeck[vis.id + "|" + (c.deck || "")]);
      if (out.length < 3) addFrom(idx.byVis[vis.id]);
    } else {
      addFrom(idx.byDeck[c.deck || ""]);
    }
    return out;
  }

  /* =====================================================================
     11. Renderer & Event Wiring
     ===================================================================== */
  function renderCardHTML(c, selOrig, optOrder) {
    var vis = resolveCardVisual(c, selOrig, optOrder);
    var dyn = extractDynContext(c);
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var linkBoxHTML = (!vis.singlePane && !vis.hideLinkBox && isCloze) ? buildCardLinkBoxHTML(c, optOrder) : "";
    var labHTML = buildMicroLabHTML(c, vis);
    var siblings = findMicroSiblings(c, vis);

    var dynPills = [];
    if (!vis.singlePane) {
      if (dyn.cidrs.length) dynPills.push("網段：" + dyn.cidrs.join(" / "));
      else if (dyn.ips.length) dynPills.push("IP：" + dyn.ips.slice(0, 2).join(" · "));
      if (dyn.v6) dynPills.push("IPv6：" + dyn.v6);
      if (dyn.vlan) dynPills.push(dyn.vlan);
      if (dyn.cli && !(c.cli && String(c.cli).trim())) dynPills.push("指令：" + dyn.cli);
    }

    var sibHTML = siblings.length
      ? '<div class="cv-rel-row">'
        + '<span class="cv-rel-lbl">🔗 同微觀念：</span>'
        + siblings.map(function (sb, si) {
            return '<button type="button" class="cv-rel-pill" data-cv-sib-idx="' + si + '" data-cv-sib-id="' + esc(sb.id) + '" title="點擊浮動預覽此關聯題">'
              + esc(sb.badge + (sb.ans ? (" · " + sb.ans) : ""))
              + "</button>";
          }).join("")
        + "</div>"
      : "";

    var bodyHTML = "";
    var tabsHTML = "";
    if (vis.singlePane) {
      bodyHTML = '<div class="cv-pane active" data-cv-pane="SVG">' + (vis.visualHTML || "") + labHTML + "</div>";
    } else {
      var curTab = activeTabPref === "ANALOGY" ? "ANALOGY" : "SVG";
      var svgPane =
        '<div class="cv-pane' + (curTab === "SVG" ? " active" : "") + '" data-cv-pane="SVG">'
        + '<div class="cv-svg-wrap cv-zoomable" role="button" tabindex="0" aria-label="點擊放大檢視圖解">'
        + vis.svg
        + '<span class="cv-zoom-hint">🔍 放大</span>'
        + "</div>"
        + labHTML
        + linkBoxHTML
        + (dynPills.length
            ? '<div class="cv-dyn-bar">' + dynPills.map(function (t) { return '<span class="cv-dyn-pill">' + esc(t) + "</span>"; }).join("") + "</div>"
            : "")
        + "</div>";
      var analogyPane =
        '<div class="cv-pane' + (curTab === "ANALOGY" ? " active" : "") + '" data-cv-pane="ANALOGY">'
        + vis.tab2HTML
        + "</div>";
      bodyHTML = svgPane + analogyPane;
      tabsHTML =
        '<div class="cv-tabs" role="tablist" aria-label="Explanation View Mode">'
        + '<button type="button" class="cv-tab' + (curTab === "SVG" ? " active" : "") + '" data-cv-tab="SVG">🎨 本題圖解</button>'
        + '<button type="button" class="cv-tab' + (curTab === "ANALOGY" ? " active" : "") + '" data-cv-tab="ANALOGY">' + esc(vis.tab2Label || "💡 白話精講") + "</button>"
        + "</div>";
    }

    return '<section class="cv-card" data-cv-card-id="' + esc(c.id || "") + '" data-cv-vis-id="' + esc(vis.id || "") + '">'
      + '<div class="cv-head">'
      + '<div class="cv-title-wrap">'
      + '<span class="cv-title">💡 換個方式看懂這題</span>'
      + '<span class="cv-arch-badge">' + esc(vis.badge) + "</span>"
      + "</div>"
      + tabsHTML
      + "</div>"
      + bodyHTML
      + sibHTML
      + '<div class="cv-foot">'
      + '<span class="cv-foot-hint">' + (vis.singlePane ? "零截斷重點卡 · 100% 離線可用" : "點圖可放大檢視 · 100% 離線可用") + "</span>"
      + '<button type="button" class="cv-ai-link" data-cv-copy-ai="1">📋 複製圖解提問稿去問 AI (G)</button>'
      + "</div>"
      + "</section>";
  }

  function wireCard(cardEl, c, selOrig, optOrder) {
    if (!cardEl) return;
    cardEl.querySelectorAll("[data-cv-tab]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var nextTab = this.getAttribute("data-cv-tab") || "SVG";
        activeTabPref = nextTab;
        try { localStorage.setItem(TAB_PREF_KEY, nextTab); } catch (err) {}
        cardEl.querySelectorAll("[data-cv-tab]").forEach(function (b) {
          b.classList.toggle("active", b.getAttribute("data-cv-tab") === nextTab);
        });
        cardEl.querySelectorAll("[data-cv-pane]").forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-cv-pane") === nextTab);
        });
      });
    });

    // Click-to-zoom SVG lightbox
    var zoomWrap = cardEl.querySelector(".cv-svg-wrap.cv-zoomable");
    if (zoomWrap) {
      var triggerZoom = function (e) {
        e.preventDefault();
        e.stopPropagation();
        var svgEl = zoomWrap.querySelector("svg");
        var badgeEl = cardEl.querySelector(".cv-arch-badge");
        if (svgEl) openSvgLightbox(svgEl.outerHTML, (c.badge ? (c.badge + " · ") : "") + (badgeEl ? badgeEl.textContent : "圖解放大"));
      };
      zoomWrap.addEventListener("click", triggerZoom);
      zoomWrap.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") triggerZoom(e);
      });
    }

    // Interactive micro-lab
    wireMicroLab(cardEl);

    // Same-micro-concept sibling pills -> Quick-Peek
    var sibBtns = cardEl.querySelectorAll("[data-cv-sib-id]");
    if (sibBtns.length) {
      var idx = ensureSiblingIndex();
      var sibCards = [];
      sibBtns.forEach(function (b) {
        var sid = b.getAttribute("data-cv-sib-id");
        if (idx && idx.byId[sid]) sibCards.push(idx.byId[sid].card);
      });
      var badgeEl2 = cardEl.querySelector(".cv-arch-badge");
      var subLabel = "🔗 同微觀念串聯對照（" + (badgeEl2 ? badgeEl2.textContent : "") + "）";
      sibBtns.forEach(function (b, bi) {
        b.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (sibCards.length && window.__CCNA_BRIDGE__ && typeof window.__CCNA_BRIDGE__.openPeekCards === "function") {
            window.__CCNA_BRIDGE__.openPeekCards(sibCards, bi, subLabel);
          }
        });
      });
    }

    var aiLink = cardEl.querySelector("[data-cv-copy-ai]");
    if (aiLink) {
      aiLink.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (window.__CCNA_BRIDGE__ && typeof window.__CCNA_BRIDGE__.openCopyAiPrompt === "function") {
          window.__CCNA_BRIDGE__.openCopyAiPrompt(c, selOrig || [], optOrder || null, "VISUAL");
        }
      });
    }
  }

  function mountInContainer(container, c, selOrig, optOrder, anchorMode) {
    if (!container || !c) return;
    var existing = container.querySelector(".cv-card");
    if (existing) existing.remove();

    var wrap = document.createElement("div");
    wrap.innerHTML = renderCardHTML(c, selOrig, optOrder);
    var node = wrap.firstElementChild;
    if (!node) return;

    if (anchorMode === "study") {
      var coreSec = null;
      var sections = container.querySelectorAll(".sol-section");
      for (var i = 0; i < sections.length; i++) {
        var lbl = sections[i].querySelector(".sol-label");
        if (lbl && /Core Explanation|核心原理解析|完整白話詳解/.test(lbl.textContent || "")) {
          coreSec = sections[i];
          break;
        }
      }
      if (coreSec && coreSec.nextSibling) container.insertBefore(node, coreSec.nextSibling);
      else if (coreSec) container.appendChild(node);
      else {
        var aiCta = container.querySelector(".ai-sol-cta");
        if (aiCta && aiCta.parentNode === container) container.insertBefore(node, aiCta);
        else container.appendChild(node);
      }
    } else {
      var solWrap = container.querySelector(".rp-sol-stack");
      if (solWrap) {
        var peekCore = null;
        var pSecs = solWrap.querySelectorAll(".sol-section");
        for (var j = 0; j < pSecs.length; j++) {
          var pLbl = pSecs[j].querySelector(".sol-label");
          if (pLbl && /Core Explanation|核心原理解析|完整白話詳解/.test(pLbl.textContent || "")) {
            peekCore = pSecs[j];
            break;
          }
        }
        if (peekCore && peekCore.nextSibling) solWrap.insertBefore(node, peekCore.nextSibling);
        else if (peekCore) solWrap.appendChild(node);
        else {
          var peekBridge = solWrap.querySelector(".rel-bridge-card");
          if (peekBridge && peekBridge.parentNode === solWrap) solWrap.insertBefore(node, peekBridge);
          else solWrap.appendChild(node);
        }
      } else {
        container.appendChild(node);
      }
    }

    wireCard(node, c, selOrig, optOrder);
  }

  window.__CCNA_CONCEPT_VISUALS__ = {
    classifyCard: classifyCard,
    resolveCardVisual: resolveCardVisual,
    buildStepBreakdown: buildStepBreakdown,
    renderCardHTML: renderCardHTML,
    mdInline: mdInline,
    mountInStudy: function (colRight, c, selOrig, optOrder) {
      mountInContainer(colRight, c, selOrig, optOrder, "study");
    },
    mountInPeek: function (peekBody, c, selOrig, optOrder) {
      mountInContainer(peekBody, c, selOrig, optOrder, "peek");
    },
    archetypeCount: 31
  };
};
