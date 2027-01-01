/* =====================================================================
   CCNA 200-301 All-in-One — Per-Question Visual & Explanation Engine
   v2 Architecture ("Anatomy-First, 100% Bilingual, Zero Duplication"):
   - Tier 1: Data-Driven Structural & Math Visualizers
     (Drag & Drop, IOS CLI Dissector, Live IPv4 LPM & Subnet Calculators)
   - Tier 2: Surgical Parametric Anatomy & Protocol Visualizers
     (802.1Q 32-bit Tag, Ethernet II 7-Field Frame & 48-bit MAC, OSPF 5
      Packets & LSDB Flow, Routing Taxonomy & ECMP, 5 Surgical Wireless
      Visualizers, Data Formats JSON/XML/YAML, Security CIA/MFA/VPN/SSH/
      Threats, Duplex/CSMA/Errors, SVI vs ROAS, DNS/SNMP/FTP/NAT/PoE/QoS/
      SDN/FHRP/STP/IPv4/IPv6/Syslog/ACL/AD/OSI — ALL highlight THIS card's
      exact field & full acronym expansion!)
   - Tier 3: Universal Per-Question Engines + Last-Resort Acronym Cards
     (MCQ Focus, Multi-Item Map, A-vs-B Split, Pure Acronym, Cloze Card)
   - 6 Interactive 5-Second Micro-Labs:
     STP4096, SUBNET, EUI64, WILDCARD, TAG8021Q, IPV6_COMPRESS
   - 100% offline, zero external calls, CSS design tokens only
   ===================================================================== */
window.__CCNA_START_CONCEPT_VISUALS__ = function () {
  "use strict";

  var TAB_PREF_KEY = "ccna_cv_tab_v1";
  var LANG_PREF_KEY = "ccna_cv_lang_v1";
  var activeTabPref = "SVG"; // "SVG" | "ANALOGY"
  var activeLang = "zh"; // "zh" | "en"
  try {
    var saved = localStorage.getItem(TAB_PREF_KEY);
    if (saved === "SVG" || saved === "ANALOGY") activeTabPref = saved;
    else if (saved === "STEPS") activeTabPref = "SVG";
    var savedLang = localStorage.getItem(LANG_PREF_KEY);
    if (savedLang === "en" || savedLang === "zh") activeLang = savedLang;
  } catch (e) {}

  function L(zh, en) {
    return activeLang === "en" ? String(en == null ? zh : en) : String(zh == null ? "" : zh);
  }

  function hasCjk(s) {
    return /[\u4e00-\u9fff]/.test(String(s || ""));
  }

  function pickLangText(zh, en, fallback) {
    if (activeLang === "en") {
      if (en && !hasCjk(en)) return String(en);
      if (fallback && !hasCjk(fallback)) return String(fallback);
      return String(en || fallback || "");
    }
    return String(zh || en || fallback || "");
  }

  // Keep minimal passthrough so no partial substring mangling ever occurs
  function txEn(s) {
    return String(s == null ? "" : s);
  }

  var LETTERS = ["A", "B", "C", "D", "E", "F"];
  var FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','PingFang TC','Noto Sans TC',sans-serif";
  var MONO = "'JetBrains Mono',ui-monospace,'SF Mono',Menlo,Consolas,monospace";

  /* =====================================================================
     1. Safe Text, Markdown, Acronym & CJK-Aware SVG Geometry Helpers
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
    var codes = [];
    // Protect triple-backtick fenced blocks (e.g. ```json ... ```)
    raw = raw.replace(/```[a-zA-Z0-9_-]*\s*([\s\S]*?)```/g, function (_, block) {
      var idx = codes.length;
      codes.push('<code class="cv-code">' + esc(String(block || "").replace(/\s+/g, " ").trim()) + "</code>");
      return "\u0000CODE" + idx + "\u0000";
    });
    // Protect inline code spans
    raw = raw.replace(/`([^`\n]+)`/g, function (_, code) {
      var idx = codes.length;
      codes.push('<code class="cv-code">' + esc(code) + "</code>");
      return "\u0000CODE" + idx + "\u0000";
    });
    // Strip stray escaped/unpaired backticks (e.g. 'Cisco\` in exam prose)
    raw = raw.replace(/\\?`/g, "");
    var out = esc(raw);
    out = out.replace(/\*\*((?:(?!\*\*).)+?)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*\*/g, "");
    out = out.replace(/(^|[\s(（【：:,;>])\*([^*\s\n][^*\n]*?)\*(?=$|[\s).,，。；：！？)】<])/g, "$1<em>$2</em>");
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
        out += '<span class="cv-blank-ans">' + esc(clip(ans, 44)) + "</span>";
      }
    }
    return out;
  }

  function acrTag(ctx, fallback) {
    if (ctx && ctx.acronym && ctx.acronym.abbr && ctx.acronym.full) {
      return ctx.acronym.abbr + " = " + clip(ctx.acronym.full, 26);
    }
    return fallback || "";
  }

  function acrFullBanner(ctx, fallback) {
    if (ctx && ctx.acronym && ctx.acronym.abbr && ctx.acronym.full) {
      return ctx.acronym.abbr + " = " + ctx.acronym.full;
    }
    return fallback || "";
  }

  function coreBullets(c, n) {
    var src = activeLang === "en" ? (c.core_en || "") : (c.core_zh || c.core_en || "");
    if (activeLang === "en" && hasCjk(src)) return [];
    return splitSentences(src, n || 3);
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
    var sfs = opts.sfs || 9.8;
    var maxT = Math.max(5, (w - 10) / (fs * 0.62));
    var maxS = Math.max(5, (w - 10) / (sfs * 0.60));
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
    var rightTxt = rightTag ? String(rightTag) : "";
    var rightUnits = rightTxt ? Math.min(28, visualLen(stripMd(rightTxt)) + 2) : 0;
    var leftMax = Math.max(24, 69 - rightUnits * 1.02);
    var out = '<text x="20" y="25" font-family="' + FONT + '" font-size="11.9" font-weight="800" fill="var(--text)">' + esc(clipSvg(text, leftMax)) + "</text>";
    if (rightTxt) {
      out += '<text x="620" y="25" text-anchor="end" font-family="' + MONO + '" font-size="10.0" font-weight="700" fill="var(--accent-text)">' + esc(clipSvg(rightTxt, 28)) + "</text>";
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
    var maxU = Math.max(4, (w - 12) / 5.95);
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="23" rx="11.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>'
      + '<text x="' + (x + w / 2) + '" y="' + (y + 15.2) + '" text-anchor="middle" font-family="' + (mono ? MONO : FONT) + '" font-size="9.9" font-weight="700" fill="' + tCol + '">' + esc(clipSvg(text, maxU)) + "</text>";
  }

  function arrow(x1, y1, x2, y2, color, marker, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (color || "var(--accent)") + '" stroke-width="2"'
      + (dashed ? ' stroke-dasharray="5 4"' : "")
      + (marker ? (' marker-end="url(#' + marker + ')"') : "") + "/>";
  }

  function footNote(text, y) {
    return '<text x="320" y="' + (y || 195) + '" text-anchor="middle" font-family="' + FONT + '" font-size="10.0" font-weight="600" fill="var(--muted)">' + esc(clipSvg(text, 76)) + "</text>";
  }

  function optNoteText(n) {
    if (!n) return "";
    if (typeof n === "string") return stripMd(n);
    return stripMd(activeLang === "en" ? (n.en || "") : (n.zh || n.en || ""));
  }

  function optText(o) {
    if (!o) return "";
    if (typeof o === "string") return stripMd(o);
    return stripMd(activeLang === "en" ? (o.en || "") : (o.zh || o.en || ""));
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
      }).join(" / ");
    }
    if (c.is_dd && c.dd_visual) {
      var v = c.dd_visual;
      if (v.mode === "pairs" && v.pairs && v.pairs.length) {
        return v.pairs.slice(0, 3).map(function (p) { return stripMd(p.left) + " → " + stripMd(p.right); }).join(" ; ") + (v.pairs.length > 3 ? " …" : "");
      }
      if (v.mode === "buckets" && v.buckets && v.buckets.length) {
        return v.buckets.map(function (b) {
          var bt = activeLang === "en" ? (b.title || b.title_zh) : (b.title_zh || b.title);
          return "[" + stripMd(bt) + "] " + ((b.items || []).length) + L(" 項", " items");
        }).join(" · ");
      }
      if (v.mode === "steps" && v.steps && v.steps.length) {
        return L("共 " + v.steps.length + " 步：", v.steps.length + " steps: ")
          + clip(v.steps.map(function (st) { return stripMd(activeLang === "en" ? (st.en || st.zh || "") : (st.zh || st.en || "")); }).join(" → "), 68);
      }
    }
    var aSrc = activeLang === "en" ? (c.ans_en || c.core_en || "") : (c.ans_zh || c.ans_en || c.core_zh || c.core_en || "");
    return clip(stripMd(aSrc), 96);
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
    var v6Match = raw.match(/\b(?:fe80|ff02|fc00|fd00|2001):[0-9a-fA-F:]{0,30}(?:\/\d{1,3})?/i);
    var v6 = v6Match ? clip(v6Match[0], 30) : "";
    var vlanMatch = raw.match(/\bvlan\s+(\d{1,4})\b/i);
    var vlan = vlanMatch ? ("VLAN " + vlanMatch[1]) : "";
    return { cidrs: cidrs, ips: ips, cli: cliLine, v6: v6, vlan: vlan };
  }

  /* =====================================================================
     3. Unsigned 32-Bit IPv4 Math & IPv6 Expansion/Compression Helpers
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

  function expandIpv6(addr) {
    var s = String(addr || "").trim().replace(/\/\d+$/, "").toLowerCase();
    if (!s || s.indexOf(":") === -1) return null;
    if (!/^[0-9a-f:]+$/.test(s)) return null;
    var halves = s.split("::");
    if (halves.length > 2) return null;
    var left = halves[0] ? halves[0].split(":").filter(Boolean) : [];
    var right = halves.length === 2 && halves[1] ? halves[1].split(":").filter(Boolean) : [];
    if (halves.length === 1) {
      if (left.length !== 8) return null;
    } else {
      if (left.length + right.length >= 8) return null;
    }
    var mid = [];
    while (left.length + mid.length + right.length < 8) mid.push("0000");
    var all = left.concat(mid, right).map(function (h) {
      var clean = h.slice(0, 4);
      while (clean.length < 4) clean = "0" + clean;
      return clean;
    });
    return all.length === 8 ? all : null;
  }

  function compressIpv6Hextets(hextets) {
    var stripped = hextets.map(function (h) {
      return h.replace(/^0+(?=.)/, "");
    });
    var bestStart = -1, bestLen = 0, curStart = -1, curLen = 0;
    for (var i = 0; i < 8; i++) {
      if (stripped[i] === "0") {
        if (curStart === -1) { curStart = i; curLen = 1; }
        else curLen++;
        if (curLen > bestLen) { bestStart = curStart; bestLen = curLen; }
      } else {
        curStart = -1; curLen = 0;
      }
    }
    var compressed = "";
    if (bestLen >= 2) {
      var pre = stripped.slice(0, bestStart).join(":");
      var post = stripped.slice(bestStart + bestLen).join(":");
      compressed = pre + "::" + post;
    } else {
      compressed = stripped.join(":");
    }
    return { stripped: stripped.join(":"), compressed: compressed.toUpperCase(), bestStart: bestStart, bestLen: bestLen };
  }

  function extractIpv6Sample(c) {
    var raw = [c.en_q || "", c.ans_en || "", c.core_en || ""].join(" ");
    var matches = raw.match(/\b[0-9a-fA-F]{1,4}(?::[0-9a-fA-F]{0,4}){3,7}\b/g) || [];
    for (var i = 0; i < matches.length; i++) {
      var exp = expandIpv6(matches[i]);
      if (exp) return exp.join(":").toUpperCase();
    }
    var dc = raw.match(/\b(?:[0-9a-fA-F]{1,4}:){1,4}:(?:[0-9a-fA-F]{1,4}(?::[0-9a-fA-F]{1,4}){0,3})?\b/g) || [];
    for (var j = 0; j < dc.length; j++) {
      var exp2 = expandIpv6(dc[j]);
      if (exp2 && exp2.join(":") !== "0000:0000:0000:0000:0000:0000:0000:0000") {
        return exp2.join(":").toUpperCase();
      }
    }
    return "2001:0DB8:0000:0000:0000:00A0:0000:0001";
  }

  /* =====================================================================
     4. Shared Plain-Language Explanation Builder (100% Bilingual, No Fluff)
     ===================================================================== */
  function buildCardPlainHTML(c, opts) {
    opts = opts || {};
    var isEn = activeLang === "en";
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var qDisp = stripMd(isEn ? (c.en_q || "") : (c.zh_q || c.en_q || ""));
    var ansSrc = isEn ? (c.ans_en || "") : (c.ans_zh || c.ans_en || "");
    var ansShort = stripMd(String(ansSrc || "").split(/\r?\n/)[0].trim());
    var coreSrc = isEn ? (c.core_en || "") : (c.core_zh || c.core_en || "");
    var coreSentences = (isEn && hasCjk(coreSrc)) ? [] : splitSentences(coreSrc, 4);
    var trapRaw = String(isEn ? (c.trap_en || "") : (c.trap_zh || c.trap_en || "")).trim();
    if (isEn && hasCjk(trapRaw)) trapRaw = "";
    var showOpts = opts.showOpts !== false && c.options && c.options.length && c.answer && c.answer.length;

    var html = '<div class="cv-plain-box">';
    if (opts.head) {
      html += '<div class="cv-plain-head">' + mdInline(opts.head) + "</div>";
    }
    if (opts.leadHTML) {
      html += '<div class="cv-plain-lead">' + opts.leadHTML + "</div>";
    } else if (isCloze && (c.ans_en || c.ans_zh)) {
      html += '<div class="cv-plain-lead">' + fillClozeBlankHTML(c.en_q, isEn ? (c.ans_en || "") : (c.ans_en || c.ans_zh)) + "</div>";
    } else if (qDisp) {
      html += '<div class="cv-plain-lead">' + mdInline(clip(qDisp, 165)) + (ansShort ? (' → <span class="cv-blank-ans">' + esc(clip(ansShort, 48)) + "</span>") : "") + "</div>";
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
        var oStr = optText(c.options[oi]);
        var nStr = c.opt_notes ? optNoteText(c.opt_notes[oi]) : "";
        html += '<div class="cv-opt-row ' + (isOk ? "is-ok" : "is-no") + '">'
          + '<span class="cv-opt-tag">' + LETTERS[k] + " " + (isOk ? "✓" : "✗") + "</span>"
          + '<span class="cv-opt-txt">' + mdInline(clip(oStr, 54))
          + (nStr ? (' <span class="cv-opt-note">— ' + mdInline(clip(nStr, 96)) + "</span>") : "")
          + "</span></div>";
      }
      html += "</div>";
    }

    if (trapRaw && !opts.hideTrap && stripMd(trapRaw) !== stripMd(coreSrc)) {
      html += '<div class="cv-cli-note"><b>' + L("⚡ 易混淆 / 速記：", "⚡ Exam Tip: ") + "</b>" + mdInline(trapRaw) + "</div>";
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
    var isEn = activeLang === "en";
    var svg = "";
    var extra = "";
    var subLabel = L("拖拉配對 · 本題圖解", "Drag & Drop · Solved");

    if (v.mode === "buckets" && v.buckets && v.buckets.length) {
      var bs = v.buckets.slice(0, 3);
      var gap = 14;
      var colW = Math.floor((600 - gap * (bs.length - 1)) / bs.length);
      var tones = ["accent", "green", "purple"];
      var maxItems = 0;
      for (var bi = 0; bi < bs.length; bi++) maxItems = Math.max(maxItems, (bs[bi].items || []).length);
      var shownRows = Math.min(4, Math.max(1, maxItems));
      var h = Math.max(198, 96 + shownRows * 30 + (maxItems > 4 ? 22 : 0));
      svg = svgOpen(L("拖拉分類配對圖解", "Drag & Drop Category Buckets"), h)
        + headerTitle(L("拖拉分類配對（依本題正確答案繪製）", "Drag & Drop Buckets (Solved)"), c.badge || "");
      for (var b = 0; b < bs.length; b++) {
        var bx = 20 + b * (colW + gap);
        var bTitle = stripMd(isEn ? (bs[b].title || bs[b].title_zh || ("Group " + (b + 1))) : (bs[b].title_zh || bs[b].title || ("群組 " + (b + 1))));
        var items = bs[b].items || [];
        var t = tones[b % tones.length];
        svg += box(bx, 40, colW, 34, bTitle, "", t, { hi: true, fs: 11.2 });
        for (var j = 0; j < Math.min(4, items.length); j++) {
          var it = items[j];
          var txt = stripMd(isEn ? (it.en || it.zh || it) : (it.zh || it.en || it));
          svg += '<rect x="' + bx + '" y="' + (82 + j * 30) + '" width="' + colW + '" height="25" rx="7" fill="var(--bg-panel)" stroke="var(--border)" stroke-width="1"/>'
            + '<text x="' + (bx + colW / 2) + '" y="' + (98.5 + j * 30) + '" text-anchor="middle" font-family="' + FONT + '" font-size="9.7" font-weight="600" fill="var(--text)">'
            + esc(clipSvg(txt, Math.max(8, (colW - 14) / 5.75))) + "</text>";
        }
        if (items.length > 4) {
          var moreCnt = items.length - 4;
          svg += pill(bx + Math.max(0, (colW - 86) / 2), 82 + 4 * 30, Math.min(colW, 86), L("＋另外 " + moreCnt + " 項", "+" + moreCnt + " more"), t);
        }
      }
      svg += footNote(L("點上方「白話精講」查看完整分類清單與記憶重點", "Switch to Plain Breakdown tab to review every classified item"), h - 14) + "</svg>";
      extra = '<div class="cv-opt-list">' + v.buckets.map(function (bk, idx) {
        var bLbl = stripMd(isEn ? (bk.title || bk.title_zh) : (bk.title_zh || bk.title));
        var listTxt = (bk.items || []).map(function (it) { return stripMd(isEn ? (it.en || it.zh || it) : (it.zh || it.en || it)); }).join(" | ");
        return '<div class="cv-opt-row ' + (idx % 2 === 0 ? "is-ok" : "is-info") + '">'
          + '<span class="cv-opt-tag">' + esc(clip(bLbl, 18)) + "</span>"
          + '<span class="cv-opt-txt">' + mdInline(listTxt) + "</span></div>";
      }).join("") + "</div>";
      subLabel = L("拖拉分類 · " + bs.length + " 組對照", "Buckets · " + bs.length + " Groups");
    } else if (v.mode === "pairs" && v.pairs && v.pairs.length) {
      var ps = v.pairs.slice(0, 5);
      var hp = Math.max(198, 76 + ps.length * 32);
      svg = svgOpen(L("拖拉一對一配對圖解", "Drag & Drop 1-to-1 Pairs"), hp)
        + headerTitle(L("一對一配對關係（依本題正確答案繪製）", "1-to-1 Solved Matches"), c.badge || "");
      for (var p = 0; p < ps.length; p++) {
        var py = 42 + p * 32;
        svg += box(20, py, 250, 26, stripMd(ps[p].left), "", "accent", { fs: 10.0, rx: 7 })
          + arrow(272, py + 13, 304, py + 13, "var(--green-solid)", "cvArrGreen")
          + box(308, py, 312, 26, stripMd(ps[p].right), "", "green", { fs: 10.0, rx: 7 });
      }
      var pairFoot = v.pairs.length > 5
        ? L("圖表顯示前 5 組（共 " + v.pairs.length + " 組），完整清單請看「白話精講」", "Showing first 5 of " + v.pairs.length + " pairs — see Plain Breakdown for all")
        : L("依本題正解繪製一對一對應關係", "Solved 1-to-1 pairings directly from this question");
      svg += footNote(pairFoot, hp - 12) + "</svg>";
      extra = '<div class="cv-opt-list">' + v.pairs.map(function (pr) {
        var extraNote = isEn ? (pr.note_en && !hasCjk(pr.note_en) ? pr.note_en : "") : (pr.zh || "");
        return '<div class="cv-opt-row is-ok">'
          + '<span class="cv-opt-tag">' + L("配對", "Match") + "</span>"
          + '<span class="cv-opt-txt"><strong>' + mdInline(pr.left) + "</strong> → " + mdInline(pr.right)
          + (extraNote ? (' <span class="cv-opt-note">(' + mdInline(extraNote) + ")</span>") : "")
          + "</span></div>";
      }).join("") + "</div>";
      subLabel = L("拖拉配對 · " + v.pairs.length + " 組", "Pairs · " + v.pairs.length);
    } else if (v.mode === "steps" && v.steps && v.steps.length) {
      var ss = v.steps.slice(0, 6);
      var hs = Math.max(204, 78 + ss.length * 30);
      svg = svgOpen(L("拖拉步驟流程圖解", "Drag & Drop Process Steps"), hs)
        + headerTitle(v.ordered ? L("有序流程步驟（順序必背）", "Ordered Steps (Sequence Matters)") : L("流程步驟總覽（依本題正解）", "Process Steps (Solved)"), c.badge || "");
      for (var s = 0; s < ss.length; s++) {
        var sy = 42 + s * 30;
        var stTxt = stripMd(isEn ? (ss[s].en || ss[s].zh || "") : (ss[s].zh || ss[s].en || ""));
        var stepNum = ss[s].num || (s + 1);
        svg += pill(22, sy, 58, L("步驟 " + stepNum, "Step " + stepNum), s === 0 ? "accent" : (s === ss.length - 1 ? "green" : "purple"))
          + box(88, sy - 1, 530, 24, stTxt, "", s === ss.length - 1 ? "green" : "", { fs: 9.9, rx: 7 });
      }
      svg += footNote(L("按正確執行順序追蹤每一步的輸入與輸出", "Follow each step in sequence from input to result"), hs - 12) + "</svg>";
      subLabel = L("拖拉步驟 · 共 " + v.steps.length + " 步", "Steps · " + v.steps.length);
    } else {
      return null;
    }

    return {
      id: "DD_VISUAL",
      badge: subLabel,
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, {
        head: L("🧩 本題拖拉配對速記", "🧩 Drag & Drop Solved Summary"),
        extraHTML: extra
      }),
      hideLinkBox: true
    };
  }

  function iosModeName(prompt) {
    var p = String(prompt || "");
    if (/\(config-ext-nacl\)#/i.test(p)) return L("延伸 ACL 設定模式", "Extended ACL Config");
    if (/\(config-std-nacl\)#/i.test(p)) return L("標準 ACL 設定模式", "Standard ACL Config");
    if (/\(config-router\)#/i.test(p)) return L("路由協定設定模式", "Router Config");
    if (/\(config-subif\)#/i.test(p)) return L("子介面設定模式", "Subinterface Config");
    if (/\(config-if(?:-range)?\)#/i.test(p)) return L("介面設定模式", "Interface Config");
    if (/\(config-line\)#/i.test(p)) return L("線路設定模式（Console/VTY）", "Line Config (Console/VTY)");
    if (/\(config-vlan\)#/i.test(p)) return L("VLAN 設定模式", "VLAN Config");
    if (/\(dhcp-config\)#/i.test(p)) return L("DHCP 池設定模式", "DHCP Pool Config");
    if (/\(config\)#/i.test(p)) return L("全域設定模式（Global Config）", "Global Config");
    if (/#\s*$/.test(p)) return L("特權模式（Privileged EXEC）", "Privileged EXEC");
    if (/>\s*$/.test(p)) return L("使用者模式（User EXEC）", "User EXEC");
    return "Cisco IOS CLI";
  }

  function parseCliTokens(rawLine) {
    var s = String(rawLine || "").trim();
    if (!s) return [];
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
      return { text: tok.replace(/^__P__/, ""), isParam: isParam };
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
      cmdLines = String(c.cli).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    }
    if (!cmdLines.length) return null;

    var primaryRaw = cmdLines[0];
    var mInCmd = primaryRaw.match(/^([A-Za-z0-9_.-]+(?:\([a-z0-9_-]+\))?[>#])\s*(.+)$/);
    if (mInCmd) {
      if (!promptStr) promptStr = mInCmd[1];
      primaryRaw = mInCmd[2];
    }
    if (!promptStr) promptStr = "Router(config)#";
    var modeName = iosModeName(promptStr);
    var tokens = parseCliTokens(primaryRaw);
    if (!tokens.length) return null;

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
    var svg = svgOpen(L("Cisco IOS CLI 指令語法拆解圖", "Cisco IOS CLI Syntax Dissector"), h)
      + headerTitle(isSim ? L("實戰 Simlet 核心設定指令拆解", "Simlet Core CLI Dissector") : L("CLI 指令解剖：" + modeName, "CLI Dissector: " + modeName), promptStr)
      + '<rect x="18" y="38" width="604" height="' + (row2.length ? 116 : 88) + '" rx="12" fill="var(--bg-inset)" stroke="var(--border-strong)" stroke-width="1.2"/>'
      + '<text x="30" y="57" font-family="' + MONO + '" font-size="10.2" font-weight="700" fill="var(--green)">' + esc(clipSvg(promptStr, 36)) + "</text>"
      + '<text x="608" y="57" text-anchor="end" font-family="' + FONT + '" font-size="9.2" font-weight="700" fill="var(--muted)">' + esc(L("藍框＝固定關鍵字 · 橘框＝自訂參數", "Blue = Keyword · Amber = Parameter")) + "</text>";

    var allPlaced = row1.concat(row2);
    for (var t = 0; t < allPlaced.length; t++) {
      var pl = allPlaced[t];
      var ty = pl.row === 0 ? 68 : 108;
      svg += box(pl.x, ty, pl.w, 32, pl.text, "", pl.isParam ? "amber" : "accent", { mono: true, fs: 10.6, rx: 7 });
    }
    if (tokens.length > 7) {
      svg += '<text x="606" y="' + (row2.length ? 148 : 118) + '" text-anchor="end" font-family="' + FONT + '" font-size="9.2" fill="var(--muted)">' + esc(L("…另有 " + (tokens.length - 7) + " 個參數", "...+" + (tokens.length - 7) + " more args")) + "</text>";
    }

    var altPillY = row2.length ? 162 : 135;
    svg += pill(22, altPillY, 214, L("模式：" + modeName, "Mode: " + modeName), "purple");
    if (cmdLines.length > 1) {
      svg += pill(244, altPillY, 374, L("另支援 " + (cmdLines.length - 1) + " 種寫法（見「白話精講」）", (cmdLines.length - 1) + " alt syntax option(s) in Plain Breakdown"), "green");
    } else {
      var hintKey = tokens.some(function (x) { return x.isParam; })
        ? L("注意橘框自訂參數順序與輸入層級", "Check parameter order and IOS mode level")
        : L("此指令全為固定關鍵字，無需自訂參數", "Fixed keywords only — no custom arguments");
      svg += pill(244, altPillY, 374, hintKey, "accent");
    }
    svg += footNote(L("先確認提示字元層級，再依序輸入藍框關鍵字與橘框參數，避免 Invalid input", "Verify the IOS prompt mode first, then type blue keywords & amber arguments in order"), h - 13) + "</svg>";

    var extra = '<div class="cv-opt-list">';
    for (var cl = 0; cl < Math.min(5, cmdLines.length); cl++) {
      extra += '<div class="cv-opt-row is-ok">'
        + '<span class="cv-opt-tag">' + (cl === 0 ? L("指令", "CLI") : L("寫法 " + (cl + 1), "Alt " + (cl + 1))) + "</span>"
        + '<span class="cv-opt-txt"><code class="cv-code">' + esc(promptStr + " " + stripMd(cmdLines[cl])) + "</code></span></div>";
    }
    extra += "</div>";

    return {
      id: "CLI_DISSECTOR",
      badge: L("IOS 指令解剖 · ", "IOS CLI · ") + modeName,
      meta: { promptStr: promptStr, primaryCmd: stripMd(primaryRaw), modeName: modeName },
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, {
        head: L("⌨️ 在「" + modeName + "」執行這道指令", "⌨️ Run this command in " + modeName),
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

    var lpmPool = optCidrs.length >= 2 ? optCidrs : (bodyCidrs.length >= 2 ? bodyCidrs : []);
    var looksLpm = /\b(longest prefix|prefix|routing table|show ip route|forwarding|matches|which route|which prefix)\b/.test(topicL + " " + stemL + " " + coreL) || optCidrs.length >= 2;
    if (targetIp && lpmPool.length >= 2 && looksLpm) {
      var tInt = ipToInt(targetIp);
      var evaluated = lpmPool.slice(0, 6).map(function (ci) { return { info: ci, hit: ipInCidr(tInt, ci) }; });
      var hitCount = evaluated.filter(function (e) { return e.hit; }).length;
      if (hitCount >= 1) {
        var maxPref = -1;
        evaluated.forEach(function (e) { if (e.hit && e.info.prefix > maxPref) maxPref = e.info.prefix; });
        evaluated.sort(function (a, b) {
          var aScore = a.hit ? (a.info.prefix === maxPref ? 3 : 2) : 1;
          var bScore = b.hit ? (b.info.prefix === maxPref ? 3 : 2) : 1;
          if (aScore !== bScore) return bScore - aScore;
          return b.info.prefix - a.info.prefix;
        });
        var shownE = evaluated.slice(0, 5);
        var h = Math.max(204, 78 + shownE.length * 30);
        var winner = shownE.find(function (e) { return e.hit && e.info.prefix === maxPref; });
        var svg = svgOpen(L("IPv4 最長前綴匹配即時驗算圖", "Live IPv4 Longest Prefix Match"), h)
          + headerTitle(L("即時算給你看：LPM 最長前綴比對（前綴越長越精確）", "Live Math: Longest Prefix Match (Longer Prefix Wins)"), targetIp)
          + box(20, Math.round(h / 2 - 30), 146, 60, L("目標主機 IP", "Target Host IP"), targetIp, "accent", { hi: true, fs: 10.6 });
        for (var k = 0; k < shownE.length; k++) {
          var row = shownE[k];
          var ry = 42 + k * 30;
          var isWin = row.hit && row.info.prefix === maxPref;
          var labelP = (row.info.letter ? (row.info.letter + ". ") : "") + row.info.origRaw;
          var rangeTxt = row.info.octetIdx === 3
            ? ("." + row.info.net.split(".")[3] + "–." + row.info.bcast.split(".")[3])
            : (row.info.net + "–" + row.info.bcast);
          var status = isWin
            ? (rangeTxt + L(" ✓ 最長勝出", " ✓ LPM Win"))
            : (row.hit ? (rangeTxt + L(" △ 命中但較短", " △ Shorter")) : (rangeTxt + L(" ✗ 範圍外", " ✗ Miss")));
          svg += arrow(166, Math.round(h / 2), 192, ry + 12, isWin ? "var(--green-solid)" : (row.hit ? "var(--amber-solid)" : "var(--border-strong)"), isWin ? "cvArrGreen" : "")
            + box(194, ry, 210, 24, labelP, "", isWin ? "green" : (row.hit ? "amber" : ""), { hi: isWin, mono: true, fs: 9.8, rx: 6 })
            + pill(412, ry + 1, 208, status, isWin ? "green" : (row.hit ? "amber" : "red"), false);
        }
        var fn = winner
          ? L("/" + winner.info.prefix + " 遮罩 " + winner.info.mask + "｜區塊 " + winner.info.blockSize + "｜可用 " + winner.info.first + " – " + winner.info.last,
              "/" + winner.info.prefix + " Mask " + winner.info.mask + " | Block " + winner.info.blockSize + " | Usable " + winner.info.first + " - " + winner.info.last)
          : L("路由決策順序：先比最長前綴（LPM），再比 AD 與 Metric", "Route selection order: Longest Prefix (LPM) -> Lowest AD -> Lowest Metric");
        svg += footNote(fn, h - 13) + "</svg>";

        var winMath = winner
          ? ('<div class="cv-analogy-box">'
              + '<div class="cv-analogy-title">🧮 ' + esc(winner.info.origRaw) + L(" 怎麼算出涵蓋 ", " matches ") + esc(targetIp) + "</div>"
              + '<div class="cv-analogy-story">'
              + L("子網遮罩 <code class=\"cv-code\">" + esc(winner.info.mask) + "</code>，區塊大小 = 256 − " + winner.info.maskOctet + " = <strong>" + winner.info.blockSize + "</strong>。<br>網段 <code class=\"cv-code\">" + esc(winner.info.net) + "</code> ～ 廣播 <code class=\"cv-code\">" + esc(winner.info.bcast) + "</code>（可用 <code class=\"cv-code\">" + esc(winner.info.first) + " – " + esc(winner.info.last) + "</code>），涵蓋 <strong>" + esc(targetIp) + "</strong> 且前綴 /" + winner.info.prefix + " 最長！",
                  "Subnet mask <code class=\"cv-code\">" + esc(winner.info.mask) + "</code> gives block size 256 - " + winner.info.maskOctet + " = <strong>" + winner.info.blockSize + "</strong>.<br>Range <code class=\"cv-code\">" + esc(winner.info.net) + "</code> to <code class=\"cv-code\">" + esc(winner.info.bcast) + "</code> (usable <code class=\"cv-code\">" + esc(winner.info.first) + " - " + esc(winner.info.last) + "</code>) contains <strong>" + esc(targetIp) + "</strong> with the longest prefix (/" + winner.info.prefix + ").")
              + "</div></div>")
          : "";

        return {
          id: "SUBNET_LPM_LIVE",
          badge: L("即時驗算 · LPM 最長前綴匹配", "Live Math · Longest Prefix Match"),
          tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
          svg: svg,
          tab2HTML: buildCardPlainHTML(c, { extraHTML: winMath, optOrder: optOrder }),
          hideLinkBox: true
        };
      }
    }

    var singlePool = bodyCidrs.filter(function (ci) {
      if (ci.prefix < 8 || ci.prefix > 30) return false;
      if (/^(10\.0\.0\.0\/8|172\.16\.0\.0\/12|192\.168\.0\.0\/16)$/.test(ci.raw) && !/\b(broadcast|usable|first|last|hosts?|how many)\b/.test(stemL)) return false;
      return true;
    });
    if (singlePool.length >= 1 && (deck.indexOf("D13") !== -1 || deck === "W2D1" || deck === "W2D2" || deck === "W2D6" || deck === "W3D1" || /\b(subnet|cidr|broadcast|usable|network address|block size|first host|last host|hosts?)\b/.test(topicL + " " + stemL))) {
      var info = singlePool[0];
      var svgB = svgOpen(L("IPv4 子網區塊即時切分圖", "Live IPv4 Subnet Block Ruler"), 214)
        + headerTitle(L("子網即時拆解：" + info.origRaw + "（遮罩 " + info.mask + "）", "Live Subnet: " + info.origRaw + " (Mask " + info.mask + ")"), "Block = " + info.blockSize)
        + box(22, 46, 146, 54, "Network ID", info.net, "amber", { hi: true, fs: 10.6 })
        + box(178, 46, 284, 54, L("可用主機範圍（共 " + info.hosts.toLocaleString() + " 台）", "Usable Hosts (" + info.hosts.toLocaleString() + " total)"), info.first + " – " + info.last, "green", { hi: true, fs: 10.5 })
        + box(472, 46, 146, 54, "Broadcast ID", info.bcast, "red", { hi: true, fs: 10.6 })
        + pill(22, 118, 192, "Magic: 256 − " + info.maskOctet + " = " + info.blockSize, "accent", false)
        + pill(224, 118, 196, "Wildcard: " + info.wildcard, "purple", true)
        + pill(430, 118, 188, L("主機位元：" + (32 - info.prefix) + "b (2^" + (32 - info.prefix) + "−2)", "Host bits: " + (32 - info.prefix) + "b (2^" + (32 - info.prefix) + "-2)"), "green", false)
        + footNote(L("公式：總位址 2^" + (32 - info.prefix) + " = " + info.size.toLocaleString() + "，扣除網段與廣播 ＝ " + info.hosts.toLocaleString() + " 個可用 IP",
                     "Formula: Total 2^" + (32 - info.prefix) + " = " + info.size.toLocaleString() + " minus 2 (Net & Bcast) = " + info.hosts.toLocaleString() + " usable IPs"), 188)
        + "</svg>";

      return {
        id: "SUBNET_BLOCK_LIVE",
        badge: L("即時驗算 · " + info.raw + " 子網切分", "Live Math · " + info.raw + " Block"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgB,
        tab2HTML: makeAnalogyHTML(
          L("🍰 " + info.origRaw + " 就是切出一塊寬度 " + info.blockSize + " 的區塊", "🍰 " + info.origRaw + " carves a block of size " + info.blockSize),
          L("把第 " + (info.octetIdx + 1) + " 組數字照 **" + info.blockSize + "** 一格一格跳，`" + info.ip + "` 落在 **`" + info.net + "` ～ `" + info.bcast + "`**！頭（`" + info.net + "`）當網段名牌、尾（`" + info.bcast + "`）當廣播，中間 **`" + info.first + "` – `" + info.last + "`** 共 **" + info.hosts.toLocaleString() + "** 個可用 IP。",
            "Step octet #" + (info.octetIdx + 1) + " by **" + info.blockSize + "**: `" + info.ip + "` lands inside **`" + info.net + "` – `" + info.bcast + "`**. Subtract Network and Broadcast to get **`" + info.first + "` – `" + info.last + "`** (**" + info.hosts.toLocaleString() + "** usable hosts)."),
          coreBullets(c, 3)
        ),
        hideLinkBox: true
      };
    }
    return null;
  }

  /* =====================================================================
     6. TIER 2 — Surgical Anatomy & Protocol Visualizers (100% Bilingual)
     ===================================================================== */

  // 6.1 VLAN 802.1Q 32-Bit Tag Field-Highlighter (D17 #4–22 + Exam)
  function tryVlan8021qTagBits(c, ctx) {
    if (ctx.isStpDeck || ctx.isStpText || ctx.isCopperStp) return null;
    if (/\b(dtp|vtp|etherchannel|lacp|pagp|nat|bridge priority|4096|extended system id)\b/i.test(ctx.qAndT)) return null;
    var q = (ctx.qAndT + " " + ctx.ansL);
    if (!/\b(802\.1q|dot1q|tpid|pcp|\bdei\b|\bvid\b|0x8100|normal.*vlan|extended.*vlan|vlans?\s+0\s+and\s+4095|usable vlans?|1\s+to\s+4094|1005|1006|4095)\b/i.test(q)) {
      return null;
    }
    var hi = "ALL";
    if (/\btpid\b|0x8100|tag protocol identifier/i.test(q)) hi = "TPID";
    else if (/\bpcp\b|priority code point|class of service|\bcos\b/i.test(q)) hi = "PCP";
    else if (/\bdei\b|drop eligible/i.test(q)) hi = "DEI";
    else if (/\bvid\b|vlan id|1\s+to\s+4094|1005|1006|4095|normal.*vlan|extended.*vlan|identifies the vlan|reserved and cannot/i.test(q)) hi = "VID";
    else if (/inserted after|source mac|4 bytes|4-byte|32 bits/i.test(q)) hi = "POS";

    var rolePill = {
      TPID: L("TPID = Tag Protocol Identifier（16b 固定 0x8100）：標記這張訊框已貼 802.1Q 標籤", "TPID = Tag Protocol Identifier (16b fixed 0x8100): marks frame as 802.1Q tagged"),
      PCP: L("PCP = Priority Code Point（3b = 0–7）：L2 Class of Service (CoS) 供 QoS 分級", "PCP = Priority Code Point (3b = 0–7): L2 Class of Service (CoS) for QoS"),
      DEI: L("DEI = Drop Eligible Indicator（1b）：設為 1 代表壅塞時可優先丟棄，保護關鍵流量", "DEI = Drop Eligible Indicator (1b): 1 = eligible to drop first during congestion"),
      VID: L("VID = VLAN ID（12b = 0–4095）：0/4095 保留｜Normal 1–1005｜Extended 1006–4094", "VID = VLAN ID (12b = 0–4095): 0 & 4095 reserved | Normal 1–1005 | Ext 1006–4094"),
      POS: L("802.1Q 標籤（4B）插在 Source MAC 與 Type/Length 之間，且需重算 FCS", "4-byte 802.1Q tag sits between Source MAC and Type/Length; FCS is recomputed"),
      ALL: L("802.1Q 為開放標準（4B 標籤）｜Native VLAN 預設不貼標，兩端 Trunk 必須一致", "802.1Q is open standard (4B tag) | Native VLAN stays untagged on both ends")
    }[hi];

    var rightTxt = ctx.acronym ? acrTag(ctx) : (hi !== "ALL" && hi !== "POS" ? (L("考點欄位：", "Field: ") + hi) : "32 bits (4B)");
    var svg = svgOpen(L("802.1Q 32-bit 標籤結構放大圖", "IEEE 802.1Q 32-bit Tag Anatomy"), 236)
      + headerTitle(L("802.1Q 標籤結構（4B = 32 bits）", "IEEE 802.1Q Tag (4B = 32 bits)"), rightTxt)
      // Row 1: Full Ethernet II Frame Context
      + box(20, 38, 86, 34, "Dst MAC", "6B", "", { fs: 9.8, sfs: 8.5 })
      + box(110, 38, 92, 34, "Src MAC", "6B", hi === "POS" ? "amber" : "", { hi: hi === "POS", fs: 9.8, sfs: 8.5 })
      + box(206, 38, 134, 34, "★ 802.1Q Tag", "4 Bytes (32b)", "green", { hi: true, fs: 10.0, sfs: 8.5 })
      + box(344, 38, 84, 34, "Type/Len", "2B", "", { fs: 9.5, sfs: 8.5 })
      + box(432, 38, 108, 34, "Payload", "46–1500B", "", { fs: 9.5, sfs: 8.5 })
      + box(544, 38, 76, 34, "FCS", "4B", "", { fs: 9.5, sfs: 8.5 })
      // Zoom lines linking Row 1 Tag to Row 2 breakdown
      + '<line x1="206" y1="72" x2="20" y2="96" stroke="var(--green-solid)" stroke-width="1.3" stroke-dasharray="4 3" opacity="0.6"/>'
      + '<line x1="340" y1="72" x2="620" y2="96" stroke="var(--green-solid)" stroke-width="1.3" stroke-dasharray="4 3" opacity="0.6"/>'
      // Row 2: Zoomed 32-bit 4-field Tag
      + box(20, 96, 174, 64, (hi === "TPID" ? "★ " : "") + "TPID (16 bits)", "0x8100 · Tag Protocol ID", hi === "TPID" ? "green" : "accent", { hi: hi === "TPID", fs: 10.9, sfs: 9.1 })
      + box(202, 96, 132, 64, (hi === "PCP" ? "★ " : "") + "PCP (3 bits)", L("CoS 優先權 0–7", "CoS QoS 0–7"), hi === "PCP" ? "green" : "purple", { hi: hi === "PCP", fs: 10.7, sfs: 9.1 })
      + box(342, 96, 122, 64, (hi === "DEI" ? "★ " : "") + "DEI (1 bit)", L("壅塞可丟棄標記", "Drop Eligible"), hi === "DEI" ? "green" : "amber", { hi: hi === "DEI", fs: 10.7, sfs: 9.1 })
      + box(472, 96, 148, 64, (hi === "VID" ? "★ " : "") + "VID (12 bits)", "VLAN 1–4094", hi === "VID" ? "green" : "accent", { hi: hi === "VID", fs: 10.7, sfs: 9.1 })
      // Row 3: Role pill
      + pill(20, 172, 600, rolePill, hi === "ALL" ? "accent" : "green", false)
      + footNote(L("總長 16 + 3 + 1 + 12 = 32 bits (4 Bytes)｜下方互動小實驗可點 4 個欄位看二進位位置",
                   "Total 16 + 3 + 1 + 12 = 32 bits (4 Bytes) — click any field below to explore its bits"), 218)
      + "</svg>";

    var analogyTitle = acrFullBanner(ctx, L("🏷️ 802.1Q 就像貼在包裹外箱上的 4 格彩色條碼", "🏷️ 802.1Q works like a 4-field shipping barcode inserted on a Trunk"));
    var analogyStory = {
      TPID: L("**TPID (16 bits)** 固定寫 `0x8100`，讓交換器一眼認出「這箱有貼 802.1Q 標籤！」後面緊跟著 PCP、DEI 與 VID。", "**TPID (16 bits)** is always `0x8100`, telling switches that an 802.1Q VLAN tag follows."),
      PCP: L("**PCP (3 bits)** 可表示 `0–7` 共 8 種優先權（**Class of Service**），讓語音/視訊塞車時能插隊優先送出。", "**PCP (3 bits)** encodes 8 priority levels (`0–7`, **Class of Service**) so voice/video gets ahead of bulk traffic."),
      DEI: L("**DEI (1 bit)** 是「可犧牲貼紙」：`0` 代表盡量保住，`1` 代表**網路壅塞時可以優先丟棄**，保護高優先關鍵封包！", "**DEI (1 bit)** is the drop sticker: `0` = keep if possible, `1` = **drop first during congestion** to protect critical traffic."),
      VID: L("**VID (12 bits)** 共 `2¹² = 4096` 個號碼：`0` 與 `4095` 保留不可用，可用範圍 **`1–4094`**（Normal `1–1005`、Extended `1006–4094`）。", "**VID (12 bits)** gives `2¹² = 4096` IDs: `0` & `4095` reserved, usable **`1–4094`** (Normal `1–1005`, Extended `1006–4094`).")
    }[hi] || L("802.1Q 在 **Source MAC 與 Type/Length 之間**塞入 4 Bytes，把單一實體 Trunk 變成能區分 4,094 個 VLAN 的多車道高速公路。", "802.1Q inserts 4 bytes between **Source MAC and Type/Length**, letting one physical trunk carry up to 4,094 VLANs.");

    return {
      id: "VLAN_8021Q_TAG_BITS",
      badge: "802.1Q Tag" + (hi !== "ALL" && hi !== "POS" ? (" · " + hi) : " · 32 bits"),
      meta: { field: hi },
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: makeAnalogyHTML(analogyTitle, analogyStory, coreBullets(c, 3)),
      hideLinkBox: true
    };
  }

  // 6.2 STP / RSTP Micro Visuals (including BPDU & PVST acronym cards)
  function tryStpRootElectionLive(c, ctx) {
    var swMatches = [];
    var swRe = /\b(SW\d+|S\d+|Switch\s*\d+)\s*[=:]\s*(\d{1,5})\s+([0-9a-fA-F.:-]{12,17})/g;
    var sm;
    while ((sm = swRe.exec(ctx.enQ)) !== null) {
      swMatches.push({ name: sm[1].replace(/\s+/, ""), pri: Number(sm[2]), mac: sm[3].toLowerCase() });
      if (swMatches.length >= 4) break;
    }
    if (swMatches.length < 2 || !/\b(root|stp|spanning|bridge)\b/.test(ctx.qAndT)) return null;
    var sorted = swMatches.slice().sort(function (a, b) {
      if (a.pri !== b.pri) return a.pri - b.pri;
      return a.mac < b.mac ? -1 : 1;
    });
    var winner = sorted[0];
    var gap = 12;
    var bw = Math.floor((600 - gap * (sorted.length - 1)) / sorted.length);
    var svgRE = svgOpen(L("STP 根橋即時選舉對比圖", "Live STP Root Bridge Election"), 208)
      + headerTitle(L("STP Root Bridge 即時選舉（Priority 最小 → MAC 最小勝出）", "STP Root Election (Lowest Priority -> Lowest MAC)"), "Winner: " + winner.name);
    for (var ri = 0; ri < sorted.length; ri++) {
      var sw = sorted[ri];
      var isWin = sw.name === winner.name;
      var rx = 20 + ri * (bw + gap);
      svgRE += box(rx, isWin ? 46 : 60, bw, isWin ? 92 : 78, (isWin ? "👑 " : "") + sw.name, "Pri " + sw.pri, isWin ? "green" : "", { hi: isWin, fs: 13 })
        + pill(rx, 146, bw, sw.mac, isWin ? "green" : "accent", true);
    }
    svgRE += footNote(L("先比 Priority（最小勝）；同分才比 MAC 位址（最小勝）", "Compare lowest Priority first; tie-break by lowest MAC address"), 192) + "</svg>";
    return {
      id: "STP_ROOT_LIVE_ELECTION",
      badge: L("STP 即時選舉 · ", "STP Election · ") + winner.name,
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svgRE,
      tab2HTML: buildCardPlainHTML(c, { head: L("👑 " + winner.name + " 以最低 Bridge ID 當選 Root Bridge", "👑 " + winner.name + " wins Root Bridge with lowest Bridge ID") }),
      hideLinkBox: true
    };
  }

  function tryStpMicroVisual(c, ctx) {
    if (ctx.isCopperStp) return null;
    if (!ctx.isStpDeck && !/\b(stp|rstp|pvst|rapid-pvst|spanning-tree|root bridge|root port|designated port|non-designated|bpdu|portfast|bridge id|802\.1d|802\.1w)\b/.test(ctx.qAndT)) {
      return null;
    }
    var q = ctx.enQ.toLowerCase();
    var ans = ctx.ansL;
    var full = q + " " + ctx.topicL + " " + ans + " " + ctx.coreL;

    if (/\bbroadcast storm\b|looped layer 2 broadcast/.test(q + " " + ans)) {
      var svgS = svgOpen(L("Layer 2 廣播風暴成因圖解", "Layer 2 Broadcast Storm"), 212)
        + headerTitle(L("L2 迴圈 → 廣播風暴（Ethernet 沒 TTL，永遠停不下來！）", "L2 Loop -> Broadcast Storm (No TTL in Ethernet!)"), c.badge || "")
        + box(240, 42, 160, 42, "SW1", L("複製廣播 → ×2", "Flood ×2"), "red", { hi: true })
        + box(70, 126, 150, 42, "SW2", L("收到再轉 → ×4", "Loop ×4"), "amber")
        + box(420, 126, 150, 42, "SW3", L("CPU 飆到 100%", "CPU 100%"), "red", { hi: true })
        + arrow(256, 84, 158, 124, "var(--red-solid)", "cvArrRed")
        + arrow(220, 147, 418, 147, "var(--red-solid)", "cvArrRed")
        + arrow(482, 124, 384, 84, "var(--red-solid)", "cvArrRed")
        + pill(224, 102, 192, L("FFFF.FFFF.FFFF 無限繞圈！", "Broadcast loops forever!"), "red")
        + footNote(L("L3 IP 有 TTL 每跳 −1 防死循環；L2 沒有 TTL，只能靠 STP 斷開備援鏈路！", "IP has TTL to kill loops; Ethernet lacks TTL, so STP blocks redundant links"), 195) + "</svg>";
      return {
        id: "STP_BROADCAST_STORM",
        badge: L("STP 微觀念 · 廣播風暴", "STP · Broadcast Storm"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgS,
        tab2HTML: makeAnalogyHTML(
          L("🎤 麥克風對著喇叭尖叫（正回饋迴圈）", "🎤 Microphone feedback scream (infinite loop)"),
          L("交換器接成一圈又沒有 STP，廣播訊框就像尖叫聲：**沒有 TTL 會一直複製繞圈**，瞬間吃光頻寬把 LAN 塞癱。", "Without STP, redundant links form a loop. Because Ethernet lacks a TTL, broadcast frames multiply endlessly and saturate the LAN."),
          coreBullets(c, 3)
        )
      };
    }

    if (/\bmac address flapping\b|\bmac flapping\b/.test(q + " " + ans)) {
      var svgF = svgOpen(L("MAC Address Flapping 抖動圖解", "MAC Address Flapping"), 212)
        + headerTitle(L("MAC Flapping：同一個來源 MAC 在不同埠之間來回改寫", "MAC Flapping: Same Src MAC Bounces Between Ports"), c.badge || "")
        + box(26, 56, 174, 86, L("同一個 Src MAC", "Same Src MAC"), "AAAA.BBBB.CCCC", "accent")
        + arrow(200, 82, 260, 82, "var(--amber-solid)", "cvArrAmber")
        + arrow(200, 118, 260, 118, "var(--red-solid)", "cvArrRed")
        + box(262, 48, 352, 102, L("SW1 MAC 位址表（CAM Table）", "SW1 CAM / MAC Table"), L("Gi0/1 ↔ Gi0/2 每毫秒反覆覆寫！", "Gi0/1 <-> Gi0/2 overwritten rapidly"), "red", { hi: true })
        + pill(286, 118, 134, L("前一刻：Gi0/1", "t0: Gi0/1"), "amber")
        + pill(440, 118, 150, L("下一毫秒：Gi0/2", "t1: Gi0/2"), "red")
        + footNote(L("原因：L2 迴圈讓同一張訊框從左門進又從右門繞回，MAC 表紀錄不斷跳動", "Cause: an L2 loop returns the same Src MAC on multiple ports"), 195) + "</svg>";
      return {
        id: "STP_MAC_FLAPPING",
        badge: L("STP 微觀念 · MAC Flapping", "STP · MAC Flapping"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgF,
        tab2HTML: makeAnalogyHTML(
          L("🚪 同一位訪客同時從前門和後門衝進來", "🚪 Same guest keeps rushing in both front and back doors"),
          L("L2 迴圈讓同一個來源 MAC 一會兒從 Gi0/1 進來、一會兒從 Gi0/2 進來，交換器不斷改寫紀錄，造成 **MAC address flapping**。", "An L2 loop delivers the same source MAC from different ports, forcing the switch to rewrite its MAC table nonstop."),
          coreBullets(c, 3)
        )
      };
    }

    if (/\b(4096|32768|bridge priority|extended system id|three fields of the stp bridge id|bridge id)\b/.test(q + " " + ctx.topicL) && !/\broot port selection\b|\bwhich field in the stp bpdu\b|\blowest \[/.test(q)) {
      var is4096 = /units of|4096|multiples/.test(q + " " + ans);
      var is32768 = /default bridge priority|32768/.test(q + " " + ans);
      var hiField = "ALL";
      if (/extended system id/.test(ans) || /\(\[\.{2,}\] bits\)\s*mac address/i.test(q) || (/12/.test(ans) && /extended/.test(q))) hiField = "EXT";
      else if (/bridge priority/.test(ans) || /\[\.{2,}\] bits.*extended/i.test(q) || is4096 || is32768) hiField = "PRI";
      else if (/mac address/.test(ans) || (/48/.test(ans) && /mac/.test(q))) hiField = "MAC";

      var svgB = svgOpen(L("STP 64-bit Bridge ID 結構與 4096 跳階圖", "STP 64-bit Bridge ID & 4096 Step"), is4096 ? 228 : 206)
        + headerTitle(L("STP Bridge ID（共 8 Bytes = 64 bits）：前 16 bits 被切兩段！", "STP Bridge ID (8B = 64 bits): Top 16 bits split in two"), is4096 ? "2^12 = 4096" : "64 bits Total")
        + box(22, 46, 126, 56, "Bridge Priority", L("4 bits（0–61440）", "4 bits (0–61440)"), hiField === "PRI" || is4096 || is32768 ? "green" : "accent", { hi: hiField === "PRI" || is4096 || is32768, fs: 10.6 })
        + box(156, 46, 174, 56, "Extended System ID", L("12 bits（VLAN ID）", "12 bits (VLAN ID)"), hiField === "EXT" ? "green" : "purple", { hi: hiField === "EXT", fs: 10.4 })
        + box(338, 46, 280, 56, "MAC Address", L("48 bits（硬體唯一碼）", "48 bits (Hardware ID)"), hiField === "MAC" ? "green" : "", { hi: hiField === "MAC", fs: 10.8 });

      if (is4096) {
        svgB += '<text x="320" y="124" text-anchor="middle" font-family="' + FONT + '" font-size="10.0" font-weight="800" fill="var(--accent-text)">'
          + esc(L("低 12 bits 被 VLAN ID 佔走 → 前 4 bits 每 +1，數值固定跳 +2¹² = +4096！", "Lower 12 bits hold VLAN ID -> each +1 in top 4 bits steps by +2¹² = +4096")) + "</text>"
          + '<line x1="36" y1="154" x2="604" y2="154" stroke="var(--border-strong)" stroke-width="2.5"/>';
        var ticks = [
          { x: 52, lbl: "0", tone: "" },
          { x: 140, lbl: "4096", tone: "green" },
          { x: 228, lbl: "8192", tone: "" },
          { x: 320, lbl: L("32768 預設", "32768 Default"), tone: "accent" },
          { x: 422, lbl: "36864", tone: "" },
          { x: 512, lbl: "…", tone: "" },
          { x: 586, lbl: "61440", tone: "amber" }
        ];
        for (var tk = 0; tk < ticks.length; tk++) {
          var t0 = ticks[tk];
          var cCol = t0.tone === "green" ? "var(--green-solid)" : (t0.tone === "accent" ? "var(--accent)" : (t0.tone === "amber" ? "var(--amber-solid)" : "var(--muted)"));
          var tCol = t0.tone === "green" ? "var(--green)" : (t0.tone === "accent" ? "var(--accent-text)" : "var(--text-2)");
          svgB += '<circle cx="' + t0.x + '" cy="154" r="5" fill="' + cCol + '"/>'
            + '<text x="' + t0.x + '" y="176" text-anchor="middle" font-family="' + MONO + '" font-size="9.5" font-weight="700" fill="' + tCol + '">' + esc(t0.lbl) + "</text>";
        }
        svgB += footNote(L("共 16 個合法值（0, 4096 … 32768 … 61440）· 例：vlan 10 priority 4096", "16 valid values (0, 4096 ... 32768 ... 61440) · ex: vlan 10 priority 4096"), 206);
      } else if (is32768) {
        svgB += pill(22, 122, 276, L("預設 Priority：32768（＝ 8 × 4096）", "Default Priority: 32768 (= 8 x 4096)"), "green")
          + pill(310, 122, 308, L("PVST+ VLAN 1 實際值：32768 + 1 = 32769", "PVST+ VLAN 1 effective: 32768 + 1 = 32769"), "purple")
          + footNote(L("設在 0–65535 中間值 32768，讓管理者能調低搶 Root 或調高避開 Root", "Midpoint 32768 lets admins lower to win Root or raise to avoid Root"), 184);
      } else {
        svgB += pill(22, 122, 126, L("4 bits → 16 階", "4 bits -> 16 steps"), hiField === "PRI" ? "green" : "")
          + pill(156, 122, 174, L("12 bits → VLAN 1–4094", "12 bits -> VLAN 1–4094"), hiField === "EXT" ? "green" : "")
          + pill(338, 122, 280, L("48 bits → Priority 相同時比 MAC 最小", "48 bits -> lowest MAC tie-breaker"), hiField === "MAC" ? "green" : "")
          + footNote(L("4 + 12 + 48 = 64 bits（8B）；優先順序：Priority 最小 → 比較 MAC 最小", "4 + 12 + 48 = 64 bits (8B); lowest Priority then lowest MAC wins"), 184);
      }
      svgB += "</svg>";

      var aTitle = is4096
        ? L("🔢 16 格密碼鎖：後 12 格刻了 VLAN，前 4 格每 +1 就跳 4096", "🔢 16-bit Lock: Lower 12 bits hold VLAN ID, top 4 bits step by 4096")
        : (is32768
          ? L("⚖️ 起跑線設在正中間（32768 = 8 × 4096）", "⚖️ Midpoint Start (32768 = 8 × 4096)")
          : L("🧱 Bridge ID 由三塊拼起來：4 + 12 + 48 = 64 bits", "🧱 Bridge ID = 4 + 12 + 48 = 64 bits"));
      var aStory = is4096
        ? L("Priority 原本 16 bits，但 PVST+ 把**最低 12 bits 拿去填 VLAN ID**，只剩**前 4 bits** 能改，所以每加 1 就固定跳 **`2¹² = 4096`**。", "PVST+ reserves the **lower 12 bits for VLAN ID**. Only the **top 4 bits** change, stepping by **`2¹² = 4096`**.")
        : (is32768
          ? L("出廠預設站在中間值 **32768**；PVST+ 加上 VLAN 1 後顯示為 **`32769`**（`32768 + 1`）。", "Default priority is midpoint **32768**; PVST+ adds VLAN 1 to display **`32769`** (`32768 + 1`).")
          : L("最左 **4-bit Priority**（越小越贏）＋ 中間 **12-bit Extended System ID**（VLAN ID）＋ 最右 **48-bit MAC**（平手決勝）。", "Combine **4-bit Priority** (lowest wins) + **12-bit Extended System ID** (VLAN ID) + **48-bit MAC** (tie-breaker)."));

      return {
        id: "STP_BRIDGE_ID_4096",
        badge: is4096 ? L("STP · Priority 4096 倍數原理", "STP · 4096 Priority Step") : L("STP · 64-bit Bridge ID 結構", "STP · 64-bit Bridge ID"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgB,
        tab2HTML: makeAnalogyHTML(aTitle, aStory, coreBullets(c, 3))
      };
    }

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
      if (/\b10\s*mbps\b/.test(q) || /^10\s*mbps$/i.test(ans)) rows.forEach(function (r) { r.match = r.sp === "10 Mbps"; });
      else if (/\b100\s*mbps\b/.test(q) || /^100\s*mbps$/i.test(ans)) rows.forEach(function (r) { r.match = r.sp === "100 Mbps"; });
      else if (/\b1\s*gbps\b/.test(q) || /^1\s*gbps$/i.test(ans)) rows.forEach(function (r) { r.match = r.sp === "1 Gbps"; });
      else if (/\b10\s*gbps\b/.test(q) || /^10\s*gbps$/i.test(ans)) rows.forEach(function (r) { r.match = r.sp === "10 Gbps"; });
      var hit = rows.find(function (r) { return r.match; }) || rows[0];

      var svgC = svgOpen(L("STP 介面速率與路徑成本對照表", "STP Port Speed & Path Cost Table"), 214)
        + headerTitle(isRstpCost ? L("RSTP (802.1w) 32-bit 路徑成本表：越快越便宜", "RSTP (802.1w) 32-bit Cost: Faster = Lower") : L("傳統 STP (802.1D) 16-bit 路徑成本表：越快越便宜", "Classic STP (802.1D) 16-bit Cost: Faster = Lower"), hit.sp + " = " + hit.cost);
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        var ry = 46 + r * 32;
        svgC += '<text x="108" y="' + (ry + 16) + '" text-anchor="end" font-family="' + MONO + '" font-size="11" font-weight="' + (row.match ? "800" : "600") + '" fill="' + (row.match ? "var(--green)" : "var(--text)") + '">' + esc(row.sp) + "</text>"
          + '<rect x="120" y="' + ry + '" width="' + row.w + '" height="22" rx="7" fill="' + (row.match ? "var(--green-bg)" : "var(--bg-panel)") + '" stroke="' + (row.match ? "var(--green-solid)" : "var(--border-strong)") + '" stroke-width="' + (row.match ? "2" : "1") + '"/>'
          + '<text x="' + (120 + row.w + 10) + '" y="' + (ry + 15.5) + '" font-family="' + MONO + '" font-size="10.8" font-weight="800" fill="' + (row.match ? "var(--green)" : "var(--muted)") + '">' + esc(row.cost + (row.match ? L("  ★ 本題", "  ★ FOCUS") : "")) + "</text>";
      }
      svgC += footNote(isRstpCost ? "RSTP: 10M=2M | 100M=200k | 1G=20k | 10G=2k" : "802.1D: 10M=100 | 100M=19 | 1G=4 | 10G=2", 193) + "</svg>";
      return {
        id: "STP_PORT_COST",
        badge: (isRstpCost ? L("RSTP 成本表 · ", "RSTP Cost · ") : L("STP 成本表 · ", "STP Cost · ")) + hit.sp + " = " + hit.cost,
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgC,
        tab2HTML: makeAnalogyHTML(
          L("🛣️ 路越寬越快，過路費（Cost）越便宜：" + hit.sp + " ＝ " + hit.cost, "🛣️ Faster links pay lower toll (Cost): " + hit.sp + " = " + hit.cost),
          L("STP 挑 Root Port 看累計過路費最低，本題考 **`" + hit.sp + "` 對應 Cost `" + hit.cost + "`**。", "STP elects Root Ports by lowest cumulative cost. Here **`" + hit.sp + "` = `" + hit.cost + "`**."),
          coreBullets(c, 3)
        )
      };
    }

    if (/root port selection|lowest root cost|neighbor bridge id|neighbor port id/.test(full)) {
      var svgRP = svgOpen(L("STP Root Port 三關選舉流程圖", "STP Root Port 3-Step Tie-Breaker"), 206)
        + headerTitle(L("Non-Root Switch 選唯一 Root Port (RP) 的 3 關淘汰賽", "Non-Root Switch: 3-Step Root Port (RP) Tie-Breaker"), L("小者勝出", "Lowest Wins"))
        + box(22, 54, 178, 72, L("① 最低 Root Path Cost", "1. Lowest Root Cost"), L("沿途累計成本加總最小", "Sum of path costs"), "green", { hi: true })
        + arrow(200, 90, 228, 90, "var(--accent)", "cvArrBlue")
        + box(230, 54, 180, 72, L("② 最低鄰居 Bridge ID", "2. Lowest Neighbor BID"), L("上游送出 BPDU 的交換器", "Upstream BPDU sender"), "accent")
        + arrow(410, 90, 438, 90, "var(--accent)", "cvArrBlue")
        + box(440, 54, 178, 72, L("③ 最低鄰居 Port ID", "3. Lowest Neighbor Port ID"), L("對端發送埠（非本地埠！）", "Sender port (not local!)"), "purple")
        + pill(144, 144, 352, L("⚠️ 平手才往下一關比 · 第 3 關看「對端」Port ID", "⚠️ Tie-break in order · Step 3 uses sender's Port ID"), "amber")
        + footNote(L("Port ID = Port Priority（預設 128）+ 埠編號（128.1 勝過 128.2）", "Port ID = Port Priority (default 128) + port # (128.1 beats 128.2)"), 190) + "</svg>";
      return {
        id: "STP_RP_TIEBREAKER",
        badge: L("STP 微觀念 · RP 三關選舉", "STP · RP Tie-Breaker"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgRP,
        tab2HTML: makeAnalogyHTML(
          L("🏁 挑最快的門回總站：比總成本 → 比對端 Bridge ID → 比對端 Port ID", "🏁 Pick best uplink to Root: Cost -> Sender BID -> Sender Port ID"),
          L("成本相同時比上游鄰居 Bridge ID；再相同就比**對端發送埠**的 Port ID（陷阱：不是本地埠！）。", "When costs tie, compare the upstream neighbor's Bridge ID, then the **sender's** Port ID (not your local port!)."),
          coreBullets(c, 3)
        )
      };
    }

    if (/\bdesignated\b/.test(q + " " + ans) && /\b(collision domain|segment|per link|shared segment)\b/.test(q + " " + ctx.coreL)) {
      var svgDP = svgOpen(L("STP 每個碰撞域唯一 1 個 Designated Port 圖解", "1 Designated Port per Collision Domain"), 206)
        + headerTitle(L("單一碰撞域放大鏡：兩端必選出唯一 1 個 DP 負責轉發", "Single Collision Domain: Exactly 1 DP per Segment"), "1 DP / Segment")
        + box(22, 56, 134, 72, "SW-A", L("離 Root 較近（Cost 低）", "Closer to Root"), "accent")
        + box(166, 68, 96, 48, "DP ✓", "Forwarding", "green", { hi: true })
        + arrow(262, 92, 376, 92, "var(--green-solid)", "cvArrGreen")
        + pill(268, 46, 104, L("同一個碰撞域", "Same segment"), "amber")
        + box(378, 68, 96, 48, L("RP 或 BLK", "RP / BLK"), L("轉發或阻斷", "Fwd or Block"), "purple")
        + box(484, 56, 134, 72, "SW-B", L("離 Root 較遠（Cost 高）", "Farther from Root"), "")
        + pill(146, 140, 348, L("DP 負責「把流量從 Root 方向往這段鏈路放行」", "DP forwards traffic away from Root onto this segment"), "green")
        + footNote(L("整段連線只有 1 個 DP；另一端可能是 RP（回 Root 最佳口）或 Blocking", "1 DP per segment; opposite end is RP or Blocking/Alternate"), 188) + "</svg>";
      return {
        id: "STP_DP_PER_SEGMENT",
        badge: L("STP 微觀念 · 每段碰撞域 1 DP", "STP · 1 DP / Segment"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgDP,
        tab2HTML: makeAnalogyHTML(
          L("🚦 單行道兩頭只准「離總站較近」那邊派 1 位指揮放行", "🚦 One traffic guard per link — on the side closer to Root"),
          L("每個碰撞域只選 **1 個 Designated Port (DP)** 負責往該鏈路轉發，避免兩頭互轉形成迴圈。", "Every segment elects **exactly 1 DP** closest to the Root Bridge to forward frames onto that link."),
          coreBullets(c, 3)
        )
      };
    }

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
            { name: "Discarding", bpdu: L("收 / 不轉", "Rx / no fwd"), mac: "✗", fwd: "✗", note: L("整合舊 BLK+LIS", "Merged BLK+LIS") },
            { name: "Learning", bpdu: L("收 / 送", "Rx / Tx"), mac: "✓", fwd: "✗", note: L("只學 MAC 不轉", "Learn MAC only") },
            { name: "Forwarding", bpdu: L("收 / 送", "Rx / Tx"), mac: "✓", fwd: "✓", note: L("正常轉發流量", "Normal traffic") }
          ]
        : [
            { name: "Blocking", bpdu: L("只收不送", "Rx only"), mac: "✗", fwd: "✗", note: L("穩定阻斷 (Max 20s)", "Stable Block (20s)") },
            { name: "Listening", bpdu: L("收 / 送", "Rx / Tx"), mac: "✗", fwd: "✗", note: L("過渡 15s", "Transitional 15s") },
            { name: "Learning", bpdu: L("收 / 送", "Rx / Tx"), mac: "✓", fwd: "✗", note: L("過渡 15s", "Transitional 15s") },
            { name: "Forwarding", bpdu: L("收 / 送", "Rx / Tx"), mac: "✓", fwd: "✓", note: L("穩定轉發", "Stable Fwd") }
          ];
      var svgSt = svgOpen(L("STP 連接埠狀態能力矩陣", "STP Port States Matrix"), 214)
        + headerTitle(isRstpSt ? L("RSTP (802.1w) 三大狀態能力對照", "RSTP (802.1w) 3-State Matrix") : L("傳統 STP (802.1D) 四大狀態能力對照", "Classic STP (802.1D) 4-State Matrix"), hiState ? (L("本題：", "Focus: ") + hiState) : "Timers: 2/15/20s")
        + '<text x="90" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="10" font-weight="700" fill="var(--muted)">' + esc(L("狀態", "State")) + "</text>"
        + '<text x="232" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="10" font-weight="700" fill="var(--muted)">BPDU</text>'
        + '<text x="348" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="10" font-weight="700" fill="var(--muted)">' + esc(L("學 MAC", "Learn MAC")) + "</text>"
        + '<text x="438" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="10" font-weight="700" fill="var(--muted)">' + esc(L("轉發資料", "Forward")) + "</text>"
        + '<text x="550" y="52" text-anchor="middle" font-family="' + FONT + '" font-size="10" font-weight="700" fill="var(--muted)">' + esc(L("備註", "Notes")) + "</text>";
      for (var sr = 0; sr < stateRows.length; sr++) {
        var srow = stateRows[sr];
        var sy = 62 + sr * 31;
        var isHi = srow.name === hiState || (hiState === "Forwarding" && /designated|root/.test(q) && srow.name === "Forwarding");
        svgSt += '<rect x="20" y="' + sy + '" width="600" height="25" rx="7" fill="' + (isHi ? "var(--green-bg)" : "var(--bg-panel)") + '" stroke="' + (isHi ? "var(--green-solid)" : "var(--border)") + '" stroke-width="' + (isHi ? "1.9" : "1") + '"/>'
          + '<text x="90" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + MONO + '" font-size="10.2" font-weight="800" fill="' + (isHi ? "var(--green)" : "var(--text)") + '">' + esc(srow.name + (isHi ? " ★" : "")) + "</text>"
          + '<text x="232" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="9.8" font-weight="600" fill="var(--text)">' + esc(srow.bpdu) + "</text>"
          + '<text x="348" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="10.8" font-weight="800" fill="' + (srow.mac === "✓" ? "var(--green)" : "var(--red)") + '">' + srow.mac + "</text>"
          + '<text x="438" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="10.8" font-weight="800" fill="' + (srow.fwd === "✓" ? "var(--green)" : "var(--red)") + '">' + srow.fwd + "</text>"
          + '<text x="550" y="' + (sy + 16.5) + '" text-anchor="middle" font-family="' + FONT + '" font-size="9.5" fill="var(--muted)">' + esc(srow.note) + "</text>";
      }
      svgSt += footNote(isRstpSt ? L("RSTP 合併 Disabled + Blocking + Listening 為 Discarding（秒級收斂）", "RSTP merges Disabled + Blocking + Listening into Discarding") : L("預設計時器：Hello 2s · Forward Delay 15s (LIS+LRN=30s) · Max Age 20s", "STP Timers: Hello 2s · Forward Delay 15s (30s total) · Max Age 20s"), 198) + "</svg>";
      var stTip = L({
        Blocking: "Blocking 只聽 BPDU，不學 MAC 也不轉發資料（穩態阻斷）。",
        Listening: "Listening 收發 BPDU 15s，不學 MAC 也不轉發資料。",
        Learning: "Learning 開始寫入 MAC 表 15s，但仍不轉發資料訊框。",
        Forwarding: "Forwarding 全開：收發 BPDU、學 MAC、正常轉發。",
        Discarding: "RSTP Discarding 合併舊版 Disabled + Blocking + Listening。"
      }[hiState] || "Blocking 只聽 BPDU；Listening 收發 BPDU；Learning 加學 MAC；Forwarding 才轉發！",
      {
        Blocking: "Blocking listens for BPDUs only — no MAC learning or forwarding.",
        Listening: "Listening sends/receives BPDUs (15s) — no MAC learning or forwarding.",
        Learning: "Learning populates MAC table (15s) — still no data forwarding.",
        Forwarding: "Forwarding is fully open: BPDUs, MAC learning, and traffic.",
        Discarding: "RSTP Discarding merges legacy Disabled + Blocking + Listening."
      }[hiState] || "Rule: Blocking listens only; Listening Rx/Tx BPDUs; Learning adds MACs; Forwarding passes traffic.");

      return {
        id: "STP_PORT_STATES",
        badge: L("STP 狀態矩陣", "STP States") + (hiState ? (" · " + hiState) : ""),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgSt,
        tab2HTML: makeAnalogyHTML(L("🚪 " + (hiState || "STP") + " 狀態就像分階段開門安檢", "🚪 " + (hiState || "STP") + " transitions like staged security gates"), stTip, coreBullets(c, 3))
      };
    }

    if (/\b(portfast|bpdu ?guard|root ?guard|loop ?guard|bpdu ?filter)\b/.test(q + " " + ctx.topicL)) {
      var isGuard = /bpdu ?guard/.test(q + " " + ans + " " + ctx.topicL);
      var isRootG = /root ?guard/.test(q + " " + ans + " " + ctx.topicL);
      var svgPF = svgOpen(L("STP PortFast 與 BPDU Guard 保護圖", "STP PortFast & BPDU Guard"), 206)
        + headerTitle(isRootG ? L("Root Guard：防止外來交換器搶走 Root Bridge", "Root Guard: Blocks Superior BPDUs from Hijacking Root") : L("接終端黃金組合：PortFast（秒通）＋ BPDU Guard（防私接）", "Edge Pair: PortFast (Instant Fwd) + BPDU Guard"), c.badge || "")
        + box(22, 62, 118, 60, L("PC / 印表機", "PC / Printer"), L("Access Edge 埠", "Access Edge"), "")
        + arrow(140, 92, 178, 92, "var(--green-solid)", "cvArrGreen")
        + box(180, 50, 172, 84, "PortFast", L("跳過 LIS/LRN (30s) 秒通", "Skip 30s -> Forwarding"), !isGuard && !isRootG ? "green" : "accent", { hi: !isGuard && !isRootG })
        + arrow(352, 92, 392, 92, "var(--red-solid)", "cvArrRed")
        + box(394, 50, 224, 84, isRootG ? "Root Guard" : "BPDU Guard", isRootG ? L("更優 BPDU → Root-Inconsistent", "Superior BPDU -> Root-Inconsistent") : L("收到 BPDU → Err-Disable 斷埠", "Any BPDU -> Err-Disable"), isGuard || isRootG ? "red" : "amber", { hi: isGuard || isRootG })
        + footNote(L("PortFast 另一好處：終端插拔不會發 TCN，避免全網清空 MAC 表", "PortFast also prevents endpoint flaps from triggering STP TCNs"), 184) + "</svg>";
      return {
        id: "STP_PORTFAST_GUARDS",
        badge: L("STP 防護 · ", "STP Guard · ") + (isRootG ? "Root Guard" : (isGuard ? "BPDU Guard" : "PortFast")),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgPF,
        tab2HTML: makeAnalogyHTML(
          L("⚡ 員工走快速通道（PortFast），偷帶交換器就當場鎖門（BPDU Guard）", "⚡ Express lane for PCs (PortFast) + instant lock on rogue switches (BPDU Guard)"),
          isGuard
            ? L("Access 孔不該收到 BPDU；**BPDU Guard** 一偵測到立刻打成 **err-disable**。", "Edge ports should never receive BPDUs; **BPDU Guard** puts them into **err-disable** immediately.")
            : L("**PortFast** 跳過 30 秒 Listening+Learning，讓 PC 開機立刻連上 DHCP。", "**PortFast** skips the 30s LIS/LRN delay so PCs get DHCP immediately."),
          coreBullets(c, 3)
        )
      };
    }

    if (/\bpvst\b/.test(full)) {
      var svgPV = svgOpen(L("PVST Per-VLAN 生成樹圖解", "PVST+ Per-VLAN Spanning Tree"), 204)
        + headerTitle(L("PVST+（Cisco 專有）：每個 VLAN 各自跑一棵獨立生成樹", "PVST+ (Cisco): Independent STP Tree per VLAN"), acrTag(ctx, "Load Balancing"))
        + box(24, 54, 272, 102, L("VLAN 10 生成樹", "VLAN 10 STP Tree"), L("SW1 當 Root · 走左線／右線阻斷", "SW1 Root · Left Fwd / Right Blk"), "accent", { hi: true })
        + box(344, 54, 272, 102, L("VLAN 20 生成樹", "VLAN 20 STP Tree"), L("SW2 當 Root · 走右線／左線阻斷", "SW2 Root · Right Fwd / Left Blk"), "green", { hi: true })
        + footNote(L("優點：兩條上連能分流不同 VLAN，達到 L2 負載平衡", "Allows L2 load balancing by using both uplinks for different VLANs"), 186) + "</svg>";
      return {
        id: "STP_PVST_ROOT_RSTP",
        badge: L("STP · PVST 分 VLAN 運作", "STP · PVST+ per VLAN"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgPV,
        tab2HTML: makeAnalogyHTML(
          acrFullBanner(ctx, L("🌳 每個部門各自畫一條避難動線", "🌳 One independent STP tree per VLAN")),
          L("Cisco **PVST+** 讓每個 VLAN 獨立選 Root Bridge，左右兩條備援線都能善用不閒置。", "Cisco **PVST+** elects a separate Root Bridge per VLAN so redundant trunks carry traffic instead of sitting idle."),
          coreBullets(c, 3)
        )
      };
    }

    if (/rstp.*link type|edge.*point-to-point.*shared/.test(q + " " + ans)) {
      var hiLt = /shared|half-duplex/.test(q + " " + ans) ? "Shared" : (/edge/.test(q + " " + ans) ? "Edge" : (/point-to-point|full-duplex/.test(q + " " + ans) ? "Point-to-point" : ""));
      var svgLT = svgOpen(L("RSTP 三種鏈路類型圖解", "RSTP Link Types"), 204)
        + headerTitle(L("RSTP 三大 Link Type（依雙工模式／接終端自動判斷）", "RSTP Link Types (by Duplex / Endpoint)"), hiLt || "3 Types")
        + box(22, 54, 186, 86, L("Edge 邊緣埠", "Edge Port"), L("接 PC 終端（等同 PortFast）", "Connects PC (PortFast)"), hiLt === "Edge" ? "green" : "", { hi: hiLt === "Edge" })
        + box(227, 54, 186, 86, "Point-to-point", L("Full-Duplex 接交換器", "Full-Duplex to Switch"), hiLt === "Point-to-point" ? "green" : "accent", { hi: hiLt === "Point-to-point" })
        + box(432, 54, 186, 86, L("Shared 共享型", "Shared"), L("Half-Duplex 接舊 Hub", "Half-Duplex to Hub"), hiLt === "Shared" ? "green" : "amber", { hi: hiLt === "Shared" })
        + footNote(L("只有 Point-to-point（全雙工）能做 RSTP Proposal/Agreement 秒速同步", "Only Point-to-point (full-duplex) links use fast Proposal/Agreement sync"), 180) + "</svg>";
      return {
        id: "STP_PVST_ROOT_RSTP",
        badge: L("RSTP · 鏈路類型", "RSTP · Link Types") + (hiLt ? (" · " + hiLt) : ""),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgLT,
        tab2HTML: buildCardPlainHTML(c, { head: L("🔗 RSTP 判斷鏈路是否能秒速收斂的依據", "🔗 How RSTP Classifies Link Types") })
      };
    }

    if (/\b(alternate|backup)\b/.test(q + " " + ans) && /rstp|port role|designated/.test(q + " " + ctx.coreL)) {
      var isBk = /backup/.test(q + " " + ans);
      var svgAR = svgOpen(L("RSTP Alternate vs Backup 埠角色圖解", "RSTP Alternate vs Backup Ports"), 204)
        + headerTitle(L("RSTP 備援雙角色：看清它當「誰」的備胎！", "RSTP Backup Roles: Alternate vs Backup"), isBk ? "Backup = DP" : "Alternate = RP")
        + box(24, 52, 276, 98, L("Alternate Port（替代埠）", "Alternate Port"), L("RP 的備胎｜收到別台 SW 較優 BPDU", "Backup for RP (other switch)"), !isBk ? "green" : "accent", { hi: !isBk })
        + box(340, 52, 276, 98, L("Backup Port（備份埠）", "Backup Port"), L("DP 的備胎｜Hub 收到自己 BPDU", "Backup for DP (same Hub)"), isBk ? "green" : "purple", { hi: isBk })
        + footNote(L("口訣：Alt 替 RP（對別台），Bk 備 DP（接 Hub 自己對自己）｜皆屬 Discarding", "Alt replaces RP; Bk replaces DP (on shared Hub). Both stay Discarding"), 182) + "</svg>";
      return {
        id: "STP_PVST_ROOT_RSTP",
        badge: "RSTP · " + (isBk ? "Backup Port" : "Alternate Port"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgAR,
        tab2HTML: makeAnalogyHTML(
          L("🧩 備胎分工：Alternate 替 RP，Backup 替 DP", "🧩 Alternate backs up RP; Backup backs up DP"),
          L("**Alternate** 收到別台交換器 BPDU 準備頂替 Root Port；**Backup** 接共享 Hub 收到自己 BPDU 準備頂替 Designated Port。", "**Alternate** hears another switch (backs up RP); **Backup** hears itself on a Hub (backs up DP)."),
          coreBullets(c, 3)
        )
      };
    }

    // Also catches D20 #6 "What does BPDU stand for?"
    if (/\bbpdu\b/.test(q)) {
      var svgBP = svgOpen(L("STP BPDU 發送與用途圖解", "STP BPDU Message Flow"), 204)
        + headerTitle(L("STP BPDU 交換：Root 每 2 秒廣播選舉心跳", "STP BPDU: Root Originates Hello BPDUs Every 2s"), acrTag(ctx, "Every 2s"))
        + box(238, 42, 164, 46, "👑 Root Bridge", L("每 2s 發 Hello BPDU", "Sends Hello every 2s"), "green", { hi: true })
        + arrow(272, 88, 174, 128, "var(--green-solid)", "cvArrGreen")
        + arrow(368, 88, 466, 128, "var(--green-solid)", "cvArrGreen")
        + box(64, 128, 176, 44, "Non-Root SW2", L("802.1D 收到後轉發", "Relays in 802.1D"), "accent")
        + box(400, 128, 176, 44, "Non-Root SW3", L("802.1D 收到後轉發", "Relays in 802.1D"), "accent")
        + footNote(L("BPDU 攜帶 Root ID、Path Cost、Sender BID/PID｜RSTP 改為每台都每 2s 主動送", "BPDUs carry Root ID, Cost & Sender BID/PID; RSTP sends from every switch"), 192) + "</svg>";
      return {
        id: "STP_PVST_ROOT_RSTP",
        badge: ctx.acronym ? "STP · BPDU" : L("STP · BPDU 發送規則", "STP · BPDU Flow"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgBP,
        tab2HTML: makeAnalogyHTML(
          acrFullBanner(ctx, L("📣 BPDU 就像交換器每 2 秒互報身分與路程的點名卡", "📣 BPDUs are 2-second heartbeat roll-calls between switches")),
          L("**802.1D** 只有 **Root Bridge** 主動產生 Hello BPDU，其餘只轉傳；**RSTP (802.1w)** 改為每台各自每 2 秒發送，連續 3 次沒收到（6 秒）即判定斷線。", "In **802.1D** only the **Root Bridge** originates Hello BPDUs; in **RSTP (802.1w)** every switch sends them (3 missed = 6s dead)."),
          coreBullets(c, 3)
        )
      };
    }

    return null;
  }

  // 6.3 SVI vs Router-on-a-Stick Inter-VLAN Routing (D18 #1–9 + Exam)
  function trySviVsRoas(c, ctx) {
    if (ctx.isStpDeck || ctx.isStpText) return null;
    if (ctx.deck !== "JW3D18" && !/\b(svi|switch virtual interface|multilayer switch|layer 3 switch|router-on-a-stick|roas|inter-vlan)\b/i.test(ctx.qAndT)) return null;
    var q = ctx.qAndT + " " + ctx.ansL;
    var isRoas = /roas|router-on-a-stick|subinterface|dot1q/.test(q) && !/\bsvi\b|multilayer|layer 3 switch|no switchport/.test(q);
    var isSvi = /\bsvi\b|switch virtual interface|multilayer|layer 3 switch|ip routing|no switchport|shutdown/.test(q);

    var svg = svgOpen(L("跨 VLAN 路由：ROAS vs L3 Switch SVI", "Inter-VLAN: ROAS vs L3 Switch SVI"), 212)
      + headerTitle(L("跨 VLAN 路由雙架構：ROAS 單臂路由 vs L3 交換器 SVI", "Inter-VLAN Routing: ROAS vs L3 Switch SVI"), acrTag(ctx, isSvi ? "SVI / L3 SW" : "ROAS"))
      + box(24, 48, 276, 108, L("Router-on-a-Stick (ROAS)", "Router-on-a-Stick (ROAS)"), "G0/0.10 + encap dot1Q 10", isRoas ? "green" : "accent", { hi: isRoas, fs: 11.4, sfs: 9.4 })
      + pill(44, 124, 236, L("單一 Trunk 線路 · 靠外部路由器轉發", "1 Trunk link · External router"), isRoas ? "green" : "accent")
      + box(340, 48, 276, 108, L("L3 Multilayer Switch (SVI)", "L3 Multilayer Switch (SVI)"), "int vlan 10 · ip routing", isSvi ? "green" : "purple", { hi: isSvi, fs: 11.4, sfs: 9.4 })
      + pill(360, 124, 236, L("硬體 ASIC 高速交換 · SVI 預設 shutdown", "ASIC wire-speed · SVI default shut"), isSvi ? "green" : "purple")
      + footNote(L("ROAS 需設 native 參數與 IP｜L3 SW 需先敲 ip routing，routed port 用 no switchport", "L3 Switch needs `ip routing`; routed port = `no switchport`; SVI = `int vlan X`"), 190) + "</svg>";

    return {
      id: "SVI_VS_ROAS",
      badge: isSvi ? L("跨 VLAN · L3 SVI", "Inter-VLAN · SVI") : L("跨 VLAN · ROAS", "Inter-VLAN · ROAS"),
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔀 單臂路由 ROAS vs 三層交換器虛擬介面 SVI", "🔀 ROAS Subinterfaces vs L3 Switch SVI")) }),
      hideLinkBox: true
    };
  }

  // 6.4 DTP / VTP / EtherChannel / VLAN Trunk (D19, D23, Exam)
  function tryVlanDtpVtpEtherChannel(c, ctx) {
    if (ctx.isStpDeck || ctx.isStpText || ctx.isCopperStp) return null;
    var qt = ctx.qAndT;
    var ansStr = ctx.ansL;

    var eq = ctx.enQ.toLowerCase();
    // DTP Negotiation (also D19 #2) — check enQ/acronym so "DTP & VTP" topic never hijacks VTP cards!
    if ((ctx.acronym && ctx.acronym.abbr === "DTP") || (/\bdtp\b|dynamic trunking|dynamic (?:desirable|auto)|switchport mode dynamic/.test(eq + " " + ansStr) && !/\bvtp\b|vlan trunking/i.test(eq))) {
      var hiD = /desirable/.test(qt + " " + ansStr) ? "DES" : (/dynamic auto|passively/.test(qt + " " + ansStr) ? "AUTO" : "");
      var svgDT = svgOpen(L("DTP 協商結果矩陣", "DTP Negotiation Matrix"), 208)
        + headerTitle(L("DTP 協商：至少一邊主動才會成為 Trunk", "DTP: At Least One Active Side Forms Trunk"), acrTag(ctx, "Trunk vs Access"))
        + box(22, 48, 286, 56, "Dynamic Desirable + Auto", L("✓ 成功協商為 Trunk", "✓ Forms Trunk"), hiD === "DES" ? "green" : "accent", { hi: hiD === "DES" })
        + box(332, 48, 286, 56, "Trunk (On) + Auto / Desirable", L("✓ 成功協商為 Trunk", "✓ Forms Trunk"), "green", { hi: /trunk/.test(ansStr) && !ctx.acronym })
        + box(22, 114, 286, 56, "Dynamic Auto + Auto", L("✗ 維持 Access（兩邊都等）", "✗ Stays Access (both wait)"), hiD === "AUTO" ? "amber" : "red", { hi: hiD === "AUTO" })
        + box(332, 114, 286, 56, "switchport nonegotiate", L("關閉 DTP（最佳安全實踐）", "Disables DTP (Best Practice)"), "")
        + footNote(L("口訣：Auto＝被動等待；Desirable＝主動敲門｜DTP 為 Cisco 專有協定", "Auto = passive waiter; Desirable = active initiator (Cisco proprietary)"), 192) + "</svg>";
      return {
        id: "DTP_NEGOTIATION",
        badge: L("DTP · 協商矩陣", "DTP Negotiation"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgDT,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🤝 DTP 被動 Auto vs 主動 Desirable", "🤝 DTP Auto vs Desirable")) }),
        hideLinkBox: true
      };
    }

    // VTP Modes (also D19 #24)
    if ((ctx.acronym && ctx.acronym.abbr === "VTP") || /\bvtp\b|vlan trunking protocol/.test(eq + " " + ansStr)) {
      var modes = [
        { k: "server", lbl: "Server", desc: L("可增刪 · 同步 · 轉發", "Create/Del · Sync · Fwd") },
        { k: "client", lbl: "Client", desc: L("不可改 · 同步 · 轉發", "No edit · Sync · Fwd") },
        { k: "transparent", lbl: "Transparent", desc: L("獨立改 · 不同步 · 轉發", "Local only · No sync · Fwd") }
      ];
      var svgV = svgOpen(L("VTP 三種模式比較圖", "VTP Modes Comparison"), 206)
        + headerTitle(L("VTP 模式比較（Cisco 專有 VLAN 同步協定）", "VTP Modes (Cisco VLAN Replication)"), acrTag(ctx, c.badge || "VTP"))
        + modes.map(function (vm, vi) {
            var vHi = (qt + " " + ansStr).indexOf(vm.k) !== -1;
            return box(22 + vi * 204, 54, 188, 86, vm.lbl, vm.desc, vHi ? "green" : "accent", { hi: vHi, fs: 13.5, sfs: 9.4, subMono: false });
          }).join("")
        + footNote(L("⚠️ 新交換器若 Revision 號較高，接入現網可能覆蓋全公司 VLAN 資料庫！", "⚠️ Higher revision number on a newly added switch can wipe existing VLANs!"), 182) + "</svg>";
      return {
        id: "VTP_MODES",
        badge: L("VTP · 模式比較", "VTP · Modes"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgV,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔁 VTP 角色權限一次看清", "🔁 VTP Server / Client / Transparent")) }),
        hideLinkBox: true
      };
    }

    // EtherChannel LACP / PAgP (also D23 #5–6)
    if (/\b(etherchannel|lacp|pagp|port-channel|link aggregation)\b/.test(qt + " " + ansStr)) {
      var isL = /lacp|link aggregation/.test(qt + " " + ansStr) && !/pagp/.test(qt);
      var isP = /pagp|port aggregation/.test(qt + " " + ansStr) && !/lacp/.test(qt);
      var svgEC = svgOpen(L("EtherChannel LACP 與 PAgP 協商模式圖", "EtherChannel LACP vs PAgP"), 208)
        + headerTitle(L("EtherChannel 協商組合：不可兩邊都處於被動模式！", "EtherChannel: At Least One Side Must Be Active"), acrTag(ctx, isL ? "LACP" : (isP ? "PAgP" : "LACP/PAgP")))
        + box(26, 52, 286, 96, L("LACP（IEEE 802.3ad 開放）", "LACP (IEEE 802.3ad Open)"), L("Active + Active/Passive ✓｜Passive+Passive ✗", "Active + Passive OK | Passive+Passive Fail"), isL ? "green" : "accent", { hi: isL, fs: 11.4, sfs: 9.0, subMono: false })
        + box(328, 52, 286, 96, L("PAgP（Cisco 專有）", "PAgP (Cisco Proprietary)"), L("Desirable + Auto ✓｜Auto+Auto ✗", "Desirable + Auto OK | Auto+Auto Fail"), isP ? "green" : "purple", { hi: isP, fs: 11.4, sfs: 9.0, subMono: false })
        + footNote(L("靜態 mode on 不做協商（WLC LAG 必用 mode on）；兩端不可混用 LACP 與 PAgP", "Static `mode on` skips negotiation (required for WLC LAG); never mix LACP & PAgP"), 184) + "</svg>";
      return {
        id: "ETHERCHANNEL_MATRIX",
        badge: L("EtherChannel · 協商組合", "EtherChannel · LACP/PAgP"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgEC,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔗 至少一邊要「主動」（Active / Desirable）才能捆綁", "🔗 One side must be Active (LACP) or Desirable (PAgP)")) }),
        hideLinkBox: true
      };
    }

    // Legacy ISL / Native VLAN / Access vs Trunk
    if (/\b(native vlan|\bisl\b|tagged.*port|untagged.*port)\b/.test(qt) && !/\b(nat|cdp)\b/.test(ctx.enQ.toLowerCase())) {
      var svgVL = svgOpen(L("802.1Q Trunk 與 Native VLAN 圖解", "802.1Q Trunk & Native VLAN"), 206)
        + headerTitle(L("VLAN 連接埠分工：Access（單一無標）vs Trunk（多 VLAN 貼標）", "Switch Ports: Access (Untagged) vs Trunk (802.1Q Tagged)"), "Native VLAN")
        + box(24, 52, 276, 92, L("Access 埠（接終端 PC）", "Access Port (to PC)"), L("單一 VLAN · 不貼 802.1Q 標籤", "Single VLAN · Untagged"), /untagged|access/.test(qt + " " + ansStr) ? "green" : "accent", { hi: /untagged|access/.test(qt + " " + ansStr) })
        + box(340, 52, 276, 92, L("Trunk 埠（接 SW/Router）", "Trunk Port (to SW/Router)"), L("載多 VLAN · Native 預設不貼標", "Multi-VLAN · Native untagged"), /tagged|trunk|native|isl/.test(qt + " " + ansStr) ? "green" : "purple", { hi: /tagged|trunk|native|isl/.test(qt + " " + ansStr) })
        + footNote(L("802.1Q 為開放標準（4B）；Cisco 舊 ISL（26B+4B 整包封裝）已淘汰", "802.1Q is standard (4B tag); legacy Cisco ISL (26B+4B) is deprecated"), 184) + "</svg>";
      return {
        id: "VLAN_8021Q_FLOW",
        badge: "VLAN · Access / Trunk",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgVL,
        tab2HTML: buildCardPlainHTML(c, { head: L("🏷️ Tagged Trunk vs Untagged Access / Native VLAN", "🏷️ Tagged Trunk vs Untagged Access / Native VLAN") }),
        hideLinkBox: true
      };
    }

    return null;
  }

  // 6.5 AD Ladder
  function tryAdLadder(c, ctx) {
    var eq = ctx.enQ.toLowerCase();
    if (ctx.acronym && /^(IGP|EGP|RIP|EIGRP|OSPF|IS-IS|BGP|ECMP)$/i.test(ctx.acronym.abbr)) return null;
    if (!/\b(administrative distance|floating static|\bad\b)\b/.test(eq)) return null;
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
    var svg = svgOpen(L("Administrative Distance 可信度排行圖", "Administrative Distance Ladder"), 208)
      + headerTitle(L("AD 管理距離排行：數字越小越可信（前綴相同時才比 AD！）", "AD Ladder: Lower Wins (Same Prefix Length Only)"), L("小者勝出", "Smaller Wins"));
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var hi = anyHi ? it.re.test(probe) : false;
      svg += box(20 + i * 75.5, hi ? 44 : 58, 69, hi ? 96 : 82, it.v, it.k, hi ? "green" : "accent", { hi: hi, fs: 16, sfs: 9.0, subMono: false });
      if (hi) svg += pill(20 + i * 75.5, 148, 69, L("本題", "FOCUS"), "green");
    }
    svg += footNote(L("Floating Static Route：把靜態 AD 調高（如 >110），平常被 OSPF 壓住、斷線才接手！", "Floating static: raise AD (e.g. >110) so it stays backup until OSPF drops"), 192) + "</svg>";
    return {
      id: "AD_LADDER",
      badge: L("路由可信度 · AD 排行", "Routing · AD Ladder"),
      tab2Label: L("💡 白話比喻", "💡 Intuition"),
      svg: svg,
      tab2HTML: makeAnalogyHTML(
        L("🏆 相同前綴才比誰可信：直連(0) > 靜態(1) > EIGRP(90) > OSPF(110) > RIP(120)", "🏆 Same prefix compares trustworthiness: Connected(0) < Static(1) < EIGRP(90) < OSPF(110)"),
        L("Floating Static Route 就像備用司機：把 AD 設得比 OSPF(110) 大，平時 OSPF 開車，斷線時它才頂上。", "A floating static route acts as a standby driver: set AD > OSPF (110) so it enters the table only if OSPF fails."),
        coreBullets(c, 3)
      )
    };
  }

  // 6.6 Dynamic Routing Taxonomy (IGP/EGP, DV/LS/PV, RIP/EIGRP/OSPF/IS-IS/BGP, ECMP)
  function tryRoutingTaxonomy(c, ctx) {
    var qt = ctx.qAndT;
    var ans = ctx.ansL;
    var isTaxonomyDeck = (ctx.deck === "JW4D24" || ctx.deck === "JW4D25");
    var isAcrRouting = ctx.acronym && /^(IGP|EGP|RIP|EIGRP|OSPF|IS-IS|BGP|ECMP)$/i.test(ctx.acronym.abbr);
    var isTaxonomyText = /\b(igp|egp|distance vector|link[- ]state|path[- ]vector|ecmp|equal[- ]cost|interior gateway|exterior gateway)\b/i.test(qt);
    if (!isAcrRouting && !isTaxonomyText && !isTaxonomyDeck) return null;
    if (ctx.isOspfDeck && !isAcrRouting) return null;
    if (!isAcrRouting && /\b(ad|administrative distance|metric)\b/.test(qt) && !isTaxonomyText) return null;
    if (ctx.deck === "JW4D25" && !isTaxonomyText && !isAcrRouting && !/\b(rip|eigrp)\b/.test(qt)) return null;

    // ECMP parallel equal-cost paths (D24 #31)
    if (/\becmp\b|equal[- ]cost|load[- ]balanc/i.test(qt + " " + ans)) {
      var svgEC = svgOpen(L("ECMP 等成本多路徑負載平衡圖", "ECMP Equal-Cost Multi-Path"), 208)
        + headerTitle(L("ECMP 等成本多路徑：兩條 Metric 相同 → 同時分流負載平衡！", "ECMP: Equal-Cost Routes Share Traffic Simultaneously"), acrTag(ctx, "Equal Metric"))
        + box(22, 68, 126, 70, "Router R1", L("同前綴 · 同 Metric", "Same prefix & metric"), "accent", { hi: true })
        + arrow(148, 86, 208, 62, "var(--green-solid)", "cvArrGreen")
        + arrow(148, 120, 208, 144, "var(--green-solid)", "cvArrGreen")
        + box(210, 40, 220, 48, L("Path A · Metric = 20", "Path A · Metric = 20"), L("下一跳 10.0.1.2 (50% 流量)", "Next-hop 10.0.1.2 (50%)"), "green", { hi: true })
        + box(210, 120, 220, 48, L("Path B · Metric = 20", "Path B · Metric = 20"), L("下一跳 10.0.2.2 (50% 流量)", "Next-hop 10.0.2.2 (50%)"), "green", { hi: true })
        + arrow(430, 64, 490, 88, "var(--green-solid)", "cvArrGreen")
        + arrow(430, 144, 490, 120, "var(--green-solid)", "cvArrGreen")
        + box(492, 68, 126, 70, L("目的地網路", "Destination"), "192.168.10.0/24", "purple")
        + footNote(L("同一路由協定有多條最小 Metric 相等路徑時，會全部寫入路由表並分攤流量", "When multiple equal-metric paths exist, all enter the RIB for load sharing"), 192) + "</svg>";
      return {
        id: "ROUTING_TAXONOMY",
        badge: "ECMP · Multi-Path",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgEC,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("⚖️ ECMP：兩條路一樣近就同時走", "⚖️ ECMP: Equal-Cost Paths Load-Balance Traffic")) }),
        hideLinkBox: true
      };
    }

    var ab = ctx.acronym ? ctx.acronym.abbr.toUpperCase() : "";
    var p = (qt + " " + ans + " " + ab).toLowerCase();
    var hi = ab || "";
    if (!hi) {
      if (/\bdistance vector\b/.test(p) && !/\b(link[- ]state|path[- ]vector)\b/.test(qt)) hi = "DV";
      else if (/\blink[- ]state\b/.test(p) && !/\bdistance vector\b/.test(qt)) hi = "LS";
      else if (/\bpath[- ]vector\b/.test(p)) hi = "PV";
      else if (/\bigp\b|interior gateway|single autonomous/.test(qt + " " + ans)) hi = "IGP";
      else if (/\begp\b|exterior gateway|different autonomous/.test(qt + " " + ans)) hi = "EGP";
      else if (/\brip\b/.test(p)) hi = "RIP";
      else if (/\beigrp\b/.test(p)) hi = "EIGRP";
      else if (/\bospf\b/.test(p)) hi = "OSPF";
      else if (/\bis-is\b/.test(p)) hi = "IS-IS";
      else if (/\bbgp\b/.test(p)) hi = "BGP";
      else return null;
    }

    var svgTX = svgOpen(L("動態路由協定分類樹圖解", "Dynamic Routing Protocol Taxonomy"), 226)
      + headerTitle(L("動態路由家族：IGP（同 AS）vs EGP（跨 AS）", "Routing Tree: IGP (Intra-AS) vs EGP (Inter-AS)"), acrTag(ctx, hi))
      // Left group: IGP
      + '<rect x="18" y="38" width="424" height="154" rx="12" fill="var(--bg-inset)" stroke="' + (hi === "IGP" ? "var(--green-solid)" : "var(--accent-border)") + '" stroke-width="' + (hi === "IGP" ? "2.1" : "1.2") + '"/>'
      + pill(30, 46, 400, L("IGP · Interior Gateway Protocol（單一 AS 企業內網）", "IGP · Interior Gateway Protocol (Inside One AS)"), hi === "IGP" ? "green" : "accent")
      + box(30, 78, 194, 48, "Distance Vector", "RIP (AD 120) · EIGRP (90)", hi === "DV" ? "green" : "accent", { hi: hi === "DV", fs: 10.6, sfs: 8.9 })
      + box(236, 78, 194, 48, "Link-State", "OSPF (110) · IS-IS (115)", hi === "LS" ? "green" : "purple", { hi: hi === "LS", fs: 10.6, sfs: 8.9 })
      + box(30, 134, 92, 46, "RIP", "AD 120 · Hops", hi === "RIP" ? "green" : "", { hi: hi === "RIP", fs: 10.6, sfs: 8.3 })
      + box(132, 134, 92, 46, "EIGRP", "AD 90 · BW/Dly", hi === "EIGRP" ? "green" : "", { hi: hi === "EIGRP", fs: 10.6, sfs: 8.3 })
      + box(236, 134, 92, 46, "OSPF", "AD 110 · Cost", hi === "OSPF" ? "green" : "", { hi: hi === "OSPF", fs: 10.6, sfs: 8.3 })
      + box(338, 134, 92, 46, "IS-IS", "AD 115 · Cost", hi === "IS-IS" ? "green" : "", { hi: hi === "IS-IS", fs: 10.6, sfs: 8.3 })
      // Right group: EGP
      + '<rect x="456" y="38" width="166" height="154" rx="12" fill="var(--bg-inset)" stroke="' + (hi === "EGP" ? "var(--green-solid)" : "var(--purple-border)") + '" stroke-width="' + (hi === "EGP" ? "2.1" : "1.2") + '"/>'
      + pill(468, 46, 142, L("EGP（跨 AS 外網）", "EGP (Between AS)"), hi === "EGP" ? "green" : "purple")
      + box(468, 78, 142, 48, "Path-Vector", L("跨自治系統骨幹", "Inter-AS Internet"), hi === "PV" ? "green" : "purple", { hi: hi === "PV", fs: 10.6, sfs: 8.8 })
      + box(468, 134, 142, 46, "BGP", "eBGP 20 · iBGP 200", hi === "BGP" ? "green" : "", { hi: hi === "BGP", fs: 11.4, sfs: 8.4 })
      + footNote(L("記憶法：DV 聽鄰居傳話 (RIP/EIGRP) · LS 畫全區地圖 (OSPF/IS-IS) · PV 管網際邊界 (BGP)", "DV = rumor (RIP/EIGRP) · LS = full map (OSPF/IS-IS) · PV = Internet border (BGP)"), 212) + "</svg>";

    return {
      id: "ROUTING_TAXONOMY",
      badge: L("路由分類樹 · ", "Routing Tree · ") + hi,
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svgTX,
      tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🌳 動態路由協定分類：" + hi, "🌳 Dynamic Routing Taxonomy: " + hi)) }),
      hideLinkBox: true
    };
  }

  // 6.7 OSPF Micro Visuals (5 Packet Types, LSA->LSDB->SPF Flow, Area Roles, States, RID/DR, Cost/Timers)
  function tryOspfMicroVisual(c, ctx) {
    if (ctx.isStpDeck || ctx.isStpText) return null;
    if (!ctx.isOspfDeck && !/\b(ospf|lsdb|lsa|lsack|dbd|dr\/bdr|area 0|reference-bandwidth|router-id|exstart|2-way|dijkstra|spf)\b/.test(ctx.qAndT)) return null;
    var q = (ctx.enQ + " " + ctx.ansL).toLowerCase();

    // 1) OSPF 5 Packet Types Exchange (D27 #29–32: DBD, LSR, LSU, LSAck, Hello)
    if (/\b(hello packet|\bdbd\b|database description|\blsr\b|link state request|\blsu\b|link state update|\blsack\b|link state acknowledgement|five ospf|5 ospf|ospf.*packet type|ospf.*message type)\b/.test(q + " " + ctx.topicL)) {
      var pkts = [
        { k: "hello", num: "1. Hello", sub: L("找鄰居", "Discover") },
        { k: "dbd", num: "2. DBD", sub: L("交換摘要", "DB Summary") },
        { k: "lsr", num: "3. LSR", sub: L("請求缺漏", "Request LSA") },
        { k: "lsu", num: "4. LSU", sub: L("送完整 LSA", "Send LSAs") },
        { k: "lsack", num: "5. LSAck", sub: L("確認收到", "Acknowledge") }
      ];
      var hiP = pkts.find(function (pk) { return (ctx.acronym && ctx.acronym.abbr.toLowerCase() === pk.k) || new RegExp("\\b" + pk.k + "\\b").test(ctx.ansL); })
        || pkts.find(function (pk) { return new RegExp("\\b" + pk.k + "\\b").test(ctx.enQ.toLowerCase()); });
      var descMap = {
        hello: L("Type 1 · Hello：每 10s (LAN) 發現與維護鄰居，內含 Router-ID / Area / Timers", "Type 1 · Hello: discovers & maintains neighbors (10s LAN) with RID/Area/Timers"),
        dbd: L("Type 2 · DBD (Database Description)：ExStart/Exchange 階段先交換 LSDB 摘要目錄", "Type 2 · DBD (Database Description): shares summary list of LSDB entries"),
        lsr: L("Type 3 · LSR (Link State Request)：比對摘要後，向鄰居點菜請求缺漏的 LSA", "Type 3 · LSR (Link State Request): asks neighbor for specific missing LSAs"),
        lsu: L("Type 4 · LSU (Link State Update)：把對方需要的完整 LSA 資料塞進此封包寄回", "Type 4 · LSU (Link State Update): delivers full requested LSA records"),
        lsack: L("Type 5 · LSAck (Link State Acknowledgement)：確認收到 DBD/LSR/LSU 確保可靠同步", "Type 5 · LSAck (Link State Acknowledgement): confirms receipt for reliable flooding")
      };
      var svgPK = svgOpen(L("OSPF 五大封包交換流程圖", "OSPF 5 Packet Types Exchange"), 216)
        + headerTitle(L("OSPF 5 種封包交換順序（R1 ↔ R2 同步 LSDB 地圖）", "OSPF 5 Packet Types (R1 <-> R2 LSDB Sync)"), acrTag(ctx, hiP ? hiP.num : "5 Packets"));
      for (var pi = 0; pi < pkts.length; pi++) {
        var pk = pkts[pi];
        var isHiP = hiP && hiP.k === pk.k;
        var px = 20 + pi * 123;
        svgPK += box(px, isHiP ? 46 : 56, 108, isHiP ? 78 : 66, (isHiP ? "★ " : "") + pk.num, pk.sub, isHiP ? "green" : "accent", { hi: isHiP, fs: 10.6, sfs: 9.2, subMono: false });
        if (pi < pkts.length - 1) svgPK += arrow(px + 108, 88, px + 123, 88, "var(--accent)", "cvArrBlue");
      }
      svgPK += pill(20, 144, 600, hiP ? descMap[hiP.k] : L("順序口訣：Hello 握手 → DBD 看目錄 → LSR 點菜 → LSU 上菜 → LSAck 簽收！", "Order: Hello greet -> DBD menu -> LSR order -> LSU deliver -> LSAck confirm"), hiP ? "green" : "purple", false)
        + footNote(L("OSPF 直接封裝在 IP 協定 89（不走 TCP/UDP），改由 LSAck 自行確保可靠傳輸", "OSPF runs over IP protocol 89 (no TCP/UDP), using LSAck for reliability"), 196) + "</svg>";
      return {
        id: "OSPF_PACKET_TYPES",
        badge: "OSPF · " + (hiP ? hiP.num : "5 Packets"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgPK,
        tab2HTML: makeAnalogyHTML(
          acrFullBanner(ctx, L("🍽️ 餐廳同步菜單五部曲：Hello → DBD → LSR → LSU → LSAck", "🍽️ 5-Step Menu Sync: Hello -> DBD -> LSR -> LSU -> LSAck")),
          hiP ? descMap[hiP.k] : L("兩台路由器先打招呼 (**Hello**)，互相交換目錄 (**DBD**)，缺少的就點菜 (**LSR**)，對方端上完整內容 (**LSU**)，最後簽收確認 (**LSAck**)。", "Routers greet (**Hello**), swap summaries (**DBD**), request gaps (**LSR**), deliver full records (**LSU**), and confirm (**LSAck**)."),
          coreBullets(c, 3)
        )
      };
    }

    // 2) OSPF Area Router Roles (D26 #15 ABR, #30 ASBR)
    if (/\b(internal router|backbone router|abr|asbr|area border|autonomous system boundary)\b/.test(q + " " + ctx.topicL)) {
      var role = /asbr|boundary/.test(q) ? "ASBR" : (/abr|border/.test(q) ? "ABR" : (/backbone/.test(q) ? "Backbone" : "Internal"));
      var svgA = svgOpen(L("OSPF 區域路由器角色圖", "OSPF Area Router Roles"), 208)
        + headerTitle(L("OSPF 路由器四大角色定位（所有非零區必須連上 Area 0）", "OSPF Router Roles (All Areas Connect to Area 0)"), acrTag(ctx, role))
        + box(22, 54, 136, 76, "Internal", L("全介面在同 1 區", "All ints in 1 area"), role === "Internal" ? "green" : "", { hi: role === "Internal" })
        + box(172, 54, 136, 76, "Backbone", L("至少 1 介面在 Area 0", "Has Area 0 int"), role === "Backbone" ? "green" : "accent", { hi: role === "Backbone" })
        + box(322, 54, 136, 76, "ABR", L("跨 Area 0 與其他區", "Area 0 <-> Other"), role === "ABR" ? "green" : "purple", { hi: role === "ABR" })
        + box(472, 54, 146, 76, "ASBR", L("接外部協定重分布", "External Redist"), role === "ASBR" ? "green" : "amber", { hi: role === "ASBR" })
        + footNote(L("同一台路由器可同時身兼 Backbone Router ＋ ABR（如橫跨 Area 0 與 Area 1）", "A router connecting Area 0 & Area 1 is both Backbone Router and ABR"), 182) + "</svg>";
      return {
        id: "OSPF_AREA_ROLES",
        badge: L("OSPF 角色 · ", "OSPF Role · ") + role,
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgA,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🗺️ OSPF 區域角色：" + role, "🗺️ OSPF Router Role: " + role)) })
      };
    }

    // 3) OSPF LSA -> LSDB -> SPF Flow (D26 #4 LSA, #5 LSDB)
    if (/\b(lsa|lsdb|dijkstra|spf|shortest path first)\b/.test(q) && !/\b(cost|hello|dead|224\.0\.0)\b/.test(q)) {
      var hiLS = (ctx.acronym && ctx.acronym.abbr.toUpperCase() === "LSDB") || /\blsdb\b|database/.test(ctx.enQ.toLowerCase()) ? "LSDB"
        : (/\blsa\b|advertisement/.test(ctx.enQ.toLowerCase()) ? "LSA" : "SPF");
      var svgLS = svgOpen(L("OSPF LSA 到 LSDB 與 SPF 運算流程圖", "OSPF LSA -> LSDB -> SPF Pipeline"), 208)
        + headerTitle(L("OSPF 運作管線：LSA 廣告 → LSDB 全區地圖 → SPF 算最短路", "OSPF Pipeline: LSA -> LSDB -> SPF -> Routing Table"), acrTag(ctx, hiLS))
        + box(18, 56, 134, 72, (hiLS === "LSA" ? "★ " : "") + "1. LSA", L("鏈路狀態廣告", "Link State Adv"), hiLS === "LSA" ? "green" : "accent", { hi: hiLS === "LSA" })
        + arrow(152, 92, 174, 92, "var(--accent)", "cvArrBlue")
        + box(176, 56, 138, 72, (hiLS === "LSDB" ? "★ " : "") + "2. LSDB", L("全區相同拓撲地圖", "Identical Topology DB"), hiLS === "LSDB" ? "green" : "purple", { hi: hiLS === "LSDB" })
        + arrow(314, 92, 336, 92, "var(--accent)", "cvArrBlue")
        + box(338, 56, 138, 72, (hiLS === "SPF" ? "★ " : "") + "3. SPF", L("Dijkstra 演算法", "Shortest Path Tree"), hiLS === "SPF" ? "green" : "amber", { hi: hiLS === "SPF" })
        + arrow(476, 92, 498, 92, "var(--green-solid)", "cvArrGreen")
        + box(500, 56, 122, 72, "4. RIB", L("最佳路徑進路由表", "Routing Table"), "")
        + footNote(L("同一個 Area 內每台路由器的 LSDB 必須 100% 相同，但算出的 SPF 樹各以自己為根！", "Every router in an area shares an identical LSDB, running SPF from its own root"), 184) + "</svg>";
      return {
        id: "OSPF_LSDB_FLOW",
        badge: "OSPF · " + hiLS,
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgLS,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🗺️ LSA 收集成 LSDB，再交給 SPF 算出路由表", "🗺️ LSAs build the LSDB; SPF computes the best routes")) })
      };
    }

    // 4) OSPF 7 Neighbor States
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
      var hiS = states.find(function (s) { return ctx.ansL.indexOf(s.k) !== -1; })
        || states.find(function (s) { return new RegExp("\\b" + s.k + "\\b").test(ctx.enQ.toLowerCase()); });
      var svgO = svgOpen(L("OSPF 七大鄰居狀態圖解", "OSPF 7 Neighbor States"), 206)
        + headerTitle(L("OSPF 鄰居狀態機：Down → Full（DROther 彼此停在 2-Way）", "OSPF Neighbor States: Down -> Full (DROther stays 2-Way)"), hiS ? (L("本題：", "Focus: ") + hiS.lbl) : "7 States");
      for (var i = 0; i < states.length; i++) {
        var st = states[i];
        var isHi = hiS && hiS.k === st.k;
        var sx = 18 + i * 87;
        svgO += box(sx, 58, 76, 56, st.lbl, (i + 1) + "/7", isHi ? "green" : (st.k === "2-way" ? "amber" : "accent"), { hi: isHi, fs: 10.2 });
        if (i < states.length - 1) svgO += arrow(sx + 76, 86, sx + 87, 86, "var(--accent)", "cvArrBlue");
      }
      svgO += pill(22, 134, 186, L("2-Way：選 DR / BDR", "2-Way: DR/BDR Election"), hiS && hiS.k === "2-way" ? "green" : "amber")
        + pill(222, 134, 198, L("ExStart/Exchange：MTU 與 DBD", "ExStart/Exch: MTU & DBD"), hiS && (hiS.k === "exstart" || hiS.k === "exchange") ? "green" : "purple")
        + pill(434, 134, 186, L("Full：LSDB 完整同步 ✓", "Full: LSDB Synced ✓"), hiS && hiS.k === "full" ? "green" : "accent")
        + footNote(L("卡在 ExStart/Exchange 通常是兩端介面 MTU 不一致！", "Stuck in ExStart/Exchange usually indicates an MTU mismatch"), 188) + "</svg>";
      return {
        id: "OSPF_STATES",
        badge: L("OSPF 狀態機", "OSPF States") + (hiS ? (" · " + hiS.lbl) : ""),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgO,
        tab2HTML: buildCardPlainHTML(c, { head: L("🔄 OSPF 鄰居進入 " + (hiS ? hiS.lbl : "下一狀態") + " 的關鍵條件", "🔄 Entering OSPF " + (hiS ? hiS.lbl : "Next") + " State") })
      };
    }

    // 5) OSPF Router-ID & DR/BDR Election
    if (/\b(router-id|router id|dr\/bdr|designated router|bdr|preempt)\b/.test(q + " " + ctx.topicL)) {
      var svgDR = svgOpen(L("OSPF Router-ID 與 DR 選舉順位圖", "OSPF Router-ID & DR/BDR Election"), 204)
        + headerTitle(L("OSPF Router-ID 決定順位 ＋ DR/BDR 選舉鐵律（不搶佔！）", "OSPF Router-ID Order + Non-Preemptive DR/BDR"), c.badge || "")
        + box(22, 52, 184, 62, L("① 手動設定 router-id", "1. Manual router-id"), L("最高優先權", "Highest priority"), "green", { hi: true })
        + arrow(206, 83, 226, 83, "var(--accent)", "cvArrBlue")
        + box(228, 52, 184, 62, L("② 最高 Loopback IP", "2. Highest Loopback IP"), L("虛擬介面最穩定", "Always-up virtual IP"), "accent")
        + arrow(412, 83, 432, 83, "var(--accent)", "cvArrBlue")
        + box(434, 52, 184, 62, L("③ 最高實體 UP 介面 IP", "3. Highest Active Phys IP"), L("若無 Loopback 才用", "Used if no Loopback"), "purple")
        + pill(22, 134, 596, L("DR 選舉：Interface Priority 最大（0 = 不參與選舉）→ 再比 Router-ID 最大", "DR Election: Highest Priority (0 = never elected) -> Highest Router-ID"), "amber")
        + footNote(L("DR 選舉為非搶佔式（Non-preemptive），需 clear ip ospf process 重選", "DR election is non-preemptive — reset with `clear ip ospf process`"), 188) + "</svg>";
      return {
        id: "OSPF_RID_DR",
        badge: "OSPF · Router-ID / DR",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgDR,
        tab2HTML: buildCardPlainHTML(c, { head: L("👑 記住「DR 不搶佔」與 Router-ID 三階順序", "👑 Non-Preemptive DR & 3-Step Router-ID Order") })
      };
    }

    // 6) OSPF Cost / Hello-Dead Timers / Multicast
    if (/\b(reference-bandwidth|cost|hello|dead|224\.0\.0\.5|224\.0\.0\.6)\b/.test(q)) {
      var svgCT = svgOpen(L("OSPF 成本、計時器與群播位址圖", "OSPF Cost, Timers & Multicast"), 200)
        + headerTitle(L("OSPF 核心運行參數速查（AD = 110 · IP 協定 89）", "OSPF Key Params (AD 110 · IP Proto 89)"), c.badge || "")
        + box(22, 54, 186, 82, L("Cost 計算公式", "Cost Formula"), L("參考頻寬 ÷ 介面頻寬", "Ref BW / Int BW"), "accent", { hi: /cost|bandwidth/.test(q) })
        + box(227, 54, 186, 82, "Hello / Dead", L("LAN 預設 10s / 40s", "LAN default 10s / 40s"), "purple", { hi: /hello|dead/.test(q) })
        + box(432, 54, 186, 82, L("多播位址", "Multicast"), "224.0.0.5 / .6 (DR)", "green", { hi: /224\.0\.0/.test(q) })
        + footNote(L("預設參考頻寬 100 Mbps，建議調大為 10000 才能區分 1G / 10G 鏈路", "Default ref BW is 100 Mbps; raise it to differentiate 1G / 10G links"), 178) + "</svg>";
      return {
        id: "OSPF_COST_TIMERS",
        badge: L("OSPF · 成本與計時器", "OSPF · Cost & Timers"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCT,
        tab2HTML: buildCardPlainHTML(c, { head: L("⏱️ OSPF 成本／計時器／群播重點", "⏱️ OSPF Cost, Hello/Dead & Multicast") })
      };
    }

    return null;
  }

  // 6.8 IPv4 Header Field, Protocol Number, Class Bits & CIDR Concept
  function tryIpv4HeaderField(c, ctx) {
    if (ctx.deck !== "JW2D10" && ctx.deck !== "W2D4" && !/\bipv4 header\b|\bip header\b/.test(ctx.qAndT)) return null;
    var q = (ctx.enQ + " " + ctx.topicL + " " + ctx.ansL).toLowerCase();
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
    var svg = svgOpen(L("IPv4 20-Byte 表頭欄位定位圖", "IPv4 20-Byte Header Field Map"), 216)
      + headerTitle(L("IPv4 封包表頭（20 Bytes）— 本題考點已亮綠框", "IPv4 Header (20 Bytes) — Tested Field Highlighted"), hi)
      + box(20, 40, 82, 30, "Ver (4b)", "", t("VER", "accent"), { hi: hi === "VER", fs: 9.8, rx: 6 })
      + box(106, 40, 82, 30, "IHL (4b)", "", t("IHL", "accent"), { hi: hi === "IHL", fs: 9.8, rx: 6 })
      + box(192, 40, 122, 30, "DSCP (6b)", "", t("DSCP", "purple"), { hi: hi === "DSCP", fs: 9.8, rx: 6 })
      + box(318, 40, 92, 30, "ECN (2b)", "", t("ECN", "purple"), { hi: hi === "ECN", fs: 9.8, rx: 6 })
      + box(414, 40, 206, 30, "Total Length (16b)", "", t("LEN"), { hi: hi === "LEN", fs: 9.8, rx: 6 })
      + box(20, 76, 290, 30, "Identification (16b)", "", t("ID"), { hi: hi === "ID", fs: 9.8, rx: 6 })
      + box(314, 76, 118, 30, "Flags (3b)", "0 | DF | MF", t("FLAGS", "amber"), { hi: hi === "FLAGS", fs: 9.6, rx: 6 })
      + box(436, 76, 184, 30, "Frag Offset (13b)", "", t("FRAG"), { hi: hi === "FRAG", fs: 9.6, rx: 6 })
      + box(20, 112, 178, 30, "TTL (8b)", L("每跳 −1", "-1 / hop"), t("TTL", "amber"), { hi: hi === "TTL", fs: 9.8, rx: 6 })
      + box(202, 112, 204, 30, "Protocol (8b)", "TCP=6 · UDP=17", t("PROTO", "purple"), { hi: hi === "PROTO", fs: 9.8, rx: 6 })
      + box(410, 112, 210, 30, "Header Checksum (16b)", "", t("CHK"), { hi: hi === "CHK", fs: 9.6, rx: 6 })
      + box(20, 148, 296, 28, "Source IP Address (32b)", "", t("SRC", "accent"), { hi: hi === "SRC", fs: 9.8, rx: 6 })
      + box(324, 148, 296, 28, "Destination IP Address (32b)", "", t("DST", "accent"), { hi: hi === "DST", fs: 9.8, rx: 6 })
      + footNote(L("最小 IPv4 表頭 20 Bytes（IHL=5 × 4B）；含 Options 最大 60 Bytes（IHL=15 × 4B）", "Min IPv4 header = 20B (IHL=5 × 4B); max with Options = 60B (IHL=15)"), 198) + "</svg>";

    return {
      id: "IPV4_HEADER_FIELD",
      badge: L("IPv4 表頭 · " + hi + " 欄位", "IPv4 Header · " + hi),
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: L("📦 IPv4 表頭亮燈欄位：" + hi, "📦 Highlighted IPv4 Header Field: " + hi) })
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
    var svg = svgOpen(L("IP 協定編號速查表", "IP Protocol Numbers"), 198)
      + headerTitle(L("IPv4 表頭 Protocol 欄位必背編號（指明上層協定）", "IPv4 Protocol Numbers (Upper-Layer Payload ID)"), hi ? (hi.p + " = " + hi.n) : "RFC 790");
    for (var i = 0; i < protos.length; i++) {
      var pr = protos[i];
      var isHi = hi && hi.p === pr.p;
      svg += box(20 + i * 122, 54, 112, 82, pr.n, pr.p, isHi ? "green" : "accent", { hi: isHi, fs: 22, sfs: 11.5 });
    }
    svg += footNote(L("收到封包後依此編號交給 ICMP(1)、TCP(6)、UDP(17)、EIGRP(88) 或 OSPF(89)", "Protocol # demultiplexes IP payloads to ICMP(1), TCP(6), UDP(17), EIGRP(88), OSPF(89)"), 174) + "</svg>";
    return {
      id: "IP_PROTO_NUM",
      badge: L("IP 協定編號", "IP Proto #") + (hi ? (" · " + hi.p + " = " + hi.n) : ""),
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: L("🔢 記住號碼 " + (hi ? (hi.n + " ↔ " + hi.p) : "") + "，別跟 TCP/UDP Port 搞混", "🔢 IP Protocol " + (hi ? (hi.n + " = " + hi.p) : "") + " (distinct from TCP/UDP ports)") })
    };
  }

  function tryIpv4ClassBits(c, ctx) {
    if (!/\bclass\s+[abcde]\b/.test(ctx.qAndT) || !/\b(binary|octet|bit|range|first|leading)\b/.test(ctx.qAndT)) return null;
    var classes = [
      { cls: "A", bits: "0xxxxxxx", rng: "1 – 126" },
      { cls: "B", bits: "10xxxxxx", rng: "128 – 191" },
      { cls: "C", bits: "110xxxxx", rng: "192 – 223" },
      { cls: "D", bits: "1110xxxx", rng: L("224–239 群播", "224–239 Mcast") },
      { cls: "E", bits: "1111xxxx", rng: L("240–255 保留", "240–255 Rsrvd") }
    ];
    var mC = (ctx.enQ + " " + ctx.ansL).match(/\bclass\s+([a-e])\b/i);
    var hi = mC ? mC[1].toUpperCase() : "";
    var svg = svgOpen(L("IPv4 Class A-E 前導位元圖解", "IPv4 Class A-E Leading Bits"), 204)
      + headerTitle(L("IPv4 Class A–E 規律：「0」每次往右移一格！", "IPv4 Class A–E: Leading '0' Shifts Right by 1"), hi ? ("Class " + hi) : "First Octet");
    for (var i = 0; i < classes.length; i++) {
      var cl = classes[i];
      var isHi = cl.cls === hi;
      svg += box(20 + i * 122, 48, 112, 86, "Class " + cl.cls, cl.bits, isHi ? "green" : "", { hi: isHi, fs: 13.5, sfs: 10.2 })
        + pill(20 + i * 122, 144, 112, cl.rng, isHi ? "green" : "accent");
    }
    svg += footNote(L("127.0.0.0/8（01111111）保留給本機迴路 Loopback 測試", "127.0.0.0/8 (01111111) is reserved for local loopback testing"), 188) + "</svg>";
    return {
      id: "IPV4_CLASS_BITS",
      badge: "IPv4 Class " + (hi || "A–E"),
      tab2Label: L("💡 白話比喻", "💡 Intuition"),
      svg: svg,
      tab2HTML: makeAnalogyHTML(
        L("👉 超好背規律：第一個 `0` 每次右移一格", "👉 Easy rule: shift the first `0` right by 1 bit"),
        L("A=`0`、B=`10`、C=`110`、D=`1110`、E=`1111`！記住即可現場推算十進位範圍。", "A=`0`, B=`10`, C=`110`, D=`1110`, E=`1111` — derive every decimal range on the spot."),
        coreBullets(c, 3)
      )
    };
  }

  function tryCidrConcept(c, ctx) {
    if (!(ctx.acronym && ctx.acronym.abbr === "CIDR") && !/\bclassless inter-domain\b/i.test(ctx.qAndT + " " + ctx.ansL)) return null;
    var svg = svgOpen(L("CIDR 無類別前綴概念圖", "CIDR Prefix Notation Diagram"), 206)
      + headerTitle(L("CIDR 無類別路由：打破 Class A/B/C 界線，用 /n 彈性切網路", "CIDR: Variable /n Prefix Replaces Rigid Classful Boundaries"), acrTag(ctx, "/n Prefix"))
      + box(22, 52, 186, 86, L("傳統 Classful", "Legacy Classful"), "A=/8 · B=/16 · C=/24", "red")
      + arrow(208, 95, 236, 95, "var(--green-solid)", "cvArrGreen")
      + box(238, 52, 198, 86, "CIDR (192.168.1.0/26)", L("前 26b 網路 ｜ 後 6b 主機", "26b Network | 6b Host"), "green", { hi: true })
      + arrow(436, 95, 464, 95, "var(--accent)", "cvArrBlue")
      + box(466, 52, 152, 86, L("VLSM + 路由彙總", "VLSM & Summarization"), L("大幅節省 IP 位址", "Saves IPv4 space"), "purple")
      + footNote(L("前綴 /26 = 遮罩 255.255.255.192（64 位址 / 62 可用主機）", "Example: /26 = 255.255.255.192 (64 total / 62 usable hosts)"), 184) + "</svg>";
    return {
      id: "CIDR_CONCEPT",
      badge: "CIDR · Prefix /n",
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("📏 CIDR：自由滑動網路／主機分界線", "📏 CIDR: Flexible /n Network-Host Boundary")) }),
      hideLinkBox: true
    };
  }

  // 6.9 Ethernet II 7-Field Frame & 48-Bit MAC Anatomy (D05 #1–25, D32 #6–7, Q4, Q51)
  function tryEthFrameFields(c, ctx) {
    if (ctx.deck === "JW9D56" || /\b802\.11\b|wi-fi|wireless|802\.1q|dot1q|tpid|pcp|\bdei\b|\bvid\b/i.test(ctx.qAndT)) return null;
    if (ctx.isStpDeck || ctx.isStpText || ctx.isOspfDeck) return null;
    var qt = ctx.qAndT + " " + ctx.ansL;
    var isDeck = (ctx.deck === "JW1D05" || ctx.deck === "W1D5");
    var isMacStruct = /\b(oui|burned-in|\bbia\b|uaa|laa|universally administered|locally administered|mac address structure|nic serial)\b/i.test(qt)
      || (ctx.acronym && /^(MAC|OUI|UAA|LAA|BIA)$/i.test(ctx.acronym.abbr));
    var isFrameField = isDeck || /\b(ethernet header|ethernet frame|ethernet trailer|preamble|\bsfd\b|start frame delimiter|\bfcs\b|frame check sequence|0x0800|0x86dd|type\/length)\b/i.test(qt);
    if (!isMacStruct && !isFrameField) return null;

    if (isMacStruct && !/\b(preamble|sfd|fcs|crc|type\/length|0x0800|0x86dd|26 bytes|header \+ trailer)\b/i.test(ctx.enQ.toLowerCase())) {
      var hiM = (ctx.acronym && /^(UAA|LAA|OUI)$/i.test(ctx.acronym.abbr)) ? ctx.acronym.abbr.toUpperCase()
        : (/\buaa\b|universally/.test(qt) ? "UAA" : (/\blaa\b|locally/.test(qt) ? "LAA" : (/\boui\b/.test(qt) ? "OUI" : "MAC")));
      var svgM = svgOpen(L("48-bit MAC 位址結構圖", "48-bit MAC Address Structure"), 212)
        + headerTitle(L("MAC 位址（48 bits = 6 Bytes）：前半廠商 OUI、後半序號", "48-bit MAC (6 Bytes): 24-bit OUI + 24-bit NIC Serial"), acrTag(ctx, "48 bits = 6B"))
        + box(24, 48, 286, 84, (hiM === "OUI" ? "★ " : "") + "OUI (24 bits / 3B)", L("硬體製造商代碼（含第 7 位 U/L）", "Vendor ID + U/L bit (#7)"), hiM === "OUI" || hiM === "MAC" ? "green" : "accent", { hi: hiM === "OUI" || hiM === "MAC", fs: 12.2, sfs: 9.4 })
        + box(330, 48, 286, 84, "NIC Serial (24 bits / 3B)", L("廠商出廠唯一流水序號", "Vendor-assigned unique ID"), hiM === "MAC" ? "green" : "purple", { hi: hiM === "MAC", fs: 12.2, sfs: 9.4 })
        + pill(24, 146, 286, L("U/L bit = 0 → UAA（全球唯一出廠碼）", "U/L bit = 0 -> UAA (Burned-in Global)"), hiM === "UAA" ? "green" : "accent")
        + pill(330, 146, 286, L("U/L bit = 1 → LAA（管理者自訂 MAC）", "U/L bit = 1 -> LAA (Locally Assigned)"), hiM === "LAA" ? "green" : "amber")
        + footNote(L("格式：12 位十六進位（如 00:1A:2B:3C:4D:5E 或 001A.2B3C.4D5E）", "12 hex digits (6 bytes) · e.g. 00:1A:2B:3C:4D:5E or 001A.2B3C.4D5E"), 192) + "</svg>";
      return {
        id: "ETH_FRAME_FIELDS",
        badge: "MAC · " + hiM,
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgM,
        tab2HTML: makeAnalogyHTML(
          acrFullBanner(ctx, L("🪪 出廠刻在網卡上的雙段身分證（OUI + 序號）", "🪪 Hardware ID Card: 24-bit Vendor OUI + 24-bit Serial")),
          L("前 3 Bytes 是廠商 **OUI**（第 7 位 U/L=0 為出廠全球唯一 **UAA**，1 為自訂 **LAA**），後 3 Bytes 是網卡序號。", "First 3 bytes = **OUI** (7th U/L bit: 0 = **UAA** burned-in, 1 = **LAA** local); last 3 bytes = unique NIC serial."),
          coreBullets(c, 3)
        ),
        hideLinkBox: true
      };
    }

    // Ethernet II 7-Field Frame Highlighter
    var eq = ctx.enQ.toLowerCase();
    var hiF = "ALL";
    if (/\bpreamble\b|10101010|synchronization/.test(eq + " " + ctx.ansL)) hiF = "PRE";
    else if (/\bsfd\b|start frame delimiter|10101011|end of the preamble/.test(eq + " " + ctx.ansL)) hiF = "SFD";
    else if (/\bdestination\b/.test(eq) && !/source.*type/.test(eq)) hiF = "DST";
    else if (/\bsource\b/.test(eq) && !/destination/.test(eq)) hiF = "SRC";
    else if (/\btype\/length\b|0x0800|0x86dd|1500|1536|ether ?type/.test(eq + " " + ctx.ansL)) hiF = "TYPE";
    else if (/\bfcs\b|frame check sequence|\bcrc\b|trailer/.test(eq + " " + ctx.ansL)) hiF = "FCS";
    else if (/26|header \+ trailer/.test(eq + " " + ctx.ansL)) hiF = "TOTAL";

    var fPill = {
      PRE: L("Preamble (7B)：7 個 10101010，讓接收端同步時脈", "Preamble (7B): 7 × 10101010 for receiver clock sync"),
      SFD: L("SFD = Start Frame Delimiter (1B)：10101011，宣告訊框正式開始", "SFD = Start Frame Delimiter (1B): 10101011 marks frame start"),
      DST: L("Dst MAC (6B = 48b)：接收端或下一個閘道的 Layer 2 位址", "Dst MAC (6B = 48b): next-hop or target Layer 2 address"),
      SRC: L("Src MAC (6B = 48b)：發送這段鏈路訊框的來源介面 MAC", "Src MAC (6B = 48b): sending interface MAC on this hop"),
      TYPE: L("Type/Length (2B)：≤1500 表長度｜≥1536 表協定（0x0800 IPv4 · 0x86DD IPv6）", "Type/Length (2B): <=1500 = Length | >=1536 = Type (0x0800 IPv4, 0x86DD IPv6)"),
      FCS: L("FCS = Frame Check Sequence (4B 唯一表尾)：CRC 偵錯（只偵錯不自動修復！）", "FCS = Frame Check Sequence (4B only trailer): CRC error detection (no correction)"),
      TOTAL: L("總額外開銷：標頭 22B (7+1+6+6+2) + 表尾 FCS 4B = 26 Bytes", "Overhead: Header 22B (7+1+6+6+2) + Trailer FCS 4B = 26 Bytes"),
      ALL: L("Ethernet II 結構：5 個表頭欄位 (22B) + Payload (46–1500B) + FCS 表尾 (4B)", "Ethernet II: 5 Header fields (22B) + Payload (46–1500B) + FCS Trailer (4B)")
    }[hiF];

    var svgE = svgOpen(L("Ethernet II 訊框 7 大欄位結構圖", "Ethernet II 7-Field Frame Anatomy"), 216)
      + headerTitle(L("Ethernet II 訊框解剖（Header 22B + Data + Trailer 4B）", "Ethernet II Frame Anatomy (Hdr 22B + Data + Trl 4B)"), acrTag(ctx, hiF === "ALL" ? "26B Overhead" : hiF))
      + box(18, 50, 78, 70, (hiF === "PRE" ? "★ " : "") + "Preamble", "7B", hiF === "PRE" || hiF === "TOTAL" ? "green" : "accent", { hi: hiF === "PRE", fs: 9.8, sfs: 8.8 })
      + box(100, 50, 56, 70, (hiF === "SFD" ? "★ " : "") + "SFD", "1B", hiF === "SFD" || hiF === "TOTAL" ? "green" : "purple", { hi: hiF === "SFD", fs: 9.8, sfs: 8.8 })
      + box(160, 50, 82, 70, (hiF === "DST" ? "★ " : "") + "Dst MAC", "6B", hiF === "DST" || hiF === "TOTAL" ? "green" : "", { hi: hiF === "DST", fs: 9.6, sfs: 8.8 })
      + box(246, 50, 82, 70, (hiF === "SRC" ? "★ " : "") + "Src MAC", "6B", hiF === "SRC" || hiF === "TOTAL" ? "green" : "", { hi: hiF === "SRC", fs: 9.6, sfs: 8.8 })
      + box(332, 50, 84, 70, (hiF === "TYPE" ? "★ " : "") + "Type/Len", "2B", hiF === "TYPE" || hiF === "TOTAL" ? "green" : "amber", { hi: hiF === "TYPE", fs: 9.4, sfs: 8.8 })
      + box(420, 50, 124, 70, "Payload (Data)", "46–1500B", "", { fs: 9.8, sfs: 8.8 })
      + box(548, 50, 74, 70, (hiF === "FCS" ? "★ " : "") + "FCS", "4B (Trl)", hiF === "FCS" || hiF === "TOTAL" ? "green" : "red", { hi: hiF === "FCS", fs: 10.2, sfs: 8.4 })
      + pill(18, 136, 604, fPill, hiF === "ALL" ? "accent" : "green", false)
      + footNote(L("最小整張訊框 64B（不含 Preamble/SFD）；最大 1518B（加 802.1Q Tag 後為 1522B）", "Min frame 64B (excl. Pre/SFD); max 1518B (1522B with 802.1Q tag)"), 194) + "</svg>";

    return {
      id: "ETH_FRAME_FIELDS",
      badge: "Ethernet II · " + (hiF === "ALL" ? "Frame" : hiF),
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svgE,
      tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("📦 Ethernet II 訊框欄位：" + hiF, "📦 Ethernet II Frame Field: " + hiF)) }),
      hideLinkBox: true
    };
  }

  // 6.10 Duplex, CSMA/CD vs CSMA/CA & `show interfaces` Error Counters (D09, D55 #3–5, W2D3)
  function tryDuplexCsmaErrors(c, ctx) {
    if (ctx.isStpDeck || ctx.isStpText) return null;
    var qt = ctx.qAndT + " " + ctx.ansL;
    var isErr = /\b(runts|giants|crc|input errors|late collision|frame error)\b/i.test(ctx.enQ + " " + ctx.ansL)
      && (ctx.deck === "JW2D09" || ctx.deck === "W2D3" || /show interfaces|error counter|crc|runts|giants|late collision/.test(qt));
    if (isErr) {
      var errs = [
        { k: "runts", t: "Runts", s: "< 64 Bytes" },
        { k: "giants", t: "Giants", s: "> 1518 Bytes" },
        { k: "crc", t: "CRC", s: L("FCS 檢查失敗", "Failed FCS") },
        { k: "frame", t: "Frame", s: L("非法格式", "Bad Format") },
        { k: "input errors", t: "Input Errors", s: L("總錯誤計數", "Total Errors") }
      ];
      var hiE = errs.find(function (e) { return new RegExp("\\b" + e.k + "\\b", "i").test(ctx.ansL); })
        || errs.find(function (e) { return new RegExp("\\b" + e.k + "\\b", "i").test(ctx.enQ); });
      var svgEr = svgOpen(L("show interfaces 錯誤計數器圖解", "show interfaces Error Counters"), 206)
        + headerTitle(L("show interfaces 五大輸入錯誤計數器", "show interfaces Input Error Counters"), hiE ? hiE.t : "Errors");
      for (var i = 0; i < errs.length; i++) {
        var er = errs[i];
        var eHi = hiE && hiE.k === er.k;
        svgEr += box(20 + i * 122, 54, 112, 84, (eHi ? "★ " : "") + er.t, er.s, eHi ? "green" : "amber", { hi: eHi, fs: 11.2, sfs: 9.0, subMono: false });
      }
      svgEr += footNote(L("雙工不匹配常見：Half 端看到 Late Collisions，Full 端看到 FCS / CRC Errors", "Duplex mismatch: Late Collisions on Half side, CRC/FCS errors on Full side"), 180) + "</svg>";
      return {
        id: "DUPLEX_CSMA_ERRORS",
        badge: L("介面錯誤 · ", "Error Counter · ") + (hiE ? hiE.t : "show int"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgEr,
        tab2HTML: buildCardPlainHTML(c, { head: L("🩺 show interfaces 錯誤計數器定位", "🩺 Diagnosing `show interfaces` Error Counters") }),
        hideLinkBox: true
      };
    }

    if (ctx.deck !== "JW2D09" && ctx.deck !== "W2D3" && !/\b(csma\/cd|csma\/ca|half[- ]duplex|full[- ]duplex|duplex mismatch)\b/i.test(qt)) return null;
    if (/speed 100|duplex full|interface range|administratively down/.test(ctx.enQ.toLowerCase()) && ctx.deck === "JW2D09" && !/csma|hub|simultaneous|cannot send/.test(qt)) return null;

    var isCa = /csma\/ca|wireless|wi-fi/.test(qt);
    var isFull = /\bfull[- ]duplex\b|at the same time|simultaneous/.test(qt) && !isCa;
    var isCd = /csma\/cd|\bhalf[- ]duplex\b|\bhub\b/.test(qt) && !isCa;
    var svgDx = svgOpen(L("雙工模式與 CSMA/CD vs CSMA/CA 對照圖", "Duplex & CSMA/CD vs CSMA/CA"), 208)
      + headerTitle(L("雙工與碰撞處理：Hub (Half · CD) vs Switch (Full) vs Wi-Fi (Half · CA)", "Duplex & Media Access: CSMA/CD vs Full-Duplex vs CSMA/CA"), acrTag(ctx, "L1/L2"))
      + box(20, 52, 190, 92, "Hub · Half-Duplex", "CSMA/CD (Detect)", isCd ? "green" : "amber", { hi: isCd, fs: 11.4, sfs: 9.2 })
      + box(225, 52, 190, 92, "Switch · Full-Duplex", L("可同時收發 · 無碰撞", "Tx+Rx Together · No Coll"), isFull ? "green" : "accent", { hi: isFull, fs: 11.4, sfs: 9.2 })
      + box(430, 52, 190, 92, "Wi-Fi · Half-Duplex", "CSMA/CA (Avoid)", isCa ? "green" : "purple", { hi: isCa, fs: 11.4, sfs: 9.2 })
      + footNote(L("Hub 全部共享 1 個碰撞域；Switch 每埠獨立碰撞域（Full-Duplex 免用 CSMA/CD）", "Hub shares 1 collision domain; Switch gives 1 per port (no CSMA/CD needed)"), 184) + "</svg>";
    return {
      id: "DUPLEX_CSMA_ERRORS",
      badge: isCa ? "CSMA/CA · Wi-Fi" : (isFull ? "Full-Duplex" : "Half-Duplex · CSMA/CD"),
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svgDx,
      tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("↔️ 單向輪流（Half）vs 雙向同時（Full）", "↔️ Take Turns (Half) vs Simultaneous Tx/Rx (Full)")) }),
      hideLinkBox: true
    };
  }

  // 6.11 Physical Copper & Fiber Media (D02 #9–24, Q800)
  function tryEthernetMediaStandards(c, ctx) {
    if (ctx.isStpDeck || ctx.isStpText) return null;
    var qt = ctx.qAndT + " " + ctx.ansL;
    // Fiber / GBIC / SFP / Patch cables
    if (/\b(single-mode|multimode|1000base-sx|1000base-lx|gbic|\bsfp\b|straight-through|crossover|rollover|auto-mdix|fiber)\b/i.test(qt) && !/\b(poe|watt)\b/.test(ctx.enQ.toLowerCase())) {
      var svgCB = svgOpen(L("線材與光纖規格比較圖", "Copper & Fiber Media Specs"), 204)
        + headerTitle(L("實體層線材：銅線 (100m) · 多模 MMF (LED 短距) · 單模 SMF (雷射遠距)", "Physical Media: Copper (100m) / MMF (LED) / SMF (Laser)"), "Layer 1")
        + box(22, 54, 186, 88, L("銅線 UTP/STP", "Copper UTP/STP"), L("最長 100m · Auto-MDIX", "Max 100m · Auto-MDIX"), "amber")
        + box(227, 54, 186, 88, L("MMF 多模光纖", "MMF Multimode"), "LED · 1000BASE-SX · SC/LC", /mmf|multimode|sx|gbic|sfp/.test(qt) ? "green" : "accent", { hi: /mmf|multimode|sx|gbic|sfp/.test(qt) })
        + box(432, 54, 186, 88, L("SMF 單模光纖", "SMF Single-Mode"), "Laser · 1000BASE-LX · Long", /smf|single-mode|lx/.test(qt) ? "green" : "purple", { hi: /smf|single-mode|lx/.test(qt) })
        + footNote(L("GBIC 搭 SC 接頭、SFP 搭 LC 接頭｜Auto-MDIX 會自動偵測免分跳線", "GBIC = SC connector; SFP = LC connector | Auto-MDIX auto-senses pinouts"), 180) + "</svg>";
      return {
        id: "CABLE_FIBER_SPEC",
        badge: L("實體層 · 線材光纖", "Media · Copper & Fiber"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCB,
        tab2HTML: buildCardPlainHTML(c, { head: L("🔦 分辨銅線、MMF 多模與 SMF 單模光纖", "🔦 Copper vs MMF vs SMF") }),
        hideLinkBox: true
      };
    }

    // Copper IEEE 802.3i / u / ab / an + UTP (D02 #1–24)
    if (/\b(utp|unshielded twisted|rj45|802\.3i|802\.3u|802\.3ab|802\.3an|10base-t|100base-t|1000base-t|10gbase-t)\b/i.test(qt)) {
      var stds = [
        { k: "802.3i", sp: "10M · 10BASE-T", sub: L("802.3i · 2 對線", "802.3i · 2 pairs"), re: /802\.3i|10base-t/ },
        { k: "802.3u", sp: "100M · 100BASE-TX", sub: L("802.3u · 2 對線", "802.3u · 2 pairs"), re: /802\.3u|100base-t/ },
        { k: "802.3ab", sp: "1G · 1000BASE-T", sub: L("802.3ab · 4 對線", "802.3ab · 4 pairs"), re: /802\.3ab|1000base-t/ },
        { k: "802.3an", sp: "10G · 10GBASE-T", sub: L("802.3an · 4 對線", "802.3an · 4 pairs"), re: /802\.3an|10gbase-t/ }
      ];
      var svgUT = svgOpen(L("UTP 乙太網路 IEEE 802.3 標準圖", "UTP IEEE 802.3 Copper Standards"), 208)
        + headerTitle(L("雙絞線 UTP 乙太標準：對絞抗 EMI 干擾 · 最長 100m · RJ45 (8 針)", "UTP Copper Standards: Twisted vs EMI · Max 100m · RJ45 (8-pin)"), acrTag(ctx, "IEEE 802.3"));
      for (var i = 0; i < stds.length; i++) {
        var st = stds[i];
        var sHi = st.re.test(qt);
        svgUT += box(22 + i * 151, 52, 138, 86, st.sp.split(" · ")[0], st.sub, sHi ? "green" : "accent", { hi: sHi, fs: 14.5, sfs: 9.0, subMono: false });
      }
      svgUT += footNote(L("記憶法：10M/100M 只用 2 對線 (4 芯)；1G/10G 全用 4 對線 (8 芯) · 最長 100 公尺", "10M/100M use 2 pairs (4 wires); 1G/10G use all 4 pairs (8 wires) · 100m max"), 184) + "</svg>";
      return {
        id: "ETHERNET_STANDARDS",
        badge: ctx.acronym ? "UTP · 802.3" : "IEEE 802.3 · UTP",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgUT,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔌 UTP 銅纜速率標準與雙絞抗干擾原理", "🔌 UTP Copper Speeds & EMI Protection")) }),
        hideLinkBox: true
      };
    }

    return null;
  }

  // 6.12 IPv6 Micro Visuals (NDP/SLAAC/DAD, Multicast, EUI-64, Prefix Scopes, Compression)
  function tryIpv6MicroVisual(c, ctx) {
    if (!/^JW5D3[123]$|^W7D[123]$/.test(ctx.deck) && !/\b(ipv6|ndp|slaac|\bdad\b|eui-64|\beui\b|fe80|ff02|fc00|fd00|2001:)\b/i.test(ctx.qAndT)) return null;
    var q = (ctx.enQ + " " + ctx.ansL + " " + ctx.topicL).toLowerCase();

    // 1) NDP / SLAAC / DAD (D33 #10, #28, #31)
    if (/\b(ndp|slaac|\bdad\b|neighbor discovery|duplicate address|icmpv6 type|133|134|135|136)\b/.test(q)) {
      var isSl = /slaac|dad|stateless|duplicate/.test(q);
      if (isSl) {
        var hiSD = (ctx.acronym && ctx.acronym.abbr.toUpperCase() === "DAD") || /\bdad\b|duplicate/.test(q) ? "DAD" : "SLAAC";
        var svgSL = svgOpen(L("IPv6 SLAAC 與 DAD 自動設定流程圖", "IPv6 SLAAC & DAD Flow"), 208)
          + headerTitle(L("IPv6 免 DHCP 自動拿位址：RS → RA → SLAAC 自配 → DAD 撞號檢查", "IPv6 Auto-Config: RS -> RA -> SLAAC -> DAD Check"), acrTag(ctx, hiSD))
          + box(18, 56, 134, 72, "1. RS (133)", L("主機問路由器前綴", "Find router prefix"), "accent")
          + arrow(152, 92, 174, 92, "var(--accent)", "cvArrBlue")
          + box(176, 56, 138, 72, "2. RA (134)", L("回傳 /64 前綴", "Sends /64 prefix"), "purple")
          + arrow(314, 92, 336, 92, "var(--accent)", "cvArrBlue")
          + box(338, 56, 138, 72, (hiSD === "SLAAC" ? "★ " : "") + "3. SLAAC", L("前綴 + EUI-64/隨機", "Prefix + Interface ID"), hiSD === "SLAAC" ? "green" : "accent", { hi: hiSD === "SLAAC" })
          + arrow(476, 92, 498, 92, "var(--green-solid)", "cvArrGreen")
          + box(500, 56, 122, 72, (hiSD === "DAD" ? "★ " : "") + "4. DAD", L("發 NS(135) 驗唯一", "NS(135) check"), hiSD === "DAD" ? "green" : "amber", { hi: hiSD === "DAD" })
          + footNote(L("DAD 若沒人回 NA(136) 代表沒撞號，才正式啟用該 IPv6 位址！", "If no NA(136) replies, the address is unique and becomes valid"), 184) + "</svg>";
        return {
          id: "IPV6_NDP_TYPES",
          badge: "IPv6 · " + hiSD,
          tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
          svg: svgSL,
          tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("⚙️ SLAAC 自動配 IP ＋ DAD 撞號檢查", "⚙️ SLAAC Auto-Config + DAD Check")) })
        };
      }
      var types = [
        { num: "133", code: "RS", desc: "Router Solicitation" },
        { num: "134", code: "RA", desc: "Router Advertisement" },
        { num: "135", code: "NS", desc: "Neighbor Solicitation" },
        { num: "136", code: "NA", desc: "Neighbor Advertisement" }
      ];
      var hiN = types.find(function (t) { return new RegExp("\\b" + t.num + "\\b|\\b" + t.code.toLowerCase() + "\\b").test(q); });
      var svgN = svgOpen(L("IPv6 NDP ICMPv6 Type 對照圖", "IPv6 NDP ICMPv6 Types"), 206)
        + headerTitle(L("IPv6 NDP（鄰居探索）四大 ICMPv6 Type 編號", "IPv6 NDP ICMPv6 Types (133–136)"), acrTag(ctx, hiN ? (hiN.code + " = Type " + hiN.num) : "133–136"));
      for (var i = 0; i < types.length; i++) {
        var tp = types[i];
        var isHi = hiN && hiN.num === tp.num;
        svgN += box(22 + i * 151, isHi ? 46 : 58, 138, isHi ? 92 : 80, "Type " + tp.num, tp.code + " · " + tp.desc.split(" ")[1], isHi ? "green" : "accent", { hi: isHi, fs: 13.8, sfs: 9.6, subMono: false });
      }
      svgN += footNote(L("RS(133) 問路由器 → RA(134) 回前綴｜NS(135) 問 MAC（取代 ARP）→ NA(136) 回覆", "RS(133) asks router -> RA(134) replies | NS(135) replaces ARP -> NA(136)"), 184) + "</svg>";
      return {
        id: "IPV6_NDP_TYPES",
        badge: "IPv6 NDP" + (hiN ? (" · Type " + hiN.num + " " + hiN.code) : ""),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgN,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("📡 必背成對編號：RS 133 ↔ RA 134｜NS 135 ↔ NA 136", "📡 Pair Up: RS 133 <-> RA 134 | NS 135 <-> NA 136")) })
      };
    }

    // 2) IPv6 Multicast
    if (/ff02::|multicast group/.test(q)) {
      var grps = [
        { a: "FF02::1", d: L("所有節點 All Nodes", "All Nodes") },
        { a: "FF02::2", d: L("所有路由器 All Routers", "All Routers") },
        { a: "FF02::5 / ::6", d: "OSPFv3 / DR" },
        { a: "FF02::1:2", d: L("DHCPv6 伺服器/中繼", "DHCPv6 Srv/Relay") }
      ];
      var probe = q + " " + ctx.coreL;
      var svgM = svgOpen(L("IPv6 常用鏈路本地群播位址圖", "IPv6 Well-Known Multicast Groups"), 208)
        + headerTitle(L("IPv6 Multicast 群播群組（無廣播，改用 FF02::）", "IPv6 Multicast Groups (No Broadcast; Uses FF02::)"), "Link-Local");
      for (var gi = 0; gi < grps.length; gi++) {
        var g = grps[gi];
        var gHi = probe.indexOf(g.a.toLowerCase().split(" ")[0]) !== -1;
        svgM += box(22 + gi * 151, 52, 138, 86, g.a, g.d, gHi ? "green" : "purple", { hi: gHi, fs: 12.2, sfs: 9.0, subMono: false });
      }
      svgM += footNote(L("啟用 IPv6 路由器介面會自動加入 FF02::1、FF02::2 與 Solicited-Node 群組", "IPv6 router interfaces join FF02::1, FF02::2 & Solicited-Node automatically"), 180) + "</svg>";
      return {
        id: "IPV6_MULTICAST",
        badge: L("IPv6 · 群播 FF02::", "IPv6 · Multicast FF02::"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgM,
        tab2HTML: buildCardPlainHTML(c, { head: L("📢 IPv6 群播速查（FF02::1 節點 / ::2 路由器）", "📢 IPv6 Multicast (FF02::1 Nodes / ::2 Routers)") })
      };
    }

    // 3) EUI-64 (also D32 #1 EUI)
    if (/eui-64|fffe|7th bit|\beui\b/.test(q)) {
      var svgE = svgOpen(L("IPv6 EUI-64 三步驟計算圖", "IPv6 EUI-64 3-Step Expansion"), 204)
        + headerTitle(L("EUI-64：將 48-bit MAC 擴充為 64-bit Interface ID", "EUI-64: Expand 48-bit MAC to 64-bit Interface ID"), acrTag(ctx, "3 Steps"))
        + box(22, 54, 178, 72, L("① 48-bit MAC 切半", "1. Split 48-bit MAC"), L("前 24b ｜ 後 24b", "Left 24b | Right 24b"), "accent")
        + arrow(200, 90, 228, 90, "var(--accent)", "cvArrBlue")
        + box(230, 54, 180, 72, L("② 正中間插入 FFFE", "2. Insert FFFE"), L("變 64 bits", "Now 64 bits"), "purple", { hi: true })
        + arrow(410, 90, 438, 90, "var(--green-solid)", "cvArrGreen")
        + box(440, 54, 178, 72, L("③ 反轉第 7 個 bit", "3. Flip 7th (U/L) bit"), L("U/L 位元 0 ↔ 1", "0 <-> 1"), "green", { hi: true })
        + footNote(L("口訣：切一半 → 塞 FFFE → 第 7 位反轉（0x02 ⇄ 0x00）", "Rule: Split -> Insert FFFE -> Flip 7th bit (0x02 <-> 0x00)"), 178) + "</svg>";
      return {
        id: "IPV6_EUI64",
        badge: L("IPv6 · EUI-64 算法", "IPv6 · EUI-64"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgE,
        tab2HTML: makeAnalogyHTML(
          acrFullBanner(ctx, L("✂️ 切一半、塞 FFFE、第 7 格開關反撥", "✂️ Split, Insert FFFE, Flip 7th Bit")),
          L("MAC 只有 48 bits，Interface ID 要 64 bits，正中間塞 `FFFE` 剛好補 16 bits，再把左起第 7 bit 反轉即完成。", "Insert `FFFE` in the middle of the 48-bit MAC to hit 64 bits, then invert the 7th (U/L) bit."),
          coreBullets(c, 3)
        )
      };
    }

    // 4) IPv6 Prefix Scopes
    if (/2000::\/3|fc00::\/7|fd00::\/8|fe80::\/10|link-local|unique local|global unicast/.test(q)) {
      var prefs = [
        { p: "2000::/3", d: L("Global Unicast 公網", "Global Unicast"), re: /2000::|global unicast/ },
        { p: "FC00::/7", d: L("Unique Local 私有", "Unique Local (ULA)"), re: /fc00::|fd00::|unique local|\bula\b/ },
        { p: "FE80::/10", d: L("Link-Local 同鏈路", "Link-Local"), re: /fe80::|link-local/ },
        { p: "FF00::/8", d: L("Multicast 群播", "Multicast"), re: /ff00::|multicast/ }
      ];
      var svgPr = svgOpen(L("IPv6 位址前綴範圍圖", "IPv6 Prefix Scopes"), 204)
        + headerTitle(L("IPv6 四大前綴範圍分類（128 bits = 8 組 16 進位）", "IPv6 Prefix Scopes (128 bits = 8 Hextets)"), "Prefix Scope");
      for (var pi = 0; pi < prefs.length; pi++) {
        var pf = prefs[pi];
        var pHi = pf.re.test(q);
        svgPr += box(22 + pi * 151, 52, 138, 86, pf.p, pf.d, pHi ? "green" : "accent", { hi: pHi, fs: 13.5, sfs: 9.0, subMono: false });
      }
      svgPr += footNote(L("所有啟用 IPv6 的介面都會自動生成 FE80:: Link-Local（不可跨路由器）", "Every IPv6 interface auto-generates FE80:: Link-Local (non-routable)"), 178) + "</svg>";
      return {
        id: "IPV6_PREFIX_SCOPE",
        badge: L("IPv6 · 位址前綴範圍", "IPv6 · Prefix Scopes"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgPr,
        tab2HTML: buildCardPlainHTML(c, { head: L("🌐 IPv6 前綴範圍與使用場景", "🌐 IPv6 Prefix Scopes & Use Cases") })
      };
    }

    // 5) IPv6 Address Compression 2-Rule Diagram
    if (/\b(abbreviat|compress|shorten|leading zero|double colon|consecutive.*zero|omit.*zero)/i.test(q)) {
      var sample = extractIpv6Sample(c);
      var hex = expandIpv6(sample) || ["2001", "0db8", "0000", "0000", "0000", "00a0", "0000", "0001"];
      var res = compressIpv6Hextets(hex);
      var svgCP = svgOpen(L("IPv6 位址縮寫雙規則圖解", "IPv6 Compression 2 Rules"), 210)
        + headerTitle(L("IPv6 縮寫鐵律：① 去前導 0  ② 最長連續 :0: 縮為 ::（僅限 1 次）", "IPv6 Compression: (1) Drop Leading 0s  (2) Collapse Longest :0: (:: once)"), "128 bits")
        + box(22, 44, 596, 36, hex.join(":").toUpperCase(), "", "accent", { mono: true, fs: 11.2, rx: 8 })
        + pill(190, 88, 260, L("↓ 規則 ① 去掉每組開頭的 0", "↓ Rule 1: Drop leading 0s"), "purple")
        + box(22, 118, 596, 30, res.stripped.toUpperCase(), "", "amber", { mono: true, fs: 11.0, rx: 7 })
        + pill(190, 155, 260, L("↓ 規則 ② 最長全零組縮為 ::", "↓ Rule 2: Collapse longest zeros to ::"), "green")
        + footNote(L("結果：", "Result: ") + res.compressed + L("（下方互動實驗可逐步點擊體驗）", " — step through interactively below"), 195) + "</svg>";
      return {
        id: "IPV6_COMPRESS",
        badge: L("IPv6 · 位址縮寫雙規則", "IPv6 · Compression"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCP,
        tab2HTML: buildCardPlainHTML(c, { head: L("✂️ 兩條規則：去前導 0 ＋ :: 只用一次", "✂️ 2 Rules: Drop Leading 0s + Single ::") }),
        hideLinkBox: true
      };
    }

    return null;
  }

  // 6.13 5 Surgical Wireless Visualizers (Replaces coarse 193-card WLAN_VISUAL!)
  function tryWirelessMicroVisual(c, ctx) {
    var isWDeck = /^(JW9D5[5-8]|W10D[23])$/.test(ctx.deck);
    var qt = ctx.qAndT;
    var ans = ctx.ansL;
    var probe = qt + " " + ans;
    // Skip pure SI frequency unit acronyms (Hz, kHz, MHz, GHz, THz)
    if (ctx.acronym && /^(HZ|KHZ|MHZ|GHZ|THZ)$/i.test(ctx.acronym.abbr)) return null;
    if (/\baaa override\b/.test(qt)) return null;
    if (!isWDeck && !/\b(802\.11|wi-?fi|wlan|wlc|capwap|lwapp|ssid|bssid|ibss|\bbss\b|\bbsa\b|\bess\b|mbss|wpa2?|wpa3?|wep|tkip|ccmp|gcmp|eap|leap|peap|flexconnect|split-mac|autonomous ap|lightweight ap|non-overlapping|2\.4\s*ghz|5\s*ghz|beacon|probe request|supplicant|authenticator)\b/i.test(probe)) {
      return null;
    }

    // 1) WLAN_SECURITY_EAP (802.1X / EAP / WEP / WPA / WPA2 / WPA3 / TKIP / CCMP / GCMP / MIC / SAE)
    if (/\b(802\.1x|supplicant|authenticator|authentication server|eap|leap|peap|eap-fast|eap-tls|ms-chap|\bpac\b|wep|wpa|wpa2|wpa3|tkip|ccmp|gcmp|sae|rc4|mic|cbc-mac|gmac|pmf|group key|open authentication|preshared|psk|ascii.*hex)\b/i.test(probe)) {
      var isEap = /\b(802\.1x|supplicant|authenticator|authentication server|eap|leap|peap|eap-fast|eap-tls|ms-chap|\bpac\b)\b/i.test(probe) && !/\b(wpa2|wpa3|tkip|ccmp|gcmp|sae|wep)\b/i.test(qt);
      if (isEap) {
        var hiEnt = /\bsupplicant\b/.test(probe) ? "SUP" : (/\bauthenticator\b/.test(probe) ? "AUT" : (/authentication server|\bas\b.*cert/.test(probe) ? "AS" : ""));
        var hiEap = /eap-tls/.test(probe) ? "TLS" : (/eap-fast|\bpac\b/.test(probe) ? "FAST" : (/\bpeap\b|ms-chap/.test(probe) ? "PEAP" : (/\bleap\b/.test(probe) ? "LEAP" : "")));
        var svgEA = svgOpen(L("802.1X 與 EAP 無線認證架構圖", "802.1X & EAP Architecture"), 216)
          + headerTitle(L("802.1X / EAP 三角色 ＋ 四大認證方法比較", "802.1X / EAP Roles + 4 Authentication Methods"), acrTag(ctx, hiEap || hiEnt || "802.1X"))
          + box(22, 46, 174, 62, (hiEnt === "SUP" ? "★ " : "") + "Supplicant", L("終端用戶端 (Laptop/Phone)", "Client Device"), hiEnt === "SUP" ? "green" : "accent", { hi: hiEnt === "SUP", fs: 11.4, sfs: 8.8 })
          + arrow(196, 77, 232, 77, "var(--accent)", "cvArrBlue", true)
          + box(234, 46, 174, 62, (hiEnt === "AUT" ? "★ " : "") + "Authenticator", L("AP / WLC / Switch", "AP / WLC / Switch"), hiEnt === "AUT" ? "green" : "purple", { hi: hiEnt === "AUT", fs: 11.4, sfs: 8.8 })
          + arrow(408, 77, 444, 77, "var(--green-solid)", "cvArrGreen", true)
          + box(446, 46, 172, 62, (hiEnt === "AS" ? "★ " : "") + "Auth Server (AS)", "RADIUS / ISE", hiEnt === "AS" ? "green" : "amber", { hi: hiEnt === "AS", fs: 11.4, sfs: 8.8 })
          + box(22, 126, 142, 48, "LEAP", L("舊 Cisco 動態 WEP", "Legacy Dynamic WEP"), hiEap === "LEAP" ? "green" : "red", { hi: hiEap === "LEAP", fs: 10.6, sfs: 8.6 })
          + box(174, 126, 142, 48, "EAP-FAST", L("PAC 憑證 + TLS 隧道", "PAC + TLS Tunnel"), hiEap === "FAST" ? "green" : "accent", { hi: hiEap === "FAST", fs: 10.6, sfs: 8.6 })
          + box(326, 126, 142, 48, "PEAP", L("僅 AS 需憑證 + MS-CHAP", "AS Cert Only"), hiEap === "PEAP" ? "green" : "purple", { hi: hiEap === "PEAP", fs: 10.6, sfs: 8.6 })
          + box(478, 126, 140, 48, "EAP-TLS", L("AS + 用戶端雙向憑證", "Mutual Certs (Strongest)"), hiEap === "TLS" ? "green" : "", { hi: hiEap === "TLS", fs: 10.6, sfs: 8.6 })
          + footNote(L("憑證比較：PEAP 只有 AS 要憑證｜EAP-TLS 雙方都要憑證（最安全）｜EAP-FAST 改用 PAC", "Certs: PEAP = AS only | EAP-TLS = AS & Supplicant | EAP-FAST = PAC"), 196) + "</svg>";
        return {
          id: "WLAN_SECURITY_EAP",
          badge: "802.1X / EAP" + (hiEap ? (" · " + hiEap) : (hiEnt ? (" · " + hiEnt) : "")),
          tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
          svg: svgEA,
          tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔐 802.1X 三角色與 EAP 憑證差異", "🔐 802.1X Roles & EAP Certificate Requirements")) }),
          hideLinkBox: true
        };
      }

      var hiW = /wep|rc4/.test(probe) ? "WEP"
        : (/\btkip\b/.test(probe) ? "WPA"
        : (/wpa3|gcmp|gmac|sae|pmf/.test(probe) ? "WPA3"
        : (/wpa2|ccmp|cbc-mac|aes/.test(probe) ? "WPA2" : "")));
      var svgWS = svgOpen(L("Wi-Fi 加密與完整性演進圖", "Wi-Fi Security Evolution"), 210)
        + headerTitle(L("Wi-Fi 安全標準演進：WEP → WPA → WPA2 → WPA3", "Wi-Fi Encryption: WEP -> WPA -> WPA2 -> WPA3"), acrTag(ctx, hiW || "802.11i"))
        + box(20, 50, 142, 92, (hiW === "WEP" ? "★ " : "") + "WEP", L("RC4 (40/104b)\n已破解淘汰", "RC4 · Broken"), hiW === "WEP" ? "green" : "red", { hi: hiW === "WEP", fs: 12.6, sfs: 8.8 })
        + box(172, 50, 142, 92, (hiW === "WPA" ? "★ " : "") + "WPA", L("TKIP + MIC\n過渡標準", "TKIP + MIC"), hiW === "WPA" ? "green" : "amber", { hi: hiW === "WPA", fs: 12.6, sfs: 8.8 })
        + box(324, 50, 146, 92, (hiW === "WPA2" ? "★ " : "") + "WPA2", "AES-CCMP (CBC-MAC)", hiW === "WPA2" ? "green" : "accent", { hi: hiW === "WPA2", fs: 12.6, sfs: 8.6 })
        + box(480, 50, 140, 92, (hiW === "WPA3" ? "★ " : "") + "WPA3", "AES-GCMP · SAE · PMF", hiW === "WPA3" ? "green" : "purple", { hi: hiW === "WPA3", fs: 12.6, sfs: 8.6 })
        + pill(20, 154, 600, L("CCMP / GCMP = 同時包辦機密性加密 + MIC 完整性防竄改｜WPA3 用 SAE 取代 PSK", "CCMP / GCMP combine encryption + MIC integrity | WPA3 replaces PSK with SAE"), hiW ? "green" : "accent")
        + footNote(L("WPA2 PSK 密碼長度支援 8–63 ASCII 字元（或 64 碼 Hex）", "WPA2 PSK accepts 8–63 ASCII characters (or 64 hex digits)"), 195) + "</svg>";
      return {
        id: "WLAN_SECURITY_EAP",
        badge: "Wi-Fi Sec · " + (hiW || "802.11i"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgWS,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🛡️ 無線加密套件與 MIC 防竄改演進", "🛡️ Wi-Fi Encryption & Integrity Evolution")) }),
        hideLinkBox: true
      };
    }

    // 2) WLAN_FRAMES (802.11 Frame header lengths & Mgmt/Control/Data messages)
    if ((/\b802\.11\b/.test(qt) && /\b(frame|message type|connection state|scanning)\b/i.test(qt))
        || (ctx.deck === "JW9D56" && /\b(frame control|duration|address 1|sequence control|qos control|ht control|\bfcs\b|beacon|probe|authentication|association|\brts\b|\bcts\b|\back\b|management|control|data)\b/i.test(probe))) {
      var isLen = /length|bytes?|frame control|duration|address 1|sequence control|qos control|ht control|\bfcs\b/i.test(qt) && !/message type|active|passive/.test(qt);
      if (isLen) {
        var flds = [
          { k: "frame control", l: "FC", b: "2B" },
          { k: "duration", l: "Dur/ID", b: "2B" },
          { k: "address", l: "Addr 1–4", b: "6B ea" },
          { k: "sequence control", l: "Seq", b: "2B" },
          { k: "qos control", l: "QoS", b: "2B" },
          { k: "ht control", l: "HT", b: "4B" },
          { k: "fcs", l: "FCS", b: "4B" }
        ];
        var hiWF = flds.find(function (f) { return qt.indexOf(f.k) !== -1; });
        var svgFL = svgOpen(L("802.11 無線訊框表頭長度圖", "802.11 Frame Header Lengths"), 206)
          + headerTitle(L("IEEE 802.11 無線訊框欄位長度（最多含 4 組 6B MAC 位址）", "802.11 Frame Header Fields (Up to Four 6B MACs)"), hiWF ? (hiWF.l + " = " + hiWF.b) : "802.11");
        for (var fi = 0; fi < flds.length; fi++) {
          var fl = flds[fi];
          var isHiF = hiWF && hiWF.k === fl.k;
          svgFL += box(18 + fi * 87, 56, 80, 74, (isHiF ? "★ " : "") + fl.l, fl.b, isHiF ? "green" : "accent", { hi: isHiF, fs: 10.6, sfs: 10.2 });
        }
        svgFL += footNote(L("記憶法：FC/Dur/Seq/QoS 都是 2B｜HT/FCS 是 4B｜每個 Address 都是 6B", "Easy: FC/Dur/Seq/QoS = 2B | HT/FCS = 4B | Each Address = 6B"), 180) + "</svg>";
        return {
          id: "WLAN_FRAMES",
          badge: "802.11 Frame" + (hiWF ? (" · " + hiWF.l + " " + hiWF.b) : ""),
          tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
          svg: svgFL,
          tab2HTML: buildCardPlainHTML(c, { head: L("📐 802.11 訊框表頭欄位長度", "📐 802.11 Frame Header Field Sizes") }),
          hideLinkBox: true
        };
      }

      var hiType = /\bcontrol\b|\brts\b|\bcts\b|\back\b/.test(probe) && !/beacon|probe|associat/.test(qt) ? "CTRL"
        : (/\bdata\b/.test(ans) && !/management/.test(ans) ? "DATA" : "MGMT");
      var svgFT = svgOpen(L("802.11 三大訊框類型圖", "802.11 Frame Types"), 208)
        + headerTitle(L("802.11 三大訊息類型：Management · Control · Data", "802.11 Message Types: Management, Control, Data"), hiType)
        + box(20, 50, 214, 96, (hiType === "MGMT" ? "★ " : "") + "Management", "Beacon · Probe · Auth · Assoc", hiType === "MGMT" ? "green" : "accent", { hi: hiType === "MGMT", fs: 12.2, sfs: 8.8 })
        + box(244, 50, 184, 96, (hiType === "CTRL" ? "★ " : "") + "Control", "RTS · CTS · ACK", hiType === "CTRL" ? "green" : "purple", { hi: hiType === "CTRL", fs: 12.2, sfs: 9.2 })
        + box(438, 50, 182, 96, (hiType === "DATA" ? "★ " : "") + "Data", L("承載上層使用者封包", "Carries User Payload"), hiType === "DATA" ? "green" : "amber", { hi: hiType === "DATA", fs: 12.2, sfs: 9.0 })
        + footNote(L("被動掃描聽 Beacon；主動掃描送 Probe Request/Response｜連線 3 態：未驗證→已驗證→已關聯", "Passive scan = Beacon; Active scan = Probe Req/Resp | 3 states -> Auth -> Assoc"), 184) + "</svg>";
      return {
        id: "WLAN_FRAMES",
        badge: "802.11 · " + hiType + " Frame",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgFT,
        tab2HTML: buildCardPlainHTML(c, { head: L("📡 802.11 三大訊息類型與主動/被動掃描", "📡 802.11 Management, Control & Data Frames") }),
        hideLinkBox: true
      };
    }

    // 3) WLAN_CAPWAP_MODES (Autonomous / Lightweight Split-MAC / FlexConnect / Cloud / CAPWAP / LWAPP / WLC)
    if (/\b(capwap|lwapp|wlc|split-mac|lightweight|autonomous|flexconnect|cloud-based|deployment method)\b/i.test(probe)) {
      var hiM = /autonomous/.test(probe) ? "AUTO" : (/flexconnect/.test(probe) ? "FLEX" : (/cloud/.test(probe) ? "CLOUD" : "LW"));
      var svgCM = svgOpen(L("無線 AP 部署架構與 CAPWAP 隧道圖", "Wireless AP Modes & CAPWAP"), 212)
        + headerTitle(L("無線 AP 架構：Autonomous 單機 vs Lightweight (CAPWAP) vs Flex/Cloud", "Wireless Architectures: Autonomous vs CAPWAP Split-MAC vs Cloud"), acrTag(ctx, "UDP 5246/5247"))
        + box(18, 48, 134, 84, (hiM === "AUTO" ? "★ " : "") + "Autonomous", L("獨立運作 · 接 Trunk", "Standalone · Trunk"), hiM === "AUTO" ? "green" : "amber", { hi: hiM === "AUTO", fs: 10.6, sfs: 8.8 })
        + box(162, 48, 138, 84, (hiM === "LW" ? "★ " : "") + "Lightweight AP", L("即時 RF / Beacon", "Split-MAC RF Only"), hiM === "LW" ? "green" : "accent", { hi: hiM === "LW", fs: 10.4, sfs: 8.8 })
        + arrow(300, 74, 386, 74, "var(--purple)", "cvArrMuted")
        + arrow(300, 108, 386, 108, "var(--green-solid)", "cvArrGreen", true)
        + pill(304, 48, 78, "Ctrl 5246", "purple", true)
        + pill(304, 114, 78, "Data 5247", "green", true)
        + box(388, 48, 112, 84, "WLC", L("集中管策略/漫遊", "Central Policy"), hiM === "LW" ? "green" : "purple", { hi: hiM === "LW", fs: 12.2, sfs: 8.6 })
        + box(510, 48, 112, 84, "Flex / Cloud", L("分點本地轉發/雲管", "Branch / Cloud"), hiM === "FLEX" || hiM === "CLOUD" ? "green" : "", { hi: hiM === "FLEX" || hiM === "CLOUD", fs: 10.2, sfs: 8.6 })
        + footNote(L("CAPWAP (取代舊 LWAPP)：UDP 5246 控制通道 (DTLS 加密)、UDP 5247 資料通道 (預設明文)", "CAPWAP (replaces LWAPP): UDP 5246 Ctrl (DTLS) · UDP 5247 Data (cleartext default)"), 188) + "</svg>";
      return {
        id: "WLAN_CAPWAP_MODES",
        badge: "WLAN · " + (ctx.acronym ? ctx.acronym.abbr : (hiM === "AUTO" ? "Autonomous" : "CAPWAP")),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCM,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("📶 AP 部署模式與 CAPWAP 5246/5247 雙隧道", "📶 AP Deployment Modes & CAPWAP 5246/5247 Tunnels")) }),
        hideLinkBox: true
      };
    }

    // 4) WLAN_TOPOLOGIES (IBSS, BSS, BSSID, BSA, ESS, MBSS, RAP, MAP, SSID, WGB, AP)
    if (/\b(ibss|bssid|\bbsa\b|\bbss\b|\bess\b|mbss|\brap\b|\bmap\b|ssid|\bwgb\b|workgroup bridge|ad-hoc|mesh|access point|\bap\b)\b/i.test(probe)) {
      var abW = ctx.acronym ? ctx.acronym.abbr.toUpperCase() : "";
      var hiT = /ibss|ad-hoc/.test(probe) ? "IBSS"
        : (/mbss|\brap\b|\bmap\b|mesh/.test(probe) ? "MBSS"
        : (/\bess\b|extended service|roam/.test(probe) ? "ESS" : "BSS"));
      var svgWT = svgOpen(L("無線服務集拓撲 BSS/ESS/IBSS/MBSS 圖解", "Wireless Service Sets: IBSS/BSS/ESS/MBSS"), 212)
        + headerTitle(L("802.11 服務集拓撲：IBSS · BSS (BSSID/BSA) · ESS · MBSS", "802.11 Topologies: IBSS · BSS (BSSID/BSA) · ESS · MBSS"), acrTag(ctx, abW || hiT))
        + box(18, 48, 144, 92, (hiT === "IBSS" ? "★ " : "") + "IBSS (Ad-Hoc)", L("免 AP · 裝置直連", "No AP · Peer-to-Peer"), hiT === "IBSS" ? "green" : "amber", { hi: hiT === "IBSS", fs: 10.6, sfs: 8.8 })
        + box(172, 48, 144, 92, (hiT === "BSS" ? "★ " : "") + "BSS / BSSID / BSA", L("單 AP · BSSID=MAC", "1 AP Cell · BSA=Area"), hiT === "BSS" ? "green" : "accent", { hi: hiT === "BSS", fs: 10.2, sfs: 8.6 })
        + box(326, 48, 144, 92, (hiT === "ESS" ? "★ " : "") + L("ESS (多 AP 漫遊)", "ESS (Multi-AP Roam)"), L("同 SSID · 透過 DS 串接", "Multi-AP Same SSID"), hiT === "ESS" ? "green" : "purple", { hi: hiT === "ESS", fs: 10.2, sfs: 8.6 })
        + box(480, 48, 142, 92, (hiT === "MBSS" ? "★ " : "") + "MBSS (Mesh)", L("RAP 有線 ↔ MAP 無線", "RAP Wired <-> MAP RF"), hiT === "MBSS" ? "green" : "", { hi: hiT === "MBSS", fs: 10.4, sfs: 8.6 })
        + pill(18, 152, 604, L("SSID = 網路名稱（人看）｜BSSID = AP 無線介面 MAC｜BSA = 單顆 AP 訊號覆蓋範圍", "SSID = Wi-Fi name | BSSID = AP radio MAC | BSA = AP RF coverage cell"), hiT ? "green" : "accent")
        + footNote(L("WGB (Workgroup Bridge) 讓不支援 Wi-Fi 的有線設備透過無線接回 AP", "A WGB bridges wired-only devices onto a wireless LAN"), 195) + "</svg>";
      return {
        id: "WLAN_TOPOLOGIES",
        badge: "WLAN · " + (abW || hiT),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgWT,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🗺️ 無線服務集：IBSS / BSS / ESS / MBSS", "🗺️ Wireless Service Sets: IBSS / BSS / ESS / MBSS")) }),
        hideLinkBox: true
      };
    }

    // 5) WLAN_CHANNELS_RF (2.4 vs 5 GHz, Ch 1/6/11, 802.11 speeds, RF behaviors)
    if (/\b(absorption|reflection|refraction|diffraction|scattering)\b/i.test(probe)) {
      var rfs = [
        { k: "absorption", t: "Absorption", s: L("吸熱衰減", "Heat loss") },
        { k: "reflection", t: "Reflection", s: L("金屬反彈", "Bounce off") },
        { k: "refraction", t: "Refraction", s: L("穿介質偏折", "Bend wave") },
        { k: "diffraction", t: "Diffraction", s: L("繞過障礙物", "Bend around") },
        { k: "scattering", t: "Scattering", s: L("四處散射", "Split all ways") }
      ];
      var hiRF = rfs.find(function (x) { return probe.indexOf(x.k) !== -1; });
      var svgRF = svgOpen(L("無線電波五大物理現象圖解", "5 RF Wave Behaviors"), 202)
        + headerTitle(L("無線 RF 電波五大物理現象", "5 Wireless RF Wave Behaviors"), hiRF ? hiRF.t : "RF Physics");
      for (var ri = 0; ri < rfs.length; ri++) {
        var rf = rfs[ri];
        var rHi = hiRF && hiRF.k === rf.k;
        svgRF += box(18 + ri * 122, 54, 114, 84, (rHi ? "★ " : "") + rf.t, rf.s, rHi ? "green" : "accent", { hi: rHi, fs: 10.6, sfs: 9.2, subMono: false });
      }
      svgRF += footNote(L("牆面吸波＝Absorption｜金屬鏡面＝Reflection｜水杯偏折＝Refraction｜繞角＝Diffraction", "Walls absorb | Metal reflects | Medium bends (Refraction) | Corners diffract"), 176) + "</svg>";
      return {
        id: "WLAN_CHANNELS_RF",
        badge: "RF · " + (hiRF ? hiRF.t : "Wave Behaviors"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgRF,
        tab2HTML: buildCardPlainHTML(c, { head: L("🌊 RF 電波物理現象：" + (hiRF ? hiRF.t : "5 種"), "🌊 RF Behavior: " + (hiRF ? hiRF.t : "All 5")) }),
        hideLinkBox: true
      };
    }

    if (/\b802\.11(a|b|g|n|ac|ax)?\b/.test(qt) && /max data rate|mbps|gbps/.test(probe)) {
      var spds = [
        { k: "802.11b", l: "802.11b", r: "11 Mbps", w: 110, re: /802\.11b/ },
        { k: "802.11a", l: "802.11a/g", r: "54 Mbps", w: 185, re: /802\.11[ag]\b/ },
        { k: "802.11n", l: "802.11n", r: "600 Mbps", w: 280, re: /802\.11n/ },
        { k: "802.11ac", l: "802.11ac", r: "6.93 Gbps", w: 390, re: /802\.11ac/ },
        { k: "802.11ax", l: "802.11ax", r: "9.6 Gbps", w: 455, re: /802\.11ax/ }
      ];
      var svgSP = svgOpen(L("802.11 Wi-Fi 世代最高速率表", "802.11 Wi-Fi Max Data Rates"), 216)
        + headerTitle(L("IEEE 802.11 各世代理論最高速率（Wi-Fi 1–6）", "IEEE 802.11 Max Data Rates"), "Speed Ladder");
      for (var si = 0; si < spds.length; si++) {
        var sp = spds[si];
        var sHi = sp.re.test(qt);
        var sy = 42 + si * 30;
        svgSP += '<text x="92" y="' + (sy + 15) + '" text-anchor="end" font-family="' + MONO + '" font-size="10.2" font-weight="' + (sHi ? "800" : "600") + '" fill="' + (sHi ? "var(--green)" : "var(--text)") + '">' + esc(sp.l) + "</text>"
          + '<rect x="102" y="' + sy + '" width="' + sp.w + '" height="20" rx="6" fill="' + (sHi ? "var(--green-bg)" : "var(--bg-panel)") + '" stroke="' + (sHi ? "var(--green-solid)" : "var(--border-strong)") + '" stroke-width="' + (sHi ? "2" : "1") + '"/>'
          + '<text x="' + (102 + sp.w + 8) + '" y="' + (sy + 14.5) + '" font-family="' + MONO + '" font-size="9.8" font-weight="800" fill="' + (sHi ? "var(--green)" : "var(--muted)") + '">' + esc(sp.r + (sHi ? " ★" : "")) + "</text>";
      }
      svgSP += footNote(L("2.4 GHz：b/g/n/ax｜5 GHz：a/n/ac/ax｜原始 802.11 = 2 Mbps", "2.4 GHz: b/g/n/ax | 5 GHz: a/n/ac/ax | Original 802.11 = 2 Mbps"), 200) + "</svg>";
      return {
        id: "WLAN_CHANNELS_RF",
        badge: "802.11 · Max Rate",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgSP,
        tab2HTML: buildCardPlainHTML(c, { head: L("🚀 IEEE 802.11 各世代速率演進", "🚀 IEEE 802.11 Speed Evolution") }),
        hideLinkBox: true
      };
    }

    if (/\b(2\.4\s*ghz|5\s*ghz|channel|non-overlapping|overlapping|1,\s*6,?\s*and\s*11|band)\b/i.test(probe)) {
      var is24 = /2\.4|1,\s*6|overlapping/.test(probe) && !/non-overlapping.*5\s*ghz/.test(probe);
      var svgCH = svgOpen(L("Wi-Fi 2.4 GHz 與 5 GHz 頻道比較圖", "Wi-Fi 2.4 GHz vs 5 GHz Channels"), 206)
        + headerTitle(L("Wi-Fi 頻段對比：2.4 GHz (穿牆遠/Ch 1,6,11) vs 5 GHz (高速不重疊)", "Wi-Fi Bands: 2.4 GHz (Ch 1/6/11) vs 5 GHz (Non-Overlapping)"), "RF Bands")
        + box(24, 52, 276, 98, (is24 ? "★ " : "") + "2.4 GHz", L("傳更遠 · 頻道會重疊\n唯一不重疊：Ch 1 / 6 / 11", "Longer reach · Overlapping\nNon-overlap: 1, 6, 11"), is24 ? "green" : "amber", { hi: is24, fs: 13.5, sfs: 9.2 })
        + box(340, 52, 276, 98, (!is24 ? "★ " : "") + "5 GHz", L("速率更快 · 頻道較多\n全部頻道皆互不重疊 ✓", "Faster · More channels\nAll non-overlapping ✓"), !is24 ? "green" : "accent", { hi: !is24, fs: 13.5, sfs: 9.2 })
        + footNote(L("頻率越高波長越短 → 速度越快但穿牆衰減較明顯", "Higher frequency = faster speed, shorter range through walls"), 184) + "</svg>";
      return {
        id: "WLAN_CHANNELS_RF",
        badge: "Wi-Fi · 2.4 / 5 GHz",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCH,
        tab2HTML: buildCardPlainHTML(c, { head: L("📶 2.4 GHz (Ch 1/6/11) vs 5 GHz 不重疊頻道", "📶 2.4 GHz (Ch 1/6/11) vs 5 GHz Channels") }),
        hideLinkBox: true
      };
    }

    return null;
  }

  // 6.14 Data Serialization Formats: JSON vs XML vs YAML & 6 JSON Data Types (D60 + Exam)
  function tryDataFormatsVisual(c, ctx) {
    if (ctx.deck !== "JW10D60" && !/\b(json|xml|yaml|serialization language|whitespace.*significant)\b/i.test(ctx.qAndT)) return null;
    var qt = ctx.qAndT + " " + ctx.ansL;

    if (/\bjson\b/i.test(qt) && /\b(primitive|structured|string|number|boolean|null|object|array)\b/i.test(qt) && !ctx.acronym) {
      var types = [
        { k: "string", l: "String", ex: '"up"', grp: "P" },
        { k: "number", l: "Number", ex: "42 / 3.14", grp: "P" },
        { k: "boolean", l: "Boolean", ex: "true / false", grp: "P" },
        { k: "null", l: "Null", ex: "null", grp: "P" },
        { k: "object", l: "Object", ex: '{"k":"v"}', grp: "S" },
        { k: "array", l: "Array", ex: '["a","b"]', grp: "S" }
      ];
      var hiT = types.find(function (t) { return new RegExp("\\b" + t.k + "\\b", "i").test(ctx.ansL); })
        || types.find(function (t) { return new RegExp("\\b" + t.k + "\\b", "i").test(ctx.enQ); });
      var svgJT = svgOpen(L("JSON 六大資料型別圖解", "JSON 6 Data Types"), 214)
        + headerTitle(L("JSON 資料型別：4 種基本 (Primitive) ＋ 2 種結構 (Structured)", "JSON Data Types: 4 Primitive + 2 Structured"), hiT ? hiT.l : "6 Types")
        + pill(20, 42, 600, L("Primitive 基本型別（單一值）", "Primitive Types (Single Value)"), "accent")
        + types.slice(0, 4).map(function (t, i) {
            var hi = hiT && hiT.k === t.k;
            return box(20 + i * 152, 72, 144, 48, (hi ? "★ " : "") + t.l, t.ex, hi ? "green" : "accent", { hi: hi, mono: true, fs: 10.6, sfs: 9.2 });
          }).join("")
        + pill(20, 128, 600, L("Structured 結構型別（容器）", "Structured Types (Containers)"), "purple")
        + box(20, 158, 294, 38, (hiT && hiT.k === "object" ? "★ " : "") + 'Object { "key": value }', "", hiT && hiT.k === "object" ? "green" : "purple", { hi: hiT && hiT.k === "object", mono: true, fs: 10.4 })
        + box(326, 158, 294, 38, (hiT && hiT.k === "array" ? "★ " : "") + 'Array [ item1, item2 ]', "", hiT && hiT.k === "array" ? "green" : "purple", { hi: hiT && hiT.k === "array", mono: true, fs: 10.4 })
        + "</svg>";
      return {
        id: "DATA_FORMATS",
        badge: "JSON · " + (hiT ? hiT.l : "Data Types"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgJT,
        tab2HTML: buildCardPlainHTML(c, { head: L("🧱 JSON 基本 4 型別 vs 結構 2 型別", "🧱 JSON: 4 Primitive vs 2 Structured Types") }),
        hideLinkBox: true
      };
    }

    var hiL = (ctx.acronym && /^(JSON|XML|YAML)$/i.test(ctx.acronym.abbr)) ? ctx.acronym.abbr.toUpperCase()
      : (/\byaml\b/.test(ctx.ansL) ? "YAML" : (/\bxml\b/.test(ctx.ansL) ? "XML" : (/\bjson\b/.test(ctx.ansL) ? "JSON" : (/\byaml\b/.test(ctx.enQ.toLowerCase()) ? "YAML" : (/\bxml\b/.test(ctx.enQ.toLowerCase()) ? "XML" : "JSON")))));
    var svgDF = svgOpen(L("JSON XML YAML 語法對照圖", "JSON vs XML vs YAML Syntax"), 212)
      + headerTitle(L("資料序列化三劍客：JSON · XML · YAML 語法與縮排差異", "Data Formats: JSON vs XML vs YAML"), acrTag(ctx, hiL))
      + box(20, 48, 190, 108, (hiL === "JSON" ? "★ " : "") + "JSON", '{"host":"R1"}', hiL === "JSON" ? "green" : "accent", { hi: hiL === "JSON", fs: 12.8, sfs: 9.8 })
      + pill(30, 126, 170, L("縮排不重要 · REST 主流", "Whitespace ignored"), hiL === "JSON" ? "green" : "accent")
      + box(225, 48, 190, 108, (hiL === "XML" ? "★ " : "") + "XML", "<host>R1</host>", hiL === "XML" ? "green" : "purple", { hi: hiL === "XML", fs: 12.8, sfs: 9.8 })
      + pill(235, 126, 170, L("縮排不重要 · 成對標籤", "Tags · Whitespace ignored"), hiL === "XML" ? "green" : "purple")
      + box(430, 48, 190, 108, (hiL === "YAML" ? "★ " : "") + "YAML", "---  /  - item", hiL === "YAML" ? "green" : "amber", { hi: hiL === "YAML", fs: 12.8, sfs: 9.8 })
      + pill(440, 126, 170, L("縮排很重要！Ansible 用", "Indent IS significant!"), hiL === "YAML" ? "green" : "amber")
      + footNote(L("記憶法：YAML 檔頭常以 --- 開頭、用 - 表清單，且空白縮排會直接決定階層", "YAML starts with ---, uses - for lists, and requires exact indentation"), 188) + "</svg>";
    return {
      id: "DATA_FORMATS",
      badge: "Data Format · " + hiL,
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svgDF,
      tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("📄 JSON / XML / YAML 一眼辨識與縮排規則", "📄 JSON vs XML vs YAML Syntax & Whitespace Rules")) }),
      hideLinkBox: true
    };
  }

  // 6.15 Port Visuals (IANA Range + Single Service Port)
  var PORT_DB = [
    { key: "ftp data", proto: "TCP", port: "20", descZh: "FTP 主動模式資料通道", descEn: "FTP active data channel", tipZh: "FTP 雙埠：20 資料、21 控制", tipEn: "FTP uses 20 (Data) & 21 (Control)" },
    { key: "ftp control", proto: "TCP", port: "21", descZh: "FTP 控制與指令通道", descEn: "FTP control/command channel", tipZh: "登入與指令走 TCP 21；檔案資料走 TCP 20", tipEn: "Commands use TCP 21; data uses TCP 20" },
    { key: "ssh", proto: "TCP", port: "22", descZh: "加密遠端終端管理", descEn: "Encrypted remote CLI", tipZh: "取代明文 Telnet；SCP/SFTP 也走 TCP 22", tipEn: "Replaces Telnet; SCP/SFTP also use TCP 22" },
    { key: "telnet", proto: "TCP", port: "23", descZh: "明文遠端終端管理（不安全）", descEn: "Cleartext remote CLI (insecure)", tipZh: "帳密明文易竊聽，一律建議改用 SSH (22)", tipEn: "Cleartext credentials — always prefer SSH (22)" },
    { key: "smtp", proto: "TCP", port: "25", descZh: "簡易郵件傳送（寄信）", descEn: "Mail sending", tipZh: "寄信 SMTP 25；收信 POP3 110 / IMAP 143", tipEn: "Send = SMTP 25 | Receive = POP3 110 / IMAP 143" },
    { key: "dns", proto: "UDP/TCP", port: "53", descZh: "網域名稱解析", descEn: "Domain name resolution", tipZh: "查詢 UDP 53；Zone Transfer / >512B 用 TCP 53", tipEn: "Queries UDP 53 | Zone transfer / >512B TCP 53" },
    { key: "dhcp server", proto: "UDP", port: "67", descZh: "DHCP 伺服器監聽埠", descEn: "DHCP server listener", tipZh: "Server=67、Client=68", tipEn: "Server = 67, Client = 68" },
    { key: "dhcp client", proto: "UDP", port: "68", descZh: "DHCP 用戶端監聽埠", descEn: "DHCP client listener", tipZh: "Client=68 收 Server=67 發回的 Offer/ACK", tipEn: "Client 68 receives Offer/ACK from Server 67" },
    { key: "tftp", proto: "UDP", port: "69", descZh: "簡易檔傳（免驗證、輕量）", descEn: "Trivial file transfer (no auth)", tipZh: "TFTP 輕量走 UDP 69；FTP 可靠需驗證走 TCP 20/21", tipEn: "TFTP = UDP 69 | FTP = TCP 20/21" },
    { key: "http", proto: "TCP", port: "80", descZh: "明文網頁傳輸", descEn: "Unencrypted web traffic", tipZh: "明文 HTTP 80；加密 HTTPS 443", tipEn: "Plain HTTP = 80 | Encrypted HTTPS = 443" },
    { key: "pop3", proto: "TCP", port: "110", descZh: "郵件下載收取", descEn: "Email retrieval", tipZh: "POP3 = TCP 110；IMAP = TCP 143", tipEn: "POP3 = TCP 110 | IMAP = TCP 143" },
    { key: "ntp", proto: "UDP", port: "123", descZh: "網路時間同步", descEn: "Network time sync", tipZh: "口訣 1-2-3 對時鐘（UDP 123）", tipEn: "Easy 1-2-3 clock sync (UDP 123)" },
    { key: "imap", proto: "TCP", port: "143", descZh: "郵件雙向同步", descEn: "Two-way email sync", tipZh: "IMAP 支援資料夾同步（TCP 143）", tipEn: "IMAP syncs folders across devices (TCP 143)" },
    { key: "snmp agent", proto: "UDP", port: "161", descZh: "SNMP 代理輪詢埠", descEn: "SNMP Agent polling", tipZh: "161 被動查詢 (Get/Set)；162 主動警報 (Trap)", tipEn: "161 = polling (Get/Set) | 162 = Traps/Informs" },
    { key: "snmp manager", proto: "UDP", port: "162", descZh: "SNMP 管理端收警報埠", descEn: "SNMP Manager trap port", tipZh: "161 輪詢查詢、162 主動接收 Trap/Inform", tipEn: "161 = poll | 162 = alerts" },
    { key: "https", proto: "TCP", port: "443", descZh: "TLS 加密網頁傳輸", descEn: "TLS-encrypted web traffic", tipZh: "HTTPS = HTTP + TLS，固定 TCP 443", tipEn: "HTTPS = HTTP over TLS (TCP 443)" },
    { key: "syslog", proto: "UDP", port: "514", descZh: "系統日誌回報", descEn: "System log shipping", tipZh: "Syslog 預設走 UDP 514 低開銷", tipEn: "Syslog defaults to UDP 514" },
    { key: "tacacs", proto: "TCP", port: "49", descZh: "Cisco AAA 全封包加密", descEn: "Cisco AAA (full payload encrypted)", tipZh: "TACACS+ = TCP 49；RADIUS = UDP 1812/1813", tipEn: "TACACS+ = TCP 49 | RADIUS = UDP 1812/1813" },
    { key: "radius", proto: "UDP", port: "1812/1813", descZh: "開放標準 AAA", descEn: "Open-standard AAA", tipZh: "1812 認證授權、1813 計費；僅加密密碼", tipEn: "1812 Auth | 1813 Acct (password only encrypted)" },
    { key: "capwap", proto: "UDP", port: "5246/5247", descZh: "AP ↔ WLC 隧道協定", descEn: "AP <-> WLC tunnel", tipZh: "5246 控制 (DTLS)、5247 資料 (預設明文)", tipEn: "5246 Control (DTLS) | 5247 Data (cleartext)" }
  ];

  function tryPortVisuals(c, ctx) {
    if (/\b(well-known|registered|dynamic|ephemeral)\b/.test(ctx.qAndT) && /\bport\b/.test(ctx.qAndT) && /1023|1024|49151|49152|65535/.test(ctx.enQ + " " + ctx.ansL)) {
      var hiR = /registered/.test(ctx.qAndT) ? "REG" : (/dynamic|ephemeral|private/.test(ctx.qAndT) ? "DYN" : "WK");
      var svgR = svgOpen(L("IANA TCP/UDP 埠號範圍分區圖", "IANA TCP/UDP Port Ranges"), 204)
        + headerTitle(L("IANA 三大 Port 範圍（16-bit：0 ～ 65535）", "IANA 3 Port Ranges (16-bit: 0 – 65535)"), hiR === "WK" ? "0–1023" : (hiR === "REG" ? "1024–49151" : "49152–65535"))
        + box(22, 56, 178, 76, L("Well-Known 系統埠", "Well-Known"), "0 – 1023", hiR === "WK" ? "green" : "accent", { hi: hiR === "WK", fs: 10.6 })
        + box(212, 56, 216, 76, L("Registered 註冊埠", "Registered"), "1024 – 49151", hiR === "REG" ? "green" : "purple", { hi: hiR === "REG", fs: 10.6 })
        + box(440, 56, 178, 76, "Dynamic / Ephemeral", "49152 – 65535", hiR === "DYN" ? "green" : "amber", { hi: hiR === "DYN", fs: 10.6 })
        + footNote(L("Client 主動連線會隨機挑 Dynamic 當來源埠，連向 Server 的 Well-Known 埠", "Clients pick a random Dynamic source port to reach a Server Well-Known port"), 178) + "</svg>";
      return {
        id: "IANA_PORT_RANGE",
        badge: L("IANA 埠號範圍", "IANA Port Ranges"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgR,
        tab2HTML: buildCardPlainHTML(c, { head: L("🏷️ 16-bit Port 號三區分類速記", "🏷️ 3 IANA Port Ranges") })
      };
    }

    if (!ctx.acronym && !/\b(enable|configure)\b/.test(ctx.enQ.toLowerCase()) && /\bport\s*\d{2,5}\b|\bport\s*\[\.{2,}\]/.test(ctx.enQ.toLowerCase())) {
      var probe = (ctx.enQ + " " + ctx.ansL).toLowerCase();
      var hit = null;
      for (var i = 0; i < PORT_DB.length; i++) {
        var pd = PORT_DB[i];
        if (new RegExp("\\b" + pd.key.replace(/\s+/g, "\\s+") + "\\b").test(probe)) { hit = pd; break; }
      }
      if (hit) {
        var desc = L(hit.descZh, hit.descEn);
        var tip = L(hit.tipZh, hit.tipEn);
        var svgP = svgOpen(hit.key.toUpperCase() + " Port Diagram", 206)
          + headerTitle(L(hit.key.toUpperCase() + " 傳輸層規格：" + hit.proto + " Port " + hit.port, hit.key.toUpperCase() + " Transport: " + hit.proto + " Port " + hit.port), c.badge || "")
          + box(26, 60, 146, 72, "Client / NMS", L("動態來源埠", "Ephemeral Src"), "accent")
          + arrow(172, 96, 464, 96, "var(--green-solid)", "cvArrGreen")
          + pill(226, 64, 186, hit.proto + " · Port " + hit.port, "green", true)
          + pill(226, 108, 186, desc, "purple", false)
          + box(466, 60, 148, 72, hit.key.toUpperCase(), L("監聽 Port ", "Port ") + hit.port, "green", { hi: true })
          + footNote(tip, 184) + "</svg>";
        return {
          id: "L4_PORT_NUM",
          badge: hit.proto + " Port " + hit.port + " · " + hit.key.toUpperCase(),
          tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
          svg: svgP,
          tab2HTML: makeAnalogyHTML(L("☎️ 專線分機號碼：" + hit.key.toUpperCase() + " ＝ " + hit.proto + " " + hit.port, "☎️ Service Port: " + hit.key.toUpperCase() + " = " + hit.proto + " " + hit.port), tip, coreBullets(c, 3))
        };
      }
    }
    return null;
  }

  // 6.16 Core IP Services (DHCP DORA, DNS Records, SNMP Arch/Trap/Inform, CDP/LLDP/NTP, FTP/TFTP, Syslog, NAT, ACL, PoE)
  function tryCoreServicesVisuals(c, ctx) {
    var qt = ctx.qAndT;
    var qStem = ctx.enQ.toLowerCase();
    var ans = ctx.ansL;

    // 1) DHCP DORA (also D39 #1)
    if ((ctx.deck === "JW6D39" || ctx.deck === "W8D3" || /\bdhcp\b/.test(qStem)) && !/\bwlc\b|\bvirtual\b.*interface|snooping|exhaustion/.test(qStem) && (/\b(dora|discover|offer|request|ack|relay|helper-address)\b/.test(qStem + " " + ans) || (ctx.acronym && ctx.acronym.abbr === "DHCP"))) {
      var steps = [
        { k: "discover", lbl: "1. Discover", dir: L("C → S 廣播", "C->S Bcast") },
        { k: "offer", lbl: "2. Offer", dir: L("S → C 單/廣", "S->C Uni/Bcast") },
        { k: "request", lbl: "3. Request", dir: L("C → S 廣播", "C->S Bcast") },
        { k: "ack", lbl: "4. ACK", dir: L("S → C 單/廣", "S->C Uni/Bcast") }
      ];
      var svgD = svgOpen(L("DHCP DORA 四步驟流程圖", "DHCP DORA Exchange"), 208)
        + headerTitle(L("DHCP DORA 流程（Client UDP 68 ↔ Server UDP 67）", "DHCP DORA (Client UDP 68 <-> Server UDP 67)"), acrTag(ctx, "D -> O -> R -> A"));
      for (var di = 0; di < steps.length; di++) {
        var st = steps[di];
        var dHi = new RegExp("\\b" + st.k + "\\b").test(ans + " " + qStem);
        svgD += box(20 + di * 152, 54, 138, 72, st.lbl, st.dir, dHi ? "green" : "accent", { hi: dHi, fs: 11.4, sfs: 9.2, subMono: false });
        if (di < 3) svgD += arrow(158 + di * 152, 90, 172 + di * 152, 90, "var(--accent)", "cvArrBlue");
      }
      svgD += pill(22, 144, 596, L("跨網段中繼：在面向 Client 的 Router 介面設 ip helper-address <Server-IP>", "Cross-subnet relay: configure `ip helper-address <Server-IP>` on Client gateway"), "purple")
        + footNote(L("Client→Server (D, R) 為廣播；Server→Client (O, A) 為單播或廣播", "Client->Server (D, R) = broadcast; Server->Client (O, A) = unicast/broadcast"), 190) + "</svg>";
      return {
        id: "DHCP_DORA",
        badge: "DHCP · DORA",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgD,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🏨 DHCP DORA 方向與廣播/單播速記", "🏨 DHCP DORA Sequence & Broadcast/Unicast")) })
      };
    }

    // 2) DNS Records & UDP/TCP 53 (D38 #1, #14–20, D42 #24 FQDN)
    if (ctx.deck === "JW6D38" || (ctx.acronym && /^(DNS|FQDN)$/i.test(ctx.acronym.abbr)) || /\bdns\b.*(record|aaaa|cname|mx|ptr|512|tcp|udp)/i.test(qt)) {
      var recs = [
        { k: "aaaa", t: "AAAA", s: L("域名 → IPv6", "Name -> IPv6") },
        { k: "cname", t: "CNAME", s: L("別名轉址", "Alias -> Name") },
        { k: "mx", t: "MX", s: L("郵件伺服器", "Mail Server") },
        { k: "ptr", t: "PTR", s: L("IP → 域名反查", "Reverse Lookup") },
        { k: "a", t: "A", s: L("域名 → IPv4", "Name -> IPv4") }
      ];
      var ordered = [recs[4], recs[0], recs[1], recs[2], recs[3]];
      var hiRec = /\baaaa\b/.test(qt + " " + ans) ? "AAAA" : (/\bcname\b/.test(qt + " " + ans) ? "CNAME" : (/\bmx\b/.test(qt + " " + ans) ? "MX" : (/\bptr\b/.test(qt + " " + ans) ? "PTR" : (/\b'a'\b|\ba\b.*record|ipv4/.test(qt + " " + ans) ? "A" : ""))));
      var svgDN = svgOpen(L("DNS 記錄類型與 UDP/TCP 53 圖解", "DNS Record Types & Port 53"), 210)
        + headerTitle(L("DNS 網域名稱解析：UDP 53 (一般查詢) · TCP 53 (>512B / 區域傳送)", "DNS Resolution: UDP 53 (Query) · TCP 53 (>512B / Zone Xfer)"), acrTag(ctx, "Port 53"));
      for (var rdi = 0; rdi < ordered.length; rdi++) {
        var rc = ordered[rdi];
        var rHi = hiRec === rc.t;
        svgDN += box(20 + rdi * 122, 54, 112, 82, (rHi ? "★ " : "") + rc.t, rc.s, rHi ? "green" : "accent", { hi: rHi, fs: 13.5, sfs: 9.0, subMono: false });
      }
      svgDN += pill(20, 148, 600, L("FQDN = Fully Qualified Domain Name（例如 www.cisco.com.）｜DNS Server 通常由 DHCP 派發", "FQDN = Fully Qualified Domain Name (e.g. www.cisco.com.) | Learned via DHCP"), ctx.acronym && ctx.acronym.abbr === "FQDN" ? "green" : "purple")
        + footNote(L("記憶法：A=32b IPv4，AAAA=4×32=128b IPv6｜超過 512 Bytes 改走 TCP 53", "A = 32-bit IPv4, AAAA = 128-bit IPv6 | Messages >512 bytes switch to TCP 53"), 192) + "</svg>";
      return {
        id: "DNS_RECORDS",
        badge: "DNS" + (hiRec ? (" · " + hiRec + " Record") : " · Port 53"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgDN,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🌐 DNS 常用紀錄與 UDP/TCP 53 切換條件", "🌐 DNS Records & UDP/TCP 53 Rule")) }),
        hideLinkBox: true
      };
    }

    // 3) SNMP Arch (NMS/Agent/MIB/OID) + Trap vs Inform (D40 #1, #3, #7–8, Q1162)
    if (/\bsnmp\b/.test(qt) || (ctx.acronym && /^(SNMP|NMS|MIB|OID)$/i.test(ctx.acronym.abbr))) {
      var isTI = /\b(trap|inform|acknowledg|reliable)\b/.test(qt + " " + ans) && !ctx.acronym;
      if (isTI) {
        var isInf = /inform|acknowledg|reliable/.test(qt + " " + ans);
        var svgSN = svgOpen(L("SNMP Trap vs Inform 比較圖", "SNMP Trap vs Inform"), 204)
          + headerTitle(L("SNMP 主動回報：Trap（單向不確認）vs Inform（可靠等 ACK！）", "SNMP Alerts: Trap (Unconfirmed) vs Inform (ACKed)"), "UDP 162")
          + box(26, 52, 276, 94, "SNMP Trap", L("送出即結束 · 無 ACK · 省開銷", "Fire-and-forget · No ACK"), !isInf ? "green" : "amber", { hi: !isInf })
          + box(338, 52, 276, 94, "SNMP Inform", L("需要 NMS 回 ACK · 可靠重傳 ✓", "Requires ACK · Reliable retry ✓"), isInf ? "green" : "accent", { hi: isInf })
          + footNote(L("NMS 輪詢 Agent 走 UDP 161；Agent 主動送 Trap/Inform 到 Manager 走 UDP 162", "Polling = UDP 161 | Traps & Informs = UDP 162"), 182) + "</svg>";
        return {
          id: "SNMP_ARCH",
          badge: isInf ? "SNMP · Inform (ACK)" : "SNMP · Trap",
          tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
          svg: svgSN,
          tab2HTML: buildCardPlainHTML(c, { head: L("📨 有回執的就是 Inform，沒回執的就是 Trap", "📨 Inform = ACKed · Trap = Unconfirmed") }),
          hideLinkBox: true
        };
      }
      var hiSA = ctx.acronym ? ctx.acronym.abbr.toUpperCase() : (/\bvoid|\boid\b/.test(qt) ? "OID" : (/\bmib\b/.test(qt) ? "MIB" : (/\bnms\b/.test(qt) ? "NMS" : "SNMP")));
      var svgSA = svgOpen(L("SNMP NMS 與 Agent MIB/OID 架構圖", "SNMP Architecture: NMS <-> Agent / MIB / OID"), 208)
        + headerTitle(L("SNMP 網管架構：NMS 管理站 ↔ 受控設備 Agent (MIB 樹 / OID)", "SNMP Architecture: NMS <-> Agent (MIB Tree / OID)"), acrTag(ctx, hiSA))
        + box(24, 52, 168, 86, (hiSA === "NMS" ? "★ " : "") + "NMS Manager", L("中央監控伺服器 (UDP 162)", "Central Station (UDP 162)"), hiSA === "NMS" ? "green" : "accent", { hi: hiSA === "NMS" })
        + arrow(192, 80, 294, 80, "var(--accent)", "cvArrBlue")
        + arrow(294, 112, 192, 112, "var(--green-solid)", "cvArrGreen")
        + pill(198, 52, 92, "Poll 161", "accent", true)
        + pill(198, 118, 92, "Trap 162", "green", true)
        + box(296, 48, 152, 94, (hiSA === "SNMP" ? "★ " : "") + "SNMP Agent", L("Router / Switch", "Managed Device"), hiSA === "SNMP" ? "green" : "purple", { hi: hiSA === "SNMP" })
        + box(462, 48, 156, 43, (hiSA === "MIB" ? "★ " : "") + "MIB", L("階層式資料庫", "Info Database"), hiSA === "MIB" ? "green" : "amber", { hi: hiSA === "MIB" })
        + box(462, 99, 156, 43, (hiSA === "OID" ? "★ " : "") + "OID", L("樹狀節點編號", "Unique Node ID"), hiSA === "OID" ? "green" : "amber", { hi: hiSA === "OID" })
        + footNote(L("SNMPv3 支援加密＋驗證 (authPriv)｜Get/Set 查 UDP 161，Trap/Inform 走 UDP 162", "SNMPv3 authPriv adds encryption & auth | 161 Poll · 162 Trap/Inform"), 184) + "</svg>";
      return {
        id: "SNMP_ARCH",
        badge: "SNMP · " + hiSA,
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgSA,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("📡 SNMP 架構：NMS、Agent、MIB 與 OID", "📡 SNMP Architecture: NMS, Agent, MIB & OID")) }),
        hideLinkBox: true
      };
    }

    // 4) CDP / LLDP / NTP Stratum (D36 #3–4, D37 #6, Q211, Q509)
    if (/\b(cdp|lldp|cisco discovery|stratum|ntp)\b/.test(qt)) {
      var isNtp = /ntp|stratum|jitter|time sync/.test(qt);
      var svgCN = isNtp
        ? svgOpen(L("NTP Stratum 階層圖", "NTP Stratum Hierarchy"), 204)
          + headerTitle(L("NTP 時間同步階層（UDP 123）：Stratum 越小越接近原子鐘", "NTP Stratum (UDP 123): Lower = Closer to Atomic Clock"), acrTag(ctx, "UDP 123"))
          + box(22, 58, 128, 72, "Stratum 0", L("原子鐘 / GPS", "Ref Clock"), "purple", { hi: true })
          + arrow(150, 94, 180, 94, "var(--accent)", "cvArrBlue")
          + box(182, 58, 128, 72, "Stratum 1", L("主時間伺服器", "Primary NTP"), "green")
          + arrow(310, 94, 340, 94, "var(--accent)", "cvArrBlue")
          + box(342, 58, 128, 72, "Stratum 2", L("企業內部 Server", "Internal NTP"), "accent")
          + arrow(470, 94, 500, 94, "var(--accent)", "cvArrBlue")
          + box(502, 58, 116, 72, "Stratum 3+", L("Router / Switch", "Clients"), "")
          + footNote(L("Stratum 上限 15（16 代表未同步）｜Syslog 與憑證驗效都仰賴精準 NTP 對時", "Max Stratum 15 (16 = unsynced) | Accurate logs & certs depend on NTP"), 182) + "</svg>"
        : svgOpen(L("CDP 與 LLDP 鄰居探索比較圖", "CDP vs LLDP Neighbor Discovery"), 204)
          + headerTitle(L("L2 鄰居探索：CDP（Cisco 專有）vs LLDP（802.1AB 開放標準）", "Layer 2 Discovery: CDP (Cisco) vs LLDP (Open 802.1AB)"), acrTag(ctx, "Layer 2"))
          + box(26, 52, 276, 94, L("CDP（Cisco 專有）", "CDP (Cisco Proprietary)"), L("60s/180s · Native VLAN / VTP / IP", "60s/180s · Native VLAN / VTP / IP"), /cdp|cisco discovery/.test(qt) ? "green" : "accent", { hi: /cdp|cisco discovery/.test(qt) })
          + box(338, 52, 276, 94, L("LLDP（802.1AB 開放）", "LLDP (IEEE 802.1AB Open)"), L("30s/120s · 跨廠牌交換鄰居資訊", "30s/120s · Multi-vendor"), /lldp/.test(qt) ? "green" : "purple", { hi: /lldp/.test(qt) })
          + footNote(L("僅能看到直連鄰居（L2）｜指令：show cdp neighbors detail / show lldp neighbors", "Directly connected neighbors only (L2) | Does not cross routers"), 182) + "</svg>";
      return {
        id: "CDP_LLDP_NTP",
        badge: isNtp ? "NTP · Stratum" : "CDP vs LLDP",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCN,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, isNtp ? L("⏱️ NTP Stratum 對時階層", "⏱️ NTP Stratum Sync") : L("🔍 L2 鄰居探索 CDP vs LLDP", "🔍 CDP vs LLDP Comparison")) }),
        hideLinkBox: true
      };
    }

    // 5) FTP vs TFTP (D43 #1–18)
    if (ctx.deck === "JW6D43" || /\b(ftp|tftp)\b/.test(qt)) {
      var isTftp = /\btftp\b/.test(qt) && !(/\bftp\b/.test(qt));
      var svgFT = svgOpen(L("FTP 與 TFTP 檔案傳輸比較圖", "FTP vs TFTP Comparison"), 206)
        + headerTitle(L("檔案傳輸雙雄：FTP (TCP 20/21 可靠) vs TFTP (UDP 69 輕量)", "File Transfer: FTP (TCP 20/21) vs TFTP (UDP 69)"), acrTag(ctx, isTftp ? "TFTP" : "FTP"))
        + box(26, 52, 276, 96, (!isTftp ? "★ " : "") + "FTP (File Transfer)", L("TCP 20 Data · 21 Ctrl\n需帳密驗證 · 可靠傳送", "TCP 20 Data · 21 Ctrl\nAuth required · Reliable"), !isTftp ? "green" : "accent", { hi: !isTftp, fs: 12.2, sfs: 9.2 })
        + box(338, 52, 276, 96, (isTftp ? "★ " : "") + "TFTP (Trivial FTP)", L("UDP 69 · 無驗證 · 盡力傳送\n適合小型 IOS / Config 備份", "UDP 69 · No auth · Simple\nBest for small IOS/configs"), isTftp ? "green" : "amber", { hi: isTftp, fs: 12.2, sfs: 9.2 })
        + footNote(L("提醒：FTP 與 TFTP 都是明文傳輸；安全傳檔請改用 SCP / SFTP (TCP 22)", "Both FTP & TFTP are unencrypted — use SCP/SFTP (TCP 22) for security"), 182) + "</svg>";
      return {
        id: "FTP_VS_TFTP",
        badge: isTftp ? "TFTP · UDP 69" : "FTP vs TFTP",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgFT,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("📁 FTP (TCP 20/21) vs TFTP (UDP 69)", "📁 FTP (TCP 20/21) vs TFTP (UDP 69)")) }),
        hideLinkBox: true
      };
    }

    // 6) Syslog Severity & Format
    if (ctx.deck === "JW6D41" || /\bsyslog\b/.test(qt)) {
      var q = (qStem + " " + ans).toLowerCase();
      if (/\bseverity\b|\b(emergencies|emergency|alert|critical|error|warning|notification|informational|debugging)\b/.test(q)) {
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
            || ans.trim().indexOf(x.nm.toLowerCase()) === 0
            || ans.trim() === x.lv;
        });
        var svgLv = svgOpen(L("Syslog 嚴重度 0 到 7 階梯圖", "Syslog Severity 0–7 Scale"), 210)
          + headerTitle(L("Syslog Severity 等級：數字越小越嚴重（0 最緊急 → 7 最詳細）", "Syslog Severity: Lower = More Severe (0–7)"), hitLv ? (hitLv.lv + " = " + hitLv.nm) : "0–7 Scale");
        for (var i = 0; i < levels.length; i++) {
          var lv = levels[i];
          var isHi = hitLv && hitLv.lv === lv.lv;
          var bx = 20 + i * 75.5;
          svgLv += box(bx, isHi ? 44 : 58, 69, isHi ? 98 : 84, lv.lv, lv.nm, isHi ? "green" : lv.tone, { hi: isHi, fs: 18, sfs: 8.6, subMono: false });
          if (isHi) svgLv += pill(bx, 149, 69, L("本題 ★", "FOCUS"), "green");
        }
        svgLv += footNote("Mnemonic: Every Awesome Cisco Engineer Will Need Icecream Daily (0 -> 7)", 194) + "</svg>";
        return {
          id: "SYSLOG_SEVERITY",
          badge: L("Syslog 嚴重度", "Syslog Severity") + (hitLv ? (" · " + hitLv.lv + " " + hitLv.nm) : ""),
          tab2Label: L("💡 白話比喻", "💡 Intuition"),
          svg: svgLv,
          tab2HTML: makeAnalogyHTML(
            L("🚨 數字越小越緊急：" + (hitLv ? ("Level " + hitLv.lv + " = " + hitLv.nm + "（" + hitLv.zh + "）") : "0–7 級"),
              "🚨 Lower = More Urgent: " + (hitLv ? ("Level " + hitLv.lv + " = " + hitLv.nm) : "Levels 0–7")),
            L("設定 `logging trap 4` 會回報 **0～4** 所有數字 ≤ 4 的訊息；口訣 **E-A-C-E-W-N-I-D**。", "Setting `logging trap 4` sends levels **0–4** (everything <= 4). Mnemonic: **E-A-C-E-W-N-I-D**."),
            coreBullets(c, 3)
          )
        };
      }
      if (/\b(syslog message format|seq:timestamp|facility|mnemonic|description)\b/.test(q)) {
        var fields = [
          { k: "seq", lbl: "seq", sub: L("序號", "Seq #") },
          { k: "timestamp", lbl: "timestamp", sub: L("時間戳", "Time") },
          { k: "facility", lbl: "%facility", sub: L("硬體/協定", "Component") },
          { k: "severity", lbl: "severity", sub: L("0–7 級別", "Level 0–7") },
          { k: "mnemonic", lbl: "mnemonic", sub: L("事件代碼", "Event Code") },
          { k: "description", lbl: "description", sub: L("詳細說明", "Message") }
        ];
        var hiF = fields.find(function (f) { return ans.indexOf(f.k) !== -1; })
          || fields.find(function (f) { return q.indexOf(f.k) !== -1 && q.indexOf("seq:timestamp") === -1; });
        var svgFmt = svgOpen(L("Syslog 訊息格式結構圖", "Cisco Syslog Message Format"), 200)
          + headerTitle(L("Cisco Syslog 訊息標準格式拆解", "Cisco Syslog Standard Message Format"), hiF ? (L("本題：", "Field: ") + hiF.k) : "6 Fields");
        for (var fi = 0; fi < fields.length; fi++) {
          var fd = fields[fi];
          var isHiF = hiF && hiF.k === fd.k;
          svgFmt += box(20 + fi * 101, 56, 94, 72, fd.lbl, fd.sub, isHiF ? "green" : "accent", { hi: isHiF, fs: 10.2, sfs: 9.0, subMono: false });
        }
        svgFmt += footNote("Ex: *Mar 1 00:01:02: %LINK-3-UPDOWN: Interface Gi0/1, changed state to down", 174) + "</svg>";
        return {
          id: "SYSLOG_FORMAT",
          badge: L("Syslog 格式", "Syslog Format") + (hiF ? (" · " + hiF.k) : ""),
          tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
          svg: svgFmt,
          tab2HTML: buildCardPlainHTML(c, { head: L("📜 Syslog 欄位：" + (hiF ? (hiF.k + "（" + hiF.sub + "）") : "6 大組成"), "📜 Syslog Field: " + (hiF ? hiF.k : "6 Parts")) })
        };
      }
    }

    // 7) NAT (4-Term Matrix / Troubleshooting Pipeline / 3 Modes incl. D44 #6 NAT & D45 #7 PAT)
    if (/\b(inside local|inside global|outside local|outside global)\b/.test(qStem + " " + ans)) {
      var hiN = /inside local/.test(qStem + " " + ans) ? "IL" : (/inside global/.test(qStem + " " + ans) ? "IG" : (/outside local/.test(qStem + " " + ans) ? "OL" : "OG"));
      var svgNat = svgOpen(L("NAT 四大術語 2x2 對照矩陣", "NAT 4-Term 2x2 Matrix"), 210)
        + headerTitle(L("NAT 術語矩陣：Local＝私網/轉換前 · Global＝公網/轉換後", "NAT Terms: Local = Pre-XL / Private · Global = Post-XL / Public"), hiN)
        + box(26, 48, 286, 62, "Inside Local", L("我方真實私網 IP（192.168.1.10）", "Our real private IP"), hiN === "IL" ? "green" : "accent", { hi: hiN === "IL" })
        + box(328, 48, 286, 62, "Inside Global", L("我方對外公網 IP（NAT 轉換後）", "Our translated public IP"), hiN === "IG" ? "green" : "accent", { hi: hiN === "IG" })
        + box(26, 122, 286, 62, "Outside Local", L("對方在我方眼中的 IP", "Remote IP as seen inside"), hiN === "OL" ? "green" : "purple", { hi: hiN === "OL" })
        + box(328, 122, 286, 62, "Outside Global", L("對方真實公網 IP（8.8.8.8）", "Remote real public IP"), hiN === "OG" ? "green" : "purple", { hi: hiN === "OG" })
        + footNote(L("口訣：Inside＝我方主機、Outside＝對方主機｜PAT 必加 overload 關鍵字", "Inside = ours | Outside = theirs | PAT requires the `overload` keyword"), 199) + "</svg>";
      return {
        id: "NAT_4_TERMS",
        badge: L("NAT · 四大位址術語", "NAT · 4 Terms"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgNat,
        tab2HTML: buildCardPlainHTML(c, { head: L("🏢 NAT 2×2 四格定位（亮綠框為本題考點）", "🏢 NAT 2x2 Matrix (Green = Tested Term)") })
      };
    }

    if (/\b(nat|pat)\b/.test(qt) && /\b(inside|outside|overload|acl|pool|nat_inside|missing|translate)\b/.test(qt + " " + ctx.coreL) && !ctx.acronym) {
      var hiNat = /acl|nat_inside|permit|200|range/.test(qt + " " + ctx.coreL) ? "ACL" : (/inside|outside/.test(qt + " " + ans) ? "IF" : "PAT");
      var svgNP = svgOpen(L("NAT/PAT 排錯檢查管線", "NAT/PAT 4-Check Pipeline"), 206)
        + headerTitle(L("NAT / PAT 流量轉譯四關檢查（亮綠框＝本題故障點）", "NAT/PAT 4-Check Pipeline (Green = Tested Step)"), c.badge || "")
        + box(18, 60, 132, 72, L("① LAN 介面", "1. LAN Int"), "ip nat inside", hiNat === "IF" ? "green" : "accent", { hi: hiNat === "IF" })
        + arrow(150, 96, 174, 96, "var(--accent)", "cvArrBlue")
        + box(176, 60, 138, 72, "② NAT ACL", "permit <subnet>", hiNat === "ACL" ? "green" : "purple", { hi: hiNat === "ACL" })
        + arrow(314, 96, 338, 96, "var(--accent)", "cvArrBlue")
        + box(340, 60, 138, 72, "③ Pool / PAT", "overload (Port)", hiNat === "PAT" ? "green" : "amber", { hi: hiNat === "PAT" })
        + arrow(478, 96, 502, 96, "var(--green-solid)", "cvArrGreen")
        + box(504, 60, 118, 72, L("④ WAN 介面", "4. WAN Int"), "ip nat outside", hiNat === "IF" ? "green" : "accent", { hi: hiNat === "IF" })
        + footNote(hiNat === "ACL" ? L("某 VLAN 不通、另一 VLAN 正常 → 優先查 NAT ACL 是否漏 permit", "One VLAN works & another fails -> check if NAT ACL is missing permit") : L("NAT 必備：inside/outside 介面標記 + ACL 允許 + 轉譯規則 (overload)", "Required: inside/outside interfaces + ACL match + overload rule"), 176) + "</svg>";
      return {
        id: "NAT_PACKET_FLOW",
        badge: L("NAT/PAT 排錯 · ", "NAT Pipeline · ") + hiNat,
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgNP,
        tab2HTML: buildCardPlainHTML(c, { head: L("🔧 照這 4 關查 NAT：inside → ACL → overload → outside", "🔧 4-Step NAT Check: inside -> ACL -> overload -> outside") }),
        hideLinkBox: true
      };
    }

    if ((ctx.acronym && /^(NAT|PAT)$/i.test(ctx.acronym.abbr)) || /\b(static nat|dynamic nat|port address translation)\b/i.test(qt)) {
      var hiNM = (ctx.acronym && ctx.acronym.abbr === "PAT") || /\bpat\b|overload/.test(qt) ? "PAT" : (/dynamic/.test(qt) ? "DYN" : (/static/.test(qt) ? "STA" : "ALL"));
      var svgN3 = svgOpen(L("NAT 三大類型對照圖", "NAT 3 Types Comparison"), 206)
        + headerTitle(L("NAT 三大模式：Static (1:1) · Dynamic (Pool N:M) · PAT (N:1)", "NAT Types: Static (1:1) · Dynamic (N:M) · PAT Overload (N:1)"), acrTag(ctx, "NAT / PAT"))
        + box(22, 54, 186, 86, (hiNM === "STA" ? "★ " : "") + "Static NAT", L("1 對 1 永久綁定\n適合對外伺服器", "1:1 permanent map\nFor public servers"), hiNM === "STA" ? "green" : "accent", { hi: hiNM === "STA", fs: 12.2, sfs: 9.0 })
        + box(227, 54, 186, 86, (hiNM === "DYN" ? "★ " : "") + "Dynamic NAT", L("多對多公網 IP 池\n先到先拿", "Pool N:M dynamic\nFirst come, served"), hiNM === "DYN" ? "green" : "purple", { hi: hiNM === "DYN", fs: 12.2, sfs: 9.0 })
        + box(432, 54, 186, 86, (hiNM === "PAT" ? "★ " : "") + "PAT (Overload)", L("多對一 · 靠 Port 區分\n最省公網 IP ✓", "N:1 via L4 Ports\nSaves public IPs ✓"), hiNM === "PAT" ? "green" : "amber", { hi: hiNM === "PAT", fs: 12.2, sfs: 9.0 })
        + footNote(L("RFC 1918 私網 IP 無法上公網，家用與企業最常使用 PAT (overload)", "Private RFC 1918 IPs rely on PAT (`overload`) to share 1 public IP"), 182) + "</svg>";
      return {
        id: "NAT_3_MODES",
        badge: hiNM === "PAT" ? "PAT · Overload" : "NAT · 3 Types",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgN3,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔄 Static 1:1 · Dynamic N:M · PAT N:1", "🔄 Static 1:1 · Dynamic N:M · PAT N:1")) }),
        hideLinkBox: true
      };
    }

    // 8) ACL Placement (also D34 #1)
    if (/\b(standard acl|extended acl|access-list|ip access-group|access-class|implicit deny)\b/.test(qt) || (ctx.acronym && ctx.acronym.abbr === "ACL")) {
      var svgAC = svgOpen(L("Standard vs Extended ACL 擺放原則圖", "Standard vs Extended ACL Placement"), 206)
        + headerTitle(L("ACL 黃金擺放法則：Standard 靠目的端 · Extended 靠來源端", "ACL Rule: Standard Near Dest · Extended Near Source"), acrTag(ctx, "Deny Any"))
        + box(26, 52, 276, 94, "Standard ACL (1–99)", L("只看來源 IP → 放靠近目的地（免誤擋）", "Src IP only -> Place near Dest"), /standard/.test(qt) ? "green" : "accent", { hi: /standard/.test(qt) })
        + box(338, 52, 276, 94, "Extended ACL (100–199)", L("看 Src/Dst/Proto/Port → 放靠近來源端", "Src/Dst/Port -> Place near Src"), /extended/.test(qt) ? "green" : "purple", { hi: /extended/.test(qt) })
        + footNote(L("尾端皆隱藏 implicit deny any｜介面用 ip access-group｜VTY 用 access-class", "Hidden implicit deny any | Int = ip access-group | VTY = access-class"), 182) + "</svg>";
      return {
        id: "ACL_PLACEMENT_FLOW",
        badge: "ACL · Placement",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgAC,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🚧 ACL 放對位置才不會誤擋正常流量", "🚧 Place Standard Near Dest, Extended Near Src")) }),
        hideLinkBox: true
      };
    }

    // 9) PoE Standards (also D46 #6–8 PoE / PSE / PD)
    if (/\b(802\.3af|802\.3at|802\.3bt|15\.4\s*w|30\s*w|60\s*w|90\s*w|100\s*w)\b/.test(qStem + " " + ans)
        || (ctx.acronym && /^(POE|PSE|PD)$/i.test(ctx.acronym.abbr))
        || (/\bpoe\+?/.test(qStem + " " + ans) && /\b(type\s*[1-4]|watt|standard|class|powered|budget|how much|max(?:imum)?|pse|\bpd\b)\b/.test(qStem + " " + ans))) {
      var poe = [
        { k: "802.3af", t: "PoE (Type 1)", w: "15.4 W", re: /802\.3af|type\s*1|15\.4/ },
        { k: "802.3at", t: "PoE+ (Type 2)", w: "30 W", re: /802\.3at|type\s*2|30\s*w|poe\+/ },
        { k: "802.3bt T3", t: "PoE++ (Type 3)", w: "60 W", re: /802\.3bt|type\s*3|60\s*w/ },
        { k: "802.3bt T4", t: "PoE++ (Type 4)", w: "90–100 W", re: /type\s*4|90\s*w|100\s*w/ }
      ];
      var svgPo = svgOpen(L("PoE 供電標準瓦數階梯圖", "IEEE PoE Power Standards"), 210)
        + headerTitle(L("IEEE PoE 供電等級：af(15.4W) → at(30W) → bt(60W / 100W)", "IEEE PoE: af (15.4W) -> at (30W) -> bt (60 / 100W)"), acrTag(ctx, "PSE -> PD"));
      for (var pi = 0; pi < poe.length; pi++) {
        var pw = poe[pi];
        var pHi = pw.re.test(qStem + " " + ans);
        svgPo += box(22 + pi * 151, 48, 138, 82, pw.w, pw.k + " · " + pw.t, pHi ? "green" : "accent", { hi: pHi, fs: 14.5, sfs: 8.8, subMono: false });
      }
      svgPo += pill(22, 142, 286, L("PSE = Power Sourcing Equipment (供電 Switch)", "PSE = Power Sourcing Equipment (Switch)"), ctx.acronym && ctx.acronym.abbr === "PSE" ? "green" : "purple")
        + pill(332, 142, 286, L("PD = Powered Device (受電 AP / IP Phone)", "PD = Powered Device (AP / IP Phone)"), ctx.acronym && ctx.acronym.abbr === "PD" ? "green" : "amber")
        + footNote(L("數字越高供電越強；同條雙絞線同時傳送乙太網路資料與直流電源", "Single Ethernet cable delivers both data and DC power from PSE to PD"), 192) + "</svg>";
      return {
        id: "POE_STANDARDS",
        badge: L("PoE 供電標準", "PoE Standards") + (ctx.acronym ? (" · " + ctx.acronym.abbr) : ""),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgPo,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔌 PoE 瓦數與 PSE / PD 供電端/受電端", "🔌 PoE Wattage & PSE -> PD Roles")) })
      };
    }

    return null;
  }

  // 6.17 Security Visuals (L2 Defense, Port Sec, AAA, CIA, MFA, VPN/IPsec/GRE, SSH/Crypto, Threats)
  function trySecurityMicroVisual(c, ctx) {
    var qt = ctx.qAndT;
    var qStem = ctx.enQ.toLowerCase();
    var ans = ctx.ansL;
    var probe = qt + " " + ans;

    // 1) L2 Defense Chain: DHCP Snooping -> Binding Table -> DAI
    if (/\b(dhcp snooping|dynamic arp inspection|\bdai\b|binding table)\b/i.test(qt)) {
      var svgLD = svgOpen(L("DHCP Snooping 與 DAI 防禦鏈圖", "DHCP Snooping & DAI Chain"), 204)
        + headerTitle(L("L2 防禦鏈：DHCP Snooping 建表 → DAI 查表擋假 ARP", "L2 Defense: Snooping Builds Binding Table -> DAI Validates ARP"), "L2 Security")
        + box(22, 58, 178, 72, L("① Untrusted 接終端", "1. Untrusted Port"), L("擋假 DHCP Server", "Blocks rogue DHCP"), "accent")
        + arrow(200, 94, 228, 94, "var(--accent)", "cvArrBlue")
        + box(230, 58, 180, 72, "② Binding Table", "IP + MAC + VLAN", "green", { hi: true })
        + arrow(410, 94, 438, 94, "var(--green-solid)", "cvArrGreen")
        + box(440, 58, 178, 72, L("③ DAI 驗證 ARP", "3. DAI ARP Check"), L("防中間人攻擊", "Stops ARP spoof"), "purple", { hi: /dai|arp/.test(qt) })
        + footNote(L("DAI 必須先開 DHCP Snooping！Trusted 孔只設在接合法 DHCP / Uplink", "DAI depends on DHCP Snooping; only legitimate uplinks are Trusted"), 178) + "</svg>";
      return {
        id: "L2_DEFENSE_CHAIN",
        badge: L("L2 防禦 · Snooping/DAI", "Snooping -> DAI"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgLD,
        tab2HTML: buildCardPlainHTML(c, { head: L("🛡️ 先建合法清單，再查假 ARP 騙子", "🛡️ Trust List First, Validate ARP Second") }),
        hideLinkBox: true
      };
    }

    // 2) Port Security Violations
    if (/\bport[- ]security\b/i.test(qt) && /\b(protect|restrict|shutdown)\b/i.test(probe)) {
      var pModes = [
        { k: "protect", lbl: "Protect", desc: L("靜默丟包 · 無 Log/計數", "Silent drop · No log") },
        { k: "restrict", lbl: "Restrict", desc: L("丟包 · 計數 · 發 Syslog/SNMP", "Drop · Count · Alert") },
        { k: "shutdown", lbl: L("Shutdown (預設)", "Shutdown (Default)"), desc: L("直接 err-disable 斷埠", "err-disable port") }
      ];
      var svgPS = svgOpen(L("Port Security 違規處置三模式比較圖", "Port Security Violation Modes"), 204)
        + headerTitle(L("Port Security 三大 Violation 模式（預設為 Shutdown）", "Port Security Violation Modes (Default: Shutdown)"), c.badge || "");
      for (var mi = 0; mi < pModes.length; mi++) {
        var pm = pModes[mi];
        var pmHi = probe.indexOf(pm.k) !== -1;
        svgPS += box(22 + mi * 204, 54, 188, 86, pm.lbl, pm.desc, pmHi ? "green" : (pm.k === "shutdown" ? "red" : "amber"), { hi: pmHi, fs: 11.8, sfs: 9.2, subMono: false });
      }
      svgPS += footNote(L("恢復 err-disable 埠：先 shutdown 再 no shutdown", "Recover an err-disabled port: `shutdown` then `no shutdown`"), 180) + "</svg>";
      return {
        id: "PORT_SEC_VIOLATIONS",
        badge: L("Port Security · 違規處置", "Port Sec · Violations"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgPS,
        tab2HTML: buildCardPlainHTML(c, { head: L("🔒 Port Security 違規模式差異（預設 Shutdown）", "🔒 Protect vs Restrict vs Shutdown") })
      };
    }

    // 3) MFA 3 Factors (D48 #37, Q602, Q619) — check BEFORE AAA so "Security / AAA" topic doesn't hijack MFA!
    if ((ctx.acronym && ctx.acronym.abbr === "MFA") || /\b(mfa|multi[- ]?factor)\b/i.test(qStem + " " + ans)) {
      var svgMF = svgOpen(L("多因素認證 MFA 三類因素圖解", "MFA 3 Authentication Factors"), 208)
        + headerTitle(L("MFA 多因素驗證：必須同時滿足 ≥ 2 種「不同類別」因素！", "MFA: Must Combine >= 2 DIFFERENT Factor Categories"), acrTag(ctx, "2+ Categories"))
        + box(22, 50, 186, 90, L("① Something You Know", "1. Something You Know"), L("你知道的\n密碼 · PIN 碼", "Password · PIN"), "accent", { hi: true, fs: 10.6, sfs: 9.2 })
        + box(227, 50, 186, 90, L("② Something You Have", "2. Something You Have"), L("你擁有的\n手機 App · Token · 智慧卡", "Phone App · Token · Card"), "green", { hi: true, fs: 10.6, sfs: 9.0 })
        + box(432, 50, 186, 90, L("③ Something You Are", "3. Something You Are"), L("你的生理特徵\n指紋 · 臉部 · 虹膜", "Fingerprint · Face · Iris"), "purple", { hi: true, fs: 10.6, sfs: 9.0 })
        + pill(42, 152, 556, L("⚠️ 陷阱：密碼＋PIN 都是「Know」同類 → 不算 MFA！必須跨類組合", "⚠️ Trap: Password + PIN are BOTH 'Know' (1 factor) — not MFA!"), "amber")
        + footNote(L("標準例子：帳密 (Know) ＋ 手機推播核准/驗證器 (Have) ＝ 真正的 MFA ✓", "Valid MFA example: Password (Know) + Authenticator App/Push (Have)"), 192) + "</svg>";
      return {
        id: "SECURITY_VISUAL",
        badge: "Security · MFA 3 Factors",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgMF,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔐 MFA 判斷關鍵：要看「類別不同」而非數量多", "🔐 MFA Rule: Distinct Categories, Not Two Passwords")) }),
        hideLinkBox: true
      };
    }

    // 4) AAA (D48 #40, TACACS+ vs RADIUS) — match qStem/ans/acronym (not chapter topic containing "AAA")!
    if ((ctx.acronym && ctx.acronym.abbr === "AAA") || (/\b(tacacs\+?|radius)\b/.test(qStem + " " + ans) && /\b(port|49|1812|1813|tcp|udp|encrypt|aaa|authentication|authorization|accounting)\b/.test(qStem + " " + ans + " " + ctx.coreL)) || (/\baaa\b/.test(qStem) && /\b(authentication|authorization|accounting)\b/.test(qStem + " " + ans + " " + ctx.coreL))) {
      var isT = /tacacs/.test(probe) && !/radius/.test(probe);
      var isR = /radius/.test(probe) && !/tacacs/.test(probe);
      var svgA = svgOpen(L("AAA 認證雙協定與三權對照圖", "AAA: TACACS+ vs RADIUS"), 210)
        + headerTitle(L("AAA 三權與雙協定：TACACS+ (設備管理) vs RADIUS (網路接入)", "AAA: TACACS+ (Device Admin) vs RADIUS (Net Access)"), acrTag(ctx, "TCP 49 vs UDP 1812"))
        + box(26, 48, 286, 86, L("TACACS+（Cisco 專有）", "TACACS+ (Cisco Proprietary)"), L("TCP 49 · 全封包加密 · AAA 三權分離", "TCP 49 · Full Encrypt · Separate AAA"), isT ? "green" : "accent", { hi: isT, fs: 11.8, sfs: 9.0, subMono: false })
        + box(328, 48, 286, 86, L("RADIUS（開放標準）", "RADIUS (Open Standard)"), L("UDP 1812/1813 · 僅密碼加密 · 驗證授權合併", "UDP 1812/1813 · Password only · Combined"), isR ? "green" : "purple", { hi: isR, fs: 11.8, sfs: 9.0, subMono: false })
        + pill(26, 146, 186, L("AuthN：你是誰？", "AuthN: Who are you?"), ctx.acronym && ctx.acronym.abbr === "AAA" ? "green" : "accent")
        + pill(227, 146, 186, L("AuthZ：你能做什麼？", "AuthZ: What allowed?"), ctx.acronym && ctx.acronym.abbr === "AAA" ? "green" : "purple")
        + pill(428, 146, 186, L("Acct：你做了什麼？", "Acct: What did you do?"), ctx.acronym && ctx.acronym.abbr === "AAA" ? "green" : "amber")
        + footNote(L("機房管 CLI 選 TACACS+ (TCP 49)；員工連 Wi-Fi / 802.1X 選 RADIUS (UDP 1812)", "Device CLI = TACACS+ (TCP 49) | Wi-Fi / 802.1X = RADIUS (UDP 1812/1813)"), 192) + "</svg>";
      return {
        id: "AAA_COMPARE",
        badge: "AAA · TACACS+ vs RADIUS",
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgA,
        tab2HTML: makeAnalogyHTML(
          acrFullBanner(ctx, L("🪪 機房特勤（TACACS+）vs 大樓門禁（RADIUS）", "🪪 Admin Vault (TACACS+) vs Building Badge (RADIUS)")),
          L("管設備每個指令加密稽核用 **TACACS+ (TCP 49)**；無線/802.1X 接入用開放標準 **RADIUS (UDP 1812/1813)**。", "Use **TACACS+ (TCP 49)** for per-command device admin; **RADIUS (UDP 1812/1813)** for network access."),
          coreBullets(c, 3)
        )
      };
    }

    // 5) CIA Triad (D48 #1–6)
    if (/\bcia\b|confidentiality|integrity|availability/i.test(qStem + " " + ans) && (ctx.deck === "JW8D48" || ctx.deck === "W9D3" || /\btriad\b|security/.test(qt))) {
      var hiC = /confidentiality/.test(probe) ? "C" : (/integrity/.test(probe) ? "I" : (/availability/.test(probe) ? "A" : ""));
      var svgCI = svgOpen(L("資安 CIA 三要素圖解", "CIA Security Triad"), 204)
        + headerTitle(L("資安 CIA 三要素：機密性 · 完整性 · 可用性", "CIA Triad: Confidentiality · Integrity · Availability"), hiC || "CIA")
        + box(22, 52, 186, 94, (hiC === "C" ? "★ " : "") + "Confidentiality", L("機密性：只有授權者能看\n(加密 / VPN)", "Authorized eyes only\n(Encryption / VPN)"), hiC === "C" ? "green" : "accent", { hi: hiC === "C", fs: 11.4, sfs: 9.0 })
        + box(227, 52, 186, 94, (hiC === "I" ? "★ " : "") + "Integrity", L("完整性：資料未被竄改\n(Hash / HMAC / MIC)", "No unauthorized tamper\n(Hash / HMAC / MIC)"), hiC === "I" ? "green" : "purple", { hi: hiC === "I", fs: 11.4, sfs: 9.0 })
        + box(432, 52, 186, 94, (hiC === "A" ? "★ " : "") + "Availability", L("可用性：服務持續在線\n(備援 / 防 DDoS)", "Accessible when needed\n(Redundancy / Anti-DDoS)"), hiC === "A" ? "green" : "amber", { hi: hiC === "A", fs: 11.4, sfs: 9.0 })
        + footNote(L("記憶法：防偷看＝C｜防偷改＝I｜防斷線癱瘓＝A", "C = no peeking | I = no tampering | A = always reachable"), 180) + "</svg>";
      return {
        id: "SECURITY_VISUAL",
        badge: "Security · CIA Triad",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCI,
        tab2HTML: buildCardPlainHTML(c, { head: L("🔺 CIA 資安三要素定位", "🔺 CIA Triad Core Security Goals") }),
        hideLinkBox: true
      };
    }

    // 6) VPN / IPsec / GRE / DMVPN / TLS / SSL (Q631, Q639, D53 #30–37) — match qStem/ans/acronym (avoid "VPN" in D48 chapter topic!)
    if ((ctx.acronym && /^(GRE|DMVPN|TLS|SSL|VPN|IPSEC)$/i.test(ctx.acronym.abbr)) || /\b(vpn|ipsec|\bgre\b|dmvpn|site-to-site|remote access|\btls\b|\bssl\b)\b/i.test(qStem + " " + ans)) {
      var hiV = /gre|dmvpn/.test(probe) ? "GRE" : (/remote access|tls|ssl/.test(probe) ? "RA" : "S2S");
      var svgVP = svgOpen(L("VPN 與加密隧道類型比較圖", "VPN & Tunneling Comparison"), 208)
        + headerTitle(L("VPN 與隧道協定：Site-to-Site IPsec · Remote Access TLS · GRE", "VPNs: Site-to-Site IPsec · Remote Access TLS · GRE/DMVPN"), acrTag(ctx, hiV === "GRE" ? "GRE / DMVPN" : "VPN"))
        + box(20, 52, 190, 92, (hiV === "S2S" ? "★ " : "") + "Site-to-Site VPN", L("IPsec 加密保護資料\n辦公室 ↔ 分公司永久隧道", "IPsec encrypts traffic\nOffice <-> Branch"), hiV === "S2S" ? "green" : "accent", { hi: hiV === "S2S", fs: 11.4, sfs: 8.9 })
        + box(225, 52, 190, 92, (hiV === "RA" ? "★ " : "") + "Remote Access VPN", L("SSL/TLS 或 IPsec\n出差員工連回公司內網", "TLS/SSL or IPsec\nUser -> Corporate LAN"), hiV === "RA" ? "green" : "purple", { hi: hiV === "RA", fs: 11.4, sfs: 8.9 })
        + box(430, 52, 190, 92, (hiV === "GRE" ? "★ " : "") + "GRE / DMVPN", L("明文封裝 (支援群播)\n常搭 IPsec 補加密", "Unencrypted tunnel\nRuns multicast + IPsec"), hiV === "GRE" ? "green" : "amber", { hi: hiV === "GRE", fs: 11.4, sfs: 8.9 })
        + footNote(L("純 GRE 不加密但支援動態路由群播；TLS 已取代有弱點的舊版 SSL", "GRE supports multicast (no encryption); TLS replaces deprecated SSL"), 184) + "</svg>";
      return {
        id: "SECURITY_VISUAL",
        badge: "Security · " + (hiV === "GRE" ? "GRE / DMVPN" : "VPN / TLS"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgVP,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🛡️ VPN 隧道選型與 TLS/IPsec 分工", "🛡️ VPN Types: IPsec, TLS/SSL & GRE/DMVPN")) }),
        hideLinkBox: true
      };
    }

    // 7) SSH vs Telnet & IOS Password Types (Q236, Q570, Q584, Q620, Q626, Q634, D42 #7, #28)
    if (/\b(service password-encryption|enable secret|type [05789]|password manager)\b/i.test(probe)) {
      var svgPW = svgOpen(L("Cisco IOS 密碼加密等級對照圖", "Cisco IOS Password Hash Strength"), 206)
        + headerTitle(L("IOS 密碼保護強度：Type 0 (明文) → Type 7 (弱混淆) → Secret (強雜湊)", "IOS Password Protection: Type 0 -> Type 7 -> Enable Secret"), "Crypto")
        + box(22, 54, 186, 88, "Type 0 (Plaintext)", L("完全明文 · 誰看都能盜", "Cleartext · Unsafe ✗"), "red", { fs: 11.4, sfs: 9.0 })
        + box(227, 54, 186, 88, "Type 7 (Weak)", L("service password-encryption\n防止肩窺 · 秒被反解", "Hides from casual eyes\nEasily reversed"), /service password-encryption/.test(probe) ? "green" : "amber", { hi: /service password-encryption/.test(probe), fs: 11.4, sfs: 8.6 })
        + box(432, 54, 186, 88, "Type 5/8/9 (Hash)", L("enable secret (MD5/SHA/Scrypt)\n單向雜湊 · 不可逆 ✓", "One-way hash\nCannot reverse ✓"), /enable secret|password manager/.test(probe) ? "green" : "accent", { hi: /enable secret|password manager/.test(probe), fs: 11.2, sfs: 8.6 })
        + footNote(L("service password-encryption 只隱藏 show run 明文，不等於強加密！", "`service password-encryption` prevents shoulder-surfing, NOT cracking"), 182) + "</svg>";
      return {
        id: "SECURITY_VISUAL",
        badge: "IOS · Password Crypto",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgPW,
        tab2HTML: buildCardPlainHTML(c, { head: L("🔑 密碼強度：enable secret >> service password-encryption", "🔑 Strength: `enable secret` >> `service password-encryption`") }),
        hideLinkBox: true
      };
    }

    if (/\b(ssh|telnet|rsa key|k9|crypto key)\b/i.test(qt) || (ctx.acronym && /^(SSH|TELNET)$/i.test(ctx.acronym.abbr))) {
      var svgSS = svgOpen(L("SSH 加密遠端管理 4 步驟設定圖", "SSH 4-Step Setup vs Telnet"), 208)
        + headerTitle(L("SSH 取代 Telnet（TCP 22 加密 vs 23 明文）— 必備 4 步驟＋k9 映像", "SSH (TCP 22) vs Telnet (23) — 4 Setup Steps + k9 Image"), acrTag(ctx, "TCP 22"))
        + box(18, 52, 134, 68, "1. Hostname", "hostname R1", "accent")
        + arrow(152, 86, 174, 86, "var(--accent)", "cvArrBlue")
        + box(176, 52, 138, 68, "2. Domain", "ip domain-name x", "green", { hi: /domain/.test(ans) })
        + arrow(314, 86, 336, 86, "var(--accent)", "cvArrBlue")
        + box(338, 52, 138, 68, "3. RSA Key", "crypto key gen rsa", "purple", { hi: /rsa|key|k9/.test(qt) })
        + arrow(476, 86, 498, 86, "var(--green-solid)", "cvArrGreen")
        + box(500, 52, 122, 68, "4. VTY Line", "transport in ssh", "green", { hi: /transport|vty/.test(ans) })
        + pill(20, 138, 600, L("先決條件：Cisco IOS 必須為支援加密的 k9 (crypto) 映像檔｜Telnet 全程明文應停用", "Prerequisite: k9 (crypto) IOS image | Disable cleartext Telnet"), "amber")
        + footNote(L("產生 RSA 金鑰前必先設好 hostname 與 ip domain-name，否則指令會報錯", "Set `hostname` + `ip domain-name` before generating RSA keys"), 190) + "</svg>";
      return {
        id: "SECURITY_VISUAL",
        badge: ctx.acronym ? ("Remote CLI · " + ctx.acronym.abbr) : "SSH · 4-Step Setup",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgSS,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔐 SSH 四步驟設定與 k9 加密映像", "🔐 SSH 4-Step Setup & k9 Image")) }),
        hideLinkBox: true
      };
    }

    // 8) Vulnerability -> Exploit -> Threat -> Mitigation (D48 #7–10)
    if (/\b(vulnerability|exploit|mitigation)\b/i.test(qt + " " + ans)) {
      var hiVT = /vulnerability/.test(probe) ? "V" : (/exploit/.test(probe) ? "E" : (/mitigation/.test(probe) ? "M" : "T"));
      var svgVT = svgOpen(L("資安弱點、攻擊、威脅與防護鏈圖", "Security Risk Chain"), 204)
        + headerTitle(L("資安核心四名詞：Vulnerability → Exploit → Threat → Mitigation", "Risk Chain: Vulnerability -> Exploit -> Threat -> Mitigation"), hiVT)
        + box(18, 56, 134, 76, (hiVT === "V" ? "★ " : "") + "Vulnerability", L("系統弱點/漏洞", "System weakness"), hiVT === "V" ? "green" : "amber", { hi: hiVT === "V", fs: 10.2, sfs: 8.8 })
        + arrow(152, 94, 174, 94, "var(--amber-solid)", "cvArrAmber")
        + box(176, 56, 138, 76, (hiVT === "E" ? "★ " : "") + "Exploit", L("利用漏洞的工具", "Code/tool used"), hiVT === "E" ? "green" : "red", { hi: hiVT === "E", fs: 10.6, sfs: 8.8 })
        + arrow(314, 94, 336, 94, "var(--red-solid)", "cvArrRed")
        + box(338, 56, 138, 76, (hiVT === "T" ? "★ " : "") + "Threat", L("漏洞被利用的風險", "Potential harm"), hiVT === "T" ? "green" : "purple", { hi: hiVT === "T", fs: 10.6, sfs: 8.8 })
        + arrow(476, 94, 498, 94, "var(--green-solid)", "cvArrGreen")
        + box(500, 56, 122, 76, (hiVT === "M" ? "★ " : "") + "Mitigation", L("降低風險的防護", "Defense control"), hiVT === "M" ? "green" : "accent", { hi: hiVT === "M", fs: 10.4, sfs: 8.8 })
        + footNote(L("漏洞 (Weakness) × 利用工具 (Exploit) ＝ 威脅 (Threat)；靠防護措施 (Mitigation) 止損", "Weakness + Exploit = Threat; reduce impact with Mitigation"), 180) + "</svg>";
      return {
        id: "SECURITY_VISUAL",
        badge: "Security · Risk Chain",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgVT,
        tab2HTML: buildCardPlainHTML(c, { head: L("🔗 弱點 → 利用 → 威脅 → 緩解措施", "🔗 Vulnerability -> Exploit -> Threat -> Mitigation") }),
        hideLinkBox: true
      };
    }

    // 9) Firewall / Stateful Inspection / IPS / IDS (Q603)
    if (/\b(stateful inspection|firewall|\bips\b|\bids\b)\b/i.test(probe)) {
      var svgFW = svgOpen(L("Firewall 與 IPS/IDS 防護比較圖", "Firewall vs IPS vs IDS"), 204)
        + headerTitle(L("邊界防禦設備：Firewall (狀態檢測) vs IPS (主動擋) vs IDS (只監看)", "Boundary Defense: Firewall (Stateful) · IPS (Block) · IDS (Monitor)"), "Defense")
        + box(22, 54, 186, 88, "Firewall", L("Stateful 狀態檢測\n追蹤連線表放行回程", "Stateful inspection\nTracks session table"), /firewall|stateful/.test(probe) ? "green" : "accent", { hi: /firewall|stateful/.test(probe), fs: 12.2, sfs: 9.0 })
        + box(227, 54, 186, 88, "IPS (Inline)", L("串接流量路徑\n主動攔截攻擊封包 ✓", "Inline in traffic path\nDrops attacks ✓"), /\bips\b/.test(probe) ? "green" : "purple", { hi: /\bips\b/.test(probe), fs: 12.2, sfs: 9.0 })
        + box(432, 54, 186, 88, "IDS (Passive)", L("旁路鏡像監聽 (SPAN)\n只發警報不擋流量", "Out-of-band SPAN\nAlerts only, no drop"), /\bids\b/.test(probe) ? "green" : "amber", { hi: /\bids\b/.test(probe), fs: 12.2, sfs: 9.0 })
        + footNote(L("IPS 會直接阻斷封包（Prevention）；IDS 只負責偵測與告警（Detection）", "IPS Prevents (inline drop) | IDS Detects (passive alert)"), 180) + "</svg>";
      return {
        id: "SECURITY_VISUAL",
        badge: "Security · Firewall/IPS",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgFW,
        tab2HTML: buildCardPlainHTML(c, { head: L("🧱 Firewall 狀態追蹤 vs IPS 主動阻斷 vs IDS 警報", "🧱 Stateful Firewall vs IPS vs IDS") }),
        hideLinkBox: true
      };
    }

    // 10) Attacks & Malware Taxonomy (D48 #11–35, Q616, Q638)
    if (/\b(ddos|\bdos\b|syn flood|amplification|reflection|dhcp exhaustion|arp poisoning|arp spoofing|man-in-the-middle|mitm|reconnaissance|malware|virus|worm|trojan|phishing|user awareness|social engineering|spoof)\b/i.test(probe)) {
      var hiAt = /dos|syn flood|amplif|reflect|exhaustion/.test(probe) ? "DOS"
        : (/mitm|man-in-the-middle|arp|spoof/.test(probe) ? "MITM"
        : (/phish|social|awareness|recon/.test(probe) ? "SOC" : "MAL"));
      var svgAT = svgOpen(L("常見網路攻擊與惡意軟體分類圖", "Attack & Malware Taxonomy"), 208)
        + headerTitle(L("常見威脅四大類：DoS/DDoS · MITM/Spoofing · 社交工程/偵察 · 惡意軟體", "4 Threat Classes: DoS/DDoS · MITM · Social Eng · Malware"), acrTag(ctx, hiAt))
        + box(18, 52, 144, 92, (hiAt === "DOS" ? "★ " : "") + "DoS / DDoS", L("SYN Flood · 反射放大\nDHCP 耗盡癱瘓", "SYN Flood · Amp\nDHCP Exhaustion"), hiAt === "DOS" ? "green" : "red", { hi: hiAt === "DOS", fs: 11.2, sfs: 8.6 })
        + box(172, 52, 144, 92, (hiAt === "MITM" ? "★ " : "") + "MITM / Spoof", L("ARP 毒化 · 假冒 IP/MAC\n靠 DAI 攔截", "ARP Spoof · Intercept\nMitigate w/ DAI"), hiAt === "MITM" ? "green" : "amber", { hi: hiAt === "MITM", fs: 11.2, sfs: 8.6 })
        + box(326, 52, 144, 92, (hiAt === "SOC" ? "★ " : "") + "Social / Recon", L("釣魚郵件 · 情蒐\n靠員工資安意識訓練", "Phishing · Recon\nUser Awareness"), hiAt === "SOC" ? "green" : "purple", { hi: hiAt === "SOC", fs: 11.2, sfs: 8.6 })
        + box(480, 52, 142, 92, (hiAt === "MAL" ? "★ " : "") + "Malware", L("Virus 寄生 · Worm 自散\nTrojan 偽裝木馬", "Virus (host) · Worm\n(self-spread) · Trojan"), hiAt === "MAL" ? "green" : "accent", { hi: hiAt === "MAL", fs: 11.2, sfs: 8.6 })
        + footNote(L("Virus 需宿主執行檔才能擴散；Worm 免互動會自己跨網散播！", "Virus needs a host program; Worm spreads autonomously without user clicks"), 184) + "</svg>";
      return {
        id: "SECURITY_VISUAL",
        badge: "Threat · " + hiAt,
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgAT,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🎯 辨識攻擊手法與對應防禦措施", "🎯 Threat Class & Key Mitigation")) }),
        hideLinkBox: true
      };
    }

    return null;
  }

  // 6.18 FHRP / Architecture / Cloud / SDN / QoS / TCP-UDP / Switch L2 / RFC1918 / OSI
  function tryArchCloudSdnVisuals(c, ctx) {
    var qt = ctx.qAndT;
    var ans = ctx.ansL;
    var probe = qt + " " + ans;

    // 1) FHRP (no stand-for exclusion!)
    if (/\b(hsrp|vrrp|glbp|fhrp)\b/.test(qt)) {
      var hiF = /vrrp/.test(qt) ? "VRRP" : (/glbp/.test(qt) ? "GLBP" : (/hsrp/.test(qt) ? "HSRP" : ""));
      var svgFH = svgOpen(L("FHRP 虛擬閘道備援架構圖", "FHRP Virtual Gateway Redundancy"), 212)
        + headerTitle(L("FHRP 第一跳備援：雙路由器共用 1 組 Virtual IP / Virtual MAC", "FHRP: Two Routers Share One Virtual IP / MAC"), acrTag(ctx, hiF || "HSRP/VRRP/GLBP"))
        + box(22, 48, 152, 54, "Active / Master", L("平常負責轉發流量", "Forwards traffic"), "green", { hi: true })
        + box(22, 114, 152, 54, "Standby / Backup", L("斷線秒速接手", "Takes over on fail"), "accent")
        + arrow(174, 75, 224, 98, "var(--green-solid)", "cvArrGreen")
        + arrow(174, 141, 224, 116, "var(--accent)", "cvArrBlue", true)
        + '<rect x="226" y="46" width="392" height="124" rx="10" fill="var(--purple-bg)" stroke="var(--purple)" stroke-width="1.6"/>'
        + '<text x="422" y="68" text-anchor="middle" font-family="' + FONT + '" font-size="11.4" font-weight="800" fill="var(--purple)">' + esc(L("Virtual MAC 必背公式", "Virtual MAC Formats")) + "</text>"
        + pill(238, 80, 368, "HSRP v1: 0000.0C07.ACxx  (v2: 0000.0C9F.Fxxx)", hiF === "HSRP" ? "green" : "accent", true)
        + pill(238, 109, 368, "VRRP: 0000.5E00.01xx   (RFC · Pri 100)", hiF === "VRRP" ? "green" : "purple", true)
        + pill(238, 138, 368, "GLBP: 0007.B400.xx0y   (Load Balancing)", hiF === "GLBP" ? "green" : "amber", true)
        + footNote(L("xx = 群組編號（16 進位兩碼），例：VRRP Group 1 → 0000.5E00.0101", "xx = Group ID in hex (e.g. VRRP Group 1 -> 0000.5E00.0101)"), 194) + "</svg>";
      return {
        id: "FHRP_VIRTUAL_GW",
        badge: "FHRP · " + (hiF || L("虛擬閘道備援", "Gateway Redundancy")),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgFH,
        tab2HTML: makeAnalogyHTML(
          acrFullBanner(ctx, L("🛟 雙櫃台共用同一個總機號碼 (VIP + VMAC)", "🛟 Two desks share one virtual hotline (VIP + VMAC)")),
          L("終端電腦填固定虛擬閘道；主機故障時，備援秒接同一個 Virtual IP 和 Virtual MAC。", "Hosts point to one static VIP; standby takes over the same VIP and VMAC seamlessly on failure."),
          coreBullets(c, 3)
        ),
        hideLinkBox: true
      };
    }

    // 2) Campus 3-Tier / 2-Tier / Spine-Leaf
    if (/\b(three-tier|two-tier|collapsed core|spine-and-leaf|spine and leaf|access layer|distribution layer|core layer)\b/.test(qt) && /\b(path|traffic|workstation|tier|spine|leaf|connect|expand|add|layer)\b/.test(qt)) {
      var isSL = /spine|leaf/.test(qt);
      var svgAR = isSL
        ? svgOpen(L("Spine-and-Leaf 資料中心架構", "Spine-and-Leaf Topology"), 208)
          + headerTitle(L("Spine-and-Leaf：每台 Leaf 直連所有 Spine（等距 ECMP 跳數固定）", "Spine-and-Leaf: Every Leaf Connects to Every Spine"), "Data Center")
          + box(150, 44, 130, 38, "Spine 1", "", "purple", { hi: true })
          + box(360, 44, 130, 38, "Spine 2", "", "purple", { hi: true })
          + arrow(195, 82, 130, 124, "var(--accent)", "cvArrBlue")
          + arrow(215, 82, 320, 124, "var(--accent)", "cvArrBlue")
          + arrow(235, 82, 510, 124, "var(--accent)", "cvArrBlue")
          + arrow(405, 82, 130, 124, "var(--green-solid)", "cvArrGreen")
          + arrow(425, 82, 320, 124, "var(--green-solid)", "cvArrGreen")
          + arrow(445, 82, 510, 124, "var(--green-solid)", "cvArrGreen")
          + box(65, 126, 130, 40, "Leaf 1", L("接伺服器/終端", "Servers"), "green")
          + box(255, 126, 130, 40, "Leaf 2", L("接伺服器/終端", "Servers"), "green")
          + box(445, 126, 130, 40, "Leaf 3", L("接伺服器/終端", "Servers"), "green")
          + footNote(L("鐵律：Leaf 互不直連、Spine 互不直連｜擴埠加 Leaf，擴頻寬加 Spine", "No Leaf-to-Leaf or Spine-to-Spine links; add Leaf for ports, Spine for BW"), 190) + "</svg>"
        : svgOpen(L("三層式園區網路流量路徑", "Three-Tier Campus Traffic Path"), 208)
          + headerTitle(L("Cisco 三層園區架構：跨區塊流量對稱走 U 型路徑", "Cisco 3-Tier Campus: Symmetric Traffic Path"), "A -> D -> C -> D -> A")
          + box(22, 118, 102, 46, "Access A", L("終端接入", "PC / AP"), "green", { hi: true })
          + arrow(73, 118, 148, 86, "var(--green-solid)", "cvArrGreen")
          + box(126, 56, 118, 44, "Dist A", L("路由/策略", "Policy/L3"), "accent")
          + arrow(244, 78, 266, 78, "var(--accent)", "cvArrBlue")
          + box(268, 44, 104, 68, "Core", L("高速骨幹", "Fast Backbone"), "purple", { hi: true })
          + arrow(372, 78, 394, 78, "var(--accent)", "cvArrBlue")
          + box(396, 56, 118, 44, "Dist B", L("路由/策略", "Policy/L3"), "accent")
          + arrow(492, 86, 567, 118, "var(--green-solid)", "cvArrGreen")
          + box(516, 118, 102, 46, "Access B", L("終端接入", "PC / AP"), "green", { hi: true })
          + footNote(L("跨 Access 區塊路徑：Access → Distribution → Core → Distribution → Access", "Path: Access -> Distribution -> Core -> Distribution -> Access"), 190) + "</svg>";
      return {
        id: "ARCH_TOPOLOGY",
        badge: isSL ? "Spine-and-Leaf" : L("園區架構 · 三層模型", "3-Tier Campus"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgAR,
        tab2HTML: buildCardPlainHTML(c, { head: isSL ? L("🧱 Spine-and-Leaf 拓撲鐵律", "🧱 Spine-and-Leaf Rules") : L("🏢 三層式架構流量路徑", "🏢 3-Tier Traffic Path") }),
        hideLinkBox: true
      };
    }

    // 3) Cloud / VM / Hypervisor (also D54 #2, #5, #21–23 VM / VMM / SaaS / PaaS / IaaS)
    if (/\b(hypervisor|virtual machine|vswitch|software switch|type 1|type 2|bare-metal|hosted|container|docker|iaas|paas|saas|\bvmm\b)\b/.test(qt) || (ctx.acronym && /^(VM|VMM|IAAS|PAAS|SAAS)$/i.test(ctx.acronym.abbr))) {
      var isCloud = /\b(iaas|paas|saas)\b/.test(probe) || (ctx.acronym && /^(IAAS|PAAS|SAAS)$/i.test(ctx.acronym.abbr));
      var svgCL = isCloud
        ? svgOpen(L("雲端服務模型 IaaS PaaS SaaS 比較圖", "Cloud Models: IaaS vs PaaS vs SaaS"), 206)
          + headerTitle(L("雲端責任分工：自管比例由高到低 (On-Prem > IaaS > PaaS > SaaS)", "Cloud Stack: On-Prem > IaaS > PaaS > SaaS (Least Self-Managed)"), acrTag(ctx, "Cloud"))
          + box(22, 52, 186, 94, (/iaas/.test(probe) ? "★ " : "") + "IaaS", L("租硬體/VM/網路\n自管 OS 與 App", "Rent VM / Network\nManage OS & Apps"), /iaas/.test(probe) ? "green" : "accent", { hi: /iaas/.test(probe), fs: 13.5, sfs: 9.0 })
          + box(227, 52, 186, 94, (/paas/.test(probe) ? "★ " : "") + "PaaS", L("雲端管 OS/執行環境\n自管程式碼與資料", "Cloud manages OS\nManage Code & Data"), /paas/.test(probe) ? "green" : "purple", { hi: /paas/.test(probe), fs: 13.5, sfs: 9.0 })
          + box(432, 52, 186, 94, (/saas/.test(probe) ? "★ " : "") + "SaaS", L("開箱即用軟體服務\n(Gmail / Office 365)", "Ready-to-use software\n(Gmail / Office 365)"), /saas/.test(probe) ? "green" : "amber", { hi: /saas/.test(probe), fs: 13.5, sfs: 9.0 })
          + footNote(L("口訣：I=基礎設施(自己灌 OS) · P=開發平台(丟程式) · S=現成軟體(直接登入)", "I = Infrastructure (VM) · P = Platform (App code) · S = Software (Login)"), 182) + "</svg>"
        : svgOpen(L("虛擬化 Hypervisor 與 vSwitch 架構圖", "Hypervisor & vSwitch Architecture"), 206)
          + headerTitle(L("虛擬化網路：VM 透過 Hypervisor (VMM) 內的 vSwitch 接回實體網", "Virtual Env: VMs Connect via Hypervisor (VMM) vSwitch"), acrTag(ctx, "Cloud/VM"))
          + box(26, 46, 276, 36, "VM 1 · VM 2 · VM 3 (Guest OS)", "", "accent")
          + box(26, 88, 276, 34, "vSwitch + Type 1 Hypervisor (ESXi/KVM)", "", "green", { hi: true })
          + box(26, 128, 276, 32, L("實體伺服器 NIC → 實體交換器", "Server NIC -> Physical Switch"), "")
          + box(338, 46, 276, 36, "VM / App (Type 2 Hosted)", "", "purple")
          + box(338, 88, 276, 34, "VirtualBox / VMware Workstation", "", "amber")
          + box(338, 128, 276, 32, L("Host OS → 個人電腦硬體", "Host OS -> Laptop Hardware"), "")
          + footNote(L("Type 1 (Bare-metal) 直接跑硬體上效能高；Type 2 裝在 Host OS 上適合測試", "Type 1 runs bare-metal (prod); Type 2 runs atop a Host OS (lab/dev)"), 184) + "</svg>";
      return {
        id: "CLOUD_VM_STACK",
        badge: isCloud ? "Cloud · IaaS/PaaS/SaaS" : "Hypervisor / vSwitch",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCL,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("☁️ Hypervisor、vSwitch 與 IaaS / PaaS / SaaS", "☁️ Hypervisor, vSwitch & Cloud Models")) }),
        hideLinkBox: true
      };
    }

    // 4) REST API CRUD (also D61 #1 CRUD, D61 #10 URI, D59 #21 REST)
    if ((ctx.acronym && /^(CRUD|URI|REST)$/i.test(ctx.acronym.abbr)) || (/\b(rest api|crud|http)\b/.test(qt) && /\b(post|get|put|patch|delete|create|read|update)\b/.test(probe))) {
      var cruds = [
        { c: "Create", h: "POST" },
        { c: "Read", h: "GET" },
        { c: "Update", h: "PUT / PATCH" },
        { c: "Delete", h: "DELETE" }
      ];
      var svgCR = svgOpen(L("REST API CRUD HTTP 方法對照圖", "REST API CRUD <-> HTTP Methods"), 202)
        + headerTitle(L("REST API 四大動作：CRUD ↔ HTTP Method 一對一對應", "REST API: CRUD <-> HTTP Methods"), acrTag(ctx, "REST / JSON"));
      for (var ci = 0; ci < cruds.length; ci++) {
        var cr = cruds[ci];
        var cHi = new RegExp("\\b" + cr.c.toLowerCase() + "\\b|\\b" + cr.h.toLowerCase().split(" ")[0] + "\\b").test(probe);
        svgCR += box(22 + ci * 151, 56, 138, 82, cr.h, cr.c, cHi ? "green" : "purple", { hi: cHi, fs: 13.0, sfs: 11, subMono: false });
      }
      svgCR += footNote(L("PUT 整筆覆蓋取代；PATCH 只修改部分欄位｜URI 指向目標資源路徑", "PUT replaces full resource | PATCH updates partial fields | URI names target"), 178) + "</svg>";
      return {
        id: "SDN_VISUAL",
        badge: "REST API · CRUD",
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgCR,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, L("🔌 CRUD 對應 HTTP 動詞秒背", "🔌 CRUD Mapped to HTTP Methods")) }),
        hideLinkBox: true
      };
    }

    // 5) SDN / SDA / NBI / SBI / API / VXLAN / LISP / CTS / IBN / ASIC / TCAM / Automation Tools
    if ((ctx.acronym && /^(SDN|SDA|API|SBI|NBI|VXLAN|LISP|CTS|IBN|ASIC|TCAM)$/i.test(ctx.acronym.abbr))
        || /\b(northbound|southbound|disaggregation|decoupl|overlay|underlay|dna center|catalyst center|sdn controller|ansible|puppet|chef|openflow|\bvxlan\b|\blisp\b|\bcts\b|\bibn\b|\basic\b|\btcam\b)\b/.test(qt)) {
      var isTools = /ansible|puppet|chef/.test(qt);
      var isSda = /\b(vxlan|lisp|cts|ibn|overlay|underlay|sda)\b/.test(qt) || (ctx.acronym && /^(SDA|VXLAN|LISP|CTS|IBN)$/i.test(ctx.acronym.abbr));
      var svgSD;
      if (isTools) {
        svgSD = svgOpen(L("Ansible Puppet Chef 自動化比較圖", "Ansible vs Puppet vs Chef"), 204)
          + headerTitle(L("三大自動化工具：Agentless（免裝代理）vs Agent（需裝代理）", "Automation: Agentless Push vs Agent Pull"), "IaC Tools")
          + box(22, 52, 186, 94, "Ansible", "Agentless · SSH · Push · YAML", /ansible/.test(probe) ? "green" : "accent", { hi: /ansible/.test(probe) })
          + box(227, 52, 186, 94, "Puppet", "Agent · Pull · Manifest", /puppet/.test(probe) ? "green" : "purple", { hi: /puppet/.test(probe) })
          + box(432, 52, 186, 94, "Chef", "Agent · Pull · Ruby Cookbook", /chef/.test(probe) ? "green" : "amber", { hi: /chef/.test(probe) })
          + footNote(L("必考差異：Ansible 免裝 Agent（走 SSH + YAML Playbook）", "Ansible is agentless (uses SSH + YAML Playbooks)"), 182) + "</svg>";
      } else if (isSda) {
        svgSD = svgOpen(L("Cisco SD-Access 覆蓋層架構圖", "Cisco SD-Access Fabric"), 208)
          + headerTitle(L("Cisco SDA 織網：Underlay 實體路由 ＋ Overlay (VXLAN/LISP/CTS)", "Cisco SDA Fabric: Underlay + Overlay (VXLAN / LISP / CTS)"), acrTag(ctx, "SDA Fabric"))
          + box(20, 48, 190, 88, "VXLAN (Data Plane)", L("L2 封裝在 UDP/IP 之上\n延伸虛擬網段", "L2 over L3 UDP tunnel"), /vxlan/.test(probe) ? "green" : "accent", { hi: /vxlan/.test(probe), fs: 11.4, sfs: 8.8 })
          + box(225, 48, 190, 88, "LISP (Control Plane)", L("分離主機身分與位置\n查表取代氾濫", "Separates ID & Locator"), /lisp/.test(probe) ? "green" : "purple", { hi: /lisp/.test(probe), fs: 11.4, sfs: 8.8 })
          + box(430, 48, 190, 88, "CTS / SGT (Policy)", L("依群組標籤套安全策略\n不綁 IP 位址", "Scalable Group Tags"), /cts|trustsec/.test(probe) ? "green" : "amber", { hi: /cts|trustsec/.test(probe), fs: 11.4, sfs: 8.8 })
          + pill(20, 148, 600, L("IBN = Intent-Based Networking：用「意圖」讓 Catalyst Center 自動下發與驗證全網", "IBN = Intent-Based Networking: declare intent, controller automates & assures"), /ibn/.test(probe) ? "green" : "accent")
          + footNote(L("Underlay = 實體路由骨幹 (如 IS-IS/OSPF)；Overlay = 上層虛擬化 VXLAN/LISP", "Underlay = physical routing | Overlay = virtualized VXLAN + LISP + CTS"), 192) + "</svg>";
      } else {
        svgSD = svgOpen(L("SDN 南北向 API 與控制/資料平面分離圖", "SDN Northbound / Controller / Southbound"), 216)
          + headerTitle(L("SDN 集中控制：Disaggregation（切開 Control 與 Data Plane）", "SDN: Northbound API / Controller / Southbound API"), acrTag(ctx, "SDN"))
          + box(150, 38, 340, 34, L("應用程式 / REST Client / SDK", "Apps / Scripts / REST Clients"), "", "purple", { hi: /northbound|\bnbi\b|\bapi\b|extensib/.test(probe) })
          + arrow(320, 72, 320, 92, "var(--purple)", "cvArrMuted")
          + pill(334, 71, 182, "NBI: Northbound (REST)", /northbound|\bnbi\b/.test(probe) ? "green" : "purple")
          + box(130, 94, 380, 40, L("SDN 控制器（Control Plane 集中上移）", "SDN Controller (Central Control Plane)"), "", "green", { hi: /disaggreg|dna|controller|\bsdn\b/.test(probe) })
          + arrow(320, 134, 320, 154, "var(--accent)", "cvArrBlue")
          + pill(334, 133, 198, "SBI: Southbound (NETCONF)", /southbound|\bsbi\b|openflow/.test(probe) ? "green" : "accent")
          + box(130, 156, 380, 32, L("Switch / Router (Data Plane · ASIC / TCAM)", "Switches / Routers (Data Plane · ASIC / TCAM)"), "", /asic|tcam/.test(probe) ? "green" : "accent", { hi: /asic|tcam/.test(probe) })
          + footNote(L("上接 App＝NBI (REST)；下管設備＝SBI (NETCONF/OpenFlow)；ASIC/TCAM 做硬體高速查表", "Up = NBI (REST) | Down = SBI (NETCONF/OpenFlow) | ASIC/TCAM = hardware forwarding"), 204) + "</svg>";
      }
      return {
        id: "SDN_ARCH_LAYERS",
        badge: isTools ? "Ansible / Puppet / Chef" : (isSda ? "SDA / Overlay" : "SDN · Control / Data"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgSD,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, isTools ? L("⚙️ 免裝 Agent 的就是 Ansible", "⚙️ Ansible = Agentless Push (YAML)") : L("🎼 北接 App、南管設備的集中大腦", "🎼 Centralized SDN Architecture")) }),
        hideLinkBox: true
      };
    }

    // 6) QoS (Policing/Shaping, LLQ/CBWFQ/FIFO, RED/WRED, DSCP EF/AF/DF/CS/IPP, NBAR)
    if ((ctx.acronym && /^(FIFO|RED|WRED|NBAR|IPP|DF|EF|AF|CS|CBWFQ|LLQ)$/i.test(ctx.acronym.abbr))
        || /\b(policing|shaping|llq|cbwfq|fifo|\bred\b|wred|nbar|dscp|ip precedence|\bipp\b|\bef\b|\baf[1-4][1-3]\b|per-hop behavior|drop probability|class selector|default forwarding|expedited forwarding|assured forwarding)\b/.test(qt)) {
      var isPS = /polic|shap/.test(qt);
      var isCong = /fifo|\bred\b|wred|tail drop/.test(probe);
      var svgQ;
      if (isPS) {
        svgQ = svgOpen(L("QoS Policing vs Shaping 比較圖", "QoS Policing vs Shaping"), 206)
          + headerTitle(L("QoS 限速兩大法：Policing（超速丟包）vs Shaping（暫存平滑）", "QoS Rate Limit: Policing (Drop) vs Shaping (Buffer)"), "Rate Limit")
          + box(26, 52, 276, 98, "Policing", L("超標直接丟棄／降標 · 無延遲緩衝", "Drops/re-marks excess · No delay"), "red", { hi: /polic/.test(probe) })
          + box(338, 52, 276, 98, "Shaping", L("超標排進 Buffer 平滑送出 · 增延遲", "Buffers & smooths bursts · Adds delay"), "green", { hi: /shap/.test(probe) })
          + footNote(L("Policing 可雙向（In/Out）；Shaping 僅做出口（Outbound）", "Policing works In/Out | Shaping works Outbound only"), 184) + "</svg>";
      } else if (isCong) {
        svgQ = svgOpen(L("QoS 佇列與壅塞避免機制圖", "QoS Queuing & Congestion Avoidance"), 206)
          + headerTitle(L("QoS 排隊與壅塞避免：FIFO vs RED / WRED 提早丟包防全局同步", "QoS Congestion: FIFO vs RED / WRED"), acrTag(ctx, "Congestion"))
          + box(22, 54, 186, 88, "FIFO", L("先進先出 · 無優先權區分\n(易塞死語音)", "First In First Out\nNo priority"), /fifo/.test(probe) ? "green" : "amber", { hi: /fifo/.test(probe) })
          + box(227, 54, 186, 88, "RED", L("隨機提早丟包\n避免 TCP 集體降速", "Random Early Detect\nPrevents tail drop"), /\bred\b/.test(probe) && !/wred/.test(probe) ? "green" : "accent", { hi: /\bred\b/.test(probe) && !/wred/.test(probe) })
          + box(432, 54, 186, 88, "WRED", L("加權提早丟包\n先丟低優先 DSCP", "Weighted RED\nDrops low-pri first"), /wred/.test(probe) ? "green" : "purple", { hi: /wred/.test(probe) })
          + footNote(L("Tail Drop 會讓所有 TCP 同時退避；WRED 依 DSCP/IPP 權重先犧牲次要流量", "WRED drops lower-priority traffic early so critical TCP keeps flowing"), 182) + "</svg>";
      } else {
        var phb = /\bef\b|expedited/.test(probe) ? "EF" : (/\baf/.test(probe) ? "AF" : (/\bcs\b|class selector/.test(probe) ? "CS" : (/\bdf\b|default forwarding/.test(probe) ? "DF" : (/\bipp\b|precedence/.test(probe) ? "IPP" : (/\bllq\b/.test(probe) ? "LLQ" : (/\bcbwfq\b/.test(probe) ? "CBWFQ" : ""))))));
        svgQ = svgOpen(L("QoS LLQ 與 DSCP 優先權佇列圖", "QoS LLQ, CBWFQ & DSCP PHBs"), 212)
          + headerTitle(L("QoS 標記與佇列：DSCP (6b: DF/AF/EF/CS) ＋ LLQ / CBWFQ", "QoS Marking & Queuing: DSCP (6b) + LLQ / CBWFQ"), acrTag(ctx, phb || "Voice/Video"))
          + box(18, 46, 144, 72, (phb === "DF" ? "★ " : "") + "DF (0)", L("Default 盡力傳送", "Default Best-Effort"), phb === "DF" ? "green" : "", { hi: phb === "DF" })
          + box(172, 46, 144, 72, (phb === "CS" || phb === "IPP" ? "★ " : "") + "CS / IPP (3b)", L("向後相容舊 3-bit", "Legacy 3-bit Compat"), phb === "CS" || phb === "IPP" ? "green" : "purple", { hi: phb === "CS" || phb === "IPP" })
          + box(326, 46, 144, 72, (phb === "AF" ? "★ " : "") + "AFxy (4×3)", L("x=類 · y=丟棄機率", "Class x · Drop y"), phb === "AF" ? "green" : "accent", { hi: phb === "AF" })
          + box(480, 46, 142, 72, (phb === "EF" ? "★ " : "") + "EF (46)", L("即時語音最低延遲", "Voice Strict Pri"), phb === "EF" ? "green" : "amber", { hi: phb === "EF" })
          + pill(18, 132, 298, L("LLQ：嚴格優先佇列（語音插隊不塞車）", "LLQ: Strict Priority Queue (Voice first)"), phb === "LLQ" ? "green" : "amber")
          + pill(326, 132, 296, L("CBWFQ：依類別保證頻寬比例", "CBWFQ: Guaranteed bandwidth per class"), phb === "CBWFQ" ? "green" : "accent")
          + footNote(L("NBAR 負責深度辨識應用流量 (L7)；DSCP 6b = 0–63，AFxy 的 y 越大越先丟", "NBAR classifies apps (L7) | DSCP = 6 bits (0–63), higher AF drop index drops first"), 192) + "</svg>";
      }
      return {
        id: "QOS_QUEUE_DSCP",
        badge: "QoS · " + (isPS ? "Policing/Shaping" : (isCong ? "FIFO/RED/WRED" : (ctx.acronym ? ctx.acronym.abbr : "LLQ / DSCP"))),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgQ,
        tab2HTML: buildCardPlainHTML(c, { head: acrFullBanner(ctx, isPS ? L("🚦 超速要直接丟還是排隊等？", "🚦 Drop Excess or Queue & Smooth?") : L("🎧 QoS 分級標記與低延遲佇列", "🎧 QoS Marking & Priority Queues")) }),
        hideLinkBox: true
      };
    }

    // 7) TCP vs UDP (also D30 #46–47)
    if ((ctx.acronym && /^(TCP|UDP)$/i.test(ctx.acronym.abbr)) || (/\btcp\b/.test(qt) && /\budp\b/.test(qt) && !/\bport\b/.test(ctx.enQ.toLowerCase())) || /\bthree-way handshake|syn-ack\b/.test(qt)) {
      var hiT = ctx.acronym ? ctx.acronym.abbr.toUpperCase() : "";
      var svgTU = svgOpen(L("TCP 與 UDP 傳輸差異對照圖", "TCP vs UDP Comparison"), 206)
        + headerTitle(L("傳輸層雙雄：TCP（掛號可靠）vs UDP（快速盡力傳送）", "Transport Layer: TCP (Reliable) vs UDP (Best-Effort)"), acrTag(ctx, "Layer 4"))
        + box(26, 48, 280, 108, L("TCP（連線導向）", "TCP (Reliable)"), "SYN -> SYN-ACK -> ACK", hiT === "TCP" ? "green" : "accent", { hi: hiT !== "UDP" })
        + pill(44, 126, 244, L("可靠重傳 · 序號 · 視窗流控", "Retransmit · Sequence · Window"), hiT === "TCP" ? "green" : "accent")
        + box(334, 48, 280, 108, L("UDP（無連線）", "UDP (Best-Effort)"), L("無交握 · 低延遲盡力傳送", "No handshake · Low latency"), hiT === "UDP" ? "green" : "amber", { hi: hiT === "UDP" })
        + pill(352, 126, 244, L("語音 · DNS · DHCP · TFTP · SNMP", "Voice · DNS · DHCP · TFTP · SNMP"), hiT === "UDP" ? "green" : "amber")
        + footNote(L("需要 100% 不掉資料選 TCP（20B 標頭）；即時低延遲選 UDP（8B 標頭）", "TCP = 20B header (reliable) | UDP = 8B header (fast, low overhead)"), 186) + "</svg>";
      return {
        id: "TCP_VS_UDP_FLOW",
        badge: "TCP vs UDP",
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgTU,
        tab2HTML: makeAnalogyHTML(
          acrFullBanner(ctx, L("📮 TCP 像掛號簽收包裹，UDP 像快速明信片", "📮 TCP = Registered Mail, UDP = Postcard")),
          L("TCP 先三向交握 (SYN → SYN-ACK → ACK)，漏了自動重寄；UDP 直接發送，速度最快但掉了不管。", "TCP uses a 3-way handshake and retransmits drops; UDP sends immediately with minimal overhead."),
          coreBullets(c, 3)
        ),
        hideLinkBox: true
      };
    }

    // 8) L2 Switch Learn / Forward / Flood
    if (/\b(unknown unicast|frame flooding|mac address table|cam table|aging)\b/.test(qt) && !/\b(stp|rstp|flapping|port[- ]security)\b/.test(qt)) {
      var svgSW = svgOpen(L("L2 交換器 MAC 學習與氾濫流程圖", "L2 Switch MAC Learn / Forward / Flood"), 206)
        + headerTitle(L("Switch 鐵律：看來源 MAC 學習（300s），看目的 MAC 轉發／氾濫", "Switch: Learn Src MAC (300s), Forward/Flood on Dst MAC"), "Layer 2")
        + box(18, 62, 118, 68, L("收到訊框", "Ingress Frame"), "Src -> Dst", "accent")
        + arrow(136, 96, 164, 96, "var(--accent)", "cvArrBlue")
        + box(166, 46, 174, 46, L("① 學 Src MAC", "1. Learn Src MAC"), L("寫入 CAM (預設 300s)", "CAM table (300s)"), "green", { hi: /aging/.test(qt) })
        + box(166, 102, 174, 46, L("② 查 Dst MAC", "2. Lookup Dst MAC"), L("比對表內有無紀錄", "Match entry?"), "purple")
        + arrow(340, 116, 384, 72, "var(--green-solid)", "cvArrGreen")
        + arrow(340, 134, 384, 134, "var(--amber-solid)", "cvArrAmber")
        + box(386, 46, 234, 46, L("命中 → 單播轉發", "Hit -> Forward Unicast"), L("僅從對應埠送出", "Egress port only"), "green")
        + box(386, 106, 234, 46, L("未命中/廣播 → 氾濫", "Unknown/Bcast -> Flood"), L("除來源埠外全埠複製", "All ports except ingress"), "amber", { hi: /flood|unknown/.test(qt) })
        + footNote(L("Switch 每埠獨立碰撞域，但不切開廣播域（要靠 VLAN / Router）", "Switch separates collision domains, not broadcast domains"), 184) + "</svg>";
      return {
        id: "SWITCH_L2_FLOW",
        badge: L("L2 交換 · 轉發/氾濫", "L2 Switch · Forward/Flood"),
        tab2Label: L("💡 白話比喻", "💡 Intuition"),
        svg: svgSW,
        tab2HTML: makeAnalogyHTML(
          L("🏨 櫃台先記來賓房號（Src），找不到收件人（Dst）就全館廣播", "🏨 Log sender's room, page everyone if destination is unknown"),
          L("未知單播或廣播會複製送到同 VLAN 除了來源埠以外的所有活動連接埠。", "Unknown unicast and broadcast frames flood out every active port in that VLAN except ingress."),
          coreBullets(c, 3)
        ),
        hideLinkBox: true
      };
    }

    // 9) RFC 1918 Private IPv4
    if (/\b(rfc\s*1918|private ipv4)\b/.test(probe)) {
      var svgRF = svgOpen(L("RFC 1918 私有 IPv4 位址範圍圖", "RFC 1918 Private IPv4 Ranges"), 204)
        + headerTitle(L("RFC 1918 私有 IPv4：內網可重複用 → 搭 NAT 省公網 IP", "RFC 1918 Private IPv4 (+ NAT Saves Public IPs)"), "RFC 1918")
        + box(22, 54, 186, 88, "10.0.0.0/8", "10.0.0.0 – 10.255.255.255", "accent", { hi: true })
        + box(227, 54, 186, 88, "172.16.0.0/12", "172.16.0.0 – 172.31.255.255", "green", { hi: true })
        + box(432, 54, 186, 88, "192.168.0.0/16", "192.168.0.0 – 192.168.255.255", "purple", { hi: true })
        + footNote(L("公網無法直接路由私網 IP，必須透過 NAT/PAT 轉譯上網", "Non-routable on Internet; translated via NAT/PAT"), 180) + "</svg>";
      return {
        id: "RFC1918_PRIVATE",
        badge: L("RFC 1918 · 私有位址", "RFC 1918 Private"),
        tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
        svg: svgRF,
        tab2HTML: buildCardPlainHTML(c, { head: L("🏠 三段必背私有網段與 NAT 好處", "🏠 3 Private Blocks + IPv4 Relief") }),
        hideLinkBox: true
      };
    }

    // 10) OSI 7-Layer & PDU
    if (!ctx.isStpDeck && !ctx.isOspfDeck && ctx.deck !== "JW2D10" && ctx.deck !== "JW1D02") {
      var qLower = ctx.enQ.toLowerCase();
      var isOsiDeck = (ctx.deck === "JW1D03" || ctx.deck === "W1D3");
      var isOsiQ = /\b(osi model|osi layer|tcp\/ip model|tcp\/ip suite|which layer|what layer|name of the layer|\bpdu\b|de-?encapsulat|encapsulat(?:e|ion))\b/.test(qLower);
      if (isOsiDeck || isOsiQ) {
        var layers = [
          { l: "L7", name: "Application", pdu: "Data" },
          { l: "L6", name: "Presentation", pdu: "Data" },
          { l: "L5", name: "Session", pdu: "Data" },
          { l: "L4", name: "Transport", pdu: "Segment" },
          { l: "L3", name: "Network", pdu: "Packet" },
          { l: "L2", name: "Data Link", pdu: "Frame" },
          { l: "L1", name: "Physical", pdu: "Bits" }
        ];
        var pr = qLower + " " + ans;
        var hi = layers.find(function (ly) { return new RegExp("\\blayer\\s*" + ly.l[1] + "\\b|\\b" + ly.name.toLowerCase() + "\\b").test(pr); })
          || layers.find(function (ly) { return ly.pdu !== "Data" && new RegExp("\\b" + ly.pdu.toLowerCase() + "\\b").test(pr); });
        if (hi) {
          var svgOS = svgOpen(L("OSI 七層與 PDU 對照圖", "OSI 7-Layer Model & PDUs"), 210)
            + headerTitle(L("OSI 七層模型與 PDU 打包名稱", "OSI 7-Layer Model & PDU Names"), hi.l + " " + hi.name + " = " + hi.pdu);
          for (var li = 0; li < layers.length; li++) {
            var ly = layers[li];
            var isHi = ly.l === hi.l;
            svgOS += box(20 + li * 86, isHi ? 44 : 58, 79, isHi ? 100 : 86, ly.l, ly.pdu, isHi ? "green" : "accent", { hi: isHi, fs: 14, sfs: 9.6, subMono: false })
              + '<text x="' + (20 + li * 86 + 39.5) + '" y="162" text-anchor="middle" font-family="' + FONT + '" font-size="8.6" fill="var(--muted)">' + esc(ly.name.slice(0, 10)) + "</text>";
          }
          svgOS += footNote(L("口訣 (L1→L7)：Please Do Not Throw Sausage Pizza Away｜L4→L1：Segment/Packet/Frame/Bits", "L1->L7: Please Do Not Throw Sausage Pizza Away | L4->L1: Segment/Packet/Frame/Bits"), 190) + "</svg>";
          return {
            id: "OSI_LAYER_PDU",
            badge: "OSI · " + hi.l + " " + hi.name + " (" + hi.pdu + ")",
            tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
            svg: svgOS,
            tab2HTML: buildCardPlainHTML(c, { head: L("📚 " + hi.l + " " + hi.name + " 對應資料單元：" + hi.pdu, "📚 " + hi.l + " " + hi.name + " PDU: " + hi.pdu) })
          };
        }
      }
    }

    return null;
  }

  /* =====================================================================
     7. TIER 3 — Universal Card-Data Engines + Last-Resort Acronym Expander
     ===================================================================== */
  function tryMcqContrast(c, optOrder) {
    if (!c.options || !c.options.length || !c.answer || !c.answer.length) return null;
    var ord = buildOrder(c, optOrder);
    var ansItems = [];
    for (var i = 0; i < ord.length; i++) {
      var oi = ord[i];
      if (c.answer.indexOf(oi) !== -1) {
        var oTxt = optText(c.options[oi]);
        var nTxt = c.opt_notes ? optNoteText(c.opt_notes[oi]) : "";
        ansItems.push({ letter: LETTERS[i], text: oTxt, note: nTxt });
      }
    }
    if (!ansItems.length) return null;

    var trapRaw = activeLang === "en" ? String(c.trap_en || "").trim() : String(c.trap_zh || c.trap_en || "").trim();
    if (activeLang === "en" && hasCjk(trapRaw)) trapRaw = "";
    var coreRaw = stripMd(activeLang === "en" ? (c.core_en || "") : (c.core_zh || ""));
    var showTrap = Boolean(trapRaw && stripMd(trapRaw) !== coreRaw);
    var focusHead = activeLang === "en" && hasCjk(c.topic) ? "" : stripMd(c.topic || "");
    var visualHTML = '<div class="cv-html-vis">'
      + (focusHead ? ('<div class="cv-hv-head">' + L("🎯 核心考點：", "🎯 Focus: ") + mdInline(focusHead) + "</div>") : "")
      + ansItems.map(function (a) {
          var cleanReason = a.note ? a.note.replace(/^(正確|Correct)\s*[—\-:：]?\s*/i, "") : "";
          return '<div class="cv-hv-win">'
            + '<div class="cv-hv-win-top"><span class="cv-hv-badge">' + L("✓ 正解 ", "✓ Correct ") + esc(a.letter) + '</span><span class="cv-hv-win-txt">' + mdInline(a.text) + "</span></div>"
            + (cleanReason ? ('<div class="cv-hv-win-why">' + mdInline(cleanReason) + "</div>") : "")
            + "</div>";
        }).join("")
      + (showTrap ? ('<div class="cv-hv-trap"><b>' + L("⚡ 秒殺關鍵：", "⚡ Key Takeaway: ") + "</b>" + mdInline(trapRaw) + "</div>") : "")
      + "</div>";

    return {
      id: "MCQ_CONTRAST",
      badge: L("本題秒殺摘要 · ", "Key Takeaway · ") + ansItems.map(function (x) { return x.letter; }).join("+"),
      isHtmlVisual: true,
      singlePane: true,
      visualHTML: visualHTML,
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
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
    if (/possible values|you don't have/i.test(rawAns)) return null;

    var zhParts = activeLang === "en" ? [] : rawZh.split(/\r?\n|／|、/).map(stripMd).filter(Boolean);
    var gap = 10;
    var w = Math.floor((600 - gap * (parts.length - 1)) / parts.length);
    var headTitle = activeLang === "en" ? (c.en_q || "Key Items") : (c.zh_q || c.en_q || "本題關鍵要點");
    var centerPill = activeLang === "en"
      ? (c.topic && !hasCjk(c.topic) ? stripMd(c.topic) : "Core Answer")
      : stripMd(c.topic || c.deckLabel || "本題核心答案");
    var svg = svgOpen(L("本題多項要點展開圖", "Multi-Item Key Points"), 206)
      + headerTitle(headTitle, L(parts.length + " 項要點", parts.length + " Items"))
      + pill(190, 40, 260, centerPill, "accent");
    for (var i = 0; i < parts.length; i++) {
      var bx = 20 + i * (w + gap);
      var cx = bx + w / 2;
      var subTxt = (activeLang !== "en" && zhParts[i] && zhParts[i] !== parts[i]) ? zhParts[i] : "";
      svg += arrow(320, 62, cx, 84, "var(--green-solid)", "cvArrGreen")
        + box(bx, 86, w, 72, parts[i], subTxt, "green", { hi: true, fs: 10.6, sfs: 9.0, subMono: false });
    }
    svg += footNote(L("一次記齊這 " + parts.length + " 個關鍵項目（點擊「白話精講」查看原理解釋）",
                      "Remember all " + parts.length + " items together — see Plain Breakdown for details"), 186) + "</svg>";

    return {
      id: "MULTI_ITEM_MAP",
      badge: L("本題要點 · " + parts.length + " 項記憶", "Key Items · " + parts.length),
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: L("🧩 這題包含 " + parts.length + " 個關鍵項目", "🧩 " + parts.length + " Key Items to Memorize") }),
      hideLinkBox: true
    };
  }

  function tryComparisonSplit(c) {
    var trap = stripMd(activeLang === "en" ? (c.trap_en || "") : (c.trap_zh || ""));
    if (!trap || (activeLang === "en" && hasCjk(trap))) return null;
    var segs = trap.split(/[｜|]/).map(function (s) {
      return s.replace(/^(必考對比|考場對比陷阱|秒背對照|秒分對照|易錯對比|對比|記法|口訣|Key contrast|Compare)[：:]\s*/i, "").trim();
    }).filter(Boolean);
    if (segs.length !== 2 || segs[0].length < 5 || segs[1].length < 5 || segs[0].length > 52 || segs[1].length > 52) return null;

    var splitPair = function (s) {
      var m = s.match(/^([^＝=→：:]+)[＝=→：:](.+)$/);
      return m ? { h: m[1].trim(), b: m[2].trim() } : { h: s, b: "" };
    };
    var leftP = splitPair(segs[0]), rightP = splitPair(segs[1]);
    var svg = svgOpen(L("本題雙概念對比圖", "Side-by-Side Concept Contrast"), 202)
      + headerTitle(L("易混淆對比秒記（取自本題考點）", "Side-by-Side Concept Contrast"), c.badge || "")
      + box(24, 52, 272, 92, leftP.h, leftP.b, "accent", { hi: true, fs: 12.0, sfs: 10.0, subMono: false })
      + '<circle cx="320" cy="98" r="18" fill="var(--bg-inset)" stroke="var(--border-strong)" stroke-width="1.4"/>'
      + '<text x="320" y="102" text-anchor="middle" font-family="' + FONT + '" font-size="10.5" font-weight="800" fill="var(--amber)">VS</text>'
      + box(344, 52, 272, 92, rightP.h, rightP.b, "green", { hi: true, fs: 12.0, sfs: 10.0, subMono: false })
      + footNote(L("考場看到題幹關鍵字，立刻用這組 VS 分辨不要選反", "Spot the keyword and separate these two easily confused terms"), 178) + "</svg>";

    return {
      id: "COMPARISON_SPLIT",
      badge: L("易混對比 · 本題 VS", "Contrast · VS"),
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: L("⚖️ 把這兩個容易搞反的概念一次分開", "⚖️ Separate Both Concepts at a Glance") })
    };
  }

  // Last-resort fallback ONLY for pure standalone abbreviations (LAN, WAN, SOHO, DCE/DTE, PSTN, POTS, VoIP, MPLS, DSL, Hz..THz)
  function tryAcronymExpander(c, ctx) {
    if (!ctx || !ctx.acronym) return null;
    var acr = ctx.acronym.abbr;
    var ansFirst = ctx.acronym.full;
    var words = ansFirst.replace(/[()]/g, " ").split(/[\s-]+/).filter(Boolean);
    var letters = acr.replace(/[^A-Z0-9]/g, "").split("");
    if (letters.length < 2 || letters.length > 6 || !words.length) return null;

    var gap = 10;
    var boxW = Math.floor((600 - gap * (letters.length - 1)) / letters.length);
    var subText = activeLang === "en" ? (c.topic && !hasCjk(c.topic) ? c.topic : "CCNA Standard Term") : (c.topic || "");
    var mainLabel = activeLang === "en" ? ansFirst : (c.ans_zh || ansFirst);
    var svg = svgOpen(acr + " Acronym Breakdown", 206)
      + headerTitle(L("縮寫逐字拆解：", "Acronym: ") + acr + " = " + ansFirst, c.badge || "");
    for (var i = 0; i < letters.length; i++) {
      var bx = 20 + i * (boxW + gap);
      var wd = words[i] || "";
      svg += box(bx, 48, boxW, 56, letters[i], wd, i % 2 === 0 ? "accent" : "purple", { hi: true, fs: 18, sfs: 9.8, subMono: false });
    }
    svg += box(20, 122, 600, 44, mainLabel, subText, "green", { fs: 11.4, subMono: false })
      + footNote(L("純術語縮寫卡：記住首字母 " + letters.join("-") + " 與對應全稱即可秒答",
                   "Pure acronym card: pair letters " + letters.join("-") + " with the full term"), 190)
      + "</svg>";

    return {
      id: "ACRONYM_EXPANDER",
      badge: L("縮寫拆解 · ", "Acronym · ") + acr,
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      svg: svg,
      tab2HTML: buildCardPlainHTML(c, { head: L("🔤 " + acr + " 完整意思與實戰用途", "🔤 " + acr + " Full Name & Usage") }),
      hideLinkBox: true
    };
  }

  function buildClozeConceptMap(c, optOrder) {
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var ansSrc = activeLang === "en" ? (c.ans_en || "") : (c.ans_zh || c.ans_en);
    var ansTxt = stripMd(String(ansSrc || resolveAnswerSummary(c, optOrder) || L("見右側正解", "See answer")).split(/\r?\n/)[0]);
    var qShort = stripMd(activeLang === "en" ? (c.en_q || "") : (c.zh_q || c.en_q || c.topic || "本題考點"));
    var trapRaw = activeLang === "en" ? String(c.trap_en || "").trim() : String(c.trap_zh || c.trap_en || "").trim();
    if (activeLang === "en" && hasCjk(trapRaw)) trapRaw = "";
    var coreSrc = activeLang === "en" ? (c.core_en || "") : (c.core_zh || c.core_en || "");
    var showTrap = Boolean(trapRaw && stripMd(trapRaw) !== stripMd(coreSrc));
    var bullets = coreBullets(c, 3);

    var flowHTML = isCloze && (c.ans_en || c.ans_zh)
      ? '<div class="cv-hv-flow">' + fillClozeBlankHTML(c.en_q, activeLang === "en" ? (c.ans_en || "") : (c.ans_en || c.ans_zh)) + "</div>"
      : '<div class="cv-hv-flow">' + mdInline(qShort) + ' <span class="cv-hv-arrow">→</span> <span class="cv-blank-ans">' + esc(ansTxt) + "</span></div>";

    var visualHTML = '<div class="cv-html-vis">'
      + flowHTML
      + (bullets.length ? ('<ul class="cv-takeaways cv-hv-ul">' + bullets.map(function (b) { return "<li>" + mdInline(b) + "</li>"; }).join("") + "</ul>") : "")
      + (showTrap ? ('<div class="cv-hv-trap"><b>' + L("⚡ 考場避坑：", "⚡ Exam Tip: ") + "</b>" + mdInline(trapRaw) + "</div>") : "")
      + "</div>";

    return {
      id: "CLOZE_CONCEPT_MAP",
      badge: L("本題專屬精解", "Focused Concept Card"),
      isHtmlVisual: true,
      singlePane: true,
      visualHTML: visualHTML,
      tab2Label: L("💡 白話精講", "💡 Plain Breakdown"),
      tab2HTML: visualHTML,
      hideLinkBox: true
    };
  }

  /* =====================================================================
     8. Unified 3-Tier Resolver ("Anatomy-First, Acronym-Last-Resort")
     ===================================================================== */
  function resolveCardVisual(c, selOrig, optOrder) {
    if (!c) return buildClozeConceptMap({}, optOrder);
    var enQ = String(c.en_q || "");
    var topicL = String(c.topic || "").toLowerCase();
    var deck = String(c.deck || "");
    var qAndT = (topicL + " " + enQ.toLowerCase());
    var coreL = String(c.core_en || "").toLowerCase();
    var ansL = "";
    if (c.options && c.options.length && c.answer && c.answer.length) {
      ansL = c.answer.map(function (oi) {
        var o = c.options[oi];
        return stripMd(typeof o === "string" ? o : (o && (o.en || o.zh)) || "");
      }).join(" ").toLowerCase();
    } else if (c.ans_en) {
      ansL = stripMd(String(c.ans_en).split(/\r?\n/)[0]).toLowerCase();
    }

    // Extract acronym question info so Tier 2 diagrams display the full expansion!
    var acronym = null;
    var mAcr = enQ.match(/what does\s+['"]?([A-Za-z0-9/+\-]{2,10})['"]?\s+(?:(?:in|of)\b[^?]*\s+)?stand for/i);
    if (!mAcr) mAcr = enQ.match(/what does\s+['"]?([A-Za-z0-9/+\-]{2,10})['"]?\s+attack\s+stand for/i);
    if (mAcr) {
      var fullAns = stripMd(String(c.ans_en || "").split(/\r?\n/)[0].trim());
      if (fullAns) acronym = { abbr: mAcr[1].toUpperCase(), full: fullAns };
    }

    var isCopperStp = /shielded twisted|utp\s*(?:vs\.?|\/|and)\s*stp/.test(qAndT);
    var isStpDeck = /^(W4D1|W4D2|W4D3|W4D4|JW3D20|JW3D21|JW3D22)$/.test(deck);
    var isStpText = !isCopperStp && /\b(stp|rstp|pvst|spanning-tree|bpdu|root bridge|designated port)\b/.test(qAndT);
    var ctx = {
      deck: deck,
      enQ: enQ,
      topicL: topicL,
      qAndT: qAndT,
      coreL: coreL,
      ansL: ansL,
      acronym: acronym,
      isCopperStp: isCopperStp,
      isStpDeck: isStpDeck,
      isStpText: isStpText,
      isOspfDeck: /^(W6D[1-6]|JW4D2[6-8])$/.test(deck)
    };

    // Tier 1: Data-Driven Structural & Math Visualizers
    var r = tryDragDropVisual(c)
      || tryCliDissector(c)
      || tryLiveIpv4Math(c, optOrder);
    if (r) return r;

    // Tier 2: Surgical Anatomy & Protocol Visualizers (run BEFORE acronym letter boxes!)
    r = tryStpRootElectionLive(c, ctx)
      || tryVlan8021qTagBits(c, ctx)
      || tryStpMicroVisual(c, ctx)
      || trySviVsRoas(c, ctx)
      || tryVlanDtpVtpEtherChannel(c, ctx)
      || tryAdLadder(c, ctx)
      || tryRoutingTaxonomy(c, ctx)
      || tryOspfMicroVisual(c, ctx)
      || tryIpv4HeaderField(c, ctx)
      || tryIpProtocolNumber(c, ctx)
      || tryIpv4ClassBits(c, ctx)
      || tryCidrConcept(c, ctx)
      || tryEthFrameFields(c, ctx)
      || tryDuplexCsmaErrors(c, ctx)
      || tryEthernetMediaStandards(c, ctx)
      || tryIpv6MicroVisual(c, ctx)
      || tryWirelessMicroVisual(c, ctx)
      || tryDataFormatsVisual(c, ctx)
      || tryPortVisuals(c, ctx)
      || tryCoreServicesVisuals(c, ctx)
      || trySecurityMicroVisual(c, ctx)
      || tryArchCloudSdnVisuals(c, ctx);
    if (r) return r;

    // Tier 3: Universal Per-Question Engines + Last-Resort Pure Acronym Expander
    return tryMcqContrast(c, optOrder)
      || tryMultiItemMap(c)
      || tryComparisonSplit(c)
      || tryAcronymExpander(c, ctx)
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
    var isEn = activeLang === "en";
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var rawAns = stripMd(String((isEn ? (c.ans_en || "") : (c.ans_en || c.ans_zh)) || "").split(/\r?\n/)[0].trim());
    var takeSrc = isEn ? (c.trap_en || c.core_en || "") : (c.trap_zh || c.core_zh || c.trap_en || c.core_en || "");
    if (isEn && hasCjk(takeSrc)) takeSrc = "";
    var takeaway = firstSentence(takeSrc, 130);

    var headLine = "";
    if (isCloze && rawAns) {
      headLine = '<div class="cv-cl-sentence">' + fillClozeBlankHTML(c.en_q, rawAns) + "</div>";
    } else {
      var ansSum = resolveAnswerSummary(c, optOrder);
      if (ansSum) headLine = '<div class="cv-cl-ans"><strong>' + L("正解：", "Answer: ") + "</strong>" + mdInline(ansSum) + "</div>";
    }
    if (!headLine && !takeaway) return "";
    return '<div class="cv-card-link-box">'
      + '<div class="cv-cl-lbl">' + L("📌 本題直接對照", "📌 Direct Card Link") + "</div>"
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
     10. Interactive 5-Second Micro-Labs (6 Labs) + Lightbox + Sibling Index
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
        + '<div class="cv-lab-head"><span>' + L("🎛️ 5 秒動手玩：Bridge Priority + VLAN 即時試算", "🎛️ Interactive Lab: Bridge Priority + VLAN") + '</span><span class="cv-lab-hint">' + L("點一下就懂 4096", "See 4096 steps live") + "</span></div>"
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
        + '<div class="cv-lab-head"><span>' + L("🎛️ 5 秒動手玩：切換遮罩看區塊與二進位對齊", "🎛️ Interactive Lab: Mask & Binary Alignment") + '</span><span class="cv-lab-hint">' + L("目標 IP：", "Target IP: ") + esc(targetIp) + "</span></div>"
        + '<div class="cv-lab-ctrls">' + prefBtns
        + '<button type="button" class="cv-lab-btn" data-sub-bin-tog="1">' + L("🔢 顯示二進位", "🔢 Show Binary") + "</button>"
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
        + '<div class="cv-lab-head"><span>' + L("🎛️ 5 秒動手玩：EUI-64 三步位元翻轉演示", "🎛️ Interactive Lab: EUI-64 3-Step Bit Flip") + '</span><span class="cv-lab-hint">' + L("點步驟看變化", "Click each step") + "</span></div>"
        + '<div class="cv-lab-ctrls">'
        + '<button type="button" class="cv-lab-chip active" data-eui-step="1">' + L("① 原始 48-bit MAC", "1. 48-bit MAC") + "</button>"
        + '<button type="button" class="cv-lab-chip" data-eui-step="2">' + L("② 切半塞 FFFE", "2. Insert FFFE") + "</button>"
        + '<button type="button" class="cv-lab-chip" data-eui-step="3">' + L("③ 第 7 位反轉 (U/L)", "3. Flip 7th Bit (U/L)") + "</button>"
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
        + '<div class="cv-lab-head"><span>' + L("🎛️ 5 秒動手玩：Subnet Mask ↔ Wildcard 反相器", "🎛️ Interactive Lab: Subnet <-> Wildcard Inverter") + '</span><span class="cv-lab-hint">' + L("0=必同 · 1=忽略", "0=match · 1=ignore") + "</span></div>"
        + '<div class="cv-lab-ctrls">' + wBtns + "</div>"
        + '<div class="cv-lab-out" data-wc-out></div>'
        + "</div>";
    }

    // Lab E: Interactive 802.1Q 32-Bit Tag Field Explorer
    if (vis.id === "VLAN_8021Q_TAG_BITS") {
      var initF = (vis.meta && ["TPID", "PCP", "DEI", "VID"].indexOf(vis.meta.field) !== -1) ? vis.meta.field : "TPID";
      var fBtns = [
        { k: "TPID", lbl: "TPID (16b)" },
        { k: "PCP", lbl: "PCP (3b)" },
        { k: "DEI", lbl: "DEI (1b)" },
        { k: "VID", lbl: "VID (12b)" }
      ].map(function (f) {
        return '<button type="button" class="cv-lab-chip' + (f.k === initF ? " active" : "") + '" data-qtag-f="' + f.k + '">' + f.lbl + "</button>";
      }).join("");
      return '<div class="cv-lab" data-cv-lab="TAG8021Q" data-field="' + initF + '">'
        + '<div class="cv-lab-head"><span>' + L("🎛️ 5 秒動手玩：點開 802.1Q 的 4 個欄位看 bit 位置", "🎛️ Interactive Lab: Explore All 4 802.1Q Tag Fields") + '</span><span class="cv-lab-hint">16 + 3 + 1 + 12 = 32 bits</span></div>'
        + '<div class="cv-lab-ctrls">' + fBtns + "</div>"
        + '<div class="cv-lab-out" data-qtag-out></div>'
        + "</div>";
    }

    // Lab F: IPv6 Compression 2-Rule Live Stepper
    if (vis.id === "IPV6_COMPRESS" || (vis.id === "IPV6_PREFIX_SCOPE" && /\b(abbreviat|compress|shorten|leading zero|double colon)\b/.test(probe))) {
      var v6Full = extractIpv6Sample(c);
      return '<div class="cv-lab" data-cv-lab="IPV6_COMPRESS" data-addr="' + esc(v6Full) + '" data-step="1">'
        + '<div class="cv-lab-head"><span>' + L("🎛️ 5 秒動手玩：IPv6 縮寫兩步驟演示", "🎛️ Interactive Lab: IPv6 Compression Stepper") + '</span><span class="cv-lab-hint">128 bits = 8 hextets</span></div>'
        + '<div class="cv-lab-ctrls">'
        + '<button type="button" class="cv-lab-chip active" data-v6c-step="1">' + L("① 完整 128-bit", "1. Full 128-bit") + "</button>"
        + '<button type="button" class="cv-lab-chip" data-v6c-step="2">' + L("② 去前導 0", "2. Drop Leading 0s") + "</button>"
        + '<button type="button" class="cv-lab-chip" data-v6c-step="3">' + L("③ 縮 :: (限 1 次)", "3. Collapse :: (Once)") + "</button>"
        + "</div>"
        + '<div class="cv-lab-out" data-v6c-out></div>'
        + "</div>";
    }

    if (window.__CCNA_MICRO_LABS__ && typeof window.__CCNA_MICRO_LABS__.buildHTML === "function") {
      return window.__CCNA_MICRO_LABS__.buildHTML(c, vis, {
        L: L, esc: esc, stripMd: stripMd, toBin8: toBin8, toBinN: toBinN,
        getLang: function () { return activeLang; }
      }) || "";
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
        var out = lab.querySelector("[data-stp-out]");
        if (out) {
          out.innerHTML =
            '<div class="cv-lab-bits"><span class="cv-bit-net" title="' + L("前 4-bit Priority", "Top 4-bit Priority") + '">' + toBinN(pri / 4096, 4) + '</span><span class="cv-bit-host" title="' + L("後 12-bit VLAN ID", "Lower 12-bit VLAN ID") + '">' + toBinN(vlan, 12) + "</span>"
            + '<span class="cv-lab-eq"> → ' + L("實際有效值", "Effective") + " <strong>" + pri + " + " + vlan + " = " + eff + "</strong></span></div>"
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
        btn.addEventListener("click", function () { lab.setAttribute("data-pri", this.getAttribute("data-stp-set")); renderStp(); });
      });
      var vEl = lab.querySelector("[data-stp-vlan]");
      if (vEl) vEl.addEventListener("input", function () { lab.setAttribute("data-vlan", this.value || "1"); renderStp(); });
      renderStp();
    } else if (type === "SUBNET") {
      var renderSub = function () {
        var ip = lab.getAttribute("data-base-ip") || "10.10.13.214";
        var p = Number(lab.getAttribute("data-cur-p")) || 28;
        var showBin = lab.getAttribute("data-bin") === "1";
        var info = calcCidr(ip + "/" + p);
        if (!info) return;
        lab.querySelectorAll("[data-sub-p]").forEach(function (b) { b.classList.toggle("active", Number(b.getAttribute("data-sub-p")) === p); });
        var bTog = lab.querySelector("[data-sub-bin-tog]");
        if (bTog) {
          bTog.classList.toggle("active", showBin);
          bTog.textContent = showBin ? L("🔢 隱藏二進位", "🔢 Hide Binary") : L("🔢 顯示二進位", "🔢 Show Binary");
        }
        var netBits = Math.max(0, Math.min(8, p - 24));
        var ipB = toBin8(Number(ip.split(".")[3]));
        var netB = toBin8(Number(info.net.split(".")[3]));
        var binHTML = showBin
          ? '<div class="cv-lab-bits" style="margin-top:6px;">' + L("末位組 IP：", "Last octet IP: ")
            + '<span class="cv-bit-net">' + ipB.slice(0, netBits) + '</span><span class="cv-bit-host">' + ipB.slice(netBits) + "</span>"
            + "　" + L("網段：", "Net: ") + '<span class="cv-bit-net">' + netB.slice(0, netBits) + '</span><span class="cv-bit-host">' + netB.slice(netBits) + "</span></div>"
          : "";
        var out = lab.querySelector("[data-sub-out]");
        if (out) {
          out.innerHTML =
            '<div class="cv-lab-cli">' + L("遮罩 ", "Mask ") + info.mask + "｜" + L("區塊 ", "Block ") + "<strong>" + info.blockSize + "</strong>｜" + L("可用 ", "Usable ") + "<strong>" + info.hosts + "</strong>" + L(" 台", " hosts") + "</div>"
            + '<div class="cv-lab-cli">' + L("網段 ", "Net ") + info.net + " ～ " + L("廣播 ", "Bcast ") + info.bcast + "（" + info.first + " – " + info.last + "）</div>"
            + binHTML;
        }
      };
      lab.querySelectorAll("[data-sub-p]").forEach(function (btn) {
        btn.addEventListener("click", function () { lab.setAttribute("data-cur-p", this.getAttribute("data-sub-p")); renderSub(); });
      });
      var bt = lab.querySelector("[data-sub-bin-tog]");
      if (bt) bt.addEventListener("click", function () { lab.setAttribute("data-bin", lab.getAttribute("data-bin") === "1" ? "0" : "1"); renderSub(); });
      renderSub();
    } else if (type === "EUI64") {
      var renderEui = function () {
        var mac = lab.getAttribute("data-mac") || "001A2B3C4D5E";
        var step = Number(lab.getAttribute("data-step")) || 1;
        lab.querySelectorAll("[data-eui-step]").forEach(function (b) { b.classList.toggle("active", Number(b.getAttribute("data-eui-step")) === step); });
        var firstByte = parseInt(mac.slice(0, 2), 16);
        var flippedByte = firstByte ^ 2;
        var origBin = toBin8(firstByte), flipBin = toBin8(flippedByte);
        var fHex = flippedByte.toString(16).toUpperCase();
        if (fHex.length < 2) fHex = "0" + fHex;
        var out = lab.querySelector("[data-eui-out]");
        if (!out) return;
        if (step === 1) {
          out.innerHTML = '<div class="cv-lab-cli">48-bit MAC: <strong>' + mac.slice(0, 4) + "." + mac.slice(4, 8) + "." + mac.slice(8, 12) + "</strong> (" + L("前半 ", "Left ") + mac.slice(0, 6) + " | " + L("後半 ", "Right ") + mac.slice(6, 12) + ")</div>";
        } else if (step === 2) {
          out.innerHTML = '<div class="cv-lab-cli">' + L("插入 FFFE → ", "Insert FFFE -> ") + "<strong>" + mac.slice(0, 4) + ":" + mac.slice(4, 6) + "FF:FE" + mac.slice(6, 8) + ":" + mac.slice(8, 12) + "</strong> (" + L("補滿 64 bits", "64 bits") + ")</div>";
        } else {
          out.innerHTML = '<div class="cv-lab-bits">' + L("首字元 ", "Byte 1 ") + "0x" + mac.slice(0, 2) + ": " + origBin.slice(0, 6) + '<span class="cv-bit-flip">' + origBin[6] + "</span>" + origBin[7]
            + " → 0x" + fHex + ": " + flipBin.slice(0, 6) + '<span class="cv-bit-flip">' + flipBin[6] + "</span>" + flipBin[7] + "</div>"
            + '<div class="cv-lab-cli">' + L("完成 EUI-64：", "EUI-64 Result: ") + "<strong>" + fHex + mac.slice(2, 4) + ":" + mac.slice(4, 6) + "FF:FE" + mac.slice(6, 8) + ":" + mac.slice(8, 12) + "</strong></div>";
        }
      };
      lab.querySelectorAll("[data-eui-step]").forEach(function (btn) {
        btn.addEventListener("click", function () { lab.setAttribute("data-step", this.getAttribute("data-eui-step")); renderEui(); });
      });
      renderEui();
    } else if (type === "WILDCARD") {
      var renderWc = function () {
        var p = Number(lab.getAttribute("data-cur-p")) || 24;
        var info = calcCidr("192.168.1.0/" + p);
        if (!info) return;
        lab.querySelectorAll("[data-wc-p]").forEach(function (b) { b.classList.toggle("active", Number(b.getAttribute("data-wc-p")) === p); });
        var out = lab.querySelector("[data-wc-out]");
        if (out) {
          out.innerHTML =
            '<div class="cv-lab-cli">255.255.255.255 − ' + info.mask + " = <strong>" + info.wildcard + "</strong></div>"
            + '<div class="cv-lab-cli">' + L("ACL 寫法：", "ACL syntax: ") + "<code>permit 192.168.1.0 " + info.wildcard + "</code> (" + info.size + L(" 個位址", " addresses") + ")</div>";
        }
      };
      lab.querySelectorAll("[data-wc-p]").forEach(function (btn) {
        btn.addEventListener("click", function () { lab.setAttribute("data-cur-p", this.getAttribute("data-wc-p")); renderWc(); });
      });
      renderWc();
    } else if (type === "TAG8021Q") {
      var metaMap = {
        TPID: { bits: "Bits 0–15 (16 bits)", name: "Tag Protocol Identifier", val: "0x8100 (fixed)", descZh: "讓交換器一眼辨識這張訊框已貼 802.1Q VLAN 標籤（插在 Src MAC 之後）", descEn: "Fixed value 0x8100 telling switches an 802.1Q VLAN tag follows Src MAC" },
        PCP: { bits: "Bits 16–18 (3 bits)", name: "Priority Code Point", val: "0 – 7 (8 levels)", descZh: "Layer 2 Class of Service (CoS)，供 QoS 在壅塞時優先排隊語音/視訊流量", descEn: "Layer 2 Class of Service (CoS) for prioritizing voice/video traffic" },
        DEI: { bits: "Bit 19 (1 bit)", name: "Drop Eligible Indicator", val: "0 = Keep · 1 = Drop OK", descZh: "網路壅塞時，標記為 1 的訊框可被優先丟棄以保護關鍵高優先流量", descEn: "0 = preserve frame; 1 = eligible to drop first during congestion" },
        VID: { bits: "Bits 20–31 (12 bits)", name: "VLAN Identifier (VLAN ID)", val: "1–4094 (0/4095 reserved)", descZh: "Normal VLAN 1–1005｜Extended VLAN 1006–4094（共 4,096 編號）", descEn: "Normal VLANs 1–1005 | Extended 1006–4094 (4,096 total IDs)" }
      };
      var renderQtag = function () {
        var f = lab.getAttribute("data-field") || "TPID";
        var info = metaMap[f] || metaMap.TPID;
        lab.querySelectorAll("[data-qtag-f]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-qtag-f") === f); });
        var seg = function (k, txt) {
          return '<span class="' + (k === f ? "cv-bit-flip" : "cv-bit-host") + '" style="margin-right:3px;cursor:pointer;" data-qtag-seg="' + k + '">' + txt + "</span>";
        };
        var out = lab.querySelector("[data-qtag-out]");
        if (out) {
          out.innerHTML =
            '<div class="cv-lab-bits">' + seg("TPID", "16b TPID") + seg("PCP", "3b PCP") + seg("DEI", "1b DEI") + seg("VID", "12b VID") + "</div>"
            + '<div class="cv-lab-cli"><strong>' + f + " = " + esc(info.name) + "</strong> · " + esc(info.bits) + " · <code>" + esc(info.val) + "</code></div>"
            + '<div class="cv-lab-cli">' + esc(L(info.descZh, info.descEn)) + "</div>";
          out.querySelectorAll("[data-qtag-seg]").forEach(function (sp) {
            sp.addEventListener("click", function () { lab.setAttribute("data-field", this.getAttribute("data-qtag-seg")); renderQtag(); });
          });
        }
      };
      lab.querySelectorAll("[data-qtag-f]").forEach(function (btn) {
        btn.addEventListener("click", function () { lab.setAttribute("data-field", this.getAttribute("data-qtag-f")); renderQtag(); });
      });
      renderQtag();
    } else if (type === "IPV6_COMPRESS") {
      var renderV6c = function () {
        var addr = lab.getAttribute("data-addr") || "2001:0DB8:0000:0000:0000:00A0:0000:0001";
        var step = Number(lab.getAttribute("data-step")) || 1;
        lab.querySelectorAll("[data-v6c-step]").forEach(function (b) { b.classList.toggle("active", Number(b.getAttribute("data-v6c-step")) === step); });
        var hex = expandIpv6(addr) || ["2001", "0db8", "0000", "0000", "0000", "00a0", "0000", "0001"];
        var res = compressIpv6Hextets(hex);
        var out = lab.querySelector("[data-v6c-out]");
        if (!out) return;
        if (step === 1) {
          out.innerHTML = '<div class="cv-lab-cli">' + L("完整 8 組 (128 bits)：", "Full 8 hextets (128b): ") + "<strong>" + hex.join(":").toUpperCase() + "</strong></div>";
        } else if (step === 2) {
          out.innerHTML = '<div class="cv-lab-cli">' + L("去掉每組開頭的 0：", "Drop leading zeros: ") + "<strong>" + res.stripped.toUpperCase() + "</strong></div>";
        } else {
          out.innerHTML = '<div class="cv-lab-cli">' + L("最終縮寫 (:: 僅用 1 次)：", "Compressed (:: used once): ") + "<strong>" + res.compressed + "</strong></div>";
        }
      };
      lab.querySelectorAll("[data-v6c-step]").forEach(function (btn) {
        btn.addEventListener("click", function () { lab.setAttribute("data-step", this.getAttribute("data-v6c-step")); renderV6c(); });
      });
      renderV6c();
    } else if (window.__CCNA_MICRO_LABS__ && typeof window.__CCNA_MICRO_LABS__.wire === "function") {
      window.__CCNA_MICRO_LABS__.wire(cardEl, {
        L: L, esc: esc, stripMd: stripMd, toBin8: toBin8, toBinN: toBinN,
        getLang: function () { return activeLang; }
      });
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
        '<div class="cv-lb-card" role="dialog" aria-modal="true" aria-label="Zoom Diagram">'
        + '<div class="cv-lb-head"><span class="cv-lb-title" id="cvLbTitle"></span><button type="button" class="cv-lb-close" id="cvLbClose" aria-label="Close">✕</button></div>'
        + '<div class="cv-lb-body" id="cvLbBody"></div>'
        + "</div>";
      document.body.appendChild(lb);
      lb.addEventListener("click", function (e) { if (e.target === lb) lb.classList.remove("open"); });
      document.getElementById("cvLbClose").addEventListener("click", function () { lb.classList.remove("open"); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && lb.classList.contains("open")) {
          e.stopPropagation();
          lb.classList.remove("open");
        }
      });
    }
    var tEl = document.getElementById("cvLbTitle");
    var bEl = document.getElementById("cvLbBody");
    if (tEl) tEl.textContent = title || L("圖解放大檢視", "Zoomed Diagram");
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
    var byVisDeck = {}, byVis = {}, byId = {};
    for (var i = 0; i < all.length; i++) {
      var card = all[i];
      if (!card || !card.id) continue;
      var v = resolveCardVisual(card, null, null);
      var src = String(card.source || "").toUpperCase() === "JEREMY" ? "JEREMY" : "EXAM";
      var rec = { id: card.id, deck: card.deck || "", visId: v.id, src: src };
      byId[card.id] = rec;
      (byVisDeck[v.id + "|" + rec.deck] = byVisDeck[v.id + "|" + rec.deck] || []).push(rec);
      (byVis[v.id] = byVis[v.id] || []).push(rec);
    }
    siblingIndex = { byVisDeck: byVisDeck, byVis: byVis, byId: byId };
    siblingBuilding = false;
    return siblingIndex;
  }

  function getMicroConceptMatches(c) {
    if (!c || !c.id) return null;
    var idx = ensureSiblingIndex();
    if (!idx) return null;
    var rec = idx.byId[c.id];
    if (!rec) return null;
    if (rec.visId === "MCQ_CONTRAST" || rec.visId === "CLOZE_CONCEPT_MAP" || rec.visId === "DD_VISUAL") return null;
    var sameIds = [], crossIds = [], seen = {};
    seen[c.id] = 1;
    var pushFrom = function (arr, targetSrc, dest) {
      if (!arr) return;
      for (var i = 0; i < arr.length && dest.length < 3; i++) {
        var r = arr[i];
        if (!r || seen[r.id] || r.src !== targetSrc) continue;
        seen[r.id] = 1;
        dest.push(r.id);
      }
    };
    pushFrom(idx.byVisDeck[rec.visId + "|" + rec.deck], rec.src, sameIds);
    if (sameIds.length < 3) pushFrom(idx.byVis[rec.visId], rec.src, sameIds);
    pushFrom(idx.byVis[rec.visId], rec.src === "EXAM" ? "JEREMY" : "EXAM", crossIds);
    return { visId: rec.visId, sameIds: sameIds, crossIds: crossIds };
  }

  /* =====================================================================
     11. Renderer & Event Wiring
     ===================================================================== */
  var lastRawSvgByCard = {};

  function renderCardHTML(c, selOrig, optOrder) {
    var vis = resolveCardVisual(c, selOrig, optOrder);
    var dyn = extractDynContext(c);
    var isCloze = /\[\s*\.{2,}\s*\]/.test(String(c.en_q || ""));
    var linkBoxHTML = (!vis.singlePane && !vis.hideLinkBox && isCloze) ? buildCardLinkBoxHTML(c, optOrder) : "";
    var labHTML = buildMicroLabHTML(c, vis);

    if (c && c.id && vis.svg) lastRawSvgByCard[c.id] = vis.svg;

    var dynPills = [];
    if (!vis.singlePane) {
      if (dyn.cidrs.length) dynPills.push(L("網段：", "CIDR: ") + dyn.cidrs.join(" / "));
      else if (dyn.ips.length) dynPills.push("IP: " + dyn.ips.slice(0, 2).join(" · "));
      if (dyn.v6) dynPills.push("IPv6: " + dyn.v6);
      if (dyn.vlan) dynPills.push(dyn.vlan);
      if (dyn.cli && !(c.cli && String(c.cli).trim())) dynPills.push("CLI: " + dyn.cli);
    }

    var langSegHTML =
      '<span class="cv-lang-seg" role="group" aria-label="Explanation Language">'
      + '<button type="button" class="cv-lang-opt' + (activeLang === "zh" ? " active" : "") + '" data-cv-lang="zh">中</button>'
      + '<button type="button" class="cv-lang-opt' + (activeLang === "en" ? " active" : "") + '" data-cv-lang="en">EN</button>'
      + "</span>";

    var bodyHTML = "";
    var tabsHTML = "";
    if (vis.singlePane) {
      bodyHTML = '<div class="cv-pane active" data-cv-pane="SVG">' + (vis.visualHTML || "") + labHTML + "</div>";
    } else {
      var curTab = activeTabPref === "ANALOGY" ? "ANALOGY" : "SVG";
      var svgPane =
        '<div class="cv-pane' + (curTab === "SVG" ? " active" : "") + '" data-cv-pane="SVG">'
        + '<div class="cv-svg-wrap cv-zoomable" role="button" tabindex="0" aria-label="' + esc(L("點擊放大檢視圖解", "Click to zoom diagram")) + '">'
        + vis.svg
        + '<span class="cv-zoom-hint">' + esc(L("🔍 放大", "🔍 Zoom")) + "</span>"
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
        + '<button type="button" class="cv-tab' + (curTab === "SVG" ? " active" : "") + '" data-cv-tab="SVG">' + esc(L("🎨 本題圖解", "🎨 Visual")) + "</button>"
        + '<button type="button" class="cv-tab' + (curTab === "ANALOGY" ? " active" : "") + '" data-cv-tab="ANALOGY">' + esc(vis.tab2Label || L("💡 白話精講", "💡 Plain Breakdown")) + "</button>"
        + "</div>";
    }

    return '<section class="cv-card" data-cv-card-id="' + esc(c.id || "") + '" data-cv-vis-id="' + esc(vis.id || "") + '" data-cv-lang-cur="' + activeLang + '">'
      + '<div class="cv-head">'
      + '<div class="cv-title-wrap">'
      + '<span class="cv-title">' + esc(L("💡 換個方式看懂這題", "💡 Visual Concept Breakdown")) + "</span>"
      + '<span class="cv-arch-badge">' + esc(vis.badge) + "</span>"
      + "</div>"
      + '<div class="cv-head-right">'
      + langSegHTML
      + tabsHTML
      + "</div>"
      + "</div>"
      + bodyHTML
      + '<div class="cv-foot">'
      + '<span class="cv-foot-hint">' + esc(vis.singlePane ? L("零截斷重點卡 · 100% 離線可用", "No-truncation focus card · 100% offline") : L("點圖可放大檢視 · 100% 離線可用", "Click diagram to zoom · 100% offline")) + "</span>"
      + '<button type="button" class="cv-ai-link" data-cv-copy-ai="1">' + esc(L("📋 複製圖解提問稿去問 AI (G)", "📋 Copy Visual AI Prompt (G)")) + "</button>"
      + "</div>"
      + "</section>";
  }

  function wireCard(cardEl, c, selOrig, optOrder) {
    if (!cardEl) return;
    cardEl.querySelectorAll("[data-cv-lang]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var nextLang = this.getAttribute("data-cv-lang") === "en" ? "en" : "zh";
        if (nextLang === activeLang) return;
        activeLang = nextLang;
        try { localStorage.setItem(LANG_PREF_KEY, nextLang); } catch (err) {}
        var parent = cardEl.parentNode;
        if (!parent) return;
        var wrap = document.createElement("div");
        wrap.innerHTML = renderCardHTML(c, selOrig, optOrder);
        var fresh = wrap.firstElementChild;
        if (fresh) {
          parent.replaceChild(fresh, cardEl);
          wireCard(fresh, c, selOrig, optOrder);
        }
      });
    });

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

    var zoomWrap = cardEl.querySelector(".cv-svg-wrap.cv-zoomable");
    if (zoomWrap) {
      var triggerZoom = function (e) {
        e.preventDefault();
        e.stopPropagation();
        var rawSvg = (c && c.id && lastRawSvgByCard[c.id]) || "";
        if (!rawSvg) {
          var svgEl = zoomWrap.querySelector("svg");
          rawSvg = svgEl ? svgEl.outerHTML : "";
        }
        var badgeEl = cardEl.querySelector(".cv-arch-badge");
        if (rawSvg) openSvgLightbox(rawSvg, (c.badge ? (c.badge + " · ") : "") + (badgeEl ? badgeEl.textContent : L("圖解放大", "Zoomed Diagram")));
      };
      zoomWrap.addEventListener("click", triggerZoom);
      zoomWrap.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") triggerZoom(e);
      });
    }

    wireMicroLab(cardEl);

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
    getMicroConceptMatches: getMicroConceptMatches,
    getLang: function () { return activeLang; },
    setLang: function (lang) {
      activeLang = lang === "en" ? "en" : "zh";
      try { localStorage.setItem(LANG_PREF_KEY, activeLang); } catch (e) {}
    },
    mdInline: mdInline,
    mountInStudy: function (colRight, c, selOrig, optOrder) {
      mountInContainer(colRight, c, selOrig, optOrder, "study");
    },
    mountInPeek: function (peekBody, c, selOrig, optOrder) {
      mountInContainer(peekBody, c, selOrig, optOrder, "peek");
    },
    archetypeCount: 62
  };
};
