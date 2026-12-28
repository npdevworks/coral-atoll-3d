// addons/notify-badge.js
// ตัวฟังข้อความใหม่หน้าเกมผ่าน Firebase RTDB (/rt/{roomId}) — กินโควตา Firestore 0 Read / 0 Write ตลอดกาล

import { FIREBASE_CONFIG, CHAT_SETTINGS, isFirebaseConfigured } from "./config.js?v=58";
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getDatabase,
  ref as rtdbRef,
  onValue as rtdbOnValue
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const GREEN_PERSON_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="display:block;filter:drop-shadow(0 0 4px rgba(34,197,94,0.55));">' +
  '<circle cx="12" cy="8" r="4.2" fill="#22c55e"/>' +
  '<path d="M4.5 20c0-3.9 3.4-6.4 7.5-6.4s7.5 2.5 7.5 6.4v1H4.5v-1z" fill="#22c55e"/>' +
  "</svg>";

function getPacificDayKey(nowMs = Date.now()) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date(nowMs));
    const y = parts.find((p) => p.type === "year")?.value || "";
    const m = parts.find((p) => p.type === "month")?.value || "";
    const d = parts.find((p) => p.type === "day")?.value || "";
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {}
  return new Date(nowMs).toISOString().slice(0, 10);
}

function isAutoEcoActive() {
  try {
    const raw = localStorage.getItem("ca_quota_state_v1");
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.ecoActive) return false;
    return parsed.dayKey === getPacificDayKey();
  } catch {
    return false;
  }
}

function getSyncMode() {
  try {
    const m = localStorage.getItem("ca_sync_mode_v1");
    if (m === "eco" || m === "balanced" || m === "full") return m;
  } catch {}
  return "balanced";
}

function getFeatureFlag(key, fallback) {
  if (key === "gamePresence") return false;
  if (key === "gameBadge" && (isAutoEcoActive() || getSyncMode() === "eco")) {
    return false;
  }
  try {
    const v = localStorage.getItem(`ca_opt_${key}`);
    if (v === null) {
      const defs = CHAT_SETTINGS && CHAT_SETTINGS.defaultFeatures;
      return defs && key in defs ? Boolean(defs[key]) : fallback;
    }
    return v === "1";
  } catch {
    return fallback;
  }
}

function isSilentAlertActive() {
  try {
    return localStorage.getItem("ca_mute_alerts") === "1";
  } catch {
    return false;
  }
}

function isAppBadgeOptInEnabled() {
  try {
    return localStorage.getItem("ca_opt_appBadge") === "1";
  } catch {
    return false;
  }
}

function getLocalReadMs(roomId, uid) {
  if (!roomId || !uid) return 0;
  try {
    return Number(localStorage.getItem(`ca_local_read_${roomId}_${uid}`) || "0") || 0;
  } catch {
    return 0;
  }
}

function syncGameAppBadge(hasUnread) {
  try {
    if (!navigator) return;
    if (hasUnread && isAppBadgeOptInEnabled() && !isSilentAlertActive()) {
      if (typeof navigator.setAppBadge === "function") {
        navigator.setAppBadge(1).catch(() => {});
      }
    } else if (typeof navigator.clearAppBadge === "function") {
      navigator.clearAppBadge().catch(() => {});
    }
  } catch {}
}

function toMs(ts) {
  if (!ts) return 0;
  if (typeof ts === "number" && Number.isFinite(ts)) return ts;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.toDate === "function") return ts.toDate().getTime();
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  return 0;
}

function setProfileIconUnread(hasUnread) {
  const btn = document.getElementById("profile-btn");
  const shouldShow = Boolean(hasUnread) && !isSilentAlertActive();
  syncGameAppBadge(shouldShow);
  if (!btn) return;
  if (shouldShow) {
    if (btn.dataset.coralUnread !== "1") {
      btn.dataset.coralUnread = "1";
      btn.innerHTML = GREEN_PERSON_SVG;
    }
  } else if (btn.dataset.coralUnread === "1") {
    btn.dataset.coralUnread = "0";
    btn.textContent = "👤";
  }
}

function isChatOverlayOpen() {
  const overlay = document.getElementById("coral-chat-overlay");
  return Boolean(overlay && overlay.classList.contains("open"));
}

async function resolveRoomCodeForBadge(user) {
  if (!user) return null;
  try {
    const raw = localStorage.getItem("ca_world_slot_v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.uid === user.uid && parsed.roomId) return parsed.roomId;
    }
  } catch {}
  try {
    const tokenRes = await user.getIdTokenResult();
    if (tokenRes && tokenRes.claims && tokenRes.claims.roomCode) {
      return String(tokenRes.claims.roomCode).trim().toUpperCase();
    }
  } catch {}
  return String((CHAT_SETTINGS && CHAT_SETTINGS.defaultRoomCode) || "CORAL-FFAA01").trim().toUpperCase();
}

function initUnreadWatcher() {
  if (!isFirebaseConfigured() || !FIREBASE_CONFIG.databaseURL) return;

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  const auth = getAuth(app);
  let rtdb = null;
  try {
    rtdb = getDatabase(app);
  } catch {
    return;
  }

  let activeUser = null;
  let unsubRoom = null;
  let currentRoomId = null;
  let overlayObserver = null;
  let pausedByOtherTab = false;

  const badgeTabId = `game_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  let tabChannel = null;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      tabChannel = new BroadcastChannel("coral_active_tab");
      tabChannel.addEventListener("message", (ev) => {
        const msg = ev && ev.data;
        if (!msg || msg.type !== "CLAIM_ACTIVE" || msg.tabId === badgeTabId) return;
        if (msg.scope === "game" || msg.scope === "chat") {
          pausedByOtherTab = true;
          stopRoomWatcher();
        }
      });
    }
  } catch {}

  function claimGameTabActive() {
    pausedByOtherTab = false;
    if (tabChannel) {
      try {
        tabChannel.postMessage({ type: "CLAIM_ACTIVE", tabId: badgeTabId, scope: "game", at: Date.now() });
      } catch {}
    }
  }

  function stopRoomWatcher() {
    if (unsubRoom) {
      try { unsubRoom(); } catch {}
      unsubRoom = null;
    }
  }

  function startRoomWatcher() {
    stopRoomWatcher();
    if (pausedByOtherTab || !rtdb) return;
    if (!getFeatureFlag("gameBadge", true)) {
      setProfileIconUnread(false);
      return;
    }
    if (!activeUser || !currentRoomId || isChatOverlayOpen()) return;

    // ฟังจาก Firebase RTDB (/rt/{roomId}) — 0 Firestore Read / 0 Firestore Write
    unsubRoom = rtdbOnValue(rtdbRef(rtdb, `rt/${currentRoomId}`), (snap) => {
      const val = snap && typeof snap.val === "function" ? snap.val() : null;
      if (!val || typeof val !== "object" || !activeUser) {
        setProfileIconUnread(false);
        return;
      }
      const meta = val.meta && typeof val.meta === "object" ? val.meta : null;
      const myNode = val[activeUser.uid] && typeof val[activeUser.uid] === "object" ? val[activeUser.uid] : null;
      const lastSenderId = (meta && meta.lastSenderId) || null;
      const lastMsgMs = toMs(meta && meta.lastMessageAt);
      const myReadMs = toMs(myNode && myNode.readAt);
      const localReadMs = getLocalReadMs(currentRoomId, activeUser.uid);
      const effectiveReadMs = Math.max(myReadMs, localReadMs);
      const hasUnread = Boolean(
        lastSenderId &&
        lastSenderId !== activeUser.uid &&
        lastMsgMs > 0 &&
        lastMsgMs > effectiveReadMs
      );
      setProfileIconUnread(hasUnread);
    }, () => {
      setProfileIconUnread(false);
    });
  }

  function clearWatchers() {
    stopRoomWatcher();
    currentRoomId = null;
    setProfileIconUnread(false);
  }

  function bindOverlayObserver() {
    const overlay = document.getElementById("coral-chat-overlay");
    if (!overlay || overlayObserver) return;
    let wasOpen = isChatOverlayOpen();
    overlayObserver = new MutationObserver(() => {
      const nowOpen = isChatOverlayOpen();
      if (nowOpen && !wasOpen) {
        stopRoomWatcher();
        setProfileIconUnread(false);
      } else if (wasOpen && !nowOpen && activeUser && currentRoomId) {
        if (document.visibilityState === "visible") {
          setTimeout(() => {
            if (!isChatOverlayOpen() && document.visibilityState === "visible") {
              claimGameTabActive();
              startRoomWatcher();
            }
          }, 150);
        }
      }
      wasOpen = nowOpen;
    });
    overlayObserver.observe(overlay, { attributes: true, attributeFilter: ["class"] });
  }

  document.addEventListener("visibilitychange", () => {
    if (!activeUser || !currentRoomId || isChatOverlayOpen()) return;
    if (document.visibilityState === "visible") {
      claimGameTabActive();
      startRoomWatcher();
    } else {
      stopRoomWatcher();
    }
  });

  window.addEventListener("focus", () => {
    if (!activeUser || !currentRoomId || isChatOverlayOpen()) return;
    if (document.visibilityState === "visible" && pausedByOtherTab) {
      claimGameTabActive();
      startRoomWatcher();
    }
  });

  bindOverlayObserver();

  onAuthStateChanged(auth, async (user) => {
    clearWatchers();
    activeUser = user || null;
    if (!user) return;

    const roomId = await resolveRoomCodeForBadge(user);
    if (!roomId || activeUser?.uid !== user.uid) return;

    currentRoomId = roomId;
    if (!isChatOverlayOpen() && document.visibilityState === "visible") {
      claimGameTabActive();
      startRoomWatcher();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initUnreadWatcher);
} else {
  initUnreadWatcher();
}
