/* =====================================================================
   CCNA 200-301 All-in-One — Practice Session Tracker & Mode History Center
   - Tracks every Wrong Book Batch Drill & Study session (mode, exact cards,
     current question index, per-question rating, completion state)
   - Persistent "Resume Last Wrong Drill" card inside #wbDrillModal + button in #tab-wrong
   - Clear, user-friendly Activity & Mode History Center inside #tab-stats (戰情室)
     with clickable question chips, mode badges, 1-click Continue / Redo / Retry Wrong
   - Synced seamlessly via IndexedDB & GitHub Gist
   ===================================================================== */
window.__CCNA_START_SESSIONS__ = function () {
  "use strict";

  var MAX_SESSIONS = 40;
  var activeSessionId = null;
  var statsFilter = "ALL"; // "ALL" | "WB_DRILL" | "STUDY" | "INCOMPLETE"
  var statsShowCount = 8;
  var expandedSessionIds = {};

  var MODE_STYLE_MAP = {
    SMART:     { ico: "🧠", label: "錯題分批 · 智慧急救混合", cls: "mode-wb" },
    WORST:     { ico: "🔴", label: "錯題分批 · 最痛重災 Top N", cls: "mode-danger" },
    RECENT:    { ico: "🕒", label: "錯題分批 · 最近趁熱訂正", cls: "mode-warn" },
    HARVEST:   { ico: "🏁", label: "錯題分批 · 畢業收割優先", cls: "mode-ok" },
    RANDOM:    { ico: "🎲", label: "錯題分批 · 隨機抽考防背", cls: "mode-purple" },
    ALL:       { ico: "🔥", label: "錯題分批 · 全量一次清空", cls: "mode-danger" },
    SPRINT_15: { ico: "⚡", label: "15 題極速衝刺", cls: "mode-purple" },
    NEAR_GRAD: { ico: "🏁", label: "差 1 次畢業收割專攻", cls: "mode-ok" },
    DUE:       { ico: "⏱", label: "Anki 智慧排程", cls: "mode-blue" },
    CRAM:      { ico: "📚", label: "全量衝刺模式", cls: "mode-indigo" },
    WRONG:     { ico: "🔥", label: "純錯題特訓", cls: "mode-danger" },
    CUSTOM:    { ico: "🎯", label: "自訂專攻清單", cls: "mode-wb" }
  };

  function bridge() {
    return window.__CCNA_BRIDGE__ || null;
  }

  function getDb() {
    var b = bridge();
    return b && typeof b.getDb === "function" ? b.getDb() : null;
  }

  function ensureSessions() {
    var db = getDb();
    if (!db) return [];
    if (!Array.isArray(db.practiceSessions)) db.practiceSessions = [];
    return db.practiceSessions;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtRelTime(ts) {
    if (!ts) return "—";
    var d = new Date(ts);
    var now = new Date();
    var diffSec = Math.floor((now.getTime() - ts) / 1000);
    if (diffSec < 60) return "剛剛";
    if (diffSec < 3600) return Math.floor(diffSec / 60) + " 分鐘前";
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    var hm = pad(d.getHours()) + ":" + pad(d.getMinutes());
    var sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    if (sameDay) return "今天 " + hm;
    var yest = new Date(now.getTime() - 86400000);
    var isYest = d.getFullYear() === yest.getFullYear() && d.getMonth() === yest.getMonth() && d.getDate() === yest.getDate();
    if (isYest) return "昨天 " + hm;
    return (d.getMonth() + 1) + "/" + d.getDate() + " " + hm;
  }

  function ratingMeta(r) {
    var n = Number(r) || 0;
    if (n === 1) return { sym: "✗", text: "忘了", cls: "qchip-again" };
    if (n === 2) return { sym: "⚠", text: "困難", cls: "qchip-hard" };
    if (n === 3) return { sym: "✓", text: "熟悉", cls: "qchip-good" };
    if (n === 4) return { sym: "★", text: "秒殺", cls: "qchip-easy" };
    return { sym: "○", text: "未做", cls: "qchip-todo" };
  }

  function getSessionStats(sess) {
    var cardIds = Array.isArray(sess.cardIds) ? sess.cardIds : [];
    var items = Array.isArray(sess.items) ? sess.items : [];
    var byId = {};
    items.forEach(function (it) {
      if (it && it.cardId) byId[it.cardId] = it;
    });
    var total = Math.max(cardIds.length, Number(sess.totalCards) || 0, items.length);
    var again = 0, hard = 0, good = 0, easy = 0;
    var answeredIds = Object.keys(byId);
    answeredIds.forEach(function (cid) {
      var r = Number(byId[cid].rating) || 0;
      if (r === 1) again++;
      else if (r === 2) hard++;
      else if (r === 3) good++;
      else if (r === 4) easy++;
    });
    var answered = answeredIds.length;
    var remaining = Math.max(0, total - answered);
    var pass = good + easy;
    var acc = answered > 0 ? Math.round((pass / answered) * 100) : null;
    var pct = total > 0 ? Math.min(100, Math.round((answered / total) * 100)) : 0;
    var isDone = Boolean(sess.finished) || (total > 0 && answered >= total);
    // Find best resume index: first unanswered card in cardIds, or stored currentIdx
    var resumeIdx = Math.max(0, Number(sess.currentIdx) || 0);
    if (cardIds.length > 0) {
      if (resumeIdx >= cardIds.length) resumeIdx = 0;
      if (byId[cardIds[resumeIdx]]) {
        for (var i = 0; i < cardIds.length; i++) {
          if (!byId[cardIds[i]]) { resumeIdx = i; break; }
        }
      }
    }
    var wrongIds = answeredIds.filter(function (cid) {
      var r = Number(byId[cid].rating) || 0;
      return r === 1 || r === 2;
    });
    return {
      total: total,
      answered: answered,
      remaining: remaining,
      again: again,
      hard: hard,
      good: good,
      easy: easy,
      pass: pass,
      acc: acc,
      pct: pct,
      isDone: isDone,
      byId: byId,
      resumeIdx: resumeIdx,
      wrongIds: wrongIds
    };
  }

  function findSessionById(id) {
    if (!id) return null;
    var list = ensureSessions();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  function getLastWbDrillSession() {
    var list = ensureSessions();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].modeGroup === "WB_DRILL" && Array.isArray(list[i].cardIds) && list[i].cardIds.length > 0) {
        return list[i];
      }
    }
    return null;
  }

  function persistSessions() {
    var list = ensureSessions();
    list.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
    if (list.length > MAX_SESSIONS) list.length = MAX_SESSIONS;
    var b = bridge();
    if (b && typeof b.saveDbNow === "function") b.saveDbNow();
  }

  /* ---------- 1. Lifecycle API (called from js/app.js) ---------- */
  function startSession(cfg) {
    if (!cfg || !Array.isArray(cfg.cardIds) || !cfg.cardIds.length) return null;
    var list = ensureSessions();
    var now = Date.now();
    var mInfo = MODE_STYLE_MAP[cfg.modeKey] || MODE_STYLE_MAP.CUSTOM;
    var sess = {
      id: "ps_" + now + "_" + Math.random().toString(36).slice(2, 6),
      startedAt: now,
      updatedAt: now,
      modeGroup: cfg.modeGroup || "STUDY",
      modeKey: cfg.modeKey || "CUSTOM",
      modeLabel: cfg.modeLabel || (mInfo.ico + " " + mInfo.label),
      scopeLabel: cfg.scopeLabel || "",
      originTab: cfg.originTab || "study",
      cardIds: cfg.cardIds.slice(0, 200),
      totalCards: Number(cfg.totalCards) || cfg.cardIds.length,
      currentIdx: Math.max(0, Number(cfg.currentIdx) || 0),
      finished: false,
      items: []
    };
    list.unshift(sess);
    activeSessionId = sess.id;
    persistSessions();
    return sess;
  }

  function inferStudyMode(ctx) {
    var sc = ctx.activeScope || {};
    var rs = ctx.roundStats || {};
    if (rs.wbDrillMeta && rs.wbDrillMeta.mode) {
      var mk = rs.wbDrillMeta.mode;
      var mi = MODE_STYLE_MAP[mk] || MODE_STYLE_MAP.SMART;
      return {
        modeGroup: "WB_DRILL",
        modeKey: mk,
        modeLabel: mi.ico + " " + mi.label,
        scopeLabel: (rs.wbDrillMeta.scopeLabel || "活躍錯題") + " (" + ((ctx.queue && ctx.queue.length) || 0) + " 題)",
        originTab: "wrong"
      };
    }
    if (sc.type === "CUSTOM_LIST") {
      var val = String(sc.value || "");
      var lbl = String(sc.label || "自訂專攻清單");
      if (val.indexOf("SPRINT") !== -1 || lbl.indexOf("極速衝刺") !== -1) {
        return { modeGroup: "STUDY", modeKey: "SPRINT_15", modeLabel: "⚡ 15 題極速衝刺", scopeLabel: lbl, originTab: "study" };
      }
      if (val.indexOf("WB_NEAR") !== -1 || lbl.indexOf("差 1 次畢業") !== -1) {
        return { modeGroup: "WB_DRILL", modeKey: "NEAR_GRAD", modeLabel: "🏁 差 1 次畢業收割專攻", scopeLabel: lbl, originTab: "wrong" };
      }
      if (val.indexOf("WB_") !== -1 || lbl.indexOf("錯題") !== -1) {
        return { modeGroup: "WB_DRILL", modeKey: "CUSTOM", modeLabel: "🎯 錯題專攻清單", scopeLabel: lbl, originTab: "wrong" };
      }
      return { modeGroup: "STUDY", modeKey: "CUSTOM", modeLabel: "🎯 專攻清單", scopeLabel: lbl, originTab: "study" };
    }
    var qm = ctx.queueMode || "DUE";
    var qmi = MODE_STYLE_MAP[qm] || MODE_STYLE_MAP.DUE;
    var scopeLbl = sc.label || (sc.type === "SMART" ? ("智慧牌組 · " + (sc.value || "ALL")) : String(sc.value || "刷題"));
    return {
      modeGroup: "STUDY",
      modeKey: qm,
      modeLabel: qmi.ico + " " + qmi.label,
      scopeLabel: scopeLbl,
      originTab: "study"
    };
  }

  function recordRating(card, rating, ctx) {
    if (!card || !card.id) return null;
    var list = ensureSessions();
    var now = Date.now();
    var info = inferStudyMode(ctx || {});
    var sess = findSessionById(activeSessionId);

    // Check if activeSession still matches current queue/scope/mode; if not, attach or create a fresh session
    var shouldCreateNew = false;
    if (!sess) {
      shouldCreateNew = true;
    } else if (sess.modeKey !== info.modeKey) {
      shouldCreateNew = true;
    } else if (sess.modeGroup === "STUDY" && sess.scopeLabel !== info.scopeLabel) {
      shouldCreateNew = true;
    } else if ((now - (Number(sess.updatedAt) || 0)) > 4 * 3600 * 1000 && sess.modeGroup === "STUDY") {
      shouldCreateNew = true;
    } else if (sess.modeGroup === "WB_DRILL" && sess.cardIds.indexOf(card.id) === -1) {
      shouldCreateNew = true;
    }

    if (shouldCreateNew) {
      var q = (ctx && Array.isArray(ctx.queue)) ? ctx.queue : [];
      var qIds = q.length > 0 && q.length <= 200
        ? q.map(function (x) { return x.id; })
        : [card.id];
      sess = startSession({
        modeGroup: info.modeGroup,
        modeKey: info.modeKey,
        modeLabel: info.modeLabel,
        scopeLabel: info.scopeLabel,
        originTab: info.originTab,
        cardIds: qIds,
        totalCards: q.length > 0 && q.length <= 200 ? q.length : qIds.length,
        currentIdx: (ctx && Number(ctx.queueIdx)) || 0
      });
    }
    if (!sess) return info.modeLabel;

    if (!Array.isArray(sess.cardIds)) sess.cardIds = [];
    if (sess.cardIds.indexOf(card.id) === -1 && sess.cardIds.length < 200) {
      sess.cardIds.push(card.id);
      if (sess.modeGroup === "STUDY" && sess.totalCards < sess.cardIds.length) {
        sess.totalCards = sess.cardIds.length;
      }
    }

    if (!Array.isArray(sess.items)) sess.items = [];
    var foundIdx = -1;
    for (var i = 0; i < sess.items.length; i++) {
      if (sess.items[i] && sess.items[i].cardId === card.id) { foundIdx = i; break; }
    }
    var itemRec = {
      cardId: card.id,
      badge: card.badge || card.id,
      topic: String(card.topic || "").slice(0, 48),
      rating: Number(rating) || 3,
      ts: now
    };
    if (foundIdx !== -1) sess.items[foundIdx] = itemRec;
    else sess.items.push(itemRec);

    var nextPos = (ctx && typeof ctx.nextQueueIdx === "number") ? ctx.nextQueueIdx : ((ctx && Number(ctx.queueIdx)) || 0);
    sess.currentIdx = Math.max(0, nextPos);
    sess.updatedAt = now;
    var st = getSessionStats(sess);
    if ((ctx && ctx.roundDone) || (sess.cardIds.length > 0 && st.answered >= sess.cardIds.length)) {
      sess.finished = true;
    }
    persistSessions();
    return sess.modeLabel;
  }

  function updatePointer(idx, isRoundDone) {
    var sess = findSessionById(activeSessionId);
    if (!sess) return;
    if (typeof idx === "number" && idx >= 0 && idx < Math.max(1, sess.cardIds.length)) {
      sess.currentIdx = idx;
    }
    if (isRoundDone) sess.finished = true;
  }

  function resumeSession(sess, restartFromStart, wrongOnly) {
    var b = bridge();
    if (!b || !sess) return;
    var st = getSessionStats(sess);
    var targetIds = wrongOnly ? st.wrongIds.slice() : (sess.cardIds || []).slice();
    if (!targetIds.length) {
      b.showToast("這筆紀錄目前沒有可載入的題目");
      return;
    }
    // Close modal if open
    var wbM = document.getElementById("wbDrillModal");
    if (wbM && wbM.classList.contains("open")) {
      wbM.classList.remove("open");
      document.body.classList.remove("modal-open");
    }

    if (wrongOnly) {
      var newS = startSession({
        modeGroup: "WB_DRILL",
        modeKey: sess.modeKey || "CUSTOM",
        modeLabel: "🔥 重刷錯題 · " + (sess.modeLabel || "專攻").replace(/^[^\s]+\s*/, ""),
        scopeLabel: "上次答錯精選 (" + targetIds.length + " 題)",
        originTab: sess.originTab || "stats",
        cardIds: targetIds,
        totalCards: targetIds.length,
        currentIdx: 0
      });
      b.resumeCustomQueue(targetIds, 0, "🔥 重刷這批錯題 (" + targetIds.length + " 題)", newS ? newS.id : "", "stats");
      b.showToast("🔥 已載入這批答錯的 " + targetIds.length + " 題開始專攻！");
      return;
    }

    if (restartFromStart) {
      var fresh = startSession({
        modeGroup: sess.modeGroup || "WB_DRILL",
        modeKey: sess.modeKey || "SMART",
        modeLabel: sess.modeLabel,
        scopeLabel: sess.scopeLabel,
        originTab: sess.originTab || "wrong",
        cardIds: targetIds,
        totalCards: targetIds.length,
        currentIdx: 0
      });
      b.resumeCustomQueue(targetIds, 0, sess.modeLabel + " (" + targetIds.length + " 題)", fresh ? fresh.id : "", sess.originTab || "wrong");
      b.showToast("🔁 已用同模式重新開始這批 " + targetIds.length + " 題！");
      return;
    }

    // Continue from exact stopping point on the SAME session!
    activeSessionId = sess.id;
    sess.finished = false;
    var startIdx = st.resumeIdx;
    b.resumeCustomQueue(targetIds, startIdx, sess.modeLabel + " · 續刷 (" + (startIdx + 1) + "/" + targetIds.length + ")", sess.id, sess.originTab || "wrong");
    b.showToast("▶ 已接續上次進度：" + sess.modeLabel + "（第 " + (startIdx + 1) + "/" + targetIds.length + " 題）");
  }

  function jumpToQuestion(cardId) {
    var b = bridge();
    if (!b || !cardId) return;
    var wbM = document.getElementById("wbDrillModal");
    if (wbM && wbM.classList.contains("open")) {
      wbM.classList.remove("open");
      document.body.classList.remove("modal-open");
    }
    b.jumpToSingleCardById(cardId);
  }

  /* ---------- 2. Question Chips Renderer (shared by Modal & Stats) ---------- */
  function renderQuestionChipsHTML(sess, st, maxShow) {
    var b = bridge();
    var ids = Array.isArray(sess.cardIds) ? sess.cardIds : [];
    var expanded = Boolean(expandedSessionIds[sess.id]);
    var limit = expanded ? ids.length : (maxShow || 16);
    var slice = ids.slice(0, limit);

    var html = slice.map(function (cid, idx) {
      var it = st.byId[cid];
      var card = b && typeof b.getCardById === "function" ? b.getCardById(cid) : null;
      var badge = (it && it.badge) || (card && card.badge) || cid;
      var topic = (it && it.topic) || (card && card.topic) || "";
      var rm = it ? ratingMeta(it.rating) : ratingMeta(0);
      var isCur = (!st.isDone && idx === st.resumeIdx);
      return '<button type="button" class="sh-qchip ' + rm.cls + (isCur ? " is-next" : "") + '" data-sh-jump="' + esc(cid) + '" title="' + esc(badge + (topic ? " · " + topic : "") + " (" + rm.text + ") — 點擊直達該題") + '">'
        + (isCur ? '<span class="sh-qcur">▶</span>' : '')
        + '<span>' + esc(badge) + '</span>'
        + '<span class="sh-qsym">' + rm.sym + '</span>'
        + '</button>';
    }).join("");

    if (ids.length > limit) {
      html += '<button type="button" class="sh-qmore" data-sh-expand="' + esc(sess.id) + '">展開全部 ' + ids.length + ' 題 ▾</button>';
    } else if (expanded && ids.length > (maxShow || 16)) {
      html += '<button type="button" class="sh-qmore" data-sh-expand="' + esc(sess.id) + '">收合 ▴</button>';
    }
    return html;
  }

  function renderSegBarHTML(st) {
    var tot = Math.max(1, st.total);
    var pPass = Math.round((st.pass / tot) * 100);
    var pHard = Math.round((st.hard / tot) * 100);
    var pAgain = Math.round((st.again / tot) * 100);
    return '<div class="sh-segbar">'
      + (pPass ? '<span class="sh-seg-pass" style="width:' + pPass + '%;"></span>' : '')
      + (pHard ? '<span class="sh-seg-hard" style="width:' + pHard + '%;"></span>' : '')
      + (pAgain ? '<span class="sh-seg-again" style="width:' + pAgain + '%;"></span>' : '')
      + '</div>';
  }

  /* ---------- 3. Persistent "上次錯題專攻紀錄" in Wrong Book & Modal ---------- */
  function renderWrongBookResumeUI() {
    var last = getLastWbDrillSession();
    var oldBtn = document.getElementById("wbResumeLastDrillBtn");
    if (oldBtn) oldBtn.remove();

    var anchor = document.getElementById("wbDrillModesBtn") || document.getElementById("wbDrillAllBtn");
    if (!last || !anchor || !anchor.parentNode) return;

    var st = getSessionStats(last);
    var shortMode = String(last.modeLabel || "錯題專攻").replace(/^[^\s]+\s*/, "").replace("錯題分批 · ", "");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "wbResumeLastDrillBtn";
    btn.className = "btn-secondary sh-wb-resume-btn" + (st.isDone ? " is-done" : " is-active");
    btn.textContent = st.isDone
      ? ("📌 上次：" + shortMode + " (" + st.total + " 題完成) · 再刷")
      : ("▶ 繼續上次：" + shortMode + " (" + st.answered + "/" + st.total + ")");
    btn.title = "上次專攻模式：" + last.modeLabel + "（" + fmtRelTime(last.updatedAt) + "）· 點擊立即" + (st.isDone ? "再刷一次同一批" : ("從第 " + (st.resumeIdx + 1) + " 題繼續"));
    anchor.parentNode.insertBefore(btn, anchor);

    btn.addEventListener("click", function () {
      resumeSession(last, st.isDone, false);
    });
  }

  function renderModalLastDrillCard() {
    var modal = document.getElementById("wbDrillModal");
    if (!modal) return;
    var body = modal.querySelector(".wb-drill-body");
    if (!body) return;

    var host = document.getElementById("wbModalLastRecHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "wbModalLastRecHost";
      body.insertBefore(host, body.firstChild);
    }

    var last = getLastWbDrillSession();
    if (!last) {
      host.style.display = "none";
      host.innerHTML = "";
      return;
    }

    var st = getSessionStats(last);
    host.style.display = "block";
    host.innerHTML =
      '<div class="sh-modal-last">'
      + '<div class="sh-ml-top">'
      + '<div class="sh-ml-title">'
      + '<span class="sh-badge-pin">📌 上次專攻紀錄</span>'
      + '<span class="sh-ml-mode">' + esc(last.modeLabel) + '</span>'
      + '<span class="sh-status-pill ' + (st.isDone ? "done" : "wip") + '">'
      + (st.isDone ? ("✅ 已完成 " + st.total + "/" + st.total) : ("⏳ 進行中 " + st.answered + "/" + st.total + " 題"))
      + '</span>'
      + '</div>'
      + '<span class="sh-time">' + esc(fmtRelTime(last.updatedAt)) + '</span>'
      + '</div>'
      + renderSegBarHTML(st)
      + '<div class="sh-ml-stats">'
      + (st.acc !== null ? ('<span>答對率 <b>' + st.acc + '%</b></span> · ') : '')
      + '<span class="c-pass">熟悉/秒殺 ' + st.pass + '</span> · '
      + '<span class="c-hard">困難 ' + st.hard + '</span> · '
      + '<span class="c-again">忘了 ' + st.again + '</span>'
      + (st.remaining > 0 ? (' · <span class="c-todo">未做 ' + st.remaining + '</span>') : '')
      + '</div>'
      + '<div class="sh-qchips-wrap">' + renderQuestionChipsHTML(last, st, 12) + '</div>'
      + '<div class="sh-ml-acts">'
      + (!st.isDone
        ? ('<button type="button" class="btn-primary sh-act-sm" id="wbModalContinueBtn">▶ 繼續上次（從第 ' + (st.resumeIdx + 1) + ' 題）</button>'
           + '<button type="button" class="btn-secondary sh-act-sm" id="wbModalRedoBtn">🔁 從頭再做這批</button>')
        : ('<button type="button" class="btn-primary sh-act-sm" id="wbModalRedoBtn">🔁 再刷一次同一批 (' + st.total + ' 題)</button>'))
      + (st.wrongIds.length > 0
        ? ('<button type="button" class="btn-secondary sh-act-sm" id="wbModalWrongOnlyBtn">🔥 只重刷錯題 (' + st.wrongIds.length + ' 題)</button>')
        : '')
      + '</div>'
      + '</div>';

    var cBtn = document.getElementById("wbModalContinueBtn");
    if (cBtn) cBtn.addEventListener("click", function () { resumeSession(last, false, false); });
    var rBtn = document.getElementById("wbModalRedoBtn");
    if (rBtn) rBtn.addEventListener("click", function () { resumeSession(last, true, false); });
    var wBtn = document.getElementById("wbModalWrongOnlyBtn");
    if (wBtn) wBtn.addEventListener("click", function () { resumeSession(last, false, true); });

    host.querySelectorAll("[data-sh-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        jumpToQuestion(this.getAttribute("data-sh-jump"));
      });
    });
    host.querySelectorAll("[data-sh-expand]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = this.getAttribute("data-sh-expand");
        expandedSessionIds[sid] = !expandedSessionIds[sid];
        renderModalLastDrillCard();
      });
    });
  }

  /* ---------- 4. 戰情室 (#tab-stats) Activity & Mode History Center ---------- */
  function buildLegacyDayGroups() {
    var db = getDb();
    if (!db || !Array.isArray(db.history) || !db.history.length) return [];
    var b = bridge();
    var byDay = {};
    var order = [];
    db.history.slice(0, 240).forEach(function (h) {
      if (!h || !h.cardId || !h.ts) return;
      var d = new Date(h.ts);
      var dk = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
      if (!byDay[dk]) {
        byDay[dk] = {
          id: "legacy_" + dk,
          isLegacy: true,
          startedAt: h.ts,
          updatedAt: h.ts,
          modeGroup: "STUDY",
          modeKey: "DUE",
          modeLabel: h.modeLabel || "📖 歷史刷題紀錄",
          scopeLabel: dk + " 當日作答彙整",
          originTab: "stats",
          cardIds: [],
          totalCards: 0,
          currentIdx: 0,
          finished: true,
          items: []
        };
        order.push(dk);
      }
      var g = byDay[dk];
      if (h.ts > g.updatedAt) g.updatedAt = h.ts;
      if (h.ts < g.startedAt) g.startedAt = h.ts;
      if (g.cardIds.indexOf(h.cardId) === -1) {
        var card = b && typeof b.getCardById === "function" ? b.getCardById(h.cardId) : null;
        g.cardIds.push(h.cardId);
        g.items.push({
          cardId: h.cardId,
          badge: h.badge || (card && card.badge) || h.cardId,
          topic: h.topic || (card && card.topic) || "",
          rating: Number(h.rating) || 3,
          ts: h.ts
        });
      }
    });
    return order.slice(0, 5).map(function (dk) {
      var g = byDay[dk];
      g.totalCards = g.cardIds.length;
      return g;
    });
  }

  function renderStatsHistorySection() {
    var statsTab = document.getElementById("tab-stats");
    if (!statsTab) return;

    var host = document.getElementById("statsSessionHistoryCard");
    if (!host) {
      host = document.createElement("div");
      host.id = "statsSessionHistoryCard";
      host.className = "ed-card sh-stats-card";
      var kpiGrid = document.getElementById("statsKpiGrid");
      if (kpiGrid && kpiGrid.nextSibling) {
        statsTab.insertBefore(host, kpiGrid.nextSibling);
      } else {
        statsTab.appendChild(host);
      }
    }

    var allSessions = ensureSessions().slice();
    var hasNativeSessions = allSessions.length > 0;
    var displayPool = hasNativeSessions ? allSessions : buildLegacyDayGroups();

    var filtered = displayPool.filter(function (s) {
      if (statsFilter === "WB_DRILL") return s.modeGroup === "WB_DRILL";
      if (statsFilter === "STUDY") return s.modeGroup !== "WB_DRILL";
      if (statsFilter === "INCOMPLETE") return !getSessionStats(s).isDone;
      return true;
    });

    var wbCount = displayPool.filter(function (s) { return s.modeGroup === "WB_DRILL"; }).length;
    var incCount = displayPool.filter(function (s) { return !getSessionStats(s).isDone; }).length;
    var visible = filtered.slice(0, statsShowCount);

    var cardsHtml = "";
    if (!visible.length) {
      cardsHtml = '<div class="sh-empty">目前此分類尚無紀錄。前往 <b>Study</b> 或 <b>錯題本 → 錯題分批專攻模式</b> 開始刷題後，這裡會自動清楚記錄每次的模式、作答題號與續刷入口！</div>';
    } else {
      cardsHtml = visible.map(function (sess) {
        var st = getSessionStats(sess);
        var mInfo = MODE_STYLE_MAP[sess.modeKey] || MODE_STYLE_MAP.CUSTOM;
        return '<div class="sh-sess-card' + (!st.isDone ? " is-wip" : "") + '">'
          + '<div class="sh-sess-head">'
          + '<div class="sh-sess-left">'
          + '<span class="sh-mode-pill ' + mInfo.cls + '">' + esc(sess.modeLabel) + '</span>'
          + (sess.scopeLabel ? ('<span class="sh-scope-txt">' + esc(sess.scopeLabel) + '</span>') : '')
          + '<span class="sh-status-pill ' + (st.isDone ? "done" : "wip") + '">'
          + (st.isDone ? ("✅ 已完成 · " + st.answered + " 題") : ("⏳ 進行中 · " + st.answered + "/" + st.total + " 題"))
          + '</span>'
          + '</div>'
          + '<span class="sh-time">' + esc(fmtRelTime(sess.updatedAt)) + '</span>'
          + '</div>'
          + renderSegBarHTML(st)
          + '<div class="sh-sess-metrics">'
          + (st.acc !== null ? ('<span>答對率 <b>' + st.acc + '%</b></span><span class="sh-dot">·</span>') : '')
          + '<span class="c-pass">🟢 熟悉/秒殺 <b>' + st.pass + '</b></span>'
          + '<span class="sh-dot">·</span>'
          + '<span class="c-hard">🟠 困難 <b>' + st.hard + '</b></span>'
          + '<span class="sh-dot">·</span>'
          + '<span class="c-again">🔴 忘了 <b>' + st.again + '</b></span>'
          + (st.remaining > 0 ? ('<span class="sh-dot">·</span><span class="c-todo">⚪ 未做 <b>' + st.remaining + '</b></span>') : '')
          + '</div>'
          + '<div class="sh-qchips-lbl">本次題目明細（點擊任意題號可直接開啟該題）：</div>'
          + '<div class="sh-qchips-wrap">' + renderQuestionChipsHTML(sess, st, 18) + '</div>'
          + '<div class="sh-sess-acts">'
          + (!st.isDone
            ? ('<button type="button" class="btn-primary sh-act-sm" data-sh-act="continue" data-sh-id="' + esc(sess.id) + '">▶ 繼續上次進度（第 ' + (st.resumeIdx + 1) + ' 題）</button>'
               + '<button type="button" class="btn-secondary sh-act-sm" data-sh-act="redo" data-sh-id="' + esc(sess.id) + '">🔁 從頭再做一次</button>')
            : ('<button type="button" class="btn-primary sh-act-sm" data-sh-act="redo" data-sh-id="' + esc(sess.id) + '">🔁 用同模式再做一次這批 (' + st.total + ' 題)</button>'))
          + (st.wrongIds.length > 0
            ? ('<button type="button" class="btn-secondary sh-act-sm" data-sh-act="wrong" data-sh-id="' + esc(sess.id) + '">🔥 只重刷這批答錯的 (' + st.wrongIds.length + ' 題)</button>')
            : '')
          + '</div>'
          + '</div>';
      }).join("");
    }

    host.innerHTML =
      '<div class="sh-stats-head">'
      + '<div>'
      + '<div class="ed-title" style="margin-bottom:4px;">📋 最近刷題與專攻紀錄中心（模式・題號・一鍵續刷／再做一次）</div>'
      + '<div class="sh-stats-sub">'
      + (hasNativeSessions
        ? '清楚記錄每次使用的刷題／錯題分批模式、每題對錯結果與停下位置；點擊題號可直達單題，或一鍵接續／重刷。'
        : '以下為你既有的歷史刷題彙整；接下來每一次新刷題或錯題分批專攻，都會自動標記詳細模式與中斷續刷點！')
      + '</div>'
      + '</div>'
      + '<div class="sh-filter-pills">'
      + '<button type="button" class="sh-fpill' + (statsFilter === "ALL" ? " active" : "") + '" data-sh-filter="ALL">全部 (' + displayPool.length + ')</button>'
      + '<button type="button" class="sh-fpill' + (statsFilter === "WB_DRILL" ? " active" : "") + '" data-sh-filter="WB_DRILL">🎯 錯題分批 (' + wbCount + ')</button>'
      + '<button type="button" class="sh-fpill' + (statsFilter === "STUDY" ? " active" : "") + '" data-sh-filter="STUDY">📖 一般刷題</button>'
      + '<button type="button" class="sh-fpill' + (statsFilter === "INCOMPLETE" ? " active" : "") + '" data-sh-filter="INCOMPLETE">⏳ 未完成可續刷 (' + incCount + ')</button>'
      + '</div>'
      + '</div>'
      + '<div class="sh-sess-list">' + cardsHtml + '</div>'
      + (filtered.length > statsShowCount
        ? ('<div style="text-align:center;margin-top:12px;"><button type="button" class="btn-secondary sh-act-sm" id="shLoadMoreBtn">顯示更多紀錄（尚餘 ' + (filtered.length - statsShowCount) + ' 筆）</button></div>')
        : '');

    var sessById = {};
    displayPool.forEach(function (s) { sessById[s.id] = s; });

    host.querySelectorAll("[data-sh-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        statsFilter = this.getAttribute("data-sh-filter") || "ALL";
        statsShowCount = 8;
        renderStatsHistorySection();
      });
    });
    host.querySelectorAll("[data-sh-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = this.getAttribute("data-sh-act");
        var sid = this.getAttribute("data-sh-id");
        var target = sessById[sid];
        if (!target) return;
        if (act === "continue") resumeSession(target, false, false);
        else if (act === "redo") resumeSession(target, true, false);
        else if (act === "wrong") resumeSession(target, false, true);
      });
    });
    host.querySelectorAll("[data-sh-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        jumpToQuestion(this.getAttribute("data-sh-jump"));
      });
    });
    host.querySelectorAll("[data-sh-expand]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = this.getAttribute("data-sh-expand");
        expandedSessionIds[sid] = !expandedSessionIds[sid];
        renderStatsHistorySection();
      });
    });
    var moreBtn = document.getElementById("shLoadMoreBtn");
    if (moreBtn) {
      moreBtn.addEventListener("click", function () {
        statsShowCount += 8;
        renderStatsHistorySection();
      });
    }
  }

  window.__CCNA_SESSIONS__ = {
    startSession: startSession,
    recordRating: recordRating,
    updatePointer: updatePointer,
    renderWrongBookResumeUI: renderWrongBookResumeUI,
    renderModalLastDrillCard: renderModalLastDrillCard,
    renderStatsHistorySection: renderStatsHistorySection,
    getLastWbDrillSession: getLastWbDrillSession,
    setActiveSessionId: function (id) { activeSessionId = id || null; }
  };

  // Refresh Stats History Center when switching to Stats tab
  document.querySelectorAll('[data-tab="stats"]').forEach(function (el) {
    el.addEventListener("click", function () {
      setTimeout(renderStatsHistorySection, 30);
    });
  });
  // Refresh Wrong Book resume button when switching to Wrong tab
  document.querySelectorAll('[data-tab="wrong"]').forEach(function (el) {
    el.addEventListener("click", function () {
      setTimeout(renderWrongBookResumeUI, 30);
    });
  });
};
