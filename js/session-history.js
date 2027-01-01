/* =====================================================================
   CCNA 200-301 All-in-One — Practice Session Tracker & Mode History Center
   - Tracks every Wrong Book Batch Drill & Study session (mode, batch size,
     exact cards, current index, per-question rating, completion state)
   - Smart "Continue Undone Questions" (same mode, next N undone wrong cards)
     alongside clear choices: Resume current / Next undone batch / Redo batch / Change mode
   - Persistent Resume UI in Wrong Book header, #wbDrillModal, and 戰情室 (#tab-stats)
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
    DUE:       { ico: "🧠", label: "智慧優先排程", cls: "mode-blue" },
    CRAM:      { ico: "📚", label: "全量衝刺模式", cls: "mode-indigo" },
    WRONG:     { ico: "🔥", label: "純錯題特訓", cls: "mode-danger" },
    CORRECT:   { ico: "✅", label: "已答對複習", cls: "mode-ok" },
    CUSTOM:    { ico: "🎯", label: "自訂專攻清單", cls: "mode-wb" }
  };

  function bridge() {
    return window.__CCNA_BRIDGE__ || null;
  }

  function getDb() {
    var b = bridge();
    return b && typeof b.getDb === "function" ? b.getDb() : null;
  }

  function getWrongPoolInfo(excludeIds) {
    var b = bridge();
    if (b && typeof b.getWrongPoolStatus === "function") {
      return b.getWrongPoolStatus(excludeIds || []);
    }
    return { totalActive: 0, seenCount: 0, unseenCount: 0, remainingOutsideBatch: 0 };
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
    var undoneInBatchIds = cardIds.filter(function (cid) { return !byId[cid]; });
    var batchSize = Number(sess.batchCount) || (sess.modeKey === "ALL" ? 0 : Math.max(1, cardIds.length || 10));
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
      wrongIds: wrongIds,
      undoneInBatchIds: undoneInBatchIds,
      batchSize: batchSize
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
      scopeMode: cfg.scopeMode || "ALL_ACTIVE",
      batchCount: typeof cfg.batchCount === "number" ? cfg.batchCount : cfg.cardIds.length,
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
        scopeMode: rs.wbDrillMeta.scopeMode || "ALL_ACTIVE",
        batchCount: typeof rs.wbDrillMeta.count === "number" ? rs.wbDrillMeta.count : ((ctx.queue && ctx.queue.length) || 10),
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
    var now = Date.now();
    var info = inferStudyMode(ctx || {});
    var sess = findSessionById(activeSessionId);

    var scVal = (ctx && ctx.activeScope && ctx.activeScope.value) ? String(ctx.activeScope.value) : "";
    var isResumedSameSession = Boolean(sess && scVal.indexOf("RESUME_") === 0 && Array.isArray(sess.cardIds) && sess.cardIds.indexOf(card.id) !== -1);

    var shouldCreateNew = false;
    if (!sess) {
      shouldCreateNew = true;
    } else if (isResumedSameSession) {
      shouldCreateNew = false;
    } else if (sess.modeGroup === "WB_DRILL" && Array.isArray(sess.cardIds) && sess.cardIds.indexOf(card.id) !== -1 && (now - (Number(sess.updatedAt) || 0)) < 12 * 3600 * 1000) {
      shouldCreateNew = false;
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
        scopeMode: info.scopeMode || "ALL_ACTIVE",
        batchCount: info.batchCount || qIds.length,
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

  /* ---------- 2. Action Handlers (Continue Current / Next Undone Batch / Redo / Wrong Only / Pick Mode) ---------- */
  function closeWbModalIfOpen() {
    var wbM = document.getElementById("wbDrillModal");
    if (wbM && wbM.classList.contains("open")) {
      wbM.classList.remove("open");
      document.body.classList.remove("modal-open");
    }
  }

  function launchNextUndoneBatch(sess) {
    var b = bridge();
    if (!b || typeof b.launchNextUndoneWrongBatch !== "function") return;
    closeWbModalIfOpen();
    var mode = (sess && sess.modeKey && MODE_STYLE_MAP[sess.modeKey]) ? sess.modeKey : "SMART";
    if (["SMART", "WORST", "RECENT", "HARVEST", "RANDOM", "ALL"].indexOf(mode) === -1) mode = "SMART";
    var count = sess ? (Number(sess.batchCount) || (sess.cardIds ? sess.cardIds.length : 10)) : 10;
    if (mode === "ALL") count = 0;
    // Exclude cards already done in this session so user strictly gets UNDONE wrong questions next!
    var excludeIds = (sess && Array.isArray(sess.cardIds)) ? sess.cardIds : [];
    b.launchNextUndoneWrongBatch({
      mode: mode,
      count: count,
      scopeMode: (sess && sess.scopeMode) || "ALL_ACTIVE",
      excludeIds: excludeIds
    });
  }

  function openModePickerForSession(sess) {
    var b = bridge();
    if (!b || typeof b.openWbDrillModalWith !== "function") return;
    var mode = (sess && sess.modeKey && ["SMART", "WORST", "RECENT", "HARVEST", "RANDOM", "ALL"].indexOf(sess.modeKey) !== -1)
      ? sess.modeKey
      : "SMART";
    var count = (sess && Number(sess.batchCount)) || 10;
    b.openWbDrillModalWith(mode, count);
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
    closeWbModalIfOpen();

    if (wrongOnly) {
      var newS = startSession({
        modeGroup: "WB_DRILL",
        modeKey: sess.modeKey || "CUSTOM",
        modeLabel: "🔥 重刷錯題 · " + (sess.modeLabel || "專攻").replace(/^[^\s]+\s*/, ""),
        scopeLabel: "上次答錯精選 (" + targetIds.length + " 題)",
        batchCount: targetIds.length,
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
        scopeMode: sess.scopeMode || "ALL_ACTIVE",
        batchCount: sess.batchCount || targetIds.length,
        originTab: sess.originTab || "wrong",
        cardIds: targetIds,
        totalCards: targetIds.length,
        currentIdx: 0
      });
      b.resumeCustomQueue(targetIds, 0, sess.modeLabel + " (" + targetIds.length + " 題)", fresh ? fresh.id : "", sess.originTab || "wrong");
      b.showToast("🔁 已重新開始這批 " + targetIds.length + " 題！");
      return;
    }

    // Continue from exact stopping point on the SAME session (unfinished questions!)
    activeSessionId = sess.id;
    sess.finished = false;
    var startIdx = st.resumeIdx;
    b.resumeCustomQueue(targetIds, startIdx, sess.modeLabel + " · 續刷 (" + (startIdx + 1) + "/" + targetIds.length + ")", sess.id, sess.originTab || "wrong");
    b.showToast("▶ 已接續上次未完成進度：" + sess.modeLabel + "（第 " + (startIdx + 1) + "/" + targetIds.length + " 題）");
  }

  function jumpToQuestion(cardId) {
    var b = bridge();
    if (!b || !cardId) return;
    closeWbModalIfOpen();
    b.jumpToSingleCardById(cardId);
  }

  /* ---------- 3. Shared Renderers ---------- */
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

  function buildSessionActionButtonsHTML(sess, st, prefixAttr) {
    var isWb = sess.modeGroup === "WB_DRILL";
    var poolInfo = isWb ? getWrongPoolInfo(sess.cardIds) : null;
    var nextUndoneAvail = poolInfo ? poolInfo.remainingOutsideBatch : 0;
    var nextBatchN = st.batchSize > 0 ? Math.min(st.batchSize, Math.max(1, nextUndoneAvail || (poolInfo ? poolInfo.totalActive : 0))) : nextUndoneAvail;
    var idAttr = prefixAttr ? (' data-sh-id="' + esc(sess.id) + '"') : '';

    var btns = [];
    if (!st.isDone) {
      btns.push('<button type="button" class="btn-primary sh-act-sm" data-sh-act="continue"' + idAttr + '>▶ 繼續未做完的題目（剩 ' + st.remaining + ' 題 · 第 ' + (st.resumeIdx + 1) + ' 題）</button>');
      if (isWb && nextUndoneAvail > 0) {
        btns.push('<button type="button" class="btn-secondary sh-act-sm" data-sh-act="next_undone"' + idAttr + '>➡ 改開下一批未做（同模式 ' + nextBatchN + ' 題 · 尚餘 ' + nextUndoneAvail + ' 題）</button>');
      }
      btns.push('<button type="button" class="btn-secondary sh-act-sm" data-sh-act="redo"' + idAttr + '>🔁 重刷這批 (' + st.total + ' 題)</button>');
    } else {
      if (isWb && nextUndoneAvail > 0) {
        btns.push('<button type="button" class="btn-primary sh-act-sm" data-sh-act="next_undone"' + idAttr + '>▶ 繼續下一批未做錯題（同模式 ' + nextBatchN + ' 題 · 尚餘 ' + nextUndoneAvail + ' 題）</button>');
        btns.push('<button type="button" class="btn-secondary sh-act-sm" data-sh-act="redo"' + idAttr + '>🔁 重刷剛剛這批 (' + st.total + ' 題)</button>');
      } else {
        btns.push('<button type="button" class="btn-primary sh-act-sm" data-sh-act="redo"' + idAttr + '>🔁 用同模式再做一次這批 (' + st.total + ' 題)</button>');
      }
    }
    if (st.wrongIds.length > 0) {
      btns.push('<button type="button" class="btn-secondary sh-act-sm" data-sh-act="wrong"' + idAttr + '>🔥 只重刷這批答錯的 (' + st.wrongIds.length + ' 題)</button>');
    }
    if (isWb && prefixAttr) {
      btns.push('<button type="button" class="btn-secondary sh-act-sm" data-sh-act="pick_mode"' + idAttr + '>⚙️ 換題數／換模式</button>');
    }
    return btns.join("");
  }

  /* ---------- 4. Persistent "上次錯題專攻紀錄" in Wrong Book & Modal ---------- */
  function renderWrongBookResumeUI() {
    var last = getLastWbDrillSession();
    var oldBtn = document.getElementById("wbResumeLastDrillBtn");
    if (oldBtn) oldBtn.remove();

    var anchor = document.getElementById("wbDrillModesBtn") || document.getElementById("wbDrillAllBtn");
    if (!last || !anchor || !anchor.parentNode) return;

    var st = getSessionStats(last);
    var poolInfo = getWrongPoolInfo(last.cardIds);
    var nextAvail = poolInfo.remainingOutsideBatch;
    var shortMode = String(last.modeLabel || "錯題專攻").replace(/^[^\s]+\s*/, "").replace("錯題分批 · ", "");
    var nextN = st.batchSize > 0 ? Math.min(st.batchSize, Math.max(1, nextAvail)) : nextAvail;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "wbResumeLastDrillBtn";
    btn.className = "btn-secondary sh-wb-resume-btn" + (!st.isDone ? " is-active" : "");

    if (!st.isDone) {
      btn.textContent = "▶ 繼續上次：" + shortMode + "（剩 " + st.remaining + "/" + st.total + " 題）";
      btn.title = "繼續上次未做完的 " + shortMode + "（從第 " + (st.resumeIdx + 1) + " 題接續）";
      btn.addEventListener("click", function () { resumeSession(last, false, false); });
    } else if (nextAvail > 0) {
      btn.textContent = "▶ 繼續未做錯題：" + shortMode + " " + nextN + " 題（尚餘 " + nextAvail + " 題）";
      btn.title = "延用上次模式（" + shortMode + "）直接抽取下一批尚未做過的 " + nextN + " 題錯題";
      btn.addEventListener("click", function () { launchNextUndoneBatch(last); });
    } else {
      btn.textContent = "📌 上次：" + shortMode + " (" + st.total + " 題完成) · 再刷";
      btn.title = "上次錯題批次已完成，點擊再刷一次";
      btn.addEventListener("click", function () { resumeSession(last, true, false); });
    }
    anchor.parentNode.insertBefore(btn, anchor);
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
    var poolInfo = getWrongPoolInfo(last.cardIds);
    host.style.display = "block";
    host.innerHTML =
      '<div class="sh-modal-last">'
      + '<div class="sh-ml-top">'
      + '<div class="sh-ml-title">'
      + '<span class="sh-badge-pin">📌 上次專攻紀錄</span>'
      + '<span class="sh-ml-mode">' + esc(last.modeLabel) + '</span>'
      + '<span class="sh-status-pill ' + (st.isDone ? "done" : "wip") + '">'
      + (st.isDone ? ("✅ 本批已完成 " + st.total + "/" + st.total) : ("⏳ 進行中 " + st.answered + "/" + st.total + " 題"))
      + '</span>'
      + '</div>'
      + '<span class="sh-time">' + esc(fmtRelTime(last.updatedAt)) + '</span>'
      + '</div>'
      + renderSegBarHTML(st)
      + '<div class="sh-ml-stats">'
      + (st.acc !== null ? ('<span>答對率 <b>' + st.acc + '%</b></span><span class="sh-dot">·</span>') : '')
      + '<span class="c-pass">熟悉/秒殺 ' + st.pass + '</span><span class="sh-dot">·</span>'
      + '<span class="c-hard">困難 ' + st.hard + '</span><span class="sh-dot">·</span>'
      + '<span class="c-again">忘了 ' + st.again + '</span>'
      + (poolInfo.remainingOutsideBatch > 0 ? ('<span class="sh-dot">·</span><span>錯題池尚餘 <b>' + poolInfo.remainingOutsideBatch + '</b> 題未做</span>') : '')
      + '</div>'
      + '<div class="sh-qchips-wrap">' + renderQuestionChipsHTML(last, st, 12) + '</div>'
      + '<div class="sh-ml-acts">' + buildSessionActionButtonsHTML(last, st, false) + '</div>'
      + '</div>';

    host.querySelectorAll("[data-sh-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = this.getAttribute("data-sh-act");
        if (act === "continue") resumeSession(last, false, false);
        else if (act === "next_undone") launchNextUndoneBatch(last);
        else if (act === "redo") resumeSession(last, true, false);
        else if (act === "wrong") resumeSession(last, false, true);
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
        renderModalLastDrillCard();
      });
    });
  }

  /* ---------- 5. 戰情室 (#tab-stats) Activity & Mode History Center ---------- */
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

  function renderUnifiedCoachBanner(cardEl, info) {
    if (!cardEl) return false;
    var lastWb = getLastWbDrillSession();
    var pool = getWrongPoolInfo(lastWb ? lastWb.cardIds : []);
    if (!lastWb && pool.totalActive < 1) return false;

    if (lastWb) {
      var st = getSessionStats(lastWb);
      var nextN = st.batchSize > 0 ? Math.min(st.batchSize, Math.max(1, pool.remainingOutsideBatch)) : pool.remainingOutsideBatch;
      var subMsg = !st.isDone
        ? ('上次 <b>' + esc(lastWb.modeLabel) + '</b> 尚餘 <b>' + st.remaining + '/' + st.total + ' 題</b>未做（錯題池總計 ' + pool.totalActive + ' 題），可直接接續或換批次。')
        : (pool.remainingOutsideBatch > 0
          ? ('上次 <b>' + esc(lastWb.modeLabel) + '</b> 已完成 ' + st.total + ' 題，錯題池尚餘 <b>' + pool.remainingOutsideBatch + ' 題</b>未做，可直接延用同模式續刷下一批！')
          : ('上次 <b>' + esc(lastWb.modeLabel) + '</b> 已完成全部 ' + st.total + ' 題，可再刷鞏固或切換其他模式。'));

      cardEl.innerHTML =
        '<div class="coach-next-main">'
        + '<div class="coach-next-ico">🎯</div>'
        + '<div><div class="coach-next-eyebrow">今日最佳提分行動 · 錯題分批續刷</div>'
        + '<div class="coach-next-msg">' + subMsg + '</div></div>'
        + '</div>'
        + '<div class="sh-ml-acts">'
        + (!st.isDone
          ? ('<button type="button" class="btn-primary sh-act-sm" id="shCoachContinueCurBtn">▶ 繼續未做完（剩 ' + st.remaining + ' 題）</button>')
          : (pool.remainingOutsideBatch > 0
            ? ('<button type="button" class="btn-primary sh-act-sm" id="shCoachNextUndoneBtn">▶ 繼續下一批未做（同模式 ' + nextN + ' 題）</button>')
            : ('<button type="button" class="btn-primary sh-act-sm" id="shCoachRedoLastBtn">🔁 再刷一次 (' + st.total + ' 題)</button>')))
        + (!st.isDone && pool.remainingOutsideBatch > 0
          ? ('<button type="button" class="btn-secondary sh-act-sm" id="shCoachNextUndoneBtn">➡ 改刷下一批未做 (' + nextN + ' 題)</button>')
          : '')
        + '<button type="button" class="btn-secondary sh-act-sm" id="shCoachPickModeBtn">⚙️ 選擇模式／題數</button>'
        + '</div>';

      var cCur = document.getElementById("shCoachContinueCurBtn");
      if (cCur) cCur.addEventListener("click", function () { resumeSession(lastWb, false, false); });
      var cNext = document.getElementById("shCoachNextUndoneBtn");
      if (cNext) cNext.addEventListener("click", function () { launchNextUndoneBatch(lastWb); });
      var cRedo = document.getElementById("shCoachRedoLastBtn");
      if (cRedo) cRedo.addEventListener("click", function () { resumeSession(lastWb, true, false); });
      var cPick = document.getElementById("shCoachPickModeBtn");
      if (cPick) cPick.addEventListener("click", function () { openModePickerForSession(lastWb); });
      return true;
    }

    // Active wrong pool exists, no WB_DRILL session yet -> unify with Daily Coach!
    if (pool.totalActive >= 5) {
      var defN = Math.min(10, pool.unseenCount || pool.totalActive);
      cardEl.innerHTML =
        '<div class="coach-next-main">'
        + '<div class="coach-next-ico">🧭</div>'
        + '<div><div class="coach-next-eyebrow">今日最佳提分行動 · 錯題專攻</div>'
        + '<div class="coach-next-msg">你目前有 <b>' + pool.totalActive + ' 題待克服錯題</b>（今日尚餘 <b>' + pool.unseenCount + ' 題</b>未刷），建議用分批專攻逐步清倉，系統會自動記住進度方便下次續刷。</div></div>'
        + '</div>'
        + '<div class="sh-ml-acts">'
        + '<button type="button" class="btn-primary sh-act-sm" id="shCoachStartDefaultBtn">▶ 開始錯題分批（智慧急救混合 · ' + defN + ' 題）</button>'
        + '<button type="button" class="btn-secondary sh-act-sm" id="shCoachPickModeBtn">⚙️ 選擇模式／題數</button>'
        + '</div>';

      var sDef = document.getElementById("shCoachStartDefaultBtn");
      if (sDef) sDef.addEventListener("click", function () { launchNextUndoneBatch({ modeKey: "SMART", batchCount: 10, scopeMode: "ALL_ACTIVE", cardIds: [] }); });
      var sPick = document.getElementById("shCoachPickModeBtn");
      if (sPick) sPick.addEventListener("click", function () { openModePickerForSession(null); });
      return true;
    }
    return false;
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
      cardsHtml = '<div class="sh-empty">目前此分類尚無紀錄。點擊上方「開始錯題分批」或前往刷題後，這裡會自動清楚記錄每次的模式、題號與續刷入口！</div>';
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
          + '<span class="c-pass">熟悉/秒殺 <b>' + st.pass + '</b></span>'
          + '<span class="sh-dot">·</span>'
          + '<span class="c-hard">困難 <b>' + st.hard + '</b></span>'
          + '<span class="sh-dot">·</span>'
          + '<span class="c-again">忘了 <b>' + st.again + '</b></span>'
          + (st.remaining > 0 ? ('<span class="sh-dot">·</span><span class="c-todo">未做 <b>' + st.remaining + '</b></span>') : '')
          + '</div>'
          + '<div class="sh-qchips-lbl">本次題目明細（點擊任意題號可直接開啟該題）：</div>'
          + '<div class="sh-qchips-wrap">' + renderQuestionChipsHTML(sess, st, 18) + '</div>'
          + '<div class="sh-sess-acts">' + buildSessionActionButtonsHTML(sess, st, true) + '</div>'
          + '</div>';
      }).join("");
    }

    host.innerHTML =
      '<div class="sh-stats-head">'
      + '<div>'
      + '<div class="ed-title" style="margin-bottom:4px;">📋 最近刷題與專攻紀錄中心（模式・題號・一鍵續刷／再做一次）</div>'
      + '<div class="sh-stats-sub">'
      + (hasNativeSessions
        ? '清楚記錄每次使用的刷題／錯題分批模式、每題對錯結果與停下位置；可直接延用同模式續刷「未做題目」，或重刷原批次。'
        : '以下為你既有的歷史刷題彙整；接下來每一次新刷題或錯題分批專攻，都會自動標記詳細模式與未做題目續刷點！')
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
        else if (act === "next_undone") launchNextUndoneBatch(target);
        else if (act === "redo") resumeSession(target, true, false);
        else if (act === "wrong") resumeSession(target, false, true);
        else if (act === "pick_mode") openModePickerForSession(target);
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
    renderUnifiedCoachBanner: renderUnifiedCoachBanner,
    getLastWbDrillSession: getLastWbDrillSession,
    setActiveSessionId: function (id) { activeSessionId = id || null; }
  };

  document.querySelectorAll('[data-tab="stats"]').forEach(function (el) {
    el.addEventListener("click", function () {
      setTimeout(renderStatsHistorySection, 30);
    });
  });
  document.querySelectorAll('[data-tab="wrong"]').forEach(function (el) {
    el.addEventListener("click", function () {
      setTimeout(renderWrongBookResumeUI, 30);
    });
  });
};
