/* =====================================================================
   CCNA 200-301 All-in-One — PWA Controller, Offline Image Pack & Storage Health
   - Registers Service Worker with non-disruptive update banner (exam-safe)
   - Hybrid 460-image offline cache manager (view-to-cache + 1-click full pack)
   - Storage Health dashboard & 5-slot Local Time-Machine Snapshot manager
   ===================================================================== */
window.__CCNA_START_PWA__ = function () {
  "use strict";

  var IMG_CACHE_NAME = "ccna-images-v1";
  var pendingSwWorker = null;
  var reloadingForUpdate = false;
  var packDownloading = false;
  var packCancelRequested = false;
  var cachedImgCount = 0;

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtBytes(bytes) {
    var b = Number(bytes) || 0;
    if (b < 1024) return b + " B";
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
    if (b < 1024 * 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + " MB";
    return (b / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  }

  function fmtDateTime(ts) {
    if (!ts) return "—";
    var d = new Date(ts);
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    return d.getFullYear() + "/" + pad(d.getMonth() + 1) + "/" + pad(d.getDate())
      + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function toast(msg) {
    if (window.__CCNA_BRIDGE__ && typeof window.__CCNA_BRIDGE__.showToast === "function") {
      window.__CCNA_BRIDGE__.showToast(msg);
    }
  }

  /* ---------- 1. Non-Disruptive PWA Update Banner ---------- */
  function ensureUpdateBanner() {
    var el = document.getElementById("pwaUpdateBanner");
    if (el) return el;
    el = document.createElement("div");
    el.id = "pwaUpdateBanner";
    el.className = "pwa-update-banner";
    el.innerHTML =
      '<span>✨ 新版本已就緒，可隨時平滑升級</span>'
      + '<button type="button" class="pwa-update-btn" id="pwaApplyUpdateBtn">立即更新</button>'
      + '<button type="button" class="pwa-update-dismiss" id="pwaDismissUpdateBtn" title="稍後再說">✕</button>';
    document.body.appendChild(el);

    document.getElementById("pwaApplyUpdateBtn").addEventListener("click", function () {
      if (window.__CCNA_IDB__) window.__CCNA_IDB__.flushNow();
      if (pendingSwWorker) {
        reloadingForUpdate = true;
        pendingSwWorker.postMessage({ type: "SKIP_WAITING" });
      } else {
        window.location.reload();
      }
    });
    document.getElementById("pwaDismissUpdateBtn").addEventListener("click", function () {
      el.classList.remove("open");
    });
    return el;
  }

  function maybeShowUpdateBanner(worker) {
    pendingSwWorker = worker || pendingSwWorker;
    if (!pendingSwWorker) return;
    // Never interrupt an active Mock Exam
    if (window.__CCNA_BRIDGE__ && window.__CCNA_BRIDGE__.isExamActive()) {
      setTimeout(function () { maybeShowUpdateBanner(pendingSwWorker); }, 15000);
      return;
    }
    var banner = ensureUpdateBanner();
    banner.classList.add("open");
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      return;
    }
    navigator.serviceWorker.register("./sw.js").then(function (reg) {
      if (reg.waiting) maybeShowUpdateBanner(reg.waiting);

      reg.addEventListener("updatefound", function () {
        var installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", function () {
          if (installing.state === "installed" && navigator.serviceWorker.controller) {
            maybeShowUpdateBanner(installing);
          }
        });
      });

      // Periodic silent check for updates (every 30 mins when online)
      setInterval(function () {
        if (navigator.onLine) reg.update().catch(function () {});
      }, 30 * 60 * 1000);
    }).catch(function () {});

    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (reloadingForUpdate) {
        window.location.reload();
      }
    });
  }

  /* ---------- 2. Offline Image Pack Inspection & Batch Downloader ---------- */
  function getImageList() {
    var meta = window.__CCNA_DATA__ && window.__CCNA_DATA__.META;
    return (meta && Array.isArray(meta.images)) ? meta.images : [];
  }

  function countCachedImages() {
    var imgs = getImageList();
    if (!("caches" in window) || !imgs.length) return Promise.resolve({ cached: 0, total: imgs.length });
    return caches.open(IMG_CACHE_NAME).then(function (cache) {
      return cache.keys().then(function (reqs) {
        var cachedSet = {};
        reqs.forEach(function (r) {
          var m = r.url.match(/(assets\/img\/[^?#]+)/);
          if (m) cachedSet[m[1]] = true;
        });
        var hit = 0;
        imgs.forEach(function (p) { if (cachedSet[p]) hit++; });
        cachedImgCount = hit;
        return { cached: hit, total: imgs.length, cachedSet: cachedSet };
      });
    }).catch(function () {
      return { cached: 0, total: imgs.length, cachedSet: {} };
    });
  }

  function updatePackUI(cached, total, statusText, isDownloading) {
    var lbl = document.getElementById("pwaImgPackLbl");
    var fill = document.getElementById("pwaImgPackFill");
    var dlBtn = document.getElementById("pwaImgDlBtn");
    var cancelBtn = document.getElementById("pwaImgCancelBtn");
    var clearBtn = document.getElementById("pwaImgClearBtn");
    var pct = total ? Math.round((cached / total) * 100) : 0;

    if (lbl) lbl.textContent = statusText || ("已離線快取 " + cached + " / " + total + " 張圖片（" + pct + "%）");
    if (fill) {
      fill.style.width = pct + "%";
      fill.classList.toggle("done", cached >= total && total > 0);
    }
    if (dlBtn) {
      dlBtn.disabled = Boolean(isDownloading) || (cached >= total && total > 0);
      dlBtn.textContent = isDownloading
        ? ("下載中… (" + cached + "/" + total + ")")
        : (cached >= total && total > 0 ? "✅ 全部 460 張圖片已離線就緒" : "📥 一鍵預載全離線圖片包");
    }
    if (cancelBtn) cancelBtn.style.display = isDownloading ? "" : "none";
    if (clearBtn) clearBtn.style.display = (!isDownloading && cached > 0) ? "" : "none";
  }

  function startFullImagePackDownload() {
    if (packDownloading) return;
    if (!("caches" in window)) {
      toast("⚠️ 目前瀏覽器環境不支援 Cache API（請透過 HTTPS / GitHub Pages 開啟）");
      return;
    }
    if (!navigator.onLine) {
      toast("📴 目前處於離線狀態，請連線後再下載全離線圖片包");
      return;
    }
    packDownloading = true;
    packCancelRequested = false;

    var imgs = getImageList();
    countCachedImages().then(function (info) {
      var missing = imgs.filter(function (p) { return !info.cachedSet[p]; });
      var done = info.cached;
      var failed = 0;
      var total = imgs.length;

      if (!missing.length) {
        packDownloading = false;
        updatePackUI(done, total, "✅ 全部 " + total + " 張圖片已存在於離線快取中！", false);
        toast("✅ 所有題目圖片皆已離線就緒！");
        return;
      }

      updatePackUI(done, total, "正在下載離線圖片包：" + done + " / " + total + " 張…", true);

      caches.open(IMG_CACHE_NAME).then(function (cache) {
        var idx = 0;
        var CONCURRENCY = 6;

        function worker() {
          if (packCancelRequested || idx >= missing.length) return Promise.resolve();
          var path = missing[idx++];
          var req = new Request("./" + path, { cache: "default" });
          return fetch(req).then(function (resp) {
            if (resp && resp.ok) {
              return cache.put(req, resp.clone()).then(function () {
                done++;
              });
            }
            failed++;
          }).catch(function () {
            failed++;
          }).then(function () {
            cachedImgCount = done;
            updatePackUI(done, total, "正在下載離線圖片包：" + done + " / " + total + " 張…", true);
            return worker();
          });
        }

        var workers = [];
        for (var w = 0; w < CONCURRENCY; w++) workers.push(worker());
        return Promise.all(workers).then(function () {
          packDownloading = false;
          if (packCancelRequested) {
            updatePackUI(done, total, "已暫停下載（目前已快取 " + done + " / " + total + " 張，下次續傳免重抓）", false);
            toast("⏹ 已暫停圖片包下載（已保存 " + done + " 張）");
          } else if (failed > 0) {
            updatePackUI(done, total, "已快取 " + done + " / " + total + " 張（" + failed + " 張失敗，可再按一次補抓）", false);
            toast("⚠️ 圖片包下載完成，另有 " + failed + " 張待重試");
          } else {
            updatePackUI(done, total, "✅ 全部 " + total + " 張圖片已完整離線快取，斷網也能看圖刷題！", false);
            toast("✅ 460 張題目圖片全離線快取完成！");
          }
          refreshHealthPanel();
        });
      });
    });
  }

  function clearImagePackCache() {
    if (!("caches" in window)) return;
    caches.delete(IMG_CACHE_NAME).then(function () {
      cachedImgCount = 0;
      toast("🗑️ 已清除離線圖片快取（文字題庫與進度不受影響）");
      refreshHealthPanel();
    });
  }

  /* ---------- 3. Storage Health & 5-Slot Time-Machine UI in #tab-sync ---------- */
  function mountHealthCard() {
    var syncTab = document.getElementById("tab-sync");
    if (!syncTab || document.getElementById("pwaHealthCard")) return;

    var diagBtn = document.getElementById("runSelfDiagBtn");
    var diagCard = diagBtn ? diagBtn.closest(".ed-card") : null;

    var card = document.createElement("div");
    card.id = "pwaHealthCard";
    card.className = "ed-card pwa-health-card";
    card.innerHTML =
      '<div class="pwa-health-head">'
      + '<div>'
      + '<div class="ed-title" style="margin-bottom:3px;">💾 儲存健康狀態 · 離線圖片包 · 本機時光機快照</div>'
      + '<div style="font-size:0.79rem;color:var(--muted);">IndexedDB 非同步大容量儲存＋混合式 PWA 離線快取＋同步／匯入／重置前自動留存最近 5 份還原點</div>'
      + '</div>'
      + '<span class="pwa-net-pill" id="pwaNetPill">● 線上模式</span>'
      + '</div>'
      + '<div class="pwa-kpi-grid" id="pwaKpiGrid"></div>'
      + '<div class="pwa-section-box">'
      + '<div class="pwa-section-row">'
      + '<div>'
      + '<div class="pwa-section-title">🖼️ 460 張題目附圖離線快取包（約 9.8 MB）</div>'
      + '<div class="pwa-section-desc" id="pwaImgPackLbl">正在計算已快取圖片數量…</div>'
      + '</div>'
      + '</div>'
      + '<div class="pwa-prog-track"><div class="pwa-prog-fill" id="pwaImgPackFill"></div></div>'
      + '<div class="pwa-btn-row">'
      + '<button type="button" class="btn-primary" id="pwaImgDlBtn">📥 一鍵預載全離線圖片包</button>'
      + '<button type="button" class="btn-secondary" id="pwaImgCancelBtn" style="display:none;">⏹ 暫停下載</button>'
      + '<button type="button" class="btn-secondary" id="pwaImgClearBtn" style="display:none;">🗑️ 清除圖片快取</button>'
      + '</div>'
      + '</div>'
      + '<div class="pwa-section-box">'
      + '<div class="pwa-section-row">'
      + '<div>'
      + '<div class="pwa-section-title">🕰️ 本機時光機快照（自動保留最近 5 份）</div>'
      + '<div class="pwa-section-desc">在雲端強制拉取、匯入備份或重置進度前會自動建立安全還原點，誤操作隨時可一鍵回到當時進度。</div>'
      + '</div>'
      + '<button type="button" class="btn-secondary" id="pwaCreateSnapBtn">📸 立即建立快照</button>'
      + '</div>'
      + '<div class="pwa-snap-list" id="pwaSnapList"></div>'
      + '</div>';

    if (diagCard && diagCard.parentNode === syncTab) {
      syncTab.insertBefore(card, diagCard);
    } else {
      syncTab.appendChild(card);
    }

    document.getElementById("pwaImgDlBtn").addEventListener("click", startFullImagePackDownload);
    document.getElementById("pwaImgCancelBtn").addEventListener("click", function () {
      packCancelRequested = true;
    });
    document.getElementById("pwaImgClearBtn").addEventListener("click", clearImagePackCache);
    document.getElementById("pwaCreateSnapBtn").addEventListener("click", function () {
      if (!window.__CCNA_BRIDGE__) return;
      window.__CCNA_BRIDGE__.createManualSnapshot("手動建立本機安全快照").then(function (snap) {
        if (snap) {
          toast("📸 已建立本機快照！（最多自動保留 5 份）");
          refreshHealthPanel();
        } else {
          toast("⚠️ 目前環境無法寫入 IndexedDB 快照");
        }
      });
    });
  }

  function updateNetworkPill() {
    var pill = document.getElementById("pwaNetPill");
    if (!pill) return;
    var online = navigator.onLine !== false;
    pill.classList.toggle("offline", !online);
    pill.textContent = online ? "● 線上模式" : "● 離線模式（進度安全保存在本機）";
  }

  function renderSnapshotsList(list) {
    var host = document.getElementById("pwaSnapList");
    if (!host) return;
    if (!list || !list.length) {
      host.innerHTML = '<div style="font-size:0.78rem;color:var(--muted);padding:6px 2px;">尚無快照。點右上角「📸 立即建立快照」，或日後執行同步覆蓋／匯入／重置時系統會自動建立。</div>';
      return;
    }
    host.innerHTML = list.map(function (snap) {
      var s = snap.summary || {};
      var wrongCnt = s.wrong;
      if (typeof wrongCnt !== "number" && snap.payload && snap.payload.progress) {
        wrongCnt = 0;
        var pMap = snap.payload.progress;
        var resW = (snap.payload.resolvedWrong && typeof snap.payload.resolvedWrong === "object") ? snap.payload.resolvedWrong : {};
        var resWDel = (snap.payload.resolvedWrongDeleted && typeof snap.payload.resolvedWrongDeleted === "object") ? snap.payload.resolvedWrongDeleted : {};
        Object.keys(pMap).forEach(function (cid) {
          var p = pMap[cid];
          if (!p) return;
          if (((Number(p.againCnt) || 0) + (Number(p.hardCnt) || 0)) > 0) {
            var isRes = Boolean(resW[cid]) && (Number(resW[cid]) || 0) >= (Number(resWDel[cid]) || 0);
            if (!isRes) wrongCnt++;
          }
        });
      }
      var detail = "已刷 " + (s.progress || 0) + " 題 · 錯題本 " + (wrongCnt || 0) + " 題 · 紀錄 " + (s.history || 0) + " 筆 · 收藏 " + (s.bookmarks || 0) + " · 觀念 " + (s.concepts || 0) + " · 單字 " + (s.vocab || 0);
      return '<div class="pwa-snap-item">'
        + '<div class="pwa-snap-meta">'
        + '<div class="pwa-snap-reason">' + escHtml(snap.reason || "本機快照") + '</div>'
        + '<div class="pwa-snap-sub">' + escHtml(fmtDateTime(snap.ts)) + ' · ' + escHtml(detail) + '</div>'
        + '</div>'
        + '<div class="pwa-snap-acts">'
        + '<button type="button" class="pwa-snap-restore" data-snap-restore="' + escHtml(snap.id) + '">↩ 還原</button>'
        + '<button type="button" class="pwa-snap-del" data-snap-del="' + escHtml(snap.id) + '" title="刪除此快照">✕</button>'
        + '</div>'
        + '</div>';
    }).join("");

    host.querySelectorAll("[data-snap-restore]").forEach(function (btn) {
      var armed = false;
      var armTimer = null;
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-snap-restore");
        if (!armed) {
          armed = true;
          btn.classList.add("armed");
          btn.textContent = "再點確認還原";
          clearTimeout(armTimer);
          armTimer = setTimeout(function () {
            armed = false;
            btn.classList.remove("armed");
            btn.textContent = "↩ 還原";
          }, 3500);
          return;
        }
        clearTimeout(armTimer);
        if (!window.__CCNA_IDB__ || !window.__CCNA_BRIDGE__) return;
        window.__CCNA_IDB__.getSnapshot(sid).then(function (snap) {
          if (snap && snap.payload) {
            window.__CCNA_BRIDGE__.restoreSnapshot(snap.payload);
            refreshHealthPanel();
          }
        });
      });
    });

    host.querySelectorAll("[data-snap-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-snap-del");
        if (!window.__CCNA_IDB__) return;
        window.__CCNA_IDB__.deleteSnapshot(sid).then(function () {
          toast("已刪除該份本機快照");
          refreshHealthPanel();
        });
      });
    });
  }

  function refreshHealthPanel() {
    mountHealthCard();
    updateNetworkPill();

    var idb = window.__CCNA_IDB__;
    var kpiHost = document.getElementById("pwaKpiGrid");
    var bootMs = (window.__CCNA_DATA__ && window.__CCNA_DATA__.bootMs) || 0;
    var bootCached = Boolean(window.__CCNA_DATA__ && window.__CCNA_DATA__.bootFromCache);
    var swActive = Boolean(navigator.serviceWorker && navigator.serviceWorker.controller);

    var pQuota = idb ? idb.refreshQuotaInfo() : Promise.resolve(null);
    var pSnaps = idb ? idb.listSnapshots() : Promise.resolve([]);
    var pImgs = packDownloading ? Promise.resolve(null) : countCachedImages();

    Promise.all([pQuota, pSnaps, pImgs]).then(function (res) {
      var h = res[0] || {};
      var snaps = res[1] || [];
      var imgInfo = res[2];

      if (kpiHost) {
        var quotaTxt = h.quotaBytes > 0
          ? (fmtBytes(h.usageBytes) + " / " + fmtBytes(h.quotaBytes))
          : (h.usageBytes > 0 ? fmtBytes(h.usageBytes) : "充足");
        var persistTxt = h.persisted === true ? "已開啟防清除保護" : (h.persisted === false ? "一般模式" : "不支援檢測");
        kpiHost.innerHTML =
          '<div class="pwa-kpi-tile">'
          + '<div class="pwa-kpi-lbl">主資料庫引擎</div>'
          + '<div class="pwa-kpi-val">' + (h.usingIdb ? "IndexedDB 大容量" : "localStorage 備援") + '</div>'
          + '<div class="pwa-kpi-sub">' + escHtml(persistTxt) + '</div>'
          + '</div>'
          + '<div class="pwa-kpi-tile">'
          + '<div class="pwa-kpi-lbl">本機儲存空間</div>'
          + '<div class="pwa-kpi-val">' + escHtml(quotaTxt) + '</div>'
          + '<div class="pwa-kpi-sub">' + (h.lastSavedAt ? ("最後寫入 " + h.lastSaveMs + "ms") : "非同步零卡頓寫入") + '</div>'
          + '</div>'
          + '<div class="pwa-kpi-tile">'
          + '<div class="pwa-kpi-lbl">PWA 離線引擎</div>'
          + '<div class="pwa-kpi-val">' + (swActive ? "已就緒 · 可斷網" : "啟動安裝中") + '</div>'
          + '<div class="pwa-kpi-sub">文字雙題庫自動離線</div>'
          + '</div>'
          + '<div class="pwa-kpi-tile">'
          + '<div class="pwa-kpi-lbl">本次啟動耗時</div>'
          + '<div class="pwa-kpi-val">' + (bootMs ? (bootMs + " ms") : "極速啟動") + '</div>'
          + '<div class="pwa-kpi-sub">' + (bootCached ? "⚡ 本機高速快取命中" : "🌐 首次載入並已快取") + '</div>'
          + '</div>';
      }

      renderSnapshotsList(snaps);

      if (imgInfo && !packDownloading) {
        var pct = imgInfo.total ? Math.round((imgInfo.cached / imgInfo.total) * 100) : 0;
        var desc = imgInfo.cached >= imgInfo.total && imgInfo.total > 0
          ? ("✅ 全部 " + imgInfo.total + " 張圖片皆已離線就緒！")
          : ("已離線快取 " + imgInfo.cached + " / " + imgInfo.total + " 張（" + pct + "%）· 平常看過會自動快取，也可一鍵全量下載");
        updatePackUI(imgInfo.cached, imgInfo.total, desc, false);
      }
    });
  }

  /* ---------- 4. Wire Online/Offline Events & Sync Tab Hook ---------- */
  window.addEventListener("offline", function () {
    updateNetworkPill();
    toast("📴 已切換離線模式 — 刷題進度會安全保存於本機 IndexedDB");
  });
  window.addEventListener("online", function () {
    updateNetworkPill();
  });

  // Refresh Storage Health panel whenever user clicks the Sync tab
  document.querySelectorAll('[data-tab="sync"]').forEach(function (el) {
    el.addEventListener("click", function () {
      setTimeout(refreshHealthPanel, 40);
    });
  });

  registerSW();
  mountHealthCard();
  refreshHealthPanel();
};
