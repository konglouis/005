/* =====================================================================
   CCNA 200-301 All-in-One — Parallel Async Bootstrap Loader
   - Hydrates IndexedDB storage & runs automatic localStorage migration
   - Loads meta, vocab, exam (1,240) and jeremy (2,038) in parallel
   - Caches parsed decks in IndexedDB by version for instant 2nd launch
   ===================================================================== */
(function (global) {
  "use strict";

  var tStart = performance.now();

  function setProgress(pct, msg) {
    var fill = document.getElementById("bootProgressFill");
    var txt = document.getElementById("bootStatusTxt");
    if (fill) fill.style.width = Math.max(0, Math.min(100, pct)) + "%";
    if (txt && msg) txt.textContent = msg;
  }

  function showBootError(err) {
    var splash = document.getElementById("ccnaBootSplash");
    if (!splash) return;
    var txt = document.getElementById("bootStatusTxt");
    var act = document.getElementById("bootErrorAct");
    if (txt) {
      txt.textContent = "載入題庫時發生錯誤：" + String(err && err.message || err || "請確認網路連線後重試");
      txt.style.color = "#FF3B30";
    }
    if (act) act.style.display = "flex";
  }

  function fetchJson(url) {
    return fetch(url, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error(url + " HTTP " + res.status);
      return res.json();
    });
  }

  function loadDeckCached(key, url, version, onDone) {
    var idb = global.__CCNA_IDB__;
    var checkCache = (idb && idb.isAvailable())
      ? idb.getCachedDeck(key, version)
      : Promise.resolve(null);

    return checkCache.then(function (cached) {
      if (cached) {
        if (onDone) onDone(true);
        return cached;
      }
      return fetchJson(url).then(function (data) {
        if (onDone) onDone(false);
        if (idb && idb.isAvailable()) {
          // Persist parsed deck asynchronously in background without blocking boot
          setTimeout(function () { idb.setCachedDeck(key, version, data); }, 120);
        }
        return data;
      });
    });
  }

  function loadMeta() {
    var idb = global.__CCNA_IDB__;
    return fetchJson("data/meta.json").then(function (meta) {
      if (idb && idb.isAvailable()) {
        idb.setCachedDeck("meta_latest", "latest", meta);
      }
      return meta;
    }).catch(function (err) {
      if (idb && idb.isAvailable()) {
        return idb.getCachedDeck("meta_latest", "latest").then(function (cachedMeta) {
          if (cachedMeta) return cachedMeta;
          throw err;
        });
      }
      throw err;
    });
  }

  function hideSplash() {
    var splash = document.getElementById("ccnaBootSplash");
    if (!splash) return;
    splash.classList.add("boot-done");
    setTimeout(function () {
      if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
    }, 320);
  }

  function boot() {
    // Apply saved theme immediately so splash matches user's light/dark/eye-care mode
    try {
      var savedTheme = localStorage.getItem("ccna_anki_theme_v5");
      if (savedTheme === "dark" || savedTheme === "light") {
        document.documentElement.setAttribute("data-theme", savedTheme);
      }
    } catch (e) {}

    setProgress(12, "正在初始化 IndexedDB 資料庫與離線快取…");

    var idbReady = (global.__CCNA_IDB__ && typeof global.__CCNA_IDB__.init === "function")
      ? global.__CCNA_IDB__.init()
      : Promise.resolve();

    idbReady.then(function () {
      setProgress(28, "正在載入課程結構與題庫索引…");
      return loadMeta();
    }).then(function (meta) {
      var ver = (meta && meta.version) || "v37";
      var doneCount = 0;
      var fromCacheCount = 0;
      function tick(fromCache) {
        doneCount++;
        if (fromCache) fromCacheCount++;
        var pct = 35 + Math.round((doneCount / 3) * 48);
        setProgress(pct, fromCacheCount === doneCount
          ? "從本機高速快取載入 3,278 題雙題庫…"
          : "正在平行下載雙題庫（Exam 1,240 + Jeremy 2,038）…");
      }

      return Promise.all([
        loadDeckCached("exam", "data/exam.json", ver, tick),
        loadDeckCached("jeremy", "data/jeremy.json", ver, tick),
        loadDeckCached("vocab", "data/vocab.json", ver, tick)
      ]).then(function (decks) {
        setProgress(88, "正在啟動學習引擎…");
        var examCards = Array.isArray(decks[0]) ? decks[0] : [];
        var jeremyCards = Array.isArray(decks[1]) ? decks[1] : [];
        var vocabDict = (decks[2] && typeof decks[2] === "object") ? decks[2] : {};

        global.__CCNA_DATA__ = {
          BASE_CARDS: examCards.concat(jeremyCards),
          WEEKS_TREE: meta.weeksTree || [],
          REVIEW_HUB_MAP: meta.reviewHubMap || {},
          CCNA_VOCAB_DICT: vocabDict,
          META: meta,
          bootFromCache: fromCacheCount === 3,
          bootMs: 0
        };

        // Start core app & companion modules synchronously once data + IDB are hydrated
        if (typeof global.__CCNA_START_APP__ === "function") global.__CCNA_START_APP__();
        if (typeof global.__CCNA_START_SESSIONS__ === "function") global.__CCNA_START_SESSIONS__();
        if (typeof global.__CCNA_START_CONCEPT_VISUALS__ === "function") global.__CCNA_START_CONCEPT_VISUALS__();
        if (typeof global.__CCNA_START_POMODORO__ === "function") global.__CCNA_START_POMODORO__();
        if (typeof global.__CCNA_START_MOBILE_UX__ === "function") global.__CCNA_START_MOBILE_UX__();
        if (typeof global.__CCNA_START_ICONS__ === "function") global.__CCNA_START_ICONS__();
        if (typeof global.__CCNA_START_PWA__ === "function") global.__CCNA_START_PWA__();

        global.__CCNA_DATA__.bootMs = Math.round(performance.now() - tStart);
        setProgress(100, "就緒！");
        requestAnimationFrame(function () {
          hideSplash();
          var h = global.__CCNA_IDB__ && global.__CCNA_IDB__.getHealthStats();
          if (h && h.migratedFromLocalStorage && global.__CCNA_BRIDGE__) {
            setTimeout(function () {
              global.__CCNA_BRIDGE__.showToast("✨ 已自動無痛升級 IndexedDB 大容量儲存，舊進度 100% 完整保留！");
            }, 600);
          }
        });
      });
    }).catch(function (err) {
      console.error("[CCNA Boot Error]", err);
      showBootError(err);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
