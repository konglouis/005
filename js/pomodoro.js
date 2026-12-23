window.__CCNA_START_POMODORO__ = function () {
/* =====================================================================
   APPLE FOCUS POMODORO TIMER (番茄鐘) — Popover with Full Controls
   - Start / Pause, Stop & Set to Zero (00:00), Reset to Preset
   - Quick presets (15m / 25m / 45m / 60m / Break 5m) + ±1 / ±5m steppers
   - Smooth SVG progress ring, persistent settings & gentle WebAudio chime
   ===================================================================== */
(function () {
  "use strict";

  var POMO_STORAGE_KEY = "ccna_apple_pomodoro_v1";
  var cfg = { presetMin: 25, sound: true, mode: "focus" };
  try {
    var raw = localStorage.getItem(POMO_STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.presetMin === "number" && parsed.presetMin >= 1 && parsed.presetMin <= 180) {
        cfg.presetMin = parsed.presetMin;
      }
      if (parsed && typeof parsed.sound === "boolean") cfg.sound = parsed.sound;
    }
  } catch (e) {}

  function saveCfg() {
    try { localStorage.setItem(POMO_STORAGE_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  var navRight = document.querySelector(".nav-right");
  if (!navRight) return;

  var totalSec = cfg.presetMin * 60;
  var remainSec = totalSec;
  var isZeroed = false;
  var timerId = null;
  var endTimeMs = 0;

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function showAppleToast(msg) {
    if (typeof window.__ccnaShowToast === "function") {
      window.__ccnaShowToast(msg);
      return;
    }
    var t = document.getElementById("toast");
    if (!t) return;
    t.classList.remove("has-action");
    clearTimeout(t._tm);
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t.__pomoHide);
    t.__pomoHide = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  function playGentleChime() {
    if (!cfg.sound) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[i];
        var start = ctx.currentTime + i * 0.13;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.11, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.58);
      }
      setTimeout(function () { try { ctx.close(); } catch (e) {} }, 1500);
    } catch (e) {}
  }

  // 1. Top-bar trigger pill
  var pomoBtn = document.createElement("button");
  pomoBtn.type = "button";
  pomoBtn.className = "icon-pill pomo-trigger";
  pomoBtn.id = "pomoTriggerBtn";
  pomoBtn.title = "專注番茄鐘設定與計時 / Focus Pomodoro Timer";
  pomoBtn.innerHTML =
    '<span class="pomo-mini-ring">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="12" cy="13" r="8"/>' +
        '<path d="M12 9v4l2.4 1.4"/>' +
        '<path d="M9.5 2.5h5"/>' +
      '</svg>' +
    '</span>' +
    '<span class="sync-txt-lbl pomo-nav-lbl" id="pomoNavLbl">' + fmtTime(remainSec) + '</span>';

  navRight.insertBefore(pomoBtn, navRight.firstChild);

  // 2. Frosted Apple Timer Popover
  var CIRC = 2 * Math.PI * 54; // r=54 -> ~339.292
  var pop = document.createElement("div");
  pop.className = "pomo-pop";
  pop.id = "pomoPop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Focus Pomodoro Timer");
  pop.innerHTML =
    '<div class="pomo-pop-head">' +
      '<div class="pomo-head-left">' +
        '<span class="pomo-pop-title">專注番茄鐘 · Pomodoro</span>' +
        '<span class="pomo-state-badge" id="pomoStateBadge">準備開始</span>' +
      '</div>' +
      '<button type="button" class="pop-done" id="pomoCloseBtn">完成</button>' +
    '</div>' +

    '<div class="pomo-dial-wrap">' +
      '<div class="pomo-ring-box">' +
        '<svg class="pomo-ring-svg" viewBox="0 0 128 128">' +
          '<circle class="pomo-ring-track" cx="64" cy="64" r="54" />' +
          '<circle class="pomo-ring-prog" id="pomoRingProg" cx="64" cy="64" r="54" stroke-dasharray="' + CIRC.toFixed(2) + '" stroke-dashoffset="0" />' +
        '</svg>' +
        '<div class="pomo-ring-center">' +
          '<div class="pomo-big-time" id="pomoBigTime">25:00</div>' +
          '<div class="pomo-mode-sub" id="pomoModeSub">專注時間 · Focus</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="pomo-ctrl-row">' +
      '<button type="button" class="pomo-btn primary" id="pomoStartPauseBtn">▶ 開始計時</button>' +
      '<button type="button" class="pomo-btn subtle" id="pomoResetBtn" title="重設回設定的分鐘數 / Reset to preset">↺ 重設</button>' +
      '<button type="button" class="pomo-btn danger" id="pomoZeroBtn" title="停止計時並歸零為 00:00 / Stop & set to 00:00">⏹ 歸零</button>' +
    '</div>' +

    '<div class="pomo-sec-lbl">快速時長 · Presets</div>' +
    '<div class="segmented pomo-presets" id="pomoPresetSeg">' +
      '<button type="button" class="seg-btn" data-pmin="15" data-pmode="focus">15m</button>' +
      '<button type="button" class="seg-btn active" data-pmin="25" data-pmode="focus">25m</button>' +
      '<button type="button" class="seg-btn" data-pmin="45" data-pmode="focus">45m</button>' +
      '<button type="button" class="seg-btn" data-pmin="60" data-pmode="focus">60m</button>' +
      '<button type="button" class="seg-btn" data-pmin="5" data-pmode="break">休息 5m</button>' +
    '</div>' +

    '<div class="pomo-step-row">' +
      '<span class="pomo-step-lbl">自訂分鐘 · Custom</span>' +
      '<div class="pomo-steppers">' +
        '<button type="button" class="pomo-step-btn" data-pstep="-5">-5</button>' +
        '<button type="button" class="pomo-step-btn" data-pstep="-1">-1</button>' +
        '<span class="pomo-step-val" id="pomoCustomVal">25 分</span>' +
        '<button type="button" class="pomo-step-btn" data-pstep="1">+1</button>' +
        '<button type="button" class="pomo-step-btn" data-pstep="5">+5</button>' +
      '</div>' +
    '</div>' +

    '<div class="pomo-foot-row">' +
      '<span>到時播放輕柔提示音 · Sound Alert</span>' +
      '<button type="button" class="apple-switch ' + (cfg.sound ? "on" : "") + '" id="pomoSoundSw" role="switch" aria-label="到時播放輕柔提示音" aria-checked="' + (cfg.sound ? "true" : "false") + '"></button>' +
    '</div>';

  navRight.appendChild(pop);

  var navLblEl = document.getElementById("pomoNavLbl");
  var bigTimeEl = document.getElementById("pomoBigTime");
  var stateBadgeEl = document.getElementById("pomoStateBadge");
  var modeSubEl = document.getElementById("pomoModeSub");
  var ringProgEl = document.getElementById("pomoRingProg");
  var startPauseBtn = document.getElementById("pomoStartPauseBtn");
  var resetBtn = document.getElementById("pomoResetBtn");
  var zeroBtn = document.getElementById("pomoZeroBtn");
  var customValEl = document.getElementById("pomoCustomVal");
  var soundSw = document.getElementById("pomoSoundSw");

  function syncUI() {
    var running = Boolean(timerId);
    var timeStr = fmtTime(remainSec);

    bigTimeEl.textContent = timeStr;
    customValEl.textContent = cfg.presetMin + " 分";
    pomoBtn.classList.toggle("running", running);
    pomoBtn.classList.toggle("is-break", cfg.mode === "break" && running);
    pop.classList.toggle("is-break", cfg.mode === "break");

    // Top bar label: show countdown when running or paused mid-session; calm label when zeroed
    if (isZeroed && !running) {
      navLblEl.textContent = "00:00";
    } else {
      navLblEl.textContent = timeStr;
    }

    // Status badge & mode subtitle
    if (running) {
      stateBadgeEl.textContent = cfg.mode === "break" ? "休息中" : "專注中";
      stateBadgeEl.className = "pomo-state-badge " + (cfg.mode === "break" ? "brk" : "run");
      startPauseBtn.textContent = "⏸ 暫停";
    } else if (isZeroed || remainSec === 0) {
      stateBadgeEl.textContent = "已歸零";
      stateBadgeEl.className = "pomo-state-badge zero";
      startPauseBtn.textContent = "▶ 開始 (" + cfg.presetMin + "m)";
    } else if (remainSec < totalSec) {
      stateBadgeEl.textContent = "已暫停";
      stateBadgeEl.className = "pomo-state-badge pause";
      startPauseBtn.textContent = "▶ 繼續";
    } else {
      stateBadgeEl.textContent = "準備開始";
      stateBadgeEl.className = "pomo-state-badge";
      startPauseBtn.textContent = "▶ 開始計時";
    }

    modeSubEl.textContent = cfg.mode === "break" ? "休息放鬆 · Break" : "專注刷題 · Focus";

    // Progress ring offset
    var ratio = totalSec > 0 ? Math.max(0, Math.min(1, remainSec / totalSec)) : 0;
    if (isZeroed && remainSec === 0) ratio = 0;
    var offset = CIRC * (1 - ratio);
    ringProgEl.style.strokeDashoffset = offset.toFixed(2);

    // Highlight matching preset button
    var pBtns = pop.querySelectorAll("[data-pmin]");
    for (var i = 0; i < pBtns.length; i++) {
      var m = Number(pBtns[i].getAttribute("data-pmin"));
      var md = pBtns[i].getAttribute("data-pmode");
      pBtns[i].classList.toggle("active", !isZeroed && m === cfg.presetMin && md === cfg.mode);
    }
    if (soundSw) soundSw.setAttribute("aria-checked", cfg.sound ? "true" : "false");
  }

  function stopLoop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    endTimeMs = 0;
  }

  function startOrPause() {
    if (timerId) {
      if (endTimeMs > 0) remainSec = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
      stopLoop();
      syncUI();
      return;
    }
    if (remainSec <= 0 || isZeroed) {
      isZeroed = false;
      totalSec = cfg.presetMin * 60;
      remainSec = totalSec;
    }
    endTimeMs = Date.now() + remainSec * 1000;
    timerId = setInterval(function () {
      remainSec = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
      if (remainSec <= 0) {
        remainSec = 0;
        stopLoop();
        playGentleChime();
        showAppleToast(
          cfg.mode === "break"
            ? "休息時間結束！準備繼續刷題吧 · Break Complete!"
            : "完成 " + cfg.presetMin + " 分鐘專注學習！休息一下吧 · Focus Complete!"
        );
        totalSec = cfg.presetMin * 60;
        remainSec = totalSec;
      }
      syncUI();
    }, 1000);
    syncUI();
  }

  function resetToPreset() {
    stopLoop();
    isZeroed = false;
    totalSec = cfg.presetMin * 60;
    remainSec = totalSec;
    syncUI();
  }

  function stopAndZero() {
    stopLoop();
    isZeroed = true;
    remainSec = 0;
    syncUI();
    showAppleToast("番茄鐘已停止並歸零 (00:00) · Timer Stopped & Zeroed");
  }

  function setPreset(mins, mode) {
    stopLoop();
    var clamped = Math.max(1, Math.min(180, Math.round(mins)));
    cfg.presetMin = clamped;
    if (mode) cfg.mode = mode;
    isZeroed = false;
    totalSec = clamped * 60;
    remainSec = totalSec;
    saveCfg();
    syncUI();
  }

  // Event bindings
  pomoBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var settingsPop = document.getElementById("settingsPop");
    if (settingsPop) settingsPop.classList.remove("open");
    pop.classList.toggle("open");
  });

  document.getElementById("pomoCloseBtn").addEventListener("click", function () {
    pop.classList.remove("open");
  });

  startPauseBtn.addEventListener("click", startOrPause);
  resetBtn.addEventListener("click", resetToPreset);
  zeroBtn.addEventListener("click", stopAndZero);

  pop.querySelectorAll("[data-pmin]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setPreset(Number(this.getAttribute("data-pmin")), this.getAttribute("data-pmode"));
    });
  });

  pop.querySelectorAll("[data-pstep]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var delta = Number(this.getAttribute("data-pstep"));
      setPreset(cfg.presetMin + delta, cfg.mode);
    });
  });

  soundSw.addEventListener("click", function () {
    cfg.sound = !cfg.sound;
    this.classList.toggle("on", cfg.sound);
    this.setAttribute("aria-checked", cfg.sound ? "true" : "false");
    saveCfg();
  });

  // Close popover when clicking outside or opening Settings (capture phase so stopPropagation on #settingsBtn never leaves both open)
  document.addEventListener("click", function (e) {
    if (!pop.classList.contains("open")) return;
    if (pop.contains(e.target) || pomoBtn.contains(e.target)) return;
    pop.classList.remove("open");
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && pop.classList.contains("open")) {
      pop.classList.remove("open");
    }
  });

  syncUI();
})();


};
