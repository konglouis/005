window.__CCNA_START_MOBILE_UX__ = function () {
/* =====================================================================
   APPLE iOS & DESKTOP ERGONOMICS CONTROLLER (mobile_ux.js)
   - Smart anti-jitter auto-collapsing sub-header on mobile scroll
   - Auto-scroll to Verdict / Core Explanation on single-column answer flip
   - Auto-scroll back to card top on Prev / Next / Anki Grade on mobile
   - Auto-center active pill inside horizontal segmented & filter strips
   - Floating "↑ 回題目" quick-return pill & iOS bottom-sheet swipe-dismiss
   ===================================================================== */
(function () {
  "use strict";

  // 1. Consistent bilingual polish on Search tab button if still raw English
  var addCardBtn = document.getElementById("toggleAddFormBtn");
  if (addCardBtn && /Add Custom Card/i.test(addCardBtn.textContent || "")) {
    addCardBtn.textContent = "+ 新增自訂題卡";
  }

  // 2. Floating "Back to Question / Top" pill for long mobile cards & explanations
  var topPill = document.createElement("button");
  topPill.type = "button";
  topPill.className = "mob-top-pill";
  topPill.id = "mobBackTopBtn";
  topPill.setAttribute("aria-label", "回到頂部");
  topPill.textContent = "↑ 回題目";
  if (document.body) document.body.appendChild(topPill);

  topPill.addEventListener("click", function () {
    expandMobileHeader(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function isStudyActive() {
    var st = document.getElementById("tab-study");
    return Boolean(st && !st.classList.contains("hidden") && st.style.display !== "none");
  }

  // 3. 60fps GPU-Composited Scroll-Linked Mobile Sub-Header (Zero Layout Reflow / 1:1 Finger Tracking)
  var navBarEl = document.querySelector(".glass-nav .nav-bar");
  var progTrackEl = document.querySelector(".glass-nav .top-progress-track");
  var subbarsClip = document.getElementById("navSubbarsClip");
  var subbarsEl = document.getElementById("navSubbars");

  var subH = 0;
  var curOffset = 0;
  var lastY = window.scrollY || window.pageYOffset || 0;
  var lastDir = 0;
  var dirAcc = 0;
  var isTouching = false;
  var settleTimer = null;
  var settleCleanupTimer = null;
  var ticking = false;
  var lastViewportW = window.innerWidth || 1024;

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function clearSettleTimer() {
    if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
  }

  function clearSettleClass() {
    if (settleCleanupTimer) { clearTimeout(settleCleanupTimer); settleCleanupTimer = null; }
    if (subbarsEl) subbarsEl.classList.remove("is-settling");
  }

  function applyOffset(px, withTransition) {
    if (!subbarsEl || !subbarsClip) return;
    var maxOff = Math.max(0, subH);
    curOffset = clamp(px, 0, maxOff);
    var ratio = maxOff > 0 ? (curOffset / maxOff) : 0;

    if (withTransition) {
      clearSettleClass();
      subbarsEl.classList.add("is-settling");
      settleCleanupTimer = setTimeout(function () {
        if (subbarsEl) subbarsEl.classList.remove("is-settling");
        settleCleanupTimer = null;
      }, 310);
    } else {
      clearSettleClass();
    }

    // Pure GPU transform on the frosted bar (zero backdrop-filter opacity ghosting!)
    var fade = ratio <= 0.45 ? 1 : (1 - ((ratio - 0.45) / 0.55) * 0.65);
    subbarsEl.style.transform = "translate3d(0," + (-curOffset.toFixed(2)) + "px,0)";
    subbarsEl.style.setProperty("--subbar-fade", clamp(fade, 0.35, 1).toFixed(3));
    subbarsClip.classList.toggle("is-collapsed", maxOff > 0 && curOffset >= maxOff - 1);
    document.body.classList.toggle("nav-compact", maxOff > 0 && curOffset >= maxOff * 0.55);
  }

  function resetDesktopHeader() {
    clearSettleTimer();
    clearSettleClass();
    curOffset = 0;
    subH = 0;
    lastY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    dirAcc = 0;
    lastDir = 0;
    document.documentElement.style.removeProperty("--mob-header-total");
    if (subbarsEl) {
      subbarsEl.style.transform = "";
      subbarsEl.style.removeProperty("--subbar-fade");
    }
    if (subbarsClip) subbarsClip.classList.remove("is-collapsed");
    document.body.classList.remove("nav-compact");
  }

  function measureHeaderHeight() {
    var vw = window.innerWidth || 1024;
    if (vw > 820 || !navBarEl || !subbarsEl) {
      resetDesktopHeader();
      return;
    }
    var navH = navBarEl.offsetHeight || 48;
    var pH = progTrackEl ? (progTrackEl.offsetHeight || 0) : 0;
    var nextSubH = subbarsEl.offsetHeight || 0;
    subH = nextSubH;
    document.documentElement.style.setProperty("--mob-header-total", (navH + pH + nextSubH) + "px");
    if (curOffset > subH) {
      applyOffset(subH, false);
    }
  }

  function expandMobileHeader(animate) {
    var vw = window.innerWidth || 1024;
    clearSettleTimer();
    lastY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    dirAcc = 0;
    lastDir = 0;
    if (vw > 820 || !subbarsEl || !subbarsClip) {
      document.body.classList.remove("nav-compact");
      return;
    }
    measureHeaderHeight();
    if (curOffset <= 0.5) {
      applyOffset(0, false);
      return;
    }
    applyOffset(0, Boolean(animate));
  }

  window.__ccnaExpandMobileHeader = expandMobileHeader;

  function settleSubbars() {
    settleTimer = null;
    var vw = window.innerWidth || 1024;
    if (vw > 820 || !subbarsEl || document.body.classList.contains("modal-open")) return;
    if (subH <= 4) { applyOffset(0, false); return; }
    if (curOffset <= 0.5 || curOffset >= subH - 0.5) return;

    var y = Math.max(0, window.scrollY || window.pageYOffset || 0);
    var target = 0;
    if (y < subH) {
      target = 0;
    } else if (lastDir < 0 && curOffset < subH * 0.85) {
      target = 0;
    } else if (lastDir > 0 && curOffset > subH * 0.22) {
      target = subH;
    } else {
      target = curOffset >= subH * 0.5 ? subH : 0;
    }
    applyOffset(target, true);
  }

  // Mid-animation touch catch: freeze transform at its live computed pixel with zero pop
  function catchLiveTransformOnTouch() {
    if ((window.innerWidth || 1024) > 820 || !subbarsEl) return;
    isTouching = true;
    clearSettleTimer();
    if (!subbarsEl.classList.contains("is-settling")) return;
    var liveY = -curOffset;
    try {
      var tf = window.getComputedStyle(subbarsEl).transform;
      if (tf && tf !== "none") {
        if (window.DOMMatrixReadOnly) {
          liveY = new DOMMatrixReadOnly(tf).m42;
        } else if (window.WebKitCSSMatrix) {
          liveY = new WebKitCSSMatrix(tf).m42;
        }
      }
    } catch (err) {}
    applyOffset(clamp(-liveY, 0, subH), false);
  }

  function releaseTouchAndSettle() {
    isTouching = false;
    if ((window.innerWidth || 1024) > 820 || !subbarsEl) return;
    clearSettleTimer();
    if (curOffset > 0.5 && curOffset < subH - 0.5) {
      settleTimer = setTimeout(settleSubbars, 140);
    }
  }

  window.addEventListener("touchstart", catchLiveTransformOnTouch, { passive: true });
  window.addEventListener("touchend", releaseTouchAndSettle, { passive: true });
  window.addEventListener("touchcancel", releaseTouchAndSettle, { passive: true });
  window.addEventListener("scrollend", function () {
    if (!isTouching && (window.innerWidth || 1024) <= 820) {
      clearSettleTimer();
      settleSubbars();
    }
  }, { passive: true });

  function onScrollFrame() {
    ticking = false;
    var y = Math.max(0, window.scrollY || window.pageYOffset || 0);
    var vw = window.innerWidth || 1024;

    // Update floating back-to-top pill visibility on mobile/tablet
    if (vw <= 820 && y > 440 && !document.body.classList.contains("modal-open")) {
      topPill.textContent = isStudyActive() ? "↑ 回題目" : "↑ 頂部";
      topPill.classList.add("show");
    } else {
      topPill.classList.remove("show");
    }

    if (vw > 820) {
      if (document.body.classList.contains("nav-compact") || (subbarsEl && subbarsEl.style.transform)) {
        resetDesktopHeader();
      }
      lastY = y;
      return;
    }

    if (document.body.classList.contains("modal-open")) {
      lastY = y;
      return;
    }

    if (!subbarsEl || !subbarsClip) {
      lastY = y;
      return;
    }

    if (subH <= 0) measureHeaderHeight();

    var maxScroll = Math.max(0, (document.documentElement.scrollHeight || 0) - (window.innerHeight || 0));
    var dy = y - lastY;
    lastY = y;

    // Short non-scrollable page guard
    if (subH <= 4 || maxScroll < subH + 64) {
      clearSettleTimer();
      if (curOffset !== 0) applyOffset(0, false);
      return;
    }

    // Top rubber-band guard
    if (y <= 2) {
      clearSettleTimer();
      lastDir = -1;
      if (curOffset !== 0) applyOffset(0, false);
      return;
    }

    // Bottom rubber-band guard: don't expand header when bouncing at the end of a page
    if (y >= maxScroll - 2 && dy < 0) {
      return;
    }

    if (Math.abs(dy) < 0.25) return;
    if ((dy > 0 && dirAcc < 0) || (dy < 0 && dirAcc > 0)) dirAcc = 0;
    dirAcc += dy;
    if (Math.abs(dirAcc) >= 5) lastDir = dirAcc > 0 ? 1 : -1;

    var maxTrack = Math.min(subH, Math.max(0, y));
    var nextOff = clamp(curOffset + dy, 0, maxTrack);
    applyOffset(nextOff, false);

    clearSettleTimer();
    if (!isTouching && nextOff > 0.5 && nextOff < subH - 0.5) {
      settleTimer = setTimeout(settleSubbars, 140);
    }
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      if (window.requestAnimationFrame) window.requestAnimationFrame(onScrollFrame);
      else setTimeout(onScrollFrame, 16);
    }
  }, { passive: true });

  // Measure header height dynamically & observe sub-bar / body class changes
  measureHeaderHeight();
  if (typeof ResizeObserver === "function") {
    var hdrRO = new ResizeObserver(function () {
      measureHeaderHeight();
    });
    if (navBarEl) hdrRO.observe(navBarEl);
    if (subbarsEl) hdrRO.observe(subbarsEl);
  }
  if (typeof MutationObserver === "function" && document.body) {
    var bodyMO = new MutationObserver(function () {
      var vw = window.innerWidth || 1024;
      if (vw <= 820) {
        if (window.requestAnimationFrame) window.requestAnimationFrame(measureHeaderHeight);
        else measureHeaderHeight();
      }
    });
    bodyMO.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
  window.addEventListener("resize", function () {
    var vw = window.innerWidth || 1024;
    if (vw !== lastViewportW) {
      lastViewportW = vw;
      measureHeaderHeight();
    }
  }, { passive: true });
  window.addEventListener("orientationchange", function () {
    setTimeout(measureHeaderHeight, 80);
  }, { passive: true });

  // Tapping breadcrumb on mobile expands compact header immediately
  var bc = document.getElementById("topBreadcrumb");
  if (bc) {
    bc.addEventListener("click", function () {
      if ((window.innerWidth || 1024) <= 820 && curOffset > 0.5) {
        expandMobileHeader(true);
      }
    });
  }

  // 4. Horizontal Strip Auto-Center + Mobile Answer Reveal / Card Navigation Smooth Scroll
  var H_SCROLL_CONTAINERS = ".mobile-seg-bar .segmented, #vocabViewSeg, #wrongGroupSeg, #cheatTabBar, #browseFilterBar, #dictCatBar, #favAreaSeg, #favQGroupSeg, #favKcGroupSeg, #favFilterChips, #labModeSeg, #labFilterBar, #labDrillSeg, #labPickerStrip, #iosQuickTokens, #blitzCatSeg, #ipv6SubSeg, #ospfSubSeg, #sntModeSeg, .snt-chart-wrap, .snt-vlsm-wrap, .nat-table-wrap, #wbTypeBar, #wbGrpJumpBar, #favGrpJumpBar, #vocabAzBar, #wbResGroupSeg, #wbResGrpFilterBar, #decksJumpStrip";

  function centerActiveInStrip(container, fallbackBtn) {
    if (!container || container.scrollWidth <= container.clientWidth + 4) return;
    var target = container.querySelector(".active") || fallbackBtn;
    if (!target) return;
    var left = target.offsetLeft - (container.clientWidth / 2) + (target.offsetWidth / 2);
    try {
      container.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    } catch (e) {
      container.scrollLeft = Math.max(0, left);
    }
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    // Expand compact header when switching workspace tabs
    if (t.closest("[data-tab]")) {
      expandMobileHeader(true);
    }

    // Auto-center tapped button in horizontal scroll strips without vertical scroll jump
    var strip = t.closest(H_SCROLL_CONTAINERS);
    if (strip) {
      var tappedBtn = t.closest("button");
      setTimeout(function () { centerActiveInStrip(strip, tappedBtn); }, 35);
    }

    var vw = window.innerWidth || 1024;
    if (vw >= 1020) return;

    // On single-column mobile/tablet: revealing answer (incl. 1-tap auto-reveal or DD check) smoothly brings Solution Stage into view!
    var revealHit = t.closest("#revealBtn, #cabRevealBtn, #quickCheckBtn, .quick-check-bar .btn-primary, [data-dd-check], #studyCardHost .ch-letter-btn[data-orig]");
    if (revealHit) {
      setTimeout(function () {
        var colRight = document.querySelector("#studyCardHost .col-right");
        if (!colRight) return;
        var hasSol = colRight.querySelector(".verdict-banner, .ans-spotlight, .fc-answer-hero, .core-en-card");
        if (!hasSol) return;
        var rect = colRight.getBoundingClientRect();
        // Scroll if the solution top is below the lower 48% of the screen
        if (rect.top > (window.innerHeight * 0.52)) {
          try {
            colRight.scrollIntoView({ behavior: "smooth", block: "start" });
          } catch (err) {}
        }
      }, 75);
      return;
    }

    // Advancing to Next / Prev / Anki Rating / Retry Card smoothly returns to top of card on mobile
    var navCardHit = t.closest("#dockPrevBtn, #dockNextBtn, #cabPrevBtn, #cabNextBtn, #dockRates .rate-pill, .fc-grade-btn, #studyRetryCardBtn, #inlineUndoBtn");
    if (navCardHit && (window.scrollY || 0) > 100) {
      expandMobileHeader(true);
      setTimeout(function () {
        try {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
          window.scrollTo(0, 0);
        }
      }, 45);
    }
  });

  // 5. iOS Bottom-Sheet Drag-Down-on-Header to Dismiss on Mobile (<= 640px)
  var dragModal = null;
  var startY = 0;
  var curDeltaY = 0;

  document.addEventListener("touchstart", function (e) {
    if ((window.innerWidth || 1024) > 640) return;
    if (!e.touches || e.touches.length !== 1) return;
    var t = e.target;
    if (!t || !t.closest || t.closest("button, input, a, select, textarea")) return;
    var head = t.closest(".apple-modal .am-head");
    if (!head) return;
    dragModal = head.closest(".apple-modal");
    if (!dragModal) return;
    startY = e.touches[0].clientY;
    curDeltaY = 0;
    dragModal.style.transition = "none";
  }, { passive: true });

  document.addEventListener("touchmove", function (e) {
    if (!dragModal || !e.touches || e.touches.length !== 1) return;
    var dy = e.touches[0].clientY - startY;
    if (dy > 0) {
      curDeltaY = dy;
      dragModal.style.transform = "translateY(" + Math.min(260, dy * 0.85) + "px)";
    }
  }, { passive: true });

  function endModalDrag() {
    if (!dragModal) return;
    var m = dragModal;
    dragModal = null;
    m.style.transition = "transform 0.22s cubic-bezier(0.25, 1, 0.5, 1)";
    if (curDeltaY > 74) {
      m.style.transform = "";
      m.style.transition = "";
      var closeBtn = m.querySelector(".am-close");
      if (closeBtn) closeBtn.click();
      else {
        var bd = m.closest(".apple-modal-backdrop");
        if (bd) bd.classList.remove("open");
        document.body.classList.remove("modal-open");
      }
    } else {
      m.style.transform = "";
      setTimeout(function () { m.style.transition = ""; }, 230);
    }
    curDeltaY = 0;
  }

  document.addEventListener("touchend", endModalDrag, { passive: true });
  document.addEventListener("touchcancel", endModalDrag, { passive: true });

  // 5. Universal Mouse-Wheel Horizontal Scroll on Strip Bars (with boundary release to page scroll)
  document.addEventListener("wheel", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var strip = t.closest(H_SCROLL_CONTAINERS);
    if (!strip || strip.id === "labPickerStrip" || strip.id === "labDomainBar") return;
    if (strip.scrollWidth <= strip.clientWidth + 4) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    var atStart = e.deltaY < 0 && strip.scrollLeft <= 0;
    var atEnd = e.deltaY > 0 && strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
    if (atStart || atEnd) return;
    e.preventDefault();
    strip.scrollLeft += e.deltaY;
  }, { passive: false });

  // 6. Keyboard Enter / Space Activation for Focused List Rows & Interactive Summary Pills
  //    + Global '/' Quick-Search Focus Shortcut
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var actT = e.target;
      var inField = actT && actT.closest && actT.closest("input, textarea, select, [contenteditable='true']");
      var hasModal = Boolean(document.querySelector(".apple-modal-backdrop.open"));
      if (!inField && !hasModal) {
        var targetInp = null;
        var isTab = function (id) {
          var el = document.getElementById(id);
          return Boolean(el && el.classList.contains("active"));
        };
        if (isTab("tab-wrong")) targetInp = document.getElementById("wbSearchInput");
        else if (isTab("tab-vocab")) targetInp = document.getElementById("vocabSearchInp");
        else if (isTab("tab-favorites")) targetInp = document.getElementById("favSearchInput");
        else if (isTab("tab-browse")) targetInp = document.getElementById("browseSearch");
        else {
          if (window.innerWidth > 900 && document.body.classList.contains("sidebar-collapsed")) {
            var tog = document.getElementById("sidebarToggleBtn");
            if (tog) tog.click();
          }
          targetInp = document.getElementById("sbSearchInput");
        }
        if (targetInp) {
          e.preventDefault();
          try { targetInp.focus(); if (targetInp.select) targetInp.select(); } catch (err) {}
          return;
        }
      }
    }
    if (e.key !== "Enter" && e.key !== " ") return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("button, input, textarea, select, a")) return;
    var actEl = t.closest(".cl-row, .vc-lrow, .wb-stat-clickable, [data-fav-gtog], .wg-title.is-collapsible");
    if (!actEl) return;
    e.preventDefault();
    actEl.click();
  });
})();


};
