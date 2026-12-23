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
    document.body.classList.remove("nav-compact");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function isStudyActive() {
    var st = document.getElementById("tab-study");
    return Boolean(st && !st.classList.contains("hidden") && st.style.display !== "none");
  }

  // 3. Smart Mobile Scroll Header Compaction (Hysteresis + Lockout = Zero Jitter)
  var lastY = window.scrollY || 0;
  var downAcc = 0;
  var upAcc = 0;
  var compactLockUntil = 0;
  var ticking = false;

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

    if (vw > 820 || document.body.classList.contains("modal-open")) {
      if (document.body.classList.contains("nav-compact")) {
        document.body.classList.remove("nav-compact");
      }
      lastY = y;
      downAcc = 0;
      upAcc = 0;
      return;
    }

    var now = Date.now();
    if (now < compactLockUntil) {
      lastY = y;
      return;
    }

    var dy = y - lastY;
    lastY = y;

    if (y <= 22) {
      if (document.body.classList.contains("nav-compact")) {
        document.body.classList.remove("nav-compact");
        compactLockUntil = now + 260;
      }
      downAcc = 0;
      upAcc = 0;
      return;
    }

    var headroom = (document.documentElement.scrollHeight || 0) - (window.innerHeight || 0);
    if (dy > 0) {
      downAcc += dy;
      upAcc = 0;
      if (y > 60 && downAcc > 28 && headroom > 180 && !document.body.classList.contains("nav-compact")) {
        document.body.classList.add("nav-compact");
        compactLockUntil = now + 320;
        downAcc = 0;
      }
    } else if (dy < 0) {
      upAcc += (-dy);
      downAcc = 0;
      if (upAcc > 22 && document.body.classList.contains("nav-compact")) {
        document.body.classList.remove("nav-compact");
        compactLockUntil = now + 280;
        upAcc = 0;
      }
    }
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      if (window.requestAnimationFrame) window.requestAnimationFrame(onScrollFrame);
      else setTimeout(onScrollFrame, 16);
    }
  }, { passive: true });

  // Tapping breadcrumb on mobile expands compact header immediately
  var bc = document.getElementById("topBreadcrumb");
  if (bc) {
    bc.addEventListener("click", function () {
      if (document.body.classList.contains("nav-compact")) {
        document.body.classList.remove("nav-compact");
        compactLockUntil = Date.now() + 300;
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
      document.body.classList.remove("nav-compact");
      compactLockUntil = Date.now() + 250;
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
