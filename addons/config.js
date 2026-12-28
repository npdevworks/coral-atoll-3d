// addons/config.js
// แยกค่า Firebase Config และค่าคงที่ของแอปไว้ที่ไฟล์นี้เท่านั้น (ไม่มี pushSecret)

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBu0Zw78YVp60Y6ceEryd10OeUuttMIsEI",
  authDomain: "coral-private.firebaseapp.com",
  projectId: "coral-private",
  databaseURL: "https://coral-private-default-rtdb.asia-southeast1.firebasedatabase.app",
  storageBucket: "coral-private.firebasestorage.app",
  messagingSenderId: "279909307219",
  appId: "1:279909307219:web:bff1b01fd57a588bbb87a6"
};

// ย้ายการตรวจสอบบัญชีและรหัสผ่านไปที่ Cloudflare Worker (/auth) ทั้งหมดเพื่อไม่ให้มีรหัสผ่านฝั่งหน้าเว็บ
export const ACCOUNT_DIRECTORY = {};

export const FIXED_ACCOUNTS = ACCOUNT_DIRECTORY;

export const CHAT_SETTINGS = {
  firebaseSdkVersion: "10.14.1",
  defaultRoomCode: "CORAL-FFAA01",
  sessionTtlMs: 2 * 60 * 60 * 1000, // จำแคช 2 ชม. หลังการเข้าใช้งานครั้งล่าสุด
  decoyConfirmKeyword: "DELETE",    // คำหลอกสำหรับหน้า Delete ข้อมูลแอป
  decoyAccessCode: "0000",          // รหัสหลอก: พิมพ์แล้วเปิดหน้า System Diagnostics ปลอม
  autoHideOnAppSwitch: true,        // ซ่อนแชทกลับหน้าเกมอัตโนมัติเมื่อสลับแอปหรือล็อกหน้าจอ
  pageSize: 20,                     // โหลดข้อความทีละ 20 ข้อความ (สมดุลระหว่างความลื่นกับโควตา)
  heartbeatIntervalMs: 180000,      // (เลิกใช้งานบน Firestore แล้ว — presence อยู่บน RTDB)
  offlineThresholdMs: 240000,       // เกิน 4 นาทีถือว่าออฟไลน์
  typingTimeoutMs: 2000,            // หยุดพิมพ์เกิน 2 วินาทีให้เคลียร์สถานะกำลังพิมพ์ (บน RTDB)
  maxImageDimension: 1920,
  maxImageBytes: 1500 * 1024,
  maxAvatarDimension: 400,
  maxAvatarBytes: 250 * 1024,
  maxFileBytes: 25 * 1024 * 1024,
  maxVideoBytes: 25 * 1024 * 1024,
  maxVoiceSeconds: 120,
  quickEscapeWindowMs: 350,
  quickEscapeGraceMs: 1500,
  allowedFileExtensions: [
    ".pdf", ".txt", ".zip", ".png", ".jpg", ".jpeg", ".webp",
    ".mp4", ".mov", ".m4v", ".webm"
  ],
  reactions: ["👍", "❤️", "😂", "😮", "😢", "🔥"],
  defaultSyncMode: "balanced",
  defaultFeatures: {
    typing: true,
    heartbeat: false,
    readReceipts: true,
    realtimePin: false,
    gameBadge: true,
    gamePresence: false
  }
};

export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    !FIREBASE_CONFIG.apiKey.startsWith("YOUR_") &&
    FIREBASE_CONFIG.projectId &&
    !FIREBASE_CONFIG.projectId.startsWith("YOUR_")
  );
}

export const PUSH_CONFIG = {
  workerUrl: "https://coral-push.np-devworks.workers.dev",
  vapidPublicKey: "BMF3xginVrYxZF_KlJip-84gPRkcKjuNFaHvfKz9JD8RZnbjOQqeAd8vYUPvpyvKjgNQi-NDfg6XedwjtAEMfjg",
  cooldownMs: 180 * 1000 // ยิงแจ้งเตือนสูงสุด 1 ครั้งทุก 180 วินาที (3 นาที)
};
