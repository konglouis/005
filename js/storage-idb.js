/* =====================================================================
   CCNA 200-301 All-in-One — IndexedDB Primary Storage & Snapshot Engine
   - Unlimited async persistence (breaks 5 MB localStorage ceiling)
   - Automatic zero-loss migration from legacy localStorage
   - 5-slot local Time-Machine snapshots (auto before sync/import/reset)
   - navigator.storage.persist() & Storage Health telemetry
   ===================================================================== */
(function (global) {
  "use strict";

  var DB_NAME = "CCNA_Anki_IDB_v1";
  var DB_VERSION = 1;
  var STORE_KV = "kv";
  var STORE_SNAP = "snapshots";

  var STORAGE_KEY = "ccna_unified_allinone_v36";
  var PACK_PATCH_KEY = "ccna_unified_patches_v36";
  var IDB_DB_KEY = "db_v36";
  var IDB_PATCH_KEY = "patches_v36";
  var MAX_SNAPSHOTS = 5;

  var idbConn = null;
  var idbAvailable = false;
  var cachedDb = null;
  var cachedPatches = null;
  var pendingDbRef = null;
  var saveTimer = null;
  var saveInFlight = false;
  var saveQueuedAgain = false;

  var stats = {
    usingIdb: false,
    migratedFromLocalStorage: false,
    persisted: null,
    usageBytes: 0,
    quotaBytes: 0,
    lastSavedAt: 0,
    lastSaveMs: 0,
    saveCount: 0,
    lastError: "",
    snapshotCount: 0
  };

  function safeClone(obj) {
    if (obj === null || typeof obj !== "object") return obj;
    try {
      if (typeof structuredClone === "function") return structuredClone(obj);
    } catch (e) {}
    return JSON.parse(JSON.stringify(obj));
  }

  function openIDB() {
    return new Promise(function (resolve) {
      if (typeof indexedDB === "undefined") {
        resolve(null);
        return;
      }
      try {
        var req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = function (ev) {
          var db = ev.target.result;
          if (!db.objectStoreNames.contains(STORE_KV)) {
            db.createObjectStore(STORE_KV);
          }
          if (!db.objectStoreNames.contains(STORE_SNAP)) {
            var sStore = db.createObjectStore(STORE_SNAP, { keyPath: "id" });
            sStore.createIndex("ts", "ts", { unique: false });
          }
        };
        req.onsuccess = function (ev) {
          var db = ev.target.result;
          db.onversionchange = function () {
            try { db.close(); } catch (e) {}
          };
          resolve(db);
        };
        req.onerror = function (ev) {
          stats.lastError = "IDB open failed: " + ((ev && ev.target && ev.target.error && ev.target.error.message) || "unknown");
          resolve(null);
        };
        req.onblocked = function () {
          stats.lastError = "IDB open blocked by another tab";
          resolve(null);
        };
      } catch (err) {
        stats.lastError = String(err && err.message || err);
        resolve(null);
      }
    });
  }

  function idbGet(storeName, key) {
    return new Promise(function (resolve) {
      if (!idbConn) { resolve(undefined); return; }
      try {
        var tx = idbConn.transaction(storeName, "readonly");
        var req = tx.objectStore(storeName).get(key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(undefined); };
      } catch (e) {
        resolve(undefined);
      }
    });
  }

  function idbPut(storeName, value, key) {
    return new Promise(function (resolve, reject) {
      if (!idbConn) { reject(new Error("IDB unavailable")); return; }
      try {
        var tx = idbConn.transaction(storeName, "readwrite");
        var store = tx.objectStore(storeName);
        if (typeof key !== "undefined") store.put(value, key);
        else store.put(value);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error || new Error("IDB put failed")); };
        tx.onabort = function () { reject(tx.error || new Error("IDB tx aborted")); };
      } catch (e) {
        reject(e);
      }
    });
  }

  function idbDelete(storeName, key) {
    return new Promise(function (resolve) {
      if (!idbConn) { resolve(false); return; }
      try {
        var tx = idbConn.transaction(storeName, "readwrite");
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      } catch (e) {
        resolve(false);
      }
    });
  }

  function idbGetAllSnapshots() {
    return new Promise(function (resolve) {
      if (!idbConn) { resolve([]); return; }
      try {
        var tx = idbConn.transaction(STORE_SNAP, "readonly");
        var req = tx.objectStore(STORE_SNAP).getAll();
        req.onsuccess = function () {
          var list = Array.isArray(req.result) ? req.result : [];
          list.sort(function (a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });
          stats.snapshotCount = list.length;
          resolve(list);
        };
        req.onerror = function () { resolve([]); };
      } catch (e) {
        resolve([]);
      }
    });
  }

  function summarizeDb(obj) {
    if (!obj || typeof obj !== "object") {
      return { progress: 0, wrong: 0, history: 0, bookmarks: 0, notes: 0, concepts: 0, vocab: 0, exams: 0 };
    }
    var prog = obj.progress && typeof obj.progress === "object" ? Object.keys(obj.progress).length : 0;
    var wrong = 0;
    if (obj.progress && typeof obj.progress === "object") {
      var resW = (obj.resolvedWrong && typeof obj.resolvedWrong === "object") ? obj.resolvedWrong : {};
      var resWDel = (obj.resolvedWrongDeleted && typeof obj.resolvedWrongDeleted === "object") ? obj.resolvedWrongDeleted : {};
      Object.keys(obj.progress).forEach(function (cid) {
        var p = obj.progress[cid];
        if (!p) return;
        var w = (Number(p.againCnt) || 0) + (Number(p.hardCnt) || 0);
        if (w > 0) {
          var isRes = Boolean(resW[cid]) && (Number(resW[cid]) || 0) >= (Number(resWDel[cid]) || 0);
          if (!isRes) wrong++;
        }
      });
    }
    var hist = Array.isArray(obj.history) ? obj.history.length : 0;
    var bm = obj.bookmarks && typeof obj.bookmarks === "object" ? Object.keys(obj.bookmarks).length : 0;
    var notes = obj.notes && typeof obj.notes === "object" ? Object.keys(obj.notes).filter(function (k) { return Boolean((obj.notes[k] || "").trim()); }).length : 0;
    var kc = obj.keyConcepts && typeof obj.keyConcepts === "object" ? Object.keys(obj.keyConcepts).length : 0;
    var voc = obj.vocab && typeof obj.vocab === "object" ? Object.keys(obj.vocab).length : 0;
    var ex = Array.isArray(obj.examHistory) ? obj.examHistory.length : 0;
    return { progress: prog, wrong: wrong, history: hist, bookmarks: bm, notes: notes, concepts: kc, vocab: voc, exams: ex };
  }

  function isNonEmptyDb(obj) {
    var s = summarizeDb(obj);
    return (s.progress + s.history + s.bookmarks + s.notes + s.concepts + s.vocab + s.exams) > 0;
  }

  function createSnapshot(reason, dbObj) {
    var target = dbObj || pendingDbRef || cachedDb;
    if (!idbAvailable || !target || typeof target !== "object") return Promise.resolve(null);
    var now = Date.now();
    var entry = {
      id: "snap_" + now + "_" + Math.random().toString(36).slice(2, 6),
      ts: now,
      reason: String(reason || "手動備份"),
      summary: summarizeDb(target),
      payload: safeClone(target)
    };
    return idbPut(STORE_SNAP, entry).then(function () {
      return idbGetAllSnapshots();
    }).then(function (all) {
      if (all.length <= MAX_SNAPSHOTS) return entry;
      var toRemove = all.slice(MAX_SNAPSHOTS);
      return Promise.all(toRemove.map(function (old) {
        return idbDelete(STORE_SNAP, old.id);
      })).then(function () {
        stats.snapshotCount = Math.min(all.length, MAX_SNAPSHOTS);
        return entry;
      });
    }).catch(function (err) {
      stats.lastError = "Snapshot error: " + String(err && err.message || err);
      return null;
    });
  }

  function refreshQuotaInfo() {
    var tasks = [];
    if (navigator.storage && typeof navigator.storage.persisted === "function") {
      tasks.push(
        navigator.storage.persisted().then(function (p) {
          stats.persisted = Boolean(p);
          if (!p && typeof navigator.storage.persist === "function") {
            return navigator.storage.persist().then(function (granted) {
              stats.persisted = Boolean(granted);
            }).catch(function () {});
          }
        }).catch(function () {})
      );
    }
    if (navigator.storage && typeof navigator.storage.estimate === "function") {
      tasks.push(
        navigator.storage.estimate().then(function (est) {
          if (est) {
            stats.usageBytes = Number(est.usage) || 0;
            stats.quotaBytes = Number(est.quota) || 0;
          }
        }).catch(function () {})
      );
    }
    return Promise.all(tasks).then(function () { return getHealthStats(); });
  }

  function commitPendingDb() {
    if (!pendingDbRef) return Promise.resolve(false);
    if (!idbAvailable) {
      // Fallback to localStorage if IDB is blocked (e.g. strict private mode)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(pendingDbRef));
        stats.lastSavedAt = Date.now();
        stats.saveCount++;
        return Promise.resolve(true);
      } catch (e) {
        stats.lastError = "Fallback localStorage error: " + String(e && e.message || e);
        return Promise.resolve(false);
      }
    }
    if (saveInFlight) {
      saveQueuedAgain = true;
      return Promise.resolve(true);
    }
    saveInFlight = true;
    var t0 = performance.now();
    var snapshotToSave;
    try {
      snapshotToSave = safeClone(pendingDbRef);
      cachedDb = snapshotToSave;
    } catch (e) {
      saveInFlight = false;
      stats.lastError = "Clone failed: " + String(e && e.message || e);
      return Promise.resolve(false);
    }
    return idbPut(STORE_KV, snapshotToSave, IDB_DB_KEY).then(function () {
      stats.lastSavedAt = Date.now();
      stats.lastSaveMs = Math.round((performance.now() - t0) * 10) / 10;
      stats.saveCount++;
      stats.lastError = "";
      saveInFlight = false;
      if (saveQueuedAgain) {
        saveQueuedAgain = false;
        return commitPendingDb();
      }
      return true;
    }).catch(function (err) {
      saveInFlight = false;
      stats.lastError = "IDB save failed: " + String(err && err.message || err);
      // Emergency fallback to localStorage so user data is never lost
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshotToSave));
      } catch (e2) {}
      return false;
    });
  }

  function scheduleSaveDb(dbObj, immediate) {
    if (!dbObj || typeof dbObj !== "object") return;
    pendingDbRef = dbObj;
    cachedDb = dbObj;
    clearTimeout(saveTimer);
    if (immediate) {
      commitPendingDb();
      return;
    }
    saveTimer = setTimeout(function () {
      commitPendingDb();
    }, 80);
  }

  function savePatches(patchObj) {
    cachedPatches = patchObj || {};
    if (idbAvailable) {
      return idbPut(STORE_KV, safeClone(cachedPatches), IDB_PATCH_KEY).catch(function () {});
    }
    try { localStorage.setItem(PACK_PATCH_KEY, JSON.stringify(cachedPatches)); } catch (e) {}
    return Promise.resolve();
  }

  function getCachedDeck(key, expectedVersion) {
    if (!idbAvailable) return Promise.resolve(null);
    return idbGet(STORE_KV, "deck_" + key).then(function (rec) {
      if (rec && rec.version === expectedVersion && rec.data) {
        return rec.data;
      }
      return null;
    });
  }

  function setCachedDeck(key, version, data) {
    if (!idbAvailable) return Promise.resolve(false);
    return idbPut(STORE_KV, { version: version, ts: Date.now(), data: data }, "deck_" + key).catch(function () { return false; });
  }

  function init() {
    return openIDB().then(function (conn) {
      idbConn = conn;
      idbAvailable = Boolean(conn);
      stats.usingIdb = idbAvailable;

      var lsDb = null;
      var lsPatches = null;
      try {
        var rawLs = localStorage.getItem(STORAGE_KEY);
        if (rawLs) lsDb = JSON.parse(rawLs);
      } catch (e) {}
      try {
        var rawPatch = localStorage.getItem(PACK_PATCH_KEY);
        if (rawPatch) lsPatches = JSON.parse(rawPatch);
      } catch (e) {}

      if (!idbAvailable) {
        cachedDb = lsDb;
        cachedPatches = lsPatches;
        return refreshQuotaInfo();
      }

      return Promise.all([
        idbGet(STORE_KV, IDB_DB_KEY),
        idbGet(STORE_KV, IDB_PATCH_KEY),
        idbGetAllSnapshots()
      ]).then(function (res) {
        var idbDb = res[0] || null;
        var idbPatches = res[1] || null;

        var idbTs = idbDb ? (Number(idbDb.updatedAt) || 0) : -1;
        var lsTs = lsDb ? (Number(lsDb.updatedAt) || 0) : -1;
        var migrateTasks = [];

        // Choose newer state or migrate localStorage -> IndexedDB safely
        if (lsDb && (!idbDb || (lsTs > idbTs && isNonEmptyDb(lsDb)))) {
          cachedDb = lsDb;
          stats.migratedFromLocalStorage = true;
          migrateTasks.push(
            idbPut(STORE_KV, safeClone(lsDb), IDB_DB_KEY).then(function () {
              // Verify read-back before freeing localStorage space
              return idbGet(STORE_KV, IDB_DB_KEY);
            }).then(function (verified) {
              if (verified && typeof verified === "object") {
                try {
                  localStorage.setItem("ccna_idb_migrated_v1", String(Date.now()));
                  localStorage.removeItem(STORAGE_KEY);
                } catch (e) {}
                if (isNonEmptyDb(verified)) {
                  return createSnapshot("升級 IndexedDB 自動備份", verified);
                }
              }
            })
          );
        } else {
          cachedDb = idbDb;
          // Clean up stale duplicate localStorage copy if IDB already holds valid newer data
          if (idbDb && lsDb && idbTs >= lsTs) {
            try {
              localStorage.setItem("ccna_idb_migrated_v1", String(Date.now()));
              localStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
          }
        }

        if (lsPatches && !idbPatches) {
          cachedPatches = lsPatches;
          migrateTasks.push(
            idbPut(STORE_KV, safeClone(lsPatches), IDB_PATCH_KEY).then(function () {
              try { localStorage.removeItem(PACK_PATCH_KEY); } catch (e) {}
            })
          );
        } else {
          cachedPatches = idbPatches;
        }

        return Promise.all(migrateTasks).then(function () {
          return refreshQuotaInfo();
        });
      });
    });
  }

  function flushNow() {
    clearTimeout(saveTimer);
    if (pendingDbRef) commitPendingDb();
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flushNow();
    });
  }
  if (typeof global !== "undefined" && typeof global.addEventListener === "function") {
    global.addEventListener("pagehide", flushNow);
    global.addEventListener("beforeunload", flushNow);
  }

  function getHealthStats() {
    return {
      usingIdb: stats.usingIdb,
      migratedFromLocalStorage: stats.migratedFromLocalStorage,
      persisted: stats.persisted,
      usageBytes: stats.usageBytes,
      quotaBytes: stats.quotaBytes,
      lastSavedAt: stats.lastSavedAt,
      lastSaveMs: stats.lastSaveMs,
      saveCount: stats.saveCount,
      lastError: stats.lastError,
      snapshotCount: stats.snapshotCount
    };
  }

  global.__CCNA_IDB__ = {
    init: init,
    getDbSync: function () { return cachedDb; },
    getPatchesSync: function () { return cachedPatches; },
    scheduleSaveDb: scheduleSaveDb,
    flushNow: flushNow,
    savePatches: savePatches,
    getCachedDeck: getCachedDeck,
    setCachedDeck: setCachedDeck,
    createSnapshot: createSnapshot,
    listSnapshots: idbGetAllSnapshots,
    getSnapshot: function (id) { return idbGet(STORE_SNAP, id); },
    deleteSnapshot: function (id) {
      return idbDelete(STORE_SNAP, id).then(function (ok) {
        return idbGetAllSnapshots().then(function () { return ok; });
      });
    },
    refreshQuotaInfo: refreshQuotaInfo,
    getHealthStats: getHealthStats,
    isAvailable: function () { return idbAvailable; }
  };
})(window);
