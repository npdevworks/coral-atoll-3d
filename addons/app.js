// addons/app.js 
// Realtime 2-Person Private Chat (Vanilla JS + Firebase v10 ES Modules via CDN)

import { FIREBASE_CONFIG, CHAT_SETTINGS, PUSH_CONFIG, isFirebaseConfigured } from "./config.js?v=63";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithCustomToken,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache,
  disableNetwork,
  enableNetwork,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  onSnapshot,
  query,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  deleteField
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  getDatabase,
  ref as rtdbRef,
  get as rtdbGet,
  set as rtdbSet,
  update as rtdbUpdate,
  onValue as rtdbOnValue,
  onDisconnect as rtdbOnDisconnect,
  serverTimestamp as rtdbServerTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

// ==================== I18N (TH / EN) ====================
const I18N = {
  th: {
    appTitle: "Coral Private Chat",
    deleteTitle: "ลบข้อมูลแอปทั้งหมด",
    deleteSubtitle: "การล้างข้อมูลถาวร (App Data Reset)",
    deleteWarning: "การดำเนินการนี้จะลบข้อมูลเซฟเกม โปรไฟล์ และแคชทั้งหมดในเครื่องอย่างถาวรและไม่สามารถกู้คืนได้ กรุณาพิมพ์คำว่า DELETE ด้านล่างเพื่อยืนยัน",
    labelDeleteConfirm: "พิมพ์คำว่า DELETE เพื่อยืนยัน",
    phDeleteConfirm: "DELETE",
    btnDeleteConfirm: "ยืนยันการลบข้อมูล",
    btnDeleteCancel: "ยกเลิกและกลับสู่เกม",
    errDeleteRequired: "กรุณาพิมพ์คำว่า DELETE ให้ถูกต้องเพื่อยืนยันการลบข้อมูล",
    errDecoyAppError: "APP ERROR (ERR_STORAGE_LOCKED_0x4F2): ไม่สามารถลบข้อมูลแอปได้ในขณะนี้ ฐานข้อมูลในเครื่องกำลังถูกใช้งานอยู่ กรุณาลองใหม่อีกครั้งภายหลัง",
    btnLogout: "ออกจากระบบ",
    labelOverrideKey: "รหัสยืนยันผู้ดูแลระบบ (Admin Override Key)",
    phOverrideKey: "กรอกรหัสผ่านบัญชีนี้",
    errOverrideKeyRequired: "กรุณากรอกรหัสยืนยัน (รหัสผ่านบัญชี) เพื่อดำเนินการต่อ",
    pwSectionTitle: "🔐 เปลี่ยนรหัสผ่านบัญชี (รักษา UID เดิม)",
    labelCurrentPw: "รหัสผ่านปัจจุบัน",
    labelNewPw: "รหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)",
    labelConfirmPw: "ยืนยันรหัสผ่านใหม่",
    btnUpdatePw: "อัปเดตรหัสผ่าน",
    pwErrShort: "รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร",
    pwErrMismatch: "รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน",
    pwErrWrongCurrent: "รหัสผ่านปัจจุบันไม่ถูกต้อง",
    pwUpdatedOk: "เปลี่ยนรหัสผ่านสำเร็จแล้ว (UID และประวัติแชตเดิมอยู่ครบ)",
    pwErrGeneric: "ไม่สามารถเปลี่ยนรหัสผ่านได้ กรุณาลองใหม่",
    reconnecting: "กำลังเชื่อมต่อใหม่...",
    loadOlder: "แตะเพื่อโหลดข้อความเก่าเพิ่มเติม",
    loadingOlder: "กำลังโหลด...",
    emptyRoomTitle: "เริ่มบทสนทนาส่วนตัว",
    emptyRoomSub: "พิมพ์ข้อความแรกเพื่อเริ่มแชตได้เลย",
    newMessages: "ข้อความใหม่ ↓",
    editingMessage: "กำลังแก้ไขข้อความ",
    phMessage: "Aa",
    profileTitle: "โปรไฟล์ของฉัน",
    tabProfileGeneral: "โปรไฟล์",
    tabProfileUsage: "โควตา",
    tabProfileKeep: "Keep",
    btnKeep: "จัดเก็บ",
    keepCardTitle: "Keep",
    keepSummaryEmpty: "0 รายการ • 0 B",
    keepSummary: (n, sz) => `${n} รายการ • ${sz}`,
    keepAddBtn: "+ เพิ่มไฟล์",
    keepSelectBtn: "เลือก",
    keepCancelSelectBtn: "ยกเลิก",
    keepDeleteSelected: "ลบที่เลือก",
    keepSelectedCount: (n) => `เลือก ${n} รายการ`,
    keepFilterMedia: "รูป & วิดีโอ",
    keepFilterFiles: "ไฟล์",
    keepFilterTexts: "ข้อความ",
    keepEmpty: "ยังไม่มีรายการใน Keep\nกด + เพิ่มไฟล์ หรือกด 'จัดเก็บ' จากในแชต",
    keepSavedToast: "จัดเก็บเข้า Keep แล้ว",
    keepAlreadyToast: "อยู่ใน Keep แล้ว",
    keepDeletedToast: "ลบออกจาก Keep แล้ว",
    keepConfirmTitle: "ลบออกจาก Keep?",
    keepConfirmOkBtn: "ลบ",
    keepConfirmDelete: "ลบรายการนี้ออกจาก Keep ถาวร?",
    keepConfirmDeleteMulti: (n) => `ลบ ${n} รายการนี้ออกจาก Keep ถาวร?`,
    keepUploadingToast: "กำลังอัปโหลดเข้า Keep...",
    keepSaveFailed: "จัดเก็บไม่สำเร็จ (ตรวจสอบสิทธิ์ Rules)",
    labelNickname: "ชื่อเล่น",
    prefAutoSaveTitle: "⚙️ ตั้งค่าทั่วไป (บันทึกอัตโนมัติ)",
    prefGeneralStealthTitle: "⚙️ ทั่วไปและการพรางตัว",
    syncModeTitle: "⚡ โหมดประหยัดการซิงก์ (Sync Mode)",
    syncModeAutoEcoBadge: "Auto Eco < 20%",
    syncModeEco: "Eco",
    syncModeBalanced: "Balanced",
    syncModeFull: "Full",
    syncModeDescEco: "ประหยัดสุด: ปิดกำลังพิมพ์, ปิดไอคอนเกมสีเขียว, โหลดข้อความทีละ 10 + พักท่ออัตโนมัติเมื่อว่าง 5 นาที",
    syncModeDescBalanced: "แนะนำ: เปิด ✓✓ อ่านแล้ว, ไอคอนเกมสีเขียว และกำลังพิมพ์ผ่าน RTDB (0 โควตา Firestore) + พักท่อเมื่อว่าง 5 นาที",
    syncModeDescFull: "เต็มรูปแบบ: เปิดครบทุกอย่างและปิดการพักท่ออัตโนมัติขณะเปิดแชตค้างไว้",
    devicesCardTitle: "📱 อุปกรณ์ที่เข้าสู่ระบบ",
    deviceThisLabel: "เครื่องนี้",
    deviceActiveNow: "ใช้งานอยู่ตอนนี้",
    deviceAgoMins: (m) => `${m} นาทีที่แล้ว`,
    deviceAgoHrs: (h) => `${h} ชม. ที่แล้ว`,
    deviceAgoDays: (d) => `${d} วันที่แล้ว`,
    deviceRemoveBtn: "ลบออก",
    deviceRemovedToast: "ลบอุปกรณ์ออกแล้ว",
    devicesEmpty: "ยังไม่มีรายการอุปกรณ์",
    labelSound: "เสียงแจ้งเตือนข้อความเข้า",
    soundNote: "เปิด (ค่าเริ่มต้น): เล่นเสียงติ๊งเบาๆ เมื่อมีข้อความเข้าขณะเปิดหน้าแชต",
    labelHaptics: "การสั่นแจ้งเตือน",
    hapticsNote: "เปิด (ค่าเริ่มต้น): สั่นเบาๆ เมื่อมีข้อความเข้าหรือกดค้างข้อความ",
    labelPushNotify: "แจ้งเตือนเมื่อปิดแอป",
    pushNotifyNote: "ส่งแจ้งเตือนพรางแบบกิจกรรมเกมเมื่อปิดแอป (iPhone ต้องเพิ่มลงหน้าจอโฮมก่อน)",
    labelAppBadge: "จุดแจ้งเตือนบนไอคอนแอปหน้าจอโฮม",
    appBadgeNote: "ปิด (แนะนำเพื่อพรางตัว): หากเปิด จะแสดงจุดแจ้งเตือนบนไอคอนแอปเมื่อมีข้อความเข้า",
    labelAutoHideExit: "สลับกลับหน้าเกมอัตโนมัติเมื่อออกแอป",
    autoHideExitNote: "เปิด (ค่าเริ่มต้น): ปัดออกแอปจะซ่อนแชตกลับหน้าเกม • ปิด: ค้างหน้าแชตไว้ กลับเข้ามาตอบได้ทันที",
    labelSleepGuard: "กันเผลอหลับช่วงกลางคืน (22:00–06:00)",
    sleepGuardNote: "เปิด (ค่าเริ่มต้น): หากเปิดแชตค้างไว้ไม่แตะจอ 3 นาที จะถามยืนยัน 20 วิ ถ้าไม่ตอบจะกลับหน้าเกมทันที",
    labelLanguage: "ภาษา (Language)",
    languageNote: "สลับภาษาเมนูและข้อความแจ้งเตือนระหว่างไทย / อังกฤษ",
    sleepModalTitle: "ยังอยู่ไหม?",
    sleepModalDesc: (s) => `ไม่ได้แตะหน้าแชตครบ 3 นาที ระบบจะสลับกลับหน้าเกมอัตโนมัติใน ${s} วินาที`,
    btnStillAwake: "ยังไม่หลับ (อยู่ต่อ)",
    btnSleepSnooze: "ปิดเตือนคืนนี้ (ถึง 06:00)",
    sleepSnoozedToast: "ปิดเช็กเผลอหลับจนถึง 06:00 น. แล้ว (คืนพรุ่งนี้เปิดอัตโนมัติ)",
    featSectionTitle: "⚡ จัดการโควตาและฟีเจอร์เรียลไทม์",
    quotaCardTitle: "📊 Cloud Firestore",
    quotaReadsLabel: "Reads",
    quotaWritesLabel: "Writes",
    quotaDeletesLabel: "Deletes",
    quotaChartCaption: "Operations (cumulative • PST)",
    quotaLeftShort: (p) => `เหลือ ${p}%`,
    quotaRefreshAria: "รีเฟรชโควตา",
    quotaLoading: "กำลังตรวจสอบโควตาจริงจาก Firebase...",
    quotaStatusNormal: (tm) => `ปกติ • เปิดโหมดประหยัดอัตโนมัติเมื่อคงเหลือต่ำกว่า 20% (อัปเดต ${tm})`,
    quotaStatusEco: (tm) => `⚡ โหมดประหยัดอัตโนมัติทำงานอยู่ (คงเหลือ < 20%) — ปิดฟีเจอร์เสริมชั่วคราว และจะคืนค่าเองเมื่อรีเซ็ตวันใหม่ (อัปเดต ${tm})`,
    quotaStatusUnavailable: "ยังไม่ได้ตั้งค่า /quota หรือสิทธิ์ Monitoring Viewer บน Cloudflare/GCP",
    quotaEcoActivatedToast: "⚡ โควตาคงเหลือต่ำกว่า 20% — เปิดโหมดประหยัดอัตโนมัติแล้ว",
    quotaEcoRestoredToast: "✅ รอบโควตาใหม่พร้อมแล้ว — คืนค่าฟีเจอร์ปกติอัตโนมัติ",
    rtdbCardTitle: "⚡ Realtime Database",
    rtdbDownloadLabel: "Download",
    rtdbStoredLabel: "Stored",
    rtdbConnLabel: "Connections",
    rtdbChartCaption: "Download today (cumulative • PST • 360 MB/day)",
    rtdbStatusNormal: (tm) => `ฟรี 1 GB เก็บข้อมูล • ~360 MB/วัน ดาวน์โหลด (อัปเดต ${tm})`,
    rtdbStatusUnavailable: "อัปเดตโค้ด Cloudflare Worker เพื่อแสดงกราฟ Realtime Database",
    storageCardTitle: "📦 Cloud Storage",
    storageStoredLabel: "Stored",
    storageDownloadLabel: "Download",
    storageOpsLabel: "Requests",
    storageChartCaption: "Download today (cumulative • PST)",
    storageStatusNormal: (tm) => `ฟรี 5 GB เก็บไฟล์ • 1 GB/วัน ดาวน์โหลด (อัปเดต ${tm})`,
    storageStatusUnavailable: "อัปเดตโค้ด Cloudflare Worker เพื่อแสดงกราฟ Storage Usage",
    featTyping: "สถานะ \"กำลังพิมพ์...\"",
    featTypingNote: "ปิด (แนะนำ): ประหยัด Write/Read มากที่สุด ฝั่งตรงข้ามแค่ไม่เห็นว่ากำลังพิมพ์",
    featHeartbeat: "อัปเดตออนไลน์ต่อเนื่อง (Heartbeat)",
    featHeartbeatNote: "ปิด (แนะนำ): อัปเดตสถานะเฉพาะตอนเข้า-ออกแชต ประหยัด Write เบื้องหลัง",
    featReadReceipts: "ส่งสถานะ \"อ่านแล้ว\" (Read Receipt)",
    featReadReceiptsNote: "เปิด (ค่าเริ่มต้น): แสดงสถานะ ✓✓ อ่านแล้วแบบประหยัด (รวบส่งผ่าน readCursor)",
    featRealtimePin: "ซิงก์ข้อความปักหมุดแบบเรียลไทม์",
    featRealtimePinNote: "ปิด (แนะนำ): โหลดปักหมุดครั้งเดียวตอนเข้าห้อง ช่วยลด Listener ลง 1 ตัว",
    featGameBadge: "ไอคอนสีเขียวแจ้งข้อความใหม่หน้าเกม",
    featGameBadgeNote: "เปิด (ค่าเริ่มต้น): เช็กข้อความล่าสุด 1 ข้อความตอนเล่นเกม ปิดได้ถ้าต้องการประหยัดสุดๆ",
    featGamePresence: "แสดงสถานะ \"อยู่ในเกม\" ให้คู่สนทนาเห็น",
    featGamePresenceNote: "ปิด (แนะนำ): ไม่ต้องยิง Write ระหว่างเล่นเกม ลดการทำงานเบื้องหลัง",
    pushEnabled: "เปิดการแจ้งเตือนเมื่อปิดแอปแล้ว",
    pushDisabled: "ปิดการแจ้งเตือนเมื่อปิดแอปแล้ว",
    pushUnsupported: "เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือนแบบ Push",
    pushIosHint: "บน iPhone กรุณากด 'เพิ่มไปยังหน้าจอโฮม' ก่อนเปิดแจ้งเตือน",
    pushDenied: "กรุณาอนุญาตการแจ้งเตือนในการตั้งค่าเบราว์เซอร์",
    pushDeniedGuideIos: "สิทธิ์ถูกปิดไว้: ไปที่ การตั้งค่า (Settings) > การแจ้งเตือน > Coral Atoll 3D เพื่อเปิดอนุญาต",
    pushDeniedGuideBrowser: "สิทธิ์ถูกปิดไว้: แตะไอคอนรูปกุญแจ/ตั้งค่าข้างแถบ URL เพื่ออนุญาตการแจ้งเตือนแล้วลองใหม่",
    pushExpiredHint: "การเชื่อมต่อแจ้งเตือนบนเครื่องนี้หลุด กรุณาเปิดสวิตช์ใหม่อีกครั้ง",
    pushActiveDevices: (n) => (n > 1 ? `เชื่อมต่ออยู่ (${n} อุปกรณ์)` : "เชื่อมต่อแจ้งเตือนบนเครื่องนี้แล้ว"),
    pushFailed: "ตั้งค่าการแจ้งเตือนไม่สำเร็จ กรุณาลองใหม่",
    appBadgeEnabled: "เปิดจุดแจ้งเตือนบนไอคอนแอปแล้ว",
    appBadgeDisabled: "ปิดจุดแจ้งเตือนบนไอคอนแอปแล้ว",
    appBadgeUnsupported: "เบราว์เซอร์หรืออุปกรณ์นี้ไม่รองรับจุดแจ้งเตือนบนไอคอนแอป",
    btnChangeAvatar: "เปลี่ยนรูปโปรไฟล์",
    labelStatus: "สถานะสั้นๆ",
    phStatus: "เช่น กำลังตกปลาอยู่",
    labelCurrentRoom: "รหัสห้องแชต 2 คน",
    btnCopy: "คัดลอก",
    btnSaveProfile: "บันทึกโปรไฟล์",
    btnSwitchRoom: "เปลี่ยนห้อง",
    btnDownload: "ดาวน์โหลด",
    confirmUnsendTitle: "ยกเลิกข้อความนี้?",
    confirmUnsendText: "ข้อความนี้จะถูกยกเลิกสำหรับทั้ง 2 ฝ่าย",
    confirmUnsendMedia: "ข้อความนี้และไฟล์แนบใน Storage จะถูกลบถาวรสำหรับทั้ง 2 ฝ่าย",
    btnCancel: "ยกเลิก",
    btnConfirmDelete: "ลบข้อความ",
    waitingPartner: "รอคู่สนทนาเข้าร่วมห้อง",
    online: "ออนไลน์",
    inGame: "อยู่ในเกม",
    offline: "ออฟไลน์",
    typing: "กำลังพิมพ์...",
    lastSeenJustNow: "ล่าสุดเมื่อสักครู่",
    lastSeenMins: (m) => `ล่าสุด ${m} นาทีที่แล้ว`,
    lastSeenHrs: (h, m) => (m > 0 ? `ล่าสุด ${h} ชม. ${m} นาทีก่อน` : `ล่าสุด ${h} ชม. ที่แล้ว`),
    lastSeenDays: (d) => `ล่าสุด ${d} วันที่แล้ว`,
    sent: "✓ ส่งแล้ว",
    read: "✓✓ อ่านแล้ว",
    sending: "กำลังส่ง...",
    editedTag: "(แก้ไขแล้ว)",
    unsentText: "ข้อความนี้ถูกยกเลิกแล้ว",
    replyTo: (name) => `ตอบกลับ ${name}`,
    me: "คุณ",
    typeImage: "🖼 รูปภาพ",
    typeVideo: "🎬 วิดีโอ",
    typeFile: "📎 ไฟล์แนบ",
    typeAudio: "🎤 ข้อความเสียง",
    today: "วันนี้",
    yesterday: "เมื่อวาน",
    copiedRoom: "คัดลอกรหัสห้องแล้ว",
    savedProfile: "บันทึกโปรไฟล์เรียบร้อย",
    storageBlocked: "ไม่สามารถเข้าถึงพื้นที่เก็บข้อมูลในเบราว์เซอร์ได้ (โหมดไม่ระบุตัวตนหรือพื้นที่เต็ม)",
    configMissing: "ยังไม่ได้ตั้งค่า Firebase Config ใน addons/config.js",
    errInvalidRoomCode: "กรุณากรอกรหัสห้อง 6–24 ตัวอักษร (A-Z, 0-9, -)",
    errRoomNotFound: "ไม่พบห้องแชตตามรหัสนี้",
    errRoomFull: "ห้องนี้มีสมาชิกครบ 2 คนแล้ว ไม่สามารถเข้าร่วมได้",
    errFileType: "ไม่อนุญาตไฟล์นามสกุลนี้ (รองรับรูป, วิดีโอ .mp4/.mov/.webm, .pdf, .txt, .zip)",
    errFileSize: "ไฟล์มีขนาดเกิน 25MB",
    errVideoSize: "วิดีโอมีขนาดเกิน 25MB",
    errMicDenied: "ไม่ได้รับสิทธิ์ใช้ไมโครโฟน กรุณาอนุญาตในเบราว์เซอร์",
    errMicUnsupported: "เบราว์เซอร์นี้ไม่รองรับการอัดเสียง",
    errUploadFailed: "อัปโหลดไฟล์ไม่สำเร็จ กรุณาลองใหม่หรือตรวจสิทธิ์ Storage",
    errGeneric: "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
    errAuth: {
      "auth/invalid-email": "รูปแบบอีเมลไม่ถูกต้อง",
      "auth/weak-password": "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร",
      "auth/email-already-in-use": "อีเมลนี้ถูกใช้งานแล้ว",
      "auth/invalid-credential": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
      "auth/wrong-password": "รหัสผ่านไม่ถูกต้อง",
      "auth/user-not-found": "ไม่พบบัญชีผู้ใช้นี้",
      "auth/too-many-requests": "ลองผิดหลายครั้งเกินไป กรุณารอสักครู่"
    },
    actReply: "ตอบกลับ",
    actCopy: "คัดลอกข้อความ",
    actPin: "ปักหมุด",
    actUnpin: "เลิกปักหมุด",
    actEdit: "แก้ไข",
    actDelete: "ลบ",
    copiedMsg: "คัดลอกข้อความแล้ว",
    pinnedLabel: "ข้อความที่ปักหมุด",
    pinnedSaved: "ปักหมุดข้อความแล้ว",
    pinnedRemoved: "เลิกปักหมุดแล้ว",
    searchModalTitle: "ค้นหาและคลังสื่อ",
    tabSearch: "ค้นหาข้อความ",
    tabMedia: "รูปและไฟล์",
    phSearch: "พิมพ์คำค้นหา...",
    searchHint: "พิมพ์คำที่ต้องการค้นหาในบทสนทนาที่โหลดแล้ว",
    searchEmpty: "ไม่พบข้อความที่ตรงกับคำค้นหา",
    mediaEmpty: "ยังไม่มีรูปภาพ ไฟล์ หรือข้อความเสียงที่แชร์",
    sendFailedRetry: "ส่งไม่สำเร็จ • แตะเพื่อลองใหม่",
    roomCodeCopyLabel: (code) => `📋 รหัสห้อง: ${code}`,
    camoEnabled: "เปิดโหมดพราง (Log Mode) แล้ว",
    camoDisabled: "ปิดโหมดพรางแล้ว",
    silentEnabledToast: "เปิดโหมดเงียบ + ระงับแจ้งเตือนแล้ว",
    silentDisabledToast: "ปิดโหมดเงียบแล้ว • กลับมาแจ้งเตือนตามปกติ",
    silentMyBanner: "โหมดเงียบของคุณเปิดอยู่ (ระงับ Push & เสียงแล้ว)",
    silentPartnerBanner: "⚠️ คู่สนทนากำลังอยู่ในโหมดเงียบ (ไม่สะดวกคุย • ระงับแจ้งเตือนชั่วคราว)",
    btnTurnOffSilent: "ปลดโหมดเงียบ",
    decoyDiagTitle: "Coral Atoll 3D — Diagnostics",
    decoyDiagHeading: "สถานะแคชและข้อมูลเกมในเครื่อง",
    decoyDiagSub: "ตรวจสอบไฟล์โมเดล 3D, เสียงสังเคราะห์ และเซฟโปรไฟล์ท้องถิ่น",
    decoyRowEngine: "WebGL / Three.js Engine",
    decoyRowModels: "3D Species Models Cache",
    decoyRowBiomes: "Biome Shaders & Audio",
    decoyRowSave: "Local Save Profiles",
    decoyBtnVerify: "ตรวจสอบความสมบูรณ์ของแคช",
    decoyVerifyOk: "✓ ตรวจสอบเสร็จสิ้น: ไฟล์แคชและเซฟเกมสมบูรณ์ทั้งหมด (0 ข้อผิดพลาด)"
  },
  en: {
    appTitle: "Coral Private Chat",
    deleteTitle: "Delete All App Data",
    deleteSubtitle: "Permanent Storage Reset",
    deleteWarning: "This will permanently erase all local save data, profiles, and cached files. This action cannot be undone. Type DELETE below to confirm.",
    labelDeleteConfirm: "Type DELETE to confirm",
    phDeleteConfirm: "DELETE",
    btnDeleteConfirm: "Confirm Delete",
    btnDeleteCancel: "Cancel & Back to Game",
    errDeleteRequired: "Please type DELETE exactly to confirm data deletion.",
    errDecoyAppError: "APP ERROR (ERR_STORAGE_LOCKED_0x4F2): Unable to delete app data. Local storage is currently locked by another process. Please try again later.",
    btnLogout: "Sign Out",
    labelOverrideKey: "Admin Override Key",
    phOverrideKey: "Enter account password",
    errOverrideKeyRequired: "Please enter your Admin Override Key (account password).",
    pwSectionTitle: "🔐 Change Account Password (Preserves UID)",
    labelCurrentPw: "Current Password",
    labelNewPw: "New Password (min 8 characters)",
    labelConfirmPw: "Confirm New Password",
    btnUpdatePw: "Update Password",
    pwErrShort: "New password must be at least 8 characters.",
    pwErrMismatch: "New passwords do not match.",
    pwErrWrongCurrent: "Current password is incorrect.",
    pwUpdatedOk: "Password updated successfully (UID and chat history preserved).",
    pwErrGeneric: "Could not update password. Please try again.",
    reconnecting: "Reconnecting...",
    loadOlder: "Click to load older messages",
    loadingOlder: "Loading...",
    emptyRoomTitle: "Start your private chat",
    emptyRoomSub: "Send the first message to start chatting.",
    newMessages: "New messages ↓",
    editingMessage: "Editing message",
    phMessage: "Aa",
    profileTitle: "My Profile",
    tabProfileGeneral: "Profile",
    tabProfileUsage: "Usage",
    tabProfileKeep: "Keep",
    btnKeep: "Keep",
    keepCardTitle: "Keep",
    keepSummaryEmpty: "0 items • 0 B",
    keepSummary: (n, sz) => `${n} ${n === 1 ? "item" : "items"} • ${sz}`,
    keepAddBtn: "+ Add",
    keepSelectBtn: "Select",
    keepCancelSelectBtn: "Cancel",
    keepDeleteSelected: "Delete",
    keepSelectedCount: (n) => `${n} selected`,
    keepFilterMedia: "Photos & Videos",
    keepFilterFiles: "Files",
    keepFilterTexts: "Messages",
    keepEmpty: "No items in Keep yet.\nTap + Add or 'Keep' from chat.",
    keepSavedToast: "Saved to Keep",
    keepAlreadyToast: "Already in Keep",
    keepDeletedToast: "Removed from Keep",
    keepConfirmTitle: "Delete from Keep?",
    keepConfirmOkBtn: "Delete",
    keepConfirmDelete: "Permanently delete this item from Keep?",
    keepConfirmDeleteMulti: (n) => `Permanently delete ${n} items from Keep?`,
    keepUploadingToast: "Uploading to Keep...",
    keepSaveFailed: "Failed to save to Keep (check Rules)",
    labelNickname: "Nickname",
    prefAutoSaveTitle: "⚙️ General Settings (Auto-saved)",
    prefGeneralStealthTitle: "⚙️ General & Stealth",
    syncModeTitle: "⚡ Sync Mode",
    syncModeAutoEcoBadge: "Auto Eco < 20%",
    syncModeEco: "Eco",
    syncModeBalanced: "Balanced",
    syncModeFull: "Full",
    syncModeDescEco: "Max savings: pauses Typing & green game icon, loads 10 msgs/page + 5m idle auto-pause",
    syncModeDescBalanced: "Recommended: Read receipts, green game icon & Typing via RTDB (0 Firestore quota) + 5m idle auto-pause",
    syncModeDescFull: "Full realtime: everything enabled with idle auto-pause turned off",
    devicesCardTitle: "📱 Active Devices",
    deviceThisLabel: "This device",
    deviceActiveNow: "Active now",
    deviceAgoMins: (m) => `${m}m ago`,
    deviceAgoHrs: (h) => `${h}h ago`,
    deviceAgoDays: (d) => `${d}d ago`,
    deviceRemoveBtn: "Remove",
    deviceRemovedToast: "Device removed",
    devicesEmpty: "No devices recorded yet",
    labelSound: "Incoming message sound",
    soundNote: "ON (Default): Plays a gentle chime when a message arrives while chat is open",
    labelHaptics: "Haptic feedback",
    hapticsNote: "ON (Default): Vibrates gently on incoming messages or long-press actions",
    labelPushNotify: "Notify when app is closed",
    pushNotifyNote: "Sends disguised game-event notifications while closed (iPhone requires Add to Home Screen)",
    labelAppBadge: "Home screen app icon badge",
    appBadgeNote: "OFF (Recommended for stealth): Shows a badge dot on the home screen icon when messages arrive",
    labelAutoHideExit: "Auto-return to game on app exit",
    autoHideExitNote: "ON (Default): Swiping out hides chat back to game • OFF: Stays in chat to reply immediately",
    labelSleepGuard: "Night sleep-guard (22:00–06:00)",
    sleepGuardNote: "ON (Default): After 3 min idle in chat, asks for 20s confirmation before returning to game",
    labelLanguage: "Language",
    languageNote: "Switch interface and notification language between Thai / English",
    sleepModalTitle: "Still awake?",
    sleepModalDesc: (s) => `No activity in chat for 3 minutes. Returning to game automatically in ${s}s.`,
    btnStillAwake: "I'm awake (Stay)",
    btnSleepSnooze: "Disable tonight (until 06:00)",
    sleepSnoozedToast: "Sleep-guard paused until 06:00 (resets automatically tomorrow night)",
    featSectionTitle: "⚡ Quota & Realtime Features",
    quotaCardTitle: "📊 Cloud Firestore",
    quotaReadsLabel: "Reads",
    quotaWritesLabel: "Writes",
    quotaDeletesLabel: "Deletes",
    quotaChartCaption: "Operations (cumulative • PST)",
    quotaLeftShort: (p) => `${p}% left`,
    quotaRefreshAria: "Refresh quota",
    quotaLoading: "Checking live Firebase quota...",
    quotaStatusNormal: (tm) => `Normal • Auto Eco Mode activates below 20% remaining (updated ${tm})`,
    quotaStatusEco: (tm) => `⚡ Auto Eco Mode active (< 20% left) — Extra features paused until daily reset (updated ${tm})`,
    quotaStatusUnavailable: "Quota endpoint (/quota) or Monitoring Viewer role not configured yet",
    quotaEcoActivatedToast: "⚡ Quota below 20% — Auto Eco Mode activated",
    quotaEcoRestoredToast: "✅ Daily quota reset — Normal features restored",
    rtdbCardTitle: "⚡ Realtime Database",
    rtdbDownloadLabel: "Download",
    rtdbStoredLabel: "Stored",
    rtdbConnLabel: "Connections",
    rtdbChartCaption: "Download today (cumulative • PST • 360 MB/day)",
    rtdbStatusNormal: (tm) => `No-cost 1 GB stored • ~360 MB/day download (updated ${tm})`,
    rtdbStatusUnavailable: "Update Cloudflare Worker to view Realtime Database usage",
    storageCardTitle: "📦 Cloud Storage",
    storageStoredLabel: "Stored",
    storageDownloadLabel: "Download",
    storageOpsLabel: "Requests",
    storageChartCaption: "Download today (cumulative • PST)",
    storageStatusNormal: (tm) => `No-cost 5 GB stored • 1 GB/day download (updated ${tm})`,
    storageStatusUnavailable: "Update Cloudflare Worker to view Storage Usage chart",
    featTyping: "Typing indicator",
    featTypingNote: "OFF (Recommended): Saves the most Writes/Reads; partner just won't see 'Typing...'",
    featHeartbeat: "Periodic online heartbeat",
    featHeartbeatNote: "OFF (Recommended): Updates online status only on enter/exit, saving background Writes",
    featReadReceipts: "Send read receipts",
    featReadReceiptsNote: "ON (Default): Shows ✓✓ Read via lightweight debounced room cursor",
    featRealtimePin: "Realtime pinned message sync",
    featRealtimePinNote: "OFF (Recommended): Loads pinned message once on room open, saving 1 listener",
    featGameBadge: "Green unread icon in game",
    featGameBadgeNote: "ON (Default): Checks latest 1 message while playing; turn off for maximum savings",
    featGamePresence: "Show 'In game' status to partner",
    featGamePresenceNote: "OFF (Recommended): Avoids background Writes while playing the game",
    pushEnabled: "Background notifications enabled",
    pushDisabled: "Background notifications disabled",
    pushUnsupported: "Push notifications are not supported in this browser",
    pushIosHint: "On iPhone, tap Share -> Add to Home Screen first",
    pushDenied: "Please allow notifications in your browser settings",
    pushDeniedGuideIos: "Permission blocked: Open Settings > Notifications > Coral Atoll 3D to allow",
    pushDeniedGuideBrowser: "Permission blocked: Tap the lock/settings icon next to the URL bar to allow notifications",
    pushExpiredHint: "Push connection on this device expired. Toggle ON again to reconnect.",
    pushActiveDevices: (n) => (n > 1 ? `Active on ${n} devices` : "Active on this device"),
    pushFailed: "Failed to configure notifications. Please try again.",
    appBadgeEnabled: "Home screen icon badge enabled",
    appBadgeDisabled: "Home screen icon badge disabled",
    appBadgeUnsupported: "App icon badges are not supported on this device/browser",
    btnChangeAvatar: "Change Avatar",
    labelStatus: "Short Status",
    phStatus: "e.g. Out fishing",
    labelCurrentRoom: "2-Person Room Code",
    btnCopy: "Copy",
    btnSaveProfile: "Save Profile",
    btnSwitchRoom: "Switch Room",
    btnDownload: "Download",
    confirmUnsendTitle: "Unsend this message?",
    confirmUnsendText: "This message will be removed for both members.",
    confirmUnsendMedia: "This message and its file in Firebase Storage will be permanently deleted.",
    btnCancel: "Cancel",
    btnConfirmDelete: "Delete",
    waitingPartner: "Waiting for partner to join",
    online: "Online",
    inGame: "In game",
    offline: "Offline",
    typing: "Typing...",
    lastSeenJustNow: "Last seen just now",
    lastSeenMins: (m) => `Last seen ${m}m ago`,
    lastSeenHrs: (h, m) => (m > 0 ? `Last seen ${h}h ${m}m ago` : `Last seen ${h}h ago`),
    lastSeenDays: (d) => `Last seen ${d}d ago`,
    sent: "✓ Sent",
    read: "✓✓ Read",
    sending: "Sending...",
    editedTag: "(edited)",
    unsentText: "This message was unsent",
    replyTo: (name) => `Replying to ${name}`,
    me: "You",
    typeImage: "🖼 Photo",
    typeVideo: "🎬 Video",
    typeFile: "📎 Attachment",
    typeAudio: "🎤 Voice note",
    today: "Today",
    yesterday: "Yesterday",
    copiedRoom: "Room code copied",
    savedProfile: "Profile saved",
    storageBlocked: "Browser localStorage is full or blocked.",
    configMissing: "Firebase Config is not set yet in addons/config.js",
    errInvalidRoomCode: "Enter a room code of 6–24 characters (A-Z, 0-9, -)",
    errRoomNotFound: "Room not found",
    errRoomFull: "This room already has 2 members",
    errFileType: "Unsupported file type (allowed: photos, videos .mp4/.mov/.webm, .pdf, .txt, .zip)",
    errFileSize: "File exceeds 25MB limit",
    errVideoSize: "Video exceeds 25MB limit",
    errMicDenied: "Microphone permission denied",
    errMicUnsupported: "Voice recording is not supported in this browser",
    errUploadFailed: "Upload failed. Please retry or check Storage rules.",
    errGeneric: "Something went wrong. Please try again.",
    errAuth: {
      "auth/invalid-email": "Invalid email address",
      "auth/weak-password": "Password must be at least 6 characters",
      "auth/email-already-in-use": "Email is already registered",
      "auth/invalid-credential": "Invalid email or password",
      "auth/wrong-password": "Incorrect password",
      "auth/user-not-found": "Account not found",
      "auth/too-many-requests": "Too many attempts. Please wait a moment."
    },
    actReply: "Reply",
    actCopy: "Copy text",
    actPin: "Pin",
    actUnpin: "Unpin",
    actEdit: "Edit",
    actDelete: "Delete",
    copiedMsg: "Message copied",
    pinnedLabel: "Pinned message",
    pinnedSaved: "Message pinned",
    pinnedRemoved: "Message unpinned",
    searchModalTitle: "Search & Media",
    tabSearch: "Search",
    tabMedia: "Media & Files",
    phSearch: "Search messages...",
    searchHint: "Type a keyword to search loaded messages",
    searchEmpty: "No matching messages found",
    mediaEmpty: "No shared photos, files, or voice notes yet",
    sendFailedRetry: "Failed • Tap to retry",
    roomCodeCopyLabel: (code) => `📋 Room: ${code}`,
    camoEnabled: "Camouflage Log Mode ON",
    camoDisabled: "Camouflage Log Mode OFF",
    silentEnabledToast: "Silent Mode ON • Notifications paused",
    silentDisabledToast: "Silent Mode OFF • Notifications resumed",
    silentMyBanner: "Your Silent Mode is ON (Push & sounds muted)",
    silentPartnerBanner: "⚠️ Partner is in Silent Mode (Cannot talk • Notifications paused)",
    btnTurnOffSilent: "Disable",
    decoyDiagTitle: "Coral Atoll 3D — Diagnostics",
    decoyDiagHeading: "Local Game Cache & Diagnostics",
    decoyDiagSub: "Inspect 3D model assets, audio synth buffer, and local save profiles.",
    decoyRowEngine: "WebGL / Three.js Engine",
    decoyRowModels: "3D Species Models Cache",
    decoyRowBiomes: "Biome Shaders & Audio",
    decoyRowSave: "Local Save Profiles",
    decoyBtnVerify: "Verify Cache Integrity",
    decoyVerifyOk: "✓ Integrity check passed: all local assets & save profiles OK (0 errors)"
  }
};

const TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ==================== SAFE STORAGE & HELPERS ====================
function safeLocalGet(key, fallback = null) {
  try {
    const v = window.localStorage.getItem(key);
    return v !== null ? v : fallback;
  } catch {
    return fallback;
  }
}

function safeLocalSet(key, val) {
  try {
    window.localStorage.setItem(key, val);
    return true;
  } catch {
    showToast(t("storageBlocked"), true);
    return false;
  }
}

const SAFE_DATA_URL_RE = /^data:(image\/(jpeg|jpg|png|webp|gif)|audio\/[a-z0-9.+-]+|application\/(pdf|octet-stream)|text\/plain)(;\s*[a-z0-9.=+"'-]+)*;base64,[A-Za-z0-9+/=\s]+$/i;

function isSafeUrl(url) {
  if (typeof url !== "string" || !url) return false;
  if (url.startsWith("data:")) {
    return SAFE_DATA_URL_RE.test(url);
  }
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.protocol === "https:" || parsed.protocol === "blob:";
  } catch {
    return false;
  }
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatDateByLang(date, lang) {
  const d = date.getDate();
  const m = date.getMonth();
  const y = date.getFullYear();
  if (lang === "th") return `${d} ${TH_MONTHS[m]} ${y + 543}`;
  return `${d} ${EN_MONTHS[m]} ${y}`;
}

function formatTimeHM(date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function formatDayKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function formatDayLabel(date, lang) {
  const now = new Date();
  const key = formatDayKey(date);
  const todayKey = formatDayKey(now);
  const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (key === todayKey) return I18N[lang].today;
  if (key === formatDayKey(yest)) return I18N[lang].yesterday;
  return formatDateByLang(date, lang);
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatMMSS(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
}

function normalizeRoomCode(raw) {
  return String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

// Gentle Web Audio chime for incoming partner messages (zero external audio files)
let sharedAudioCtx = null;
function playIncomingChime() {
  if (!state.soundEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume().catch(() => {});
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch {}
}

function triggerHaptic(ms = 14) {
  if (!state.hapticsEnabled || !navigator.vibrate) return;
  try { navigator.vibrate(ms); } catch {}
}

// Visual micro-feedback for incoming messages (especially helpful on iOS where navigator.vibrate is unsupported)
function triggerIncomingVisualFeedback(msgId) {
  if (!state.hapticsEnabled || state.camoMode || state.mySilentAlert) return;
  if (msgId && els.messagesList) {
    const row = els.messagesList.querySelector(`.msg-row[data-msg-id="${CSS.escape(msgId)}"]`);
    if (row) {
      row.classList.remove("msg-incoming-pulse");
      void row.offsetWidth;
      row.classList.add("msg-incoming-pulse");
      setTimeout(() => row.classList.remove("msg-incoming-pulse"), 750);
    }
  }
  if (els.newMsgBtn && !els.newMsgBtn.classList.contains("hidden")) {
    els.newMsgBtn.classList.remove("btn-pulse");
    void els.newMsgBtn.offsetWidth;
    els.newMsgBtn.classList.add("btn-pulse");
    setTimeout(() => els.newMsgBtn.classList.remove("btn-pulse"), 650);
  }
}

// Stealth dot on browser tab title when autoHideOnExit is OFF and user switches to another tab on desktop
function setDesktopTabUnreadDot(active) {
  try {
    const targetDoc = (window.top && window.top.document) ? window.top.document : document;
    if (active) {
      if (state.camoMode || state.mySilentAlert || state.autoHideOnExit) return;
      if (!state.hasTabUnreadDot) {
        state.originalTopTitle = targetDoc.title || "Coral Atoll 3D";
        state.hasTabUnreadDot = true;
        if (!targetDoc.title.startsWith("• ")) {
          targetDoc.title = `• ${state.originalTopTitle}`;
        }
      }
    } else if (state.hasTabUnreadDot) {
      state.hasTabUnreadDot = false;
      if (state.originalTopTitle) {
        targetDoc.title = state.originalTopTitle;
      } else if (targetDoc.title.startsWith("• ")) {
        targetDoc.title = targetDoc.title.slice(2);
      }
    }
  } catch {}
}

const SW_PREFS_CACHE = "coral-sw-prefs-v1";
const SW_PREFS_KEY = "/__coral_sw_prefs__";

async function syncSwPrefs() {
  try {
    if (typeof caches === "undefined") return;
    const cache = await caches.open(SW_PREFS_CACHE);
    const payload = JSON.stringify({
      appBadge: Boolean(state.appBadgeEnabled),
      silentAlert: Boolean(state.mySilentAlert)
    });
    await cache.put(
      SW_PREFS_KEY,
      new Response(payload, { headers: { "Content-Type": "application/json" } })
    );
  } catch {}
}

async function clearPendingNotificationsAndBadge() {
  setDesktopTabUnreadDot(false);
  try {
    if (navigator && typeof navigator.clearAppBadge === "function") {
      navigator.clearAppBadge().catch(() => {});
    }
  } catch {}
  try {
    if (!("serviceWorker" in navigator)) return;
    const reg = await navigator.serviceWorker.getRegistration("../");
    if (!reg) return;
    if (typeof reg.getNotifications === "function") {
      const list = await reg.getNotifications();
      for (const n of list) {
        try { n.close(); } catch {}
      }
    }
    if (reg.active && typeof reg.active.postMessage === "function") {
      reg.active.postMessage({ type: "CORAL_CLEAR_NOTIFICATIONS" });
    }
  } catch {}
}

async function copyTextToClipboard(text) {
  if (!text) return false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

// ==================== APP STATE ====================
const SESSION_LAST_ACCESS_KEY = "ca_render_sync_ms";
const JOINED_ROOM_CACHE_KEY = "ca_world_slot_v1";
const MY_PROFILE_CACHE_KEY = "ca_captain_cache_v1";

function withTimeout(promise, ms = 5000) {
  let timer = null;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("timeout")), ms);
    })
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function getCachedJoinedRoom(uid) {
  try {
    const raw = localStorage.getItem(JOINED_ROOM_CACHE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    if (parsed && parsed.uid === uid && typeof parsed.roomId === "string") {
      return parsed.roomId;
    }
  } catch {}
  return "";
}

function setCachedJoinedRoom(uid, roomId) {
  try {
    localStorage.setItem(JOINED_ROOM_CACHE_KEY, JSON.stringify({ uid, roomId, ts: Date.now() }));
  } catch {}
}

function clearCachedJoinedRoom() {
  try { localStorage.removeItem(JOINED_ROOM_CACHE_KEY); } catch {}
}

function getCachedMyProfile(uid) {
  try {
    const raw = localStorage.getItem(MY_PROFILE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.uid === uid) return parsed;
  } catch {}
  return null;
}

function setCachedMyProfile(uid, profile) {
  try {
    localStorage.setItem(MY_PROFILE_CACHE_KEY, JSON.stringify({
      uid,
      displayName: profile.displayName || "",
      statusText: profile.statusText || "",
      avatarUrl: profile.avatarUrl || "",
      avatarPath: profile.avatarPath || "",
      cachedAt: Date.now()
    }));
  } catch {}
}

function getSessionTtlMs() {
  return Number(CHAT_SETTINGS.sessionTtlMs) || (2 * 60 * 60 * 1000);
}

function touchSessionAccess() {
  safeLocalSet(SESSION_LAST_ACCESS_KEY, String(Date.now()));
}

function clearSessionAccess() {
  try {
    localStorage.removeItem(SESSION_LAST_ACCESS_KEY);
  } catch {}
}

function isSessionValid() {
  const lastMs = Number(safeLocalGet(SESSION_LAST_ACCESS_KEY, "0"));
  if (!lastMs || Number.isNaN(lastMs)) return false;
  return (Date.now() - lastMs) <= getSessionTtlMs();
}

const state = {
  lang: (() => {
    try {
      const qLang = new URLSearchParams(window.location.search).get("lang");
      if (qLang === "en" || qLang === "th") return qLang;
    } catch {}
    const gameLang = safeLocalGet("coral_atoll_lang_v1", null);
    if (gameLang === "en" || gameLang === "th") return gameLang;
    return safeLocalGet("ca_ui_locale", "en") === "th" ? "th" : "en";
  })(),
  sessionUnlocked: false,
  user: null,
  myProfile: { displayName: "", statusText: "", avatarUrl: "", avatarPath: "" },
  roomId: null,
  partnerUid: null,
  partnerProfile: null,

  // Messages & Pagination
  liveMessages: [],
  olderMessages: [],
  oldestCursor: null,
  hasMoreOlder: true,
  isLoadingOlder: false,
  unreadNewCount: 0,
  lastRenderedLatestId: null,
  initialScrollDone: false,
  initialScrollUntilMs: 0,

  // Composer modes
  replyTarget: null,
  editTarget: null,
  pendingAttachment: null, // { kind: 'image'|'file', blob, fileName, fileSize, mimeType, previewUrl }
  pendingAvatarBlob: null,
  isSending: false,

  // Voice recording & playback
  mediaRecorder: null,
  recStream: null,
  recChunks: [],
  recMimeType: "",
  recStartMs: 0,
  recTimerId: null,
  recCancelled: false,
  activeAudio: null,
  activeAudioBtn: null,
  activeAudioMsgId: null,
  activeAudioBarFill: null,
  activeAudioTimeEl: null,
  activeAudioDur: 0,

  // Tracking & UX state
  pinnedMessage: null,
  failedMessages: [],
  soundEnabled: safeLocalGet("ca_sfx_enabled", "1") !== "0",
  hapticsEnabled: safeLocalGet("ca_vib_enabled", "1") !== "0",
  appBadgeEnabled: safeLocalGet("ca_opt_appBadge", "0") === "1",
  autoHideOnExit: safeLocalGet("ca_opt_autoHide", "1") !== "0",
  sleepGuardEnabled: safeLocalGet("ca_opt_sleepGuard", "1") !== "0",
  lastUserActivityMs: Date.now(),
  sleepGuardOpen: false,
  sleepGuardCheckId: null,
  sleepGuardCountdownId: null,
  sleepGuardRemainingSec: 20,
  syncMode: (() => {
    try {
      if (localStorage.getItem("ca_migrated_v59") !== "1") {
        localStorage.removeItem("ca_opt_heartbeat");
        localStorage.removeItem("ca_opt_realtimePin");
        localStorage.removeItem("ca_opt_gamePresence");
        localStorage.setItem("ca_sync_mode_v1", "full");
        localStorage.setItem("ca_opt_typing", "1");
        localStorage.setItem("ca_opt_readReceipts", "1");
        localStorage.setItem("ca_opt_gameBadge", "1");
        localStorage.setItem("ca_migrated_v59", "1");
      }
    } catch {}
    const saved = safeLocalGet("ca_sync_mode_v1", (CHAT_SETTINGS && CHAT_SETTINGS.defaultSyncMode) || "full");
    return (saved === "eco" || saved === "balanced" || saved === "full") ? saved : "full";
  })(),
  profileTab: "general",
  features: (() => {
    const defs = (CHAT_SETTINGS && CHAT_SETTINGS.defaultFeatures) || {
      typing: true, heartbeat: false, readReceipts: true,
      realtimePin: false, gameBadge: true, gamePresence: false
    };
    const readFlag = (k) => {
      const v = safeLocalGet(`ca_opt_${k}`, null);
      return v === null ? Boolean(defs[k]) : v === "1";
    };
    return {
      typing: readFlag("typing"),
      heartbeat: false,
      readReceipts: true,
      realtimePin: false,
      gameBadge: true,
      gamePresence: false
    };
  })(),
  autoEcoActive: false,
  quotaInfo: null,
  quotaSeriesVisible: { reads: true, writes: true, deletes: true },
  quotaPollId: null,
  quotaFetchInFlight: false,
  lastQuotaFetchAtMs: 0,
  activeDevices: [],
  devicesLastFetchedAtMs: 0,
  devicesFetchInFlight: false,
  keepItems: [],
  keepFilter: "media",
  keepSelectMode: false,
  keepSelectedIds: new Set(),
  keepLoadedForUid: null,
  keepFetchInFlight: false,
  keepUploadInFlight: false,
  lightboxItem: null,
  lightboxList: [],
  lightboxIndex: -1,
  memberProfileSyncedSig: "",
  camoMode: safeLocalGet("ca_shader_view", "0") === "1",
  mySilentAlert: safeLocalGet("ca_mute_alerts", "0") === "1",
  pickingMedia: false,
  pickingMediaTimer: null,
  searchTab: "search",

  // Timers & Unsubscribers
  unsubRoom: null,
  unsubMembers: null,
  unsubMessages: null,
  unsubRtdb: null,
  unsubRtdbConn: null,
  partnerRtdb: null,
  heartbeatId: null,
  presenceTickId: null,
  typingTimerId: null,
  isTypingSent: false,
  lastTypingPingAt: 0,
  lastPresenceTouchMs: 0,
  myMemberData: null,
  originalTopTitle: null,
  hasTabUnreadDot: false,

  // Idle Auto-Pause & Single Active Tab
  listenersPausedReason: null,
  idleAutoPauseCheckId: null,
  hiddenAutoPauseTimerId: null,

  // Stream stability & debounced read cursor
  msgReconnectTimerId: null,
  msgReconnectAttempt: 0,
  membersReconnectTimerId: null,
  streamWatchdogTimerId: null,
  lastRoomMetaMessageMs: 0,
  lastLiveNewestServerMs: 0,
  lastStreamRecoveryAtMs: 0,
  streamRecoveryInFlight: false,
  lastFreshnessCheckAtMs: 0,
  lastHiddenAtMs: 0,
  readCursorDebounceId: null,
  readCursorRetryId: null,
  readCursorRetryCount: 0,
  readCursorPendingMsgId: null,
  readCursorPendingMsgMs: 0,

  // Popovers & Modals
  confirmAction: null,
  lastEmptyTapMs: 0,
  quickEscapeReadyAt: 0,
  isQuickEscaping: false,
  presenceOfflineSent: false,
  presenceOfflinePromise: null,
  pushInFlight: false,
  pushSyncInFlight: false,
  partnerReadCursorTs: null,
  partnerReadCursorMs: 0,
  myReadCursorMs: 0,
  lastReadMarkedMsgId: null,
  pendingAvatarObjectUrl: null,
  camoAutoFillPages: 0,
  committedLocalTimes: new Map()
};

function t(key, ...args) {
  const entry = I18N[state.lang][key];
  if (typeof entry === "function") return entry(...args);
  return entry ?? key;
}

// ==================== DOM REFS ====================
const $ = (id) => document.getElementById(id);

const els = {
  viewAuth: $("view-auth"),
  viewDecoy: $("view-decoy"),
  viewChat: $("view-chat"),
  decoyBackBtn: $("decoy-back-btn"),
  decoyExitBtn: $("decoy-exit-btn"),
  decoyVerifyBtn: $("decoy-verify-btn"),
  decoyDiagStatus: $("decoy-diag-status"),
  configWarning: $("config-warning"),
  authForm: $("auth-form"),
  authDeleteInput: $("auth-delete-input"),
  authCancelBtn: $("auth-cancel-btn"),
  authError: $("auth-error"),
  authSubmitBtn: $("auth-submit-btn"),

  // Room pairing view removed (auto-enters shared 2-person chat)

  partnerAvatar: $("partner-avatar"),
  partnerAvatarFallback: $("partner-avatar-fallback"),
  partnerStatusDot: $("partner-status-dot"),
  partnerName: $("partner-name"),
  partnerSub: $("partner-sub"),
  connectionBanner: $("connection-banner"),
  silentAlertBanner: $("silent-alert-banner"),
  silentAlertText: $("silent-alert-text"),
  silentAlertOffBtn: $("silent-alert-off-btn"),
  camoTerminalBar: $("camo-terminal-bar"),
  camoTerminalOutput: $("camo-terminal-output"),
  pinnedBar: $("pinned-bar"),
  pinnedJumpBtn: $("pinned-jump-btn"),
  pinnedSnippet: $("pinned-snippet"),
  unpinBtn: $("unpin-btn"),
  camoModeBtn: $("camo-mode-btn"),
  camoRunBtn: $("camo-run-btn"),
  silentAlertBtn: $("silent-alert-btn"),
  openSearchBtn: $("open-search-btn"),
  quickLockBtn: $("quick-lock-btn"),

  timeline: $("timeline"),
  loadMoreWrap: $("load-more-wrap"),
  loadMoreBtn: $("load-more-btn"),
  emptyState: $("empty-state"),
  messagesList: $("messages-list"),
  typingIndicator: $("typing-indicator"),
  newMsgBtn: $("new-msg-btn"),
  newMsgBadge: $("new-msg-badge"),

  contextBarReply: $("context-bar-reply"),
  replyBarTitle: $("reply-bar-title"),
  replyBarSnippet: $("reply-bar-snippet"),
  cancelReplyBtn: $("cancel-reply-btn"),

  contextBarEdit: $("context-bar-edit"),
  editBarSnippet: $("edit-bar-snippet"),
  cancelEditBtn: $("cancel-edit-btn"),

  contextBarAttach: $("context-bar-attach"),
  attachPreviewImg: $("attach-preview-img"),
  attachPreviewVideo: $("attach-preview-video"),
  attachFileIcon: $("attach-file-icon"),
  attachPreviewName: $("attach-preview-name"),
  attachPreviewSize: $("attach-preview-size"),
  cancelAttachBtn: $("cancel-attach-btn"),

  composerNormal: $("composer-normal"),
  composerRecording: $("composer-recording"),
  attachCameraBtn: $("attach-camera-btn"),
  attachImgBtn: $("attach-img-btn"),
  attachFileBtn: $("attach-file-btn"),
  cameraInput: $("camera-input"),
  imageInput: $("image-input"),
  fileInput: $("file-input"),
  msgInput: $("msg-input"),
  quickEmojiBtn: $("quick-emoji-btn"),
  quickEmojiBar: $("quick-emoji-bar"),
  voiceStartBtn: $("voice-start-btn"),
  sendBtn: $("send-btn"),
  voiceCancelBtn: $("voice-cancel-btn"),
  recTimer: $("rec-timer"),
  voiceSendBtn: $("voice-send-btn"),

  searchModal: $("search-modal"),
  closeSearchBtn: $("close-search-btn"),
  tabSearchBtn: $("tab-search-btn"),
  tabMediaBtn: $("tab-media-btn"),
  panelSearch: $("panel-search"),
  panelMedia: $("panel-media"),
  searchInput: $("search-input"),
  searchResults: $("search-results"),
  mediaGallery: $("media-gallery"),

  profileModal: $("profile-modal"),
  openProfileBtn: $("open-profile-btn"),
  closeProfileBtn: $("close-profile-btn"),
  myAvatarPreview: $("my-avatar-preview"),
  myAvatarFallback: $("my-avatar-fallback"),
  avatarInput: $("avatar-input"),
  changeAvatarBtn: $("change-avatar-btn"),
  profileForm: $("profile-form"),
  profileNameInput: $("profile-name-input"),
  profileStatusInput: $("profile-status-input"),
  prefSoundToggle: $("pref-sound-toggle"),
  prefHapticsToggle: $("pref-haptics-toggle"),
  prefPushToggle: $("pref-push-toggle"),
  prefPushStatus: $("pref-push-status"),
  prefAppBadgeToggle: $("pref-app-badge-toggle"),
  prefAutoHideToggle: $("pref-autohide-toggle"),
  prefSleepGuardToggle: $("pref-sleepguard-toggle"),
  sleepGuardModal: $("sleep-guard-modal"),
  sleepGuardDesc: $("sleep-guard-desc"),
  sleepAwakeBtn: $("sleep-awake-btn"),
  sleepSnoozeBtn: $("sleep-snooze-btn"),
  quotaCard: $("quota-status-card"),
  quotaPeriodLabel: $("quota-period-label"),
  quotaRefreshBtn: $("quota-refresh-btn"),
  quotaToggleReads: $("quota-toggle-reads"),
  quotaToggleWrites: $("quota-toggle-writes"),
  quotaToggleDeletes: $("quota-toggle-deletes"),
  quotaReadsTotal: $("quota-reads-total"),
  quotaReadsPct: $("quota-reads-pct"),
  quotaWritesTotal: $("quota-writes-total"),
  quotaWritesPct: $("quota-writes-pct"),
  quotaDeletesTotal: $("quota-deletes-total"),
  quotaChartSvg: $("quota-chart-svg"),
  quotaStatusNote: $("quota-status-note"),
  rtdbCard: $("rtdb-quota-card"),
  rtdbPeriodLabel: $("rtdb-period-label"),
  rtdbRefreshBtn: $("rtdb-refresh-btn"),
  rtdbEgressTotal: $("rtdb-egress-total"),
  rtdbEgressPct: $("rtdb-egress-pct"),
  rtdbStoredTotal: $("rtdb-stored-total"),
  rtdbStoredPct: $("rtdb-stored-pct"),
  rtdbConnTotal: $("rtdb-conn-total"),
  rtdbChartSvg: $("rtdb-chart-svg"),
  rtdbStatusNote: $("rtdb-status-note"),
  storageCard: $("storage-quota-card"),
  storagePeriodLabel: $("storage-period-label"),
  storageRefreshBtn: $("storage-refresh-btn"),
  storageStoredTotal: $("storage-stored-total"),
  storageStoredPct: $("storage-stored-pct"),
  storageEgressTotal: $("storage-egress-total"),
  storageEgressPct: $("storage-egress-pct"),
  storageOpsTotal: $("storage-ops-total"),
  storageChartSvg: $("storage-chart-svg"),
  storageStatusNote: $("storage-status-note"),
  profileTabBtnGeneral: $("profile-tab-btn-general"),
  profileTabBtnUsage: $("profile-tab-btn-usage"),
  profileTabBtnKeep: $("profile-tab-btn-keep"),
  profilePanelGeneral: $("profile-panel-general"),
  profilePanelUsage: $("profile-panel-usage"),
  profilePanelKeep: $("profile-panel-keep"),
  keepSummaryNote: $("keep-summary-note"),
  keepRefreshBtn: $("keep-refresh-btn"),
  keepUploadBtn: $("keep-upload-btn"),
  keepSelectBtn: $("keep-select-btn"),
  keepFileInput: $("keep-file-input"),
  keepFilterBar: $("keep-filter-bar"),
  keepGrid: $("keep-grid"),
  keepSelectBar: $("keep-select-bar"),
  keepSelectCount: $("keep-select-count"),
  keepDeleteSelectedBtn: $("keep-delete-selected-btn"),
  syncModeAutoPill: $("sync-mode-auto-pill"),
  syncModeEcoBtn: $("sync-mode-eco"),
  syncModeBalancedBtn: $("sync-mode-balanced"),
  syncModeFullBtn: $("sync-mode-full"),
  syncModeDesc: $("sync-mode-desc"),
  activeDevicesBadge: $("active-devices-badge"),
  activeDevicesList: $("active-devices-list"),
  devicesRefreshBtn: $("devices-refresh-btn"),
  saveProfileBtn: $("save-profile-btn"),
  chatLogoutBtn: $("chat-logout-btn"),

  lightboxModal: $("lightbox-modal"),
  lightboxTitle: $("lightbox-title"),
  lightboxDate: $("lightbox-date"),
  lightboxCounter: $("lightbox-counter"),
  lightboxStage: $("lightbox-stage"),
  lightboxPrevBtn: $("lightbox-prev-btn"),
  lightboxNextBtn: $("lightbox-next-btn"),
  lightboxImg: $("lightbox-img"),
  lightboxVideo: $("lightbox-video"),
  lightboxDeleteBtn: $("lightbox-delete-btn"),
  lightboxKeepBtn: $("lightbox-keep-btn"),
  lightboxDownload: $("lightbox-download"),
  lightboxClose: $("lightbox-close"),

  confirmModal: $("confirm-modal"),
  confirmTitle: $("confirm-title"),
  confirmDesc: $("confirm-desc"),
  confirmCancelBtn: $("confirm-cancel-btn"),
  confirmOkBtn: $("confirm-ok-btn"),

  camoUnlockModal: $("camo-unlock-modal"),
  camoUnlockForm: $("camo-unlock-form"),
  camoUnlockInput: $("camo-unlock-input"),
  camoUnlockError: $("camo-unlock-error"),
  camoUnlockCancelBtn: $("camo-unlock-cancel-btn"),

  toastContainer: $("toast-container")
};

// ==================== FIREBASE INIT ====================
let firebaseApp = null;
let auth = null;
let db = null;
let rtdb = null;
let storage = null;

if (isFirebaseConfigured()) {
  firebaseApp = initializeApp(FIREBASE_CONFIG);
  auth = getAuth(firebaseApp);
  try {
    db = initializeFirestore(firebaseApp, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      experimentalForceLongPolling: true
    });
  } catch {
    try {
      db = initializeFirestore(firebaseApp, {
        localCache: memoryLocalCache(),
        experimentalForceLongPolling: true
      });
    } catch {
      db = getFirestore(firebaseApp);
    }
  }
  try {
    if (FIREBASE_CONFIG.databaseURL) {
      rtdb = getDatabase(firebaseApp);
    }
  } catch (err) {
    console.warn("RTDB init failed, falling back:", err);
    rtdb = null;
  }
  storage = getStorage(firebaseApp);
} else {
  els.configWarning.textContent = t("configMissing");
  els.configWarning.classList.remove("hidden");
}

// ==================== UI HELPERS ====================
function toTimestampMs(ts) {
  if (!ts) return 0;
  if (typeof ts === "number" && Number.isFinite(ts)) return ts;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.toDate === "function") return ts.toDate().getTime();
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  return 0;
}

function showToast(message, isError = false, durationMs = 3200) {
  if (state.camoMode) return;
  const toast = document.createElement("div");
  toast.className = `toast${isError ? " error" : ""}`;
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, Math.max(1500, Number(durationMs) || 3200));
}

function setBtnLoading(btn, loading) {
  if (!btn) return;
  btn.disabled = loading;
  const sp = btn.querySelector(".spinner");
  const icon = btn.querySelector(".send-icon");
  if (sp) sp.classList.toggle("hidden", !loading);
  if (icon) icon.classList.toggle("hidden", loading);
}

function showView(viewName) {
  document.documentElement.classList.remove("session-fast-open");
  els.viewAuth.classList.toggle("hidden", viewName !== "auth");
  if (els.viewDecoy) els.viewDecoy.classList.toggle("hidden", viewName !== "decoy");
  els.viewChat.classList.toggle("hidden", viewName !== "chat");
}

function ensureCamoScrollable() {
  if (!state.camoMode || !state.hasMoreOlder || state.isLoadingOlder) return;
  if (state.camoAutoFillPages >= 2) return;
  requestAnimationFrame(() => {
    if (!state.camoMode || !state.hasMoreOlder || state.isLoadingOlder) return;
    if (els.timeline && els.timeline.scrollHeight <= els.timeline.clientHeight + 24) {
      state.camoAutoFillPages += 1;
      loadOlderMessages();
    }
  });
}

function applyCamoMode() {
  document.body.classList.toggle("camo-mode", Boolean(state.camoMode));
  if (els.camoModeBtn) {
    els.camoModeBtn.classList.toggle("active-camo", Boolean(state.camoMode));
    els.camoModeBtn.setAttribute("aria-pressed", state.camoMode ? "true" : "false");
  }
  if (els.msgInput) {
    els.msgInput.setAttribute("placeholder", state.camoMode ? "npm run build -- --msg" : t("phMessage"));
  }
  if (state.camoMode) {
    setDesktopTabUnreadDot(false);
    if (els.newMsgBtn) els.newMsgBtn.classList.add("hidden");
    state.unreadNewCount = 0;
    state.camoAutoFillPages = 0;
    ensureCamoScrollable();
  }
}

function getExpectedUsernameForUser(user) {
  const email = (user && user.email ? user.email : "").toLowerCase();
  return email.includes("@") ? email.split("@")[0].trim().toLowerCase() : "";
}

function openCamoUnlockModal() {
  if (!els.camoUnlockModal) return;
  if (els.camoUnlockInput) els.camoUnlockInput.value = "";
  if (els.camoUnlockError) {
    els.camoUnlockError.textContent = "";
    els.camoUnlockError.classList.add("hidden");
  }
  els.camoUnlockModal.classList.remove("hidden");
  if (els.camoUnlockInput) {
    setTimeout(() => els.camoUnlockInput.focus(), 40);
  }
}

function closeCamoUnlockModal() {
  if (els.camoUnlockModal) els.camoUnlockModal.classList.add("hidden");
  if (els.camoUnlockInput) els.camoUnlockInput.value = "";
  if (els.camoUnlockError) els.camoUnlockError.classList.add("hidden");
}

function getWorkerAuthUrl() {
  const explicit = PUSH_CONFIG && PUSH_CONFIG.authWorkerUrl ? String(PUSH_CONFIG.authWorkerUrl).trim() : "";
  if (explicit) return explicit;
  const baseUrl = PUSH_CONFIG && PUSH_CONFIG.workerUrl ? String(PUSH_CONFIG.workerUrl).trim() : "";
  if (!baseUrl) return "";
  return baseUrl.replace(/\/+$/, "") + "/auth";
}

// ==================== LIVE FIREBASE QUOTA & AUTO ECO MODE (< 20% REMAINING) ====================
const QUOTA_STATE_KEY = "ca_quota_state_v1";
const QUOTA_ECO_THRESHOLD_PCT = 20;
const QUOTA_POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const ECO_PAGE_SIZE = 10;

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

function getWorkerQuotaUrl() {
  const explicit = PUSH_CONFIG && PUSH_CONFIG.quotaWorkerUrl ? String(PUSH_CONFIG.quotaWorkerUrl).trim() : "";
  if (explicit) return explicit;
  const baseUrl = PUSH_CONFIG && PUSH_CONFIG.workerUrl ? String(PUSH_CONFIG.workerUrl).trim() : "";
  if (!baseUrl) return "";
  return baseUrl.replace(/\/+$/, "") + "/quota";
}

function getEffectiveSyncMode() {
  if (state.autoEcoActive) return "eco";
  return (state.syncMode === "eco" || state.syncMode === "balanced" || state.syncMode === "full")
    ? state.syncMode
    : "full";
}

function isIdleAutoPauseEnabled() {
  return getEffectiveSyncMode() !== "full";
}

function isFeatureActive(key) {
  if (key === "heartbeat" || key === "realtimePin" || key === "gamePresence") return false;
  if (state.autoEcoActive) return false;
  if (key === "readReceipts" || key === "gameBadge") return true;
  const mode = getEffectiveSyncMode();
  if (mode === "eco" && key === "typing") return false;
  return Boolean(state.features && state.features[key]);
}

function getEffectivePageSize() {
  const base = Number(CHAT_SETTINGS.pageSize) || 20;
  return getEffectiveSyncMode() === "eco" ? Math.min(ECO_PAGE_SIZE, base) : base;
}

function formatQuotaCount(n) {
  const num = Number(n) || 0;
  if (num >= 1000) return `${(num / 1000).toFixed(num >= 10000 ? 1 : 1)}K`;
  return String(Math.round(num));
}

function loadCachedQuotaState() {
  try {
    const raw = safeLocalGet(QUOTA_STATE_KEY, "");
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;
    const todayKey = getPacificDayKey();
    if (parsed.dayKey === todayKey) {
      state.quotaInfo = parsed;
      state.autoEcoActive = Boolean(parsed.ecoActive);
    } else {
      // New Pacific billing day: automatically clear yesterday's Auto Eco Mode immediately
      state.quotaInfo = null;
      state.autoEcoActive = false;
      safeLocalSet(QUOTA_STATE_KEY, JSON.stringify({ dayKey: todayKey, ecoActive: false, updatedAt: 0 }));
    }
  } catch {}
}

function syncSyncModeUI() {
  const effMode = getEffectiveSyncMode();
  const lockedByEco = Boolean(state.autoEcoActive);
  if (els.syncModeAutoPill) {
    els.syncModeAutoPill.classList.toggle("hidden", !lockedByEco);
  }
  const btns = [
    [els.syncModeEcoBtn, "eco"],
    [els.syncModeBalancedBtn, "balanced"],
    [els.syncModeFullBtn, "full"]
  ];
  for (const [btn, mode] of btns) {
    if (!btn) continue;
    const isAct = effMode === mode;
    btn.classList.toggle("active", isAct);
    btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    btn.disabled = lockedByEco;
  }
  if (els.syncModeDesc) {
    els.syncModeDesc.textContent = effMode === "eco"
      ? t("syncModeDescEco")
      : (effMode === "full" ? t("syncModeDescFull") : t("syncModeDescBalanced"));
  }
}

function applySyncMode(mode) {
  if (mode !== "eco" && mode !== "balanced" && mode !== "full") return;
  state.syncMode = mode;
  safeLocalSet("ca_sync_mode_v1", mode);
  state.features.readReceipts = true;
  state.features.gameBadge = true;
  safeLocalSet("ca_opt_readReceipts", "1");
  safeLocalSet("ca_opt_gameBadge", "1");
  if (mode === "eco") {
    state.features.typing = false;
    safeLocalSet("ca_opt_typing", "0");
    clearTypingActivity();
  } else {
    state.features.typing = true;
    safeLocalSet("ca_opt_typing", "1");
  }
  syncSyncModeUI();
  if (mode === "full" && state.listenersPausedReason === "idle") {
    resumeFirestoreListenersIfPaused();
  }
  if (state.roomId && !state.listenersPausedReason) {
    subscribeRoomMetadata(state.roomId);
    subscribeMessagesStream(state.roomId, { preserveHistory: true });
  }
}

function syncFeatureTogglesDisabledUI() {
  syncSyncModeUI();
}

function formatQuotaDayLabel(dayKey) {
  if (!dayKey || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return "";
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const mon = dt.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `${mon} ${d} (PST)`;
}

function getCurrentPacificHour(nowMs = Date.now()) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      hour: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date(nowMs));
    const hh = Number(parts.find((p) => p.type === "hour")?.value || 0);
    return Math.max(0, Math.min(23, hh));
  } catch {
    return 12;
  }
}

function svgEl(tag, attrs = {}, text = "") {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  if (text !== "") el.textContent = text;
  return el;
}

function renderQuotaChartSvg(q) {
  const svg = els.quotaChartSvg;
  if (!svg) return;
  svg.replaceChildren();

  const W = 340;
  const H = 120;
  const left = 34;
  const right = 330;
  const top = 12;
  const bottom = 96;
  const plotW = right - left;
  const plotH = bottom - top;

  const readLimit = Number(q?.reads?.limit) || 50000;
  const writeLimit = Number(q?.writes?.limit) || 20000;
  const vis = state.quotaSeriesVisible || { reads: true, writes: true, deletes: true };

  const curHour = Number.isFinite(Number(q?.series?.currentHour))
    ? Math.max(0, Math.min(23, Number(q.series.currentHour)))
    : getCurrentPacificHour();

  const buildFallbackSeries = (totalVal) => {
    const arr = new Array(curHour + 1).fill(0);
    if (curHour === 0) {
      arr[0] = totalVal;
    } else {
      for (let i = 0; i <= curHour; i++) {
        arr[i] = Math.round((totalVal * i) / curHour);
      }
    }
    return arr;
  };

  const readsArr = Array.isArray(q?.series?.reads) && q.series.reads.length > 0
    ? q.series.reads
    : (q?.reads ? buildFallbackSeries(Number(q.reads.used) || 0) : []);
  const writesArr = Array.isArray(q?.series?.writes) && q.series.writes.length > 0
    ? q.series.writes
    : (q?.writes ? buildFallbackSeries(Number(q.writes.used) || 0) : []);
  const deletesArr = Array.isArray(q?.series?.deletes) && q.series.deletes.length > 0
    ? q.series.deletes
    : (q?.deletes ? buildFallbackSeries(Number(q.deletes.used) || 0) : []);

  const maxData = Math.max(
    vis.reads && readsArr.length ? readsArr[readsArr.length - 1] : 0,
    vis.writes && writesArr.length ? writesArr[writesArr.length - 1] : 0,
    vis.deletes && deletesArr.length ? deletesArr[deletesArr.length - 1] : 0
  );
  const yMax = Math.max(readLimit, writeLimit, maxData > readLimit ? Math.ceil((maxData * 1.1) / 10000) * 10000 : readLimit);

  const xOfHour = (h) => left + (Math.max(0, Math.min(23, h)) / 23) * plotW;
  const yOfVal = (v) => bottom - (Math.max(0, Math.min(yMax, Number(v) || 0)) / yMax) * plotH;

  // Baseline axis + subtle mid grid line
  svg.appendChild(svgEl("line", { x1: left, y1: bottom, x2: right, y2: bottom, stroke: "#2d333b", "stroke-width": 1 }));

  // Y-axis labels (top max & bottom 0)
  svg.appendChild(svgEl("text", {
    x: left - 5, y: top + 3, fill: "#8b949e", "font-size": 8.5, "text-anchor": "end", "font-family": "inherit"
  }, formatQuotaCount(yMax).replace(/\.0K$/, "K")));
  svg.appendChild(svgEl("text", {
    x: left - 5, y: bottom + 3, fill: "#8b949e", "font-size": 8.5, "text-anchor": "end", "font-family": "inherit"
  }, "0"));

  // Helper: dashed No-cost reference line + right badge (matching Firebase Console)
  const drawNoCostLine = (limitVal, strokeColor, badgeBg, badgeOffsetY = 0) => {
    const y = yOfVal(limitVal);
    svg.appendChild(svgEl("line", {
      x1: left, y1: y.toFixed(1), x2: right, y2: y.toFixed(1),
      stroke: strokeColor, "stroke-width": 1, "stroke-dasharray": "3 2.5", opacity: 0.85
    }));
    const bw = 34;
    const bh = 12;
    const bx = right - bw;
    const by = Math.max(2, Math.min(bottom - bh - 2, y + badgeOffsetY));
    svg.appendChild(svgEl("rect", {
      x: bx, y: by.toFixed(1), width: bw, height: bh, rx: 3, fill: badgeBg
    }));
    svg.appendChild(svgEl("text", {
      x: bx + bw / 2, y: (by + 8.6).toFixed(1), fill: "#ffffff",
      "font-size": 7.4, "font-weight": 700, "text-anchor": "middle", "font-family": "inherit"
    }, "No-cost"));
  };

  if (vis.reads) {
    drawNoCostLine(readLimit, "#5b8def", "#2563eb", 3);
  }
  if (vis.writes) {
    drawNoCostLine(writeLimit, "#f59e0b", "#b45309", 3);
  }

  // Helper: plot cumulative polyline + Firebase-style endpoint marker
  const drawSeriesLine = (arr, color, markerType) => {
    if (!arr || arr.length === 0) return;
    const pts = [];
    for (let h = 0; h < arr.length; h++) {
      pts.push(`${xOfHour(h).toFixed(1)},${yOfVal(arr[h]).toFixed(1)}`);
    }
    if (pts.length === 1) {
      pts.push(`${xOfHour(0.4).toFixed(1)},${yOfVal(arr[0]).toFixed(1)}`);
    }
    svg.appendChild(svgEl("polyline", {
      points: pts.join(" "),
      fill: "none",
      stroke: color,
      "stroke-width": markerType === "circle" ? 1.6 : 2,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));

    const lastIdx = arr.length - 1;
    const lx = xOfHour(lastIdx);
    const ly = yOfVal(arr[lastIdx]);
    if (markerType === "square") {
      svg.appendChild(svgEl("rect", {
        x: (lx - 2.8).toFixed(1), y: (ly - 2.8).toFixed(1), width: 5.6, height: 5.6, rx: 0.8, fill: color
      }));
    } else if (markerType === "diamond") {
      const r = 3.6;
      const dPts = `${lx.toFixed(1)},${(ly - r).toFixed(1)} ${(lx + r).toFixed(1)},${ly.toFixed(1)} ${lx.toFixed(1)},${(ly + r).toFixed(1)} ${(lx - r).toFixed(1)},${ly.toFixed(1)}`;
      svg.appendChild(svgEl("polygon", { points: dPts, fill: color }));
    } else {
      svg.appendChild(svgEl("circle", { cx: lx.toFixed(1), cy: ly.toFixed(1), r: 2.6, fill: color }));
    }
  };

  if (q && q.reads && q.writes) {
    if (vis.deletes && deletesArr.length > 0 && deletesArr[deletesArr.length - 1] > 0) {
      drawSeriesLine(deletesArr, "#ec4899", "circle");
    }
    if (vis.writes) {
      drawSeriesLine(writesArr, "#f59e0b", "diamond");
    }
    if (vis.reads) {
      drawSeriesLine(readsArr, "#5b8def", "square");
    }
  }

  // X-axis ticks (PST hours matching Firebase Console)
  const ticks = [
    { h: 1, label: "1 AM" },
    { h: 5, label: "5 AM" },
    { h: 9, label: "9 AM" },
    { h: 13, label: "1 PM" },
    { h: 17, label: "5 PM" },
    { h: 21, label: "9 PM" }
  ];
  for (const tk of ticks) {
    const tx = xOfHour(tk.h);
    svg.appendChild(svgEl("line", {
      x1: tx.toFixed(1), y1: bottom, x2: tx.toFixed(1), y2: bottom + 3, stroke: "#4b5563", "stroke-width": 1
    }));
    svg.appendChild(svgEl("text", {
      x: tx.toFixed(1), y: bottom + 13, fill: "#8b949e", "font-size": 8.2, "text-anchor": "middle", "font-family": "inherit"
    }, tk.label));
  }
}

function syncQuotaLegendButtons() {
  const vis = state.quotaSeriesVisible || { reads: true, writes: true, deletes: true };
  const map = [
    [els.quotaToggleReads, "reads"],
    [els.quotaToggleWrites, "writes"],
    [els.quotaToggleDeletes, "deletes"]
  ];
  for (const [btn, key] of map) {
    if (!btn) continue;
    const on = Boolean(vis[key]);
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }
}

function renderQuotaCard(statusOverride = "", errorDetail = "") {
  if (!els.quotaCard) return;
  const q = state.quotaInfo;
  const todayKey = getPacificDayKey();
  const hasTodayData = Boolean(q && q.dayKey === todayKey && q.reads && q.writes);

  els.quotaCard.classList.toggle("eco-active", Boolean(state.autoEcoActive));
  syncFeatureTogglesDisabledUI();
  syncQuotaLegendButtons();

  if (els.quotaPeriodLabel) {
    els.quotaPeriodLabel.textContent = formatQuotaDayLabel(hasTodayData ? q.dayKey : todayKey);
  }

  if (statusOverride === "loading" && !hasTodayData) {
    if (els.quotaReadsTotal) els.quotaReadsTotal.textContent = "—";
    if (els.quotaWritesTotal) els.quotaWritesTotal.textContent = "—";
    if (els.quotaDeletesTotal) els.quotaDeletesTotal.textContent = "—";
    if (els.quotaReadsPct) els.quotaReadsPct.textContent = "";
    if (els.quotaWritesPct) els.quotaWritesPct.textContent = "";
    renderQuotaChartSvg(null);
    if (els.quotaStatusNote) els.quotaStatusNote.textContent = t("quotaLoading");
    return;
  }

  if (!hasTodayData) {
    if (els.quotaReadsTotal) els.quotaReadsTotal.textContent = "—";
    if (els.quotaWritesTotal) els.quotaWritesTotal.textContent = "—";
    if (els.quotaDeletesTotal) els.quotaDeletesTotal.textContent = "—";
    if (els.quotaReadsPct) els.quotaReadsPct.textContent = "";
    if (els.quotaWritesPct) els.quotaWritesPct.textContent = "";
    renderQuotaChartSvg(null);
    if (els.quotaStatusNote) {
      if (statusOverride === "loading") {
        els.quotaStatusNote.textContent = t("quotaLoading");
      } else if (errorDetail) {
        els.quotaStatusNote.textContent = `${t("quotaStatusUnavailable")} (${errorDetail})`;
      } else {
        els.quotaStatusNote.textContent = t("quotaStatusUnavailable");
      }
    }
    renderRtdbCard(statusOverride);
    renderStorageCard(statusOverride);
    return;
  }

  const rRem = Math.max(0, Math.min(100, Number(q.reads.remainingPct) || 0));
  const wRem = Math.max(0, Math.min(100, Number(q.writes.remainingPct) || 0));
  const delUsed = Number(q.deletes?.used) || 0;

  if (els.quotaReadsTotal) els.quotaReadsTotal.textContent = formatQuotaCount(q.reads.used);
  if (els.quotaWritesTotal) els.quotaWritesTotal.textContent = formatQuotaCount(q.writes.used);
  if (els.quotaDeletesTotal) els.quotaDeletesTotal.textContent = delUsed > 0 ? formatQuotaCount(delUsed) : "0";
  if (els.quotaReadsPct) els.quotaReadsPct.textContent = t("quotaLeftShort", rRem.toFixed(1));
  if (els.quotaWritesPct) els.quotaWritesPct.textContent = t("quotaLeftShort", wRem.toFixed(1));

  renderQuotaChartSvg(q);

  const tm = q.updatedAt ? formatTimeHM(new Date(q.updatedAt)) : "--:--";
  if (els.quotaStatusNote) {
    els.quotaStatusNote.textContent = state.autoEcoActive
      ? t("quotaStatusEco", tm)
      : t("quotaStatusNormal", tm);
  }
  renderRtdbCard(statusOverride);
  renderStorageCard(statusOverride);
}

function renderStorageChartSvg(st) {
  const svg = els.storageChartSvg;
  if (!svg) return;
  while (svg.firstChild) svg.removeChild(svg.firstChild);

  const svgEl = (tag, attrs = {}, textContent = null) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (textContent !== null) node.textContent = String(textContent);
    return node;
  };

  const left = 34;
  const right = 330;
  const top = 12;
  const bottom = 96;
  const plotW = right - left;
  const plotH = bottom - top;

  const ONE_GB_BYTES = 1024 * 1024 * 1024;
  const egressLimit = Number(st?.egress?.limit) || ONE_GB_BYTES;
  const egressUsed = Number(st?.egress?.used) || 0;
  const seriesObj = st?.series || {};
  const egressArr = Array.isArray(seriesObj.egressBytes) && seriesObj.egressBytes.length > 0
    ? seriesObj.egressBytes.map((n) => Math.max(0, Number(n) || 0))
    : [egressUsed];

  const peakVal = Math.max(egressUsed, ...egressArr);
  const yMax = Math.max(
    egressLimit,
    peakVal > egressLimit ? Math.ceil((peakVal * 1.1) / (256 * 1024 * 1024)) * (256 * 1024 * 1024) : egressLimit
  );

  const xOfHour = (h) => left + (Math.max(0, Math.min(23, h)) / 23) * plotW;
  const yOfVal = (v) => bottom - (Math.max(0, Math.min(yMax, Number(v) || 0)) / yMax) * plotH;

  // Baseline axis
  svg.appendChild(svgEl("line", {
    x1: left, y1: bottom, x2: right, y2: bottom, stroke: "rgba(148,163,184,0.28)", "stroke-width": 1
  }));

  // Y-axis labels on the left (top max & bottom 0)
  const topLabel = yMax === ONE_GB_BYTES ? "1 GB" : formatBytes(yMax);
  svg.appendChild(svgEl("text", {
    x: left - 5, y: top + 3, fill: "#8b949e", "font-size": 8.5, "text-anchor": "end", "font-family": "inherit"
  }, topLabel));
  svg.appendChild(svgEl("text", {
    x: left - 5, y: bottom + 3, fill: "#8b949e", "font-size": 8.5, "text-anchor": "end", "font-family": "inherit"
  }, "0"));

  // Dashed No-cost reference line + solid No-cost pill on the right (matching Billable Metrics)
  const refY = yOfVal(egressLimit);
  svg.appendChild(svgEl("line", {
    x1: left, y1: refY.toFixed(1), x2: right, y2: refY.toFixed(1),
    stroke: "#14b8a6", "stroke-width": 1, "stroke-dasharray": "3 2.5", opacity: 0.85
  }));
  const bw = 34;
  const bh = 12;
  const bx = right - bw;
  const by = Math.max(2, Math.min(bottom - bh - 2, refY + 4));
  svg.appendChild(svgEl("rect", {
    x: bx, y: by.toFixed(1), width: bw, height: bh, rx: 3, fill: "#0d9488"
  }));
  svg.appendChild(svgEl("text", {
    x: bx + bw / 2, y: (by + 8.5).toFixed(1), fill: "#ffffff",
    "font-size": 7.2, "font-weight": 700, "text-anchor": "middle", "font-family": "inherit"
  }, "No-cost"));

  if (st && st.egress) {
    const pts = egressArr.map((v, i) => `${xOfHour(i).toFixed(1)},${yOfVal(v).toFixed(1)}`);
    if (pts.length === 1) {
      pts.push(`${xOfHour(0.4).toFixed(1)},${yOfVal(egressArr[0]).toFixed(1)}`);
    }
    svg.appendChild(svgEl("polyline", {
      points: pts.join(" "),
      fill: "none",
      stroke: "#14b8a6",
      "stroke-width": 2,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    const lastIdx = egressArr.length - 1;
    const lx = xOfHour(lastIdx);
    const ly = yOfVal(egressArr[lastIdx]);
    svg.appendChild(svgEl("circle", { cx: lx.toFixed(1), cy: ly.toFixed(1), r: 2.8, fill: "#14b8a6" }));
  }

  const ticks = [
    { h: 1, label: "1 AM" },
    { h: 5, label: "5 AM" },
    { h: 9, label: "9 AM" },
    { h: 13, label: "1 PM" },
    { h: 17, label: "5 PM" },
    { h: 21, label: "9 PM" }
  ];
  for (const tk of ticks) {
    const tx = xOfHour(tk.h);
    svg.appendChild(svgEl("line", {
      x1: tx.toFixed(1), y1: bottom, x2: tx.toFixed(1), y2: bottom + 3, stroke: "#4b5563", "stroke-width": 1
    }));
    svg.appendChild(svgEl("text", {
      x: tx.toFixed(1), y: bottom + 13, fill: "#8b949e", "font-size": 8.2, "text-anchor": "middle", "font-family": "inherit"
    }, tk.label));
  }
}

function renderStorageCard(statusOverride = "") {
  if (!els.storageCard) return;
  const q = state.quotaInfo;
  const todayKey = getPacificDayKey();
  const st = q && q.dayKey === todayKey ? q.storage : null;

  if (els.storagePeriodLabel) {
    els.storagePeriodLabel.textContent = formatQuotaDayLabel(st ? q.dayKey : todayKey);
  }

  if (!st || !st.stored || !st.egress) {
    if (els.storageStoredTotal) els.storageStoredTotal.textContent = "—";
    if (els.storageStoredPct) els.storageStoredPct.textContent = "";
    if (els.storageEgressTotal) els.storageEgressTotal.textContent = "—";
    if (els.storageEgressPct) els.storageEgressPct.textContent = "";
    if (els.storageOpsTotal) els.storageOpsTotal.textContent = "—";
    renderStorageChartSvg(null);
    if (els.storageStatusNote) {
      els.storageStatusNote.textContent = statusOverride === "loading"
        ? t("quotaLoading")
        : t("storageStatusUnavailable");
    }
    return;
  }

  const sRem = Math.max(0, Math.min(100, Number(st.stored.remainingPct) || 0));
  const eRem = Math.max(0, Math.min(100, Number(st.egress.remainingPct) || 0));
  if (els.storageStoredTotal) els.storageStoredTotal.textContent = formatBytes(Number(st.stored.used) || 0);
  if (els.storageStoredPct) els.storageStoredPct.textContent = t("quotaLeftShort", sRem.toFixed(1));
  if (els.storageEgressTotal) els.storageEgressTotal.textContent = formatBytes(Number(st.egress.used) || 0);
  if (els.storageEgressPct) els.storageEgressPct.textContent = t("quotaLeftShort", eRem.toFixed(1));
  if (els.storageOpsTotal) els.storageOpsTotal.textContent = formatQuotaCount(Number(st.ops?.used) || 0);

  renderStorageChartSvg(st);
  const tm = q.updatedAt ? formatTimeHM(new Date(q.updatedAt)) : "--:--";
  if (els.storageStatusNote) {
    els.storageStatusNote.textContent = t("storageStatusNormal", tm);
  }
}

function renderRtdbChartSvg(rt) {
  const svg = els.rtdbChartSvg;
  if (!svg) return;
  while (svg.firstChild) svg.removeChild(svg.firstChild);

  const svgEl = (tag, attrs = {}, textContent = null) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (textContent !== null) node.textContent = String(textContent);
    return node;
  };

  const left = 38;
  const right = 330;
  const top = 12;
  const bottom = 96;
  const plotW = right - left;
  const plotH = bottom - top;

  const DAILY_LIMIT_BYTES = 360 * 1024 * 1024;
  const egressLimit = Number(rt?.egress?.limit) || DAILY_LIMIT_BYTES;
  const egressUsed = Number(rt?.egress?.used) || 0;
  const seriesObj = rt?.series || {};
  const egressArr = Array.isArray(seriesObj.egressBytes) && seriesObj.egressBytes.length > 0
    ? seriesObj.egressBytes.map((n) => Math.max(0, Number(n) || 0))
    : [egressUsed];

  const peakVal = Math.max(egressUsed, ...egressArr);
  const yMax = Math.max(
    egressLimit,
    peakVal > egressLimit ? Math.ceil((peakVal * 1.1) / (64 * 1024 * 1024)) * (64 * 1024 * 1024) : egressLimit
  );

  const xOfHour = (h) => left + (Math.max(0, Math.min(23, h)) / 23) * plotW;
  const yOfVal = (v) => bottom - (Math.max(0, Math.min(yMax, Number(v) || 0)) / yMax) * plotH;

  svg.appendChild(svgEl("line", {
    x1: left, y1: bottom, x2: right, y2: bottom, stroke: "rgba(148,163,184,0.28)", "stroke-width": 1
  }));

  const topLabel = yMax === DAILY_LIMIT_BYTES ? "360 MB" : formatBytes(yMax);
  svg.appendChild(svgEl("text", {
    x: left - 5, y: top + 3, fill: "#8b949e", "font-size": 8.2, "text-anchor": "end", "font-family": "inherit"
  }, topLabel));
  svg.appendChild(svgEl("text", {
    x: left - 5, y: bottom + 3, fill: "#8b949e", "font-size": 8.2, "text-anchor": "end", "font-family": "inherit"
  }, "0"));

  const refY = yOfVal(egressLimit);
  svg.appendChild(svgEl("line", {
    x1: left, y1: refY.toFixed(1), x2: right, y2: refY.toFixed(1),
    stroke: "#38bdf8", "stroke-width": 1, "stroke-dasharray": "3 2.5", opacity: 0.85
  }));
  const bw = 34;
  const bh = 12;
  const bx = right - bw;
  const by = Math.max(2, Math.min(bottom - bh - 2, refY + 4));
  svg.appendChild(svgEl("rect", {
    x: bx, y: by.toFixed(1), width: bw, height: bh, rx: 3, fill: "#0284c7"
  }));
  svg.appendChild(svgEl("text", {
    x: bx + bw / 2, y: (by + 8.5).toFixed(1), fill: "#ffffff",
    "font-size": 7.2, "font-weight": 700, "text-anchor": "middle", "font-family": "inherit"
  }, "No-cost"));

  if (rt && rt.egress) {
    const pts = egressArr.map((v, i) => `${xOfHour(i).toFixed(1)},${yOfVal(v).toFixed(1)}`);
    if (pts.length === 1) {
      pts.push(`${xOfHour(0.4).toFixed(1)},${yOfVal(egressArr[0]).toFixed(1)}`);
    }
    svg.appendChild(svgEl("polyline", {
      points: pts.join(" "),
      fill: "none",
      stroke: "#38bdf8",
      "stroke-width": 2,
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));
    const lastIdx = egressArr.length - 1;
    const lx = xOfHour(lastIdx);
    const ly = yOfVal(egressArr[lastIdx]);
    svg.appendChild(svgEl("circle", { cx: lx.toFixed(1), cy: ly.toFixed(1), r: 2.8, fill: "#38bdf8" }));
  }

  const ticks = [
    { h: 1, label: "1 AM" },
    { h: 5, label: "5 AM" },
    { h: 9, label: "9 AM" },
    { h: 13, label: "1 PM" },
    { h: 17, label: "5 PM" },
    { h: 21, label: "9 PM" }
  ];
  for (const tk of ticks) {
    const tx = xOfHour(tk.h);
    svg.appendChild(svgEl("line", {
      x1: tx.toFixed(1), y1: bottom, x2: tx.toFixed(1), y2: bottom + 3, stroke: "#4b5563", "stroke-width": 1
    }));
    svg.appendChild(svgEl("text", {
      x: tx.toFixed(1), y: bottom + 13, fill: "#8b949e", "font-size": 8.2, "text-anchor": "middle", "font-family": "inherit"
    }, tk.label));
  }
}

function renderRtdbCard(statusOverride = "") {
  if (!els.rtdbCard) return;
  const q = state.quotaInfo;
  const todayKey = getPacificDayKey();
  const rt = q && q.dayKey === todayKey ? q.rtdb : null;

  if (els.rtdbPeriodLabel) {
    els.rtdbPeriodLabel.textContent = formatQuotaDayLabel(rt ? q.dayKey : todayKey);
  }

  if (!rt || !rt.egress || !rt.stored) {
    if (els.rtdbEgressTotal) els.rtdbEgressTotal.textContent = "—";
    if (els.rtdbEgressPct) els.rtdbEgressPct.textContent = "";
    if (els.rtdbStoredTotal) els.rtdbStoredTotal.textContent = "—";
    if (els.rtdbStoredPct) els.rtdbStoredPct.textContent = "";
    if (els.rtdbConnTotal) els.rtdbConnTotal.textContent = "—";
    renderRtdbChartSvg(null);
    if (els.rtdbStatusNote) {
      els.rtdbStatusNote.textContent = statusOverride === "loading"
        ? t("quotaLoading")
        : t("rtdbStatusUnavailable");
    }
    return;
  }

  const eRem = Math.max(0, Math.min(100, Number(rt.egress.remainingPct) || 0));
  const sRem = Math.max(0, Math.min(100, Number(rt.stored.remainingPct) || 0));
  if (els.rtdbEgressTotal) els.rtdbEgressTotal.textContent = formatBytes(Number(rt.egress.used) || 0);
  if (els.rtdbEgressPct) els.rtdbEgressPct.textContent = t("quotaLeftShort", eRem.toFixed(1));
  if (els.rtdbStoredTotal) els.rtdbStoredTotal.textContent = formatBytes(Number(rt.stored.used) || 0);
  if (els.rtdbStoredPct) els.rtdbStoredPct.textContent = t("quotaLeftShort", sRem.toFixed(1));
  if (els.rtdbConnTotal) {
    const connVal = Number(rt.connections?.used);
    els.rtdbConnTotal.textContent = Number.isFinite(connVal) ? formatQuotaCount(connVal) : "0";
  }

  renderRtdbChartSvg(rt);
  const tm = q.updatedAt ? formatTimeHM(new Date(q.updatedAt)) : "--:--";
  if (els.rtdbStatusNote) {
    els.rtdbStatusNote.textContent = t("rtdbStatusNormal", tm);
  }
}

function applyAutoEcoState(nextEcoActive, announce = false) {
  const next = Boolean(nextEcoActive);
  const prev = Boolean(state.autoEcoActive);
  state.autoEcoActive = next;
  if (prev === next) {
    renderQuotaCard();
    return;
  }

  if (next) {
    clearTypingActivity();
    stopPresenceHeartbeat();
    if (state.readCursorDebounceId) {
      clearTimeout(state.readCursorDebounceId);
      state.readCursorDebounceId = null;
    }
    if (state.roomId && !state.listenersPausedReason) {
      subscribeRoomMetadata(state.roomId);
    }
    if (announce && !state.camoMode) {
      showToast(t("quotaEcoActivatedToast"), false, 4500);
    }
  } else {
    if (state.roomId && !state.listenersPausedReason) {
      subscribeRoomMetadata(state.roomId);
      startPresenceHeartbeat(true);
      if (isFeatureActive("readReceipts")) {
        markVisiblePartnerMessagesRead();
      }
    }
    if (announce && !state.camoMode) {
      showToast(t("quotaEcoRestoredToast"), false, 4000);
    }
  }
  renderQuotaCard();
}

async function refreshFirebaseQuota(force = false) {
  const url = getWorkerQuotaUrl();
  if (!url || !auth || !auth.currentUser) {
    renderQuotaCard();
    return null;
  }
  if (state.quotaFetchInFlight) return state.quotaInfo;

  const todayKey = getPacificDayKey();
  // Auto-reset yesterday's Eco Mode immediately on Pacific day rollover before fetching
  if (state.quotaInfo && state.quotaInfo.dayKey && state.quotaInfo.dayKey !== todayKey) {
    state.quotaInfo = null;
    safeLocalSet(QUOTA_STATE_KEY, JSON.stringify({ dayKey: todayKey, ecoActive: false, updatedAt: 0 }));
    applyAutoEcoState(false, true);
  }

  const now = Date.now();
  const hasStorageField = Boolean(state.quotaInfo && state.quotaInfo.storage);
  if (!force && hasStorageField && state.lastQuotaFetchAtMs > 0 && (now - state.lastQuotaFetchAtMs) < QUOTA_POLL_INTERVAL_MS) {
    renderQuotaCard();
    return state.quotaInfo;
  }

  state.quotaFetchInFlight = true;
  if (els.quotaRefreshBtn) els.quotaRefreshBtn.disabled = true;
  if (els.rtdbRefreshBtn) els.rtdbRefreshBtn.disabled = true;
  if (els.storageRefreshBtn) els.storageRefreshBtn.disabled = true;
  if (!state.quotaInfo || state.quotaInfo.dayKey !== todayKey) {
    renderQuotaCard("loading");
  }

  try {
    const idToken = await auth.currentUser.getIdToken();
    const reqUrl = force ? `${url}?refresh=1` : url;
    const res = await fetch(reqUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${idToken}`
      }
    });
    const data = res ? await res.json().catch(() => null) : null;
    if (!res || !res.ok || !data || data.ok !== true || !data.reads || !data.writes) {
      const detail = data && data.error
        ? `HTTP ${res ? res.status : 0}: ${String(data.error).slice(0, 140)}`
        : (res ? `HTTP ${res.status}` : "Network error");
      renderQuotaCard("unavailable", detail);
      return null;
    }

    const rRem = Number(data.reads.remainingPct);
    const wRem = Number(data.writes.remainingPct);
    const minRem = Number.isFinite(Number(data.minRemainingPct))
      ? Number(data.minRemainingPct)
      : Math.min(rRem, wRem);
    const ecoActive = Boolean(data.ecoRecommended) || rRem < QUOTA_ECO_THRESHOLD_PCT || wRem < QUOTA_ECO_THRESHOLD_PCT;
    const snapshot = {
      dayKey: data.dayKey || todayKey,
      reads: data.reads,
      writes: data.writes,
      deletes: data.deletes || { used: 0, limit: 20000, usedPct: 0, remainingPct: 100 },
      rtdb: data.rtdb || null,
      storage: data.storage || null,
      series: data.series || null,
      minRemainingPct: minRem,
      ecoActive,
      updatedAt: Number(data.updatedAt) || Date.now()
    };

    state.quotaInfo = snapshot;
    state.lastQuotaFetchAtMs = Date.now();
    safeLocalSet(QUOTA_STATE_KEY, JSON.stringify(snapshot));
    applyAutoEcoState(ecoActive, true);
    return snapshot;
  } catch (err) {
    renderQuotaCard("unavailable", err && err.message ? String(err.message).slice(0, 120) : "Fetch failed");
    return null;
  } finally {
    state.quotaFetchInFlight = false;
    if (els.quotaRefreshBtn) els.quotaRefreshBtn.disabled = false;
    if (els.rtdbRefreshBtn) els.rtdbRefreshBtn.disabled = false;
    if (els.storageRefreshBtn) els.storageRefreshBtn.disabled = false;
  }
}

function startQuotaPolling() {
  stopQuotaPolling();
  state.quotaPollId = setInterval(() => {
    if (document.visibilityState === "visible" && navigator.onLine && state.user && state.sessionUnlocked) {
      refreshFirebaseQuota(false);
    }
  }, QUOTA_POLL_INTERVAL_MS);
}

function stopQuotaPolling() {
  if (state.quotaPollId) {
    clearInterval(state.quotaPollId);
    state.quotaPollId = null;
  }
}

loadCachedQuotaState();

async function handleCamoUnlockSubmit(e) {
  e.preventDefault();
  const entered = (els.camoUnlockInput ? els.camoUnlockInput.value : "").trim().toLowerCase();
  let ok = false;

  if (entered) {
    const authUrl = getWorkerAuthUrl();
    if (authUrl && auth && auth.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken();
        const res = await fetch(authUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`
          },
          body: JSON.stringify({ code: entered, mode: "verify" })
        });
        const data = res ? await res.json().catch(() => null) : null;
        if (res && res.ok && data && data.ok === true) ok = true;
      } catch {}
    }
    if (!ok) {
      const expected = getExpectedUsernameForUser(state.user);
      if (expected && entered === expected) ok = true;
    }
  }

  if (ok) {
    closeCamoUnlockModal();
    state.camoMode = false;
    safeLocalSet("ca_shader_view", "0");
    applyCamoMode();
    showToast(t("camoDisabled"));
    return;
  }

  if (els.camoUnlockInput) {
    els.camoUnlockInput.value = "";
    els.camoUnlockInput.focus();
  }
  if (els.camoUnlockError) {
    els.camoUnlockError.textContent = "ERR_INVALID_API_KEY (401): Workspace token verification failed.";
    els.camoUnlockError.classList.remove("hidden");
  }
}

function toggleCamoMode() {
  if (!state.camoMode) {
    // Normal chat -> Code Mode: instant 1-tap stealth entry (zero toast!)
    state.camoMode = true;
    safeLocalSet("ca_shader_view", "1");
    applyCamoMode();
  } else {
    // Code Mode -> Normal chat: require Username disguised as API Access Token
    openCamoUnlockModal();
  }
}

function updateSilentAlertUI() {
  const mySilent = Boolean(state.mySilentAlert);
  if (els.silentAlertBtn) {
    els.silentAlertBtn.classList.toggle("active-silent", mySilent);
    els.silentAlertBtn.setAttribute("aria-pressed", mySilent ? "true" : "false");
  }
  if (els.silentAlertBanner) {
    els.silentAlertBanner.classList.add("hidden");
    els.silentAlertBanner.classList.remove("partner-alert");
  }
  if (els.silentAlertOffBtn) {
    els.silentAlertOffBtn.classList.add("hidden");
  }
}

async function setMySilentAlert(enabled) {
  const nextVal = Boolean(enabled);
  state.mySilentAlert = nextVal;
  safeLocalSet("ca_mute_alerts", nextVal ? "1" : "0");
  updateSilentAlertUI();
  await syncSwPrefs();
  if (nextVal) {
    clearPendingNotificationsAndBadge();
    detachThisDevicePushFromCurrentUser(state.user, state.roomId).catch(() => {});
  } else {
    syncExistingPushSubscriptionToFirestore(true).catch(() => {});
  }
  showToast(t(nextVal ? "silentEnabledToast" : "silentDisabledToast"));
}

function markPickingMedia(active) {
  state.pickingMedia = Boolean(active);
  if (state.pickingMediaTimer) {
    clearTimeout(state.pickingMediaTimer);
    state.pickingMediaTimer = null;
  }
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: "CORAL_CHAT_MEDIA_PICK", active: state.pickingMedia }, window.location.origin);
  }
  if (state.pickingMedia) {
    state.pickingMediaTimer = setTimeout(() => {
      markPickingMedia(false);
    }, 60000);
  }
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && typeof I18N[state.lang][key] === "string") {
      el.textContent = I18N[state.lang][key];
    }
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key && typeof I18N[state.lang][key] === "string") {
      el.setAttribute("placeholder", I18N[state.lang][key]);
    }
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.textContent = state.lang === "th" ? "TH" : "EN";
  });

  // Update dynamic texts
  const submitLabel = els.authSubmitBtn && els.authSubmitBtn.querySelector(".btn-label");
  if (submitLabel) {
    submitLabel.textContent = t("btnDeleteConfirm");
  }
  if (!isFirebaseConfigured()) {
    els.configWarning.textContent = t("configMissing");
  }
  if (state.roomId) {
    updatePartnerHeader();
    updateSilentAlertUI();
    renderAllMessages();
  }
  if (els.profileModal && !els.profileModal.classList.contains("hidden")) {
    syncPushToggleState();
    renderActiveDevices();
    renderKeepGrid();
  }
  if (els.lightboxModal && !els.lightboxModal.classList.contains("hidden")) {
    renderCurrentLightboxSlide();
  }
  syncSyncModeUI();
  renderQuotaCard();
}

function toggleLanguage() {
  state.lang = state.lang === "th" ? "en" : "th";
  safeLocalSet("ca_ui_locale", state.lang);
  safeLocalSet("coral_atoll_lang_v1", state.lang);
  applyLanguage();
}

// ==================== QUICK ESCAPE & CLOSE ====================
function stopActiveAudio() {
  if (state.activeAudio) {
    try {
      state.activeAudio.pause();
      state.activeAudio.currentTime = 0;
    } catch {}
    if (state.activeAudioBtn) state.activeAudioBtn.textContent = "▶";
    if (state.activeAudioBarFill) state.activeAudioBarFill.style.width = "0%";
    state.activeAudio = null;
    state.activeAudioBtn = null;
    state.activeAudioMsgId = null;
    state.activeAudioBarFill = null;
    state.activeAudioTimeEl = null;
    state.activeAudioDur = 0;
  }
}

function closeAllPopovers() {
  // Read-time popover removed to streamline UI and save quota
}

function closeAllModals() {
  closeMessageContextMenu();
  els.profileModal.classList.add("hidden");
  if (els.searchModal) els.searchModal.classList.add("hidden");
  closeLightbox();
  els.confirmModal.classList.add("hidden");
  closeSleepGuardModal();
  if (els.camoUnlockModal) els.camoUnlockModal.classList.add("hidden");
  closeAllPopovers();
}

async function triggerQuickEscape() {
  if (state.isQuickEscaping) return;
  state.isQuickEscaping = true;
  cancelVoiceRecording();
  stopActiveAudio();
  closeAllModals();
  if (state.sessionUnlocked && state.user && isSessionValid()) {
    touchSessionAccess();
  }

  if (db && state.user && state.roomId) {
    const offlinePromise = state.presenceOfflinePromise || setPresenceOffline();
    if (offlinePromise) {
      await Promise.race([
        offlinePromise,
        new Promise((resolve) => setTimeout(resolve, 250))
      ]);
    }
  }

  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: "CORAL_CHAT_CLOSE" }, window.location.origin);
    setTimeout(() => { state.isQuickEscaping = false; }, 1000);
  } else {
    window.location.href = "../";
  }
}

function isEmptyEscapeTarget(target) {
  if (!target || !(target instanceof Element)) return false;
  const blockedSelector = [
    ".msg-bubble",
    ".msg-actions",
    ".msg-reactions",
    ".msg-meta",
    ".day-pill",
    ".typing-bubble",
    ".floating-new-btn",
    ".load-more-btn",
    ".floating-popover",
    ".msg-ctx-backdrop",
    ".modal-overlay",
    ".composer",
    ".context-bar",
    ".chat-header",
    ".empty-state button",
    "button",
    "a",
    "input",
    "textarea",
    "select",
    "label",
    "img",
    "audio",
    "video"
  ].join(",");
  return !target.closest(blockedSelector);
}

// ==================== IMAGE COMPRESSION & FIRESTORE INLINE MEDIA ====================
const FIRESTORE_INLINE_MAX_IMAGE_DIM = 1080;
const FIRESTORE_INLINE_MAX_IMAGE_BYTES = 380 * 1024;
const FIRESTORE_INLINE_MAX_AVATAR_DIM = 256;
const FIRESTORE_INLINE_MAX_AVATAR_BYTES = 60 * 1024;
const FIRESTORE_INLINE_MAX_MEDIA_BYTES = 550 * 1024;

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Read blob failed"));
    reader.readAsDataURL(blob);
  });
}

function compressImageFile(file, maxDim, maxBytes) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      let curW = width;
      let curH = height;
      let quality = 0.82;

      const drawCurrent = () => {
        canvas.width = Math.max(1, curW);
        canvas.height = Math.max(1, curH);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      drawCurrent();

      const tryEncode = () => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Compression failed"));
              return;
            }
            if (blob.size <= maxBytes) {
              blob._width = canvas.width;
              blob._height = canvas.height;
              resolve(blob);
              return;
            }
            if (quality > 0.36) {
              quality = Math.max(0.35, quality - 0.12);
              tryEncode();
              return;
            }
            if (Math.max(curW, curH) > 360) {
              curW = Math.round(curW * 0.78);
              curH = Math.round(curH * 0.78);
              quality = 0.72;
              drawCurrent();
              tryEncode();
              return;
            }
            blob._width = canvas.width;
            blob._height = canvas.height;
            resolve(blob);
          },
          "image/jpeg",
          quality
        );
      };
      tryEncode();
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error("Invalid image"));
    };
    img.src = objUrl;
  });
}

// ==================== AUTH FLOW (DECOY DELETE + FIXED USERNAME) ====================
function showDecoyError(message, isSystemError = false) {
  if (!els.authError) return;
  els.authError.textContent = message;
  els.authError.classList.toggle("app-error-box", isSystemError);
  els.authError.classList.remove("hidden");
}

function resetMyProfileState() {
  state.myProfile = { displayName: "", statusText: "", avatarUrl: "", avatarPath: "" };
}

function lockSessionToDecoy() {
  const prevUser = (auth && auth.currentUser) || state.user;
  const prevRoomId = state.roomId;
  setPresenceOffline();
  if (prevUser) {
    detachThisDevicePushFromCurrentUser(prevUser, prevRoomId).catch(() => {});
  }
  cleanupRoomListeners();
  closeAllModals();
  clearSessionAccess();
  state.sessionUnlocked = false;
  state.roomId = null;
  state.partnerUid = null;
  state.partnerProfile = null;
  resetMyProfileState();
  if (els.authDeleteInput) els.authDeleteInput.value = "";
  if (els.authError) els.authError.classList.add("hidden");
  showView("auth");
}

async function resolveRoomCodeForUser(user) {
  if (!user) return normalizeRoomCode(CHAT_SETTINGS.defaultRoomCode || "CORAL-FFAA01");
  const cached = getCachedJoinedRoom(user.uid);
  if (cached) return normalizeRoomCode(cached);
  try {
    const tokenRes = await user.getIdTokenResult();
    if (tokenRes && tokenRes.claims && tokenRes.claims.roomCode) {
      return normalizeRoomCode(tokenRes.claims.roomCode);
    }
  } catch {}
  try {
    if (db && user.uid) {
      const userSnap = await withTimeout(getDoc(doc(db, "users", user.uid)), 4000);
      if (userSnap && userSnap.exists() && userSnap.data().roomId) {
        return normalizeRoomCode(userSnap.data().roomId);
      }
    }
  } catch {}
  return normalizeRoomCode(CHAT_SETTINGS.defaultRoomCode || "CORAL-FFAA01");
}

async function autoJoinDefaultRoom(user) {
  const code = await resolveRoomCodeForUser(user);
  const roomRef = doc(db, "rooms", code);

  try {
    const snap = await getDoc(roomRef);
    if (!snap.exists()) {
      await setDoc(roomRef, {
        code,
        createdBy: user.uid,
        memberUids: [user.uid],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      const data = snap.data();
      const members = Array.isArray(data.memberUids) ? data.memberUids : [];
      if (!members.includes(user.uid)) {
        await updateDoc(roomRef, {
          memberUids: arrayUnion(user.uid),
          updatedAt: serverTimestamp()
        });
      }
    }
  } catch (err) {
    // กรณี Firestore rules ไม่อนุญาตให้อ่านห้องก่อนเข้าร่วม ให้ลองเข้าร่วมหรือสร้างห้องตรงๆ
    try {
      await updateDoc(roomRef, {
        memberUids: arrayUnion(user.uid),
        updatedAt: serverTimestamp()
      });
    } catch {
      await setDoc(roomRef, {
        code,
        createdBy: user.uid,
        memberUids: [user.uid],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  }

  await enterRoomById(code);
}

async function enterAuthenticatedUser(user) {
  if (state.user && state.user.uid !== user.uid) {
    cleanupRoomListeners();
    resetMyProfileState();
  }
  state.user = user;
  state.retriedAutoJoin = false;
  showView("chat");

  const expectedRoomCode = await resolveRoomCodeForUser(user);
  const fallbackName = user.displayName || (user.email || "Captain").split("@")[0];
  const cachedProf = getCachedMyProfile(user.uid);
  state.myProfile = {
    displayName: (cachedProf && cachedProf.displayName) || state.myProfile.displayName || fallbackName,
    statusText: (cachedProf && cachedProf.statusText) || state.myProfile.statusText || "",
    avatarUrl: (cachedProf && cachedProf.avatarUrl) || state.myProfile.avatarUrl || "",
    avatarPath: (cachedProf && cachedProf.avatarPath) || state.myProfile.avatarPath || ""
  };

  const PROFILE_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
  const refreshProfileInBackground = () => {
    if (cachedProf && typeof cachedProf.cachedAt === "number" && (Date.now() - cachedProf.cachedAt) < PROFILE_CACHE_TTL_MS) {
      return;
    }
    withTimeout(getDoc(doc(db, "users", user.uid)), 6000)
      .then((userSnap) => {
        if (!userSnap || !userSnap.exists() || !state.user || state.user.uid !== user.uid) return;
        const uData = userSnap.data() || {};
        state.myProfile = {
          displayName: uData.displayName || fallbackName,
          statusText: uData.statusText || "",
          avatarUrl: uData.avatarUrl || "",
          avatarPath: uData.avatarPath || ""
        };
        setCachedMyProfile(user.uid, state.myProfile);
      })
      .catch(() => {});
  };

  // Fast path: if this device already verified membership in expectedRoomCode, subscribe immediately
  // without blocking on server getDoc() calls (prevents hanging on "? / Waiting for partner to join").
  const cachedRoom = getCachedJoinedRoom(user.uid);
  if (cachedRoom && normalizeRoomCode(cachedRoom) === expectedRoomCode) {
    refreshProfileInBackground();
    try {
      await enterRoomById(cachedRoom, { skipUserDocWrite: true });
    } catch (err) {
      console.error("Fast-path enterRoomById error:", err);
    }
    return;
  }

  state.roomId = expectedRoomCode;

  try {
    let uData = {};
    try {
      const userSnap = await withTimeout(getDoc(doc(db, "users", user.uid)), 5000);
      uData = userSnap.exists() ? userSnap.data() : {};
    } catch {}

    state.myProfile = {
      displayName: uData.displayName || state.myProfile.displayName || fallbackName,
      statusText: uData.statusText || state.myProfile.statusText || "",
      avatarUrl: uData.avatarUrl || state.myProfile.avatarUrl || "",
      avatarPath: uData.avatarPath || state.myProfile.avatarPath || ""
    };
    setCachedMyProfile(user.uid, state.myProfile);

    if (uData.roomId && normalizeRoomCode(uData.roomId) === expectedRoomCode) {
      try {
        const rSnap = await withTimeout(getDoc(doc(db, "rooms", uData.roomId)), 5000);
        if (rSnap.exists() && Array.isArray(rSnap.data().memberUids) && rSnap.data().memberUids.includes(user.uid)) {
          setCachedJoinedRoom(user.uid, uData.roomId);
          await enterRoomById(uData.roomId, { skipUserDocWrite: true });
          return;
        }
      } catch {}
    }

    await withTimeout(autoJoinDefaultRoom(user), 8000);
    setCachedJoinedRoom(user.uid, expectedRoomCode);
  } catch (err) {
    console.error("Failed to enter chat room, falling back to direct subscribe:", err);
    // Even if initial getDoc/autoJoin timed out on flaky mobile network, subscribe immediately so local cache renders
    try {
      await enterRoomById(expectedRoomCode, { skipUserDocWrite: true });
    } catch (e2) {
      console.error("Fallback enterRoomById failed:", e2);
      showToast(err && err.message ? err.message : t("errGeneric"), true);
    }
  }
}

async function signInViaWorkerCode(secretCode) {
  const authUrl = getWorkerAuthUrl();
  if (!authUrl) return false;
  const res = await fetch(authUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: secretCode, mode: "login" })
  });
  if (!res.ok) return false;
  const data = await res.json().catch(() => null);
  if (!data || data.ok !== true || !data.token || !data.uid) return false;

  if (auth.currentUser && auth.currentUser.uid !== data.uid) {
    try {
      await Promise.race([
        Promise.allSettled([
          setPresenceOffline().catch(() => {}),
          detachThisDevicePushFromCurrentUser(auth.currentUser, state.roomId).catch(() => {})
        ]),
        new Promise((resolve) => setTimeout(resolve, 1500))
      ]);
    } catch {}
    cleanupRoomListeners();
    resetMyProfileState();
    state.roomId = null;
    state.partnerUid = null;
    state.partnerProfile = null;
    state.memberProfileSyncedSig = "";
    state.activeDevices = [];
    state.devicesLastFetchedAtMs = 0;
    state.keepItems = [];
    state.keepLoadedForUid = null;
    state.keepFilter = "media";
    state.keepSelectMode = false;
    state.keepSelectedIds.clear();
  }
  if (data.roomCode) {
    setCachedJoinedRoom(data.uid, normalizeRoomCode(data.roomCode));
  }
  state.sessionUnlocked = true;
  touchSessionAccess();
  if (auth.currentUser && auth.currentUser.uid === data.uid) {
    await enterAuthenticatedUser(auth.currentUser);
  } else {
    await signInWithCustomToken(auth, data.token);
  }
  return true;
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const raw = (els.authDeleteInput ? els.authDeleteInput.value : "").trim();
  const lower = raw.toLowerCase();
  const upper = raw.toUpperCase();
  const decoyWord = (CHAT_SETTINGS.decoyConfirmKeyword || "DELETE").toUpperCase();

  if (els.authError) els.authError.classList.add("hidden");

  // Check decoy code & DELETE keyword first so they never hit Worker /auth
  const decoyCode = String(CHAT_SETTINGS.decoyAccessCode || "0000").trim().toLowerCase();
  if (decoyCode && lower === decoyCode) {
    if (els.authDeleteInput) els.authDeleteInput.value = "";
    if (els.decoyDiagStatus) els.decoyDiagStatus.classList.add("hidden");
    showView("decoy");
    return;
  }
  if (upper === decoyWord) {
    setBtnLoading(els.authSubmitBtn, true);
    await new Promise((resolve) => setTimeout(resolve, 750));
    setBtnLoading(els.authSubmitBtn, false);
    if (els.authDeleteInput) els.authDeleteInput.value = "";
    showDecoyError(t("errDecoyAppError"), true);
    return;
  }

  // Authenticate secret code strictly via Cloudflare Worker (Custom Token) — no passwords in client config
  const authUrl = getWorkerAuthUrl();
  if (lower && auth && authUrl) {
    setBtnLoading(els.authSubmitBtn, true);
    try {
      const signedIn = await signInViaWorkerCode(lower);
      if (signedIn) {
        if (els.authDeleteInput) els.authDeleteInput.value = "";
        return;
      }
    } catch {
      state.sessionUnlocked = false;
      clearSessionAccess();
    } finally {
      setBtnLoading(els.authSubmitBtn, false);
    }
  }

  // กรณีกรอกคำอื่นหรือไม่กรอก -> แจ้งให้พิมพ์คำว่า DELETE ให้ถูกต้อง
  showDecoyError(t("errDeleteRequired"), false);
}

async function handleLogout() {
  clearSessionAccess();
  state.sessionUnlocked = false;
  closeAllModals();
  if (els.authDeleteInput) els.authDeleteInput.value = "";
  if (els.authError) els.authError.classList.add("hidden");
  showView("auth");

  const logoutUser = (auth && auth.currentUser) || state.user;
  const logoutRoomId = state.roomId;
  const offlinePromise = setPresenceOffline().catch(() => {});
  const detachPushPromise = detachThisDevicePushFromCurrentUser(logoutUser, logoutRoomId).catch(() => {});
  const removeDevicePromise = removeCurrentDeviceFromUserDoc(logoutUser).catch(() => {});

  cleanupRoomListeners();
  state.roomId = null;
  state.partnerUid = null;
  state.partnerProfile = null;
  state.memberProfileSyncedSig = "";
  state.activeDevices = [];
  state.devicesLastFetchedAtMs = 0;
  state.keepItems = [];
  state.keepLoadedForUid = null;
  state.keepFilter = "media";
  state.keepSelectMode = false;
  state.keepSelectedIds.clear();

  try {
    await Promise.race([
      Promise.allSettled([offlinePromise, detachPushPromise, removeDevicePromise]),
      new Promise((resolve) => setTimeout(resolve, 1500))
    ]);
  } catch {}

  clearCachedJoinedRoom();
  try { localStorage.removeItem(MY_PROFILE_CACHE_KEY); } catch {}
  try { localStorage.removeItem(MEMBER_PROF_SYNC_KEY); } catch {}
  if (auth) {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Sign out error:", err);
    }
  }
}

// ==================== ACTIVE DEVICES & PERSISTENT MEMBER SYNC ====================
const MEMBER_PROF_SYNC_KEY = "ca_member_prof_sig_v1";

function detectCurrentDeviceInfo() {
  const ua = (navigator.userAgent || "").toString();
  const isStandalone = Boolean(
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true
  );

  let os = "Device";
  let platform = "desktop";
  if (/iPhone/i.test(ua)) {
    os = "iPhone";
    platform = "mobile";
  } else if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) {
    os = "iPad";
    platform = "mobile";
  } else if (/Android/i.test(ua)) {
    os = "Android";
    platform = "mobile";
  } else if (/Windows/i.test(ua)) {
    os = "Windows";
    platform = "desktop";
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    os = "macOS";
    platform = "desktop";
  } else if (/Linux/i.test(ua)) {
    os = "Linux";
    platform = "desktop";
  }

  let browser = "Browser";
  if (/EdgA?|EdgiOS/i.test(ua)) browser = "Edge";
  else if (/CriOS|Chrome/i.test(ua)) browser = "Chrome";
  else if (/FxiOS|Firefox/i.test(ua)) browser = "Firefox";
  else if (/Safari/i.test(ua)) browser = "Safari";

  const label = isStandalone ? `${os} · ${browser} PWA` : `${os} · ${browser}`;
  return { label, platform };
}

async function removeCurrentDeviceFromUserDoc(targetUser = null) {
  const user = targetUser || state.user || (auth && auth.currentUser);
  if (!db || !user || !user.uid) return;
  const deviceId = getOrCreateDeviceId();
  try {
    await setDoc(doc(db, "users", user.uid), {
      devices: { [deviceId]: deleteField() },
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch {}
}

// ==================== ROOM PAIRING (2-PERSON LOCK) ====================
async function enterRoomById(roomId, opts = {}) {
  const roomChanged = state.roomId !== roomId;
  state.roomId = roomId;
  if (state.user && state.user.uid) {
    setCachedJoinedRoom(state.user.uid, roomId);
  }
  state.presenceOfflineSent = false;
  state.presenceOfflinePromise = null;
  touchSessionAccess();

  showView("chat");
  if (document.visibilityState === "visible") {
    clearPendingNotificationsAndBadge();
  }
  claimActiveTab();
  if (roomChanged || !state.unsubMessages) {
    subscribeRoom(roomId);
  } else if (!state.unsubRtdb) {
    subscribeRtdbRoom(roomId);
  }
  state.lastPresenceTouchMs = Date.now();
  startPresenceHeartbeat(false);

  const writes = [];
  // Firestore members/{uid}: persistent profile fields ONLY (no presence/typing!), synced only when changed
  const profSig = `${state.user.uid}|${roomId}|${state.myProfile.displayName || ""}|${state.myProfile.statusText || ""}|${state.myProfile.avatarUrl || ""}`;
  if (safeLocalGet(MEMBER_PROF_SYNC_KEY, "") !== profSig) {
    writes.push(
      setDoc(doc(db, "rooms", roomId, "members", state.user.uid), {
        uid: state.user.uid,
        displayName: state.myProfile.displayName,
        statusText: state.myProfile.statusText || "",
        avatarUrl: state.myProfile.avatarUrl || "",
        avatarPath: state.myProfile.avatarPath || ""
      }, { merge: true }).then(() => {
        state.memberProfileSyncedSig = profSig;
        safeLocalSet(MEMBER_PROF_SYNC_KEY, profSig);
      })
    );
  }

  // Record this device in users/{uid}.devices[deviceId] on room enter (merged; zero background writes)
  const deviceId = getOrCreateDeviceId();
  const devInfo = detectCurrentDeviceInfo();
  const userDocPatch = {
    devices: {
      [deviceId]: {
        label: devInfo.label,
        platform: devInfo.platform,
        lastActiveAt: serverTimestamp()
      }
    },
    updatedAt: serverTimestamp()
  };
  if (!opts.skipUserDocWrite) {
    userDocPatch.roomId = roomId;
  }
  writes.push(setDoc(doc(db, "users", state.user.uid), userDocPatch, { merge: true }));

  await Promise.allSettled(writes);
  syncExistingPushSubscriptionToFirestore(false);
  refreshFirebaseQuota(false);
  startQuotaPolling();
}

// ==================== RTDB PRESENCE & TYPING (/rt/{roomId}/{uid}) ====================
async function updateMyMemberFields(fields) {
  if (!db || !state.user || !state.roomId) return;
  try {
    await setDoc(doc(db, "rooms", state.roomId, "members", state.user.uid), fields, { merge: true });
  } catch {}
}

function getMyRtdbRef(roomId = state.roomId, uid = state.user?.uid) {
  if (!rtdb || !roomId || !uid) return null;
  return rtdbRef(rtdb, `rt/${roomId}/${uid}`);
}

function armRtdbDisconnectAndOnline(roomId = state.roomId, uid = state.user?.uid) {
  const myRef = getMyRtdbRef(roomId, uid);
  if (!myRef) return Promise.resolve();
  try {
    rtdbOnDisconnect(myRef).update({
      online: false,
      presence: "offline",
      typing: false,
      lastSeen: rtdbServerTimestamp()
    }).catch(() => {});
  } catch {}
  return rtdbUpdate(myRef, {
    online: true,
    presence: "chat",
    typing: false,
    lastSeen: rtdbServerTimestamp()
  }).catch(() => {});
}

function cleanupRtdbListeners() {
  try { if (state.unsubRtdb) state.unsubRtdb(); } catch {}
  try { if (state.unsubRtdbConn) state.unsubRtdbConn(); } catch {}
  state.unsubRtdb = null;
  state.unsubRtdbConn = null;
  state.partnerRtdb = null;
}

function subscribeRtdbRoom(roomId) {
  cleanupRtdbListeners();
  if (!rtdb || !roomId || !state.user) return;
  const uid = state.user.uid;
  const roomRtdbRef = rtdbRef(rtdb, `rt/${roomId}`);
  state.unsubRtdb = rtdbOnValue(roomRtdbRef, (snap) => {
    const val = snap && typeof snap.val === "function" ? snap.val() : null;
    let foundPartnerRt = null;
    let partnerReadMs = 0;
    let myReadMs = 0;

    if (val && typeof val === "object") {
      // 1) Room meta (/rt/{roomId}/meta) for stream watchdog
      const meta = val.meta && typeof val.meta === "object" ? val.meta : null;
      if (meta) {
        const metaLastMsgMs = toTimestampMs(meta.lastMessageAt);
        if (metaLastMsgMs > state.lastRoomMetaMessageMs) {
          state.lastRoomMetaMessageMs = metaLastMsgMs;
        }
        if (
          state.initialScrollDone &&
          state.lastRoomMetaMessageMs > state.lastLiveNewestServerMs + 1500
        ) {
          scheduleMessageStreamWatchdog();
        }
      }

      // 2) Per-member nodes (/rt/{roomId}/{uid}) — skip 'meta'
      for (const [k, entry] of Object.entries(val)) {
        if (k === "meta" || !entry || typeof entry !== "object") continue;
        if (k === uid) {
          const rMs = toTimestampMs(entry.readAt);
          if (rMs > myReadMs) myReadMs = rMs;
        } else {
          foundPartnerRt = { uid: k, ...entry };
          const pMs = toTimestampMs(entry.readAt);
          if (pMs > partnerReadMs) partnerReadMs = pMs;
        }
      }
    }

    state.partnerRtdb = foundPartnerRt;
    updatePartnerHeader();

    let readChanged = false;
    if (myReadMs > state.myReadCursorMs) {
      state.myReadCursorMs = myReadMs;
      readChanged = true;
    }
    if (partnerReadMs > state.partnerReadCursorMs) {
      state.partnerReadCursorMs = partnerReadMs;
      state.partnerReadCursorTs = partnerReadMs;
      readChanged = true;
    }
    if (readChanged && state.liveMessages.length > 0) {
      renderAllMessages();
    }
  }, () => {});

  // Re-arm onDisconnect whenever RTDB connection (re)connects
  const connRef = rtdbRef(rtdb, ".info/connected");
  state.unsubRtdbConn = rtdbOnValue(connRef, (snap) => {
    if (snap && snap.val() === true && state.roomId === roomId && state.user && state.user.uid === uid) {
      if (document.visibilityState === "visible" && !state.presenceOfflineSent) {
        armRtdbDisconnectAndOnline(roomId, uid);
      }
    }
  }, () => {});
}

async function setPresenceOnline() {
  state.presenceOfflineSent = false;
  state.presenceOfflinePromise = null;
  state.lastPresenceTouchMs = Date.now();
  await armRtdbDisconnectAndOnline();
}

// Presence touch on RTDB ONLY (0 Firestore writes!)
function touchMyPresenceIfStale(minIntervalMs = 90000) {
  if (!rtdb || !state.user || !state.roomId || document.visibilityState !== "visible" || !navigator.onLine) return;
  const now = Date.now();
  if (now - (state.lastPresenceTouchMs || 0) < minIntervalMs) return;
  state.lastPresenceTouchMs = now;
  state.presenceOfflineSent = false;
  state.presenceOfflinePromise = null;
  const myRef = getMyRtdbRef();
  if (!myRef) return;
  rtdbUpdate(myRef, {
    online: true,
    presence: "chat",
    lastSeen: rtdbServerTimestamp()
  }).catch(() => {});
}

function setPresenceOffline() {
  if (!rtdb || !state.user || !state.roomId) return Promise.resolve();
  if (state.presenceOfflineSent) return state.presenceOfflinePromise;
  state.presenceOfflineSent = true;
  const myRef = getMyRtdbRef();
  if (!myRef) return Promise.resolve();
  state.presenceOfflinePromise = rtdbUpdate(myRef, {
    online: false,
    presence: "offline",
    typing: false,
    lastSeen: rtdbServerTimestamp()
  }).catch(() => {});
  return state.presenceOfflinePromise;
}

function startPresenceHeartbeat(skipInitialWrite = false) {
  stopPresenceHeartbeat();
  if (!skipInitialWrite) setPresenceOnline();
  state.presenceTickId = setInterval(() => {
    updatePartnerHeader();
  }, 20000);
}

function stopPresenceHeartbeat() {
  if (state.heartbeatId) clearInterval(state.heartbeatId);
  if (state.presenceTickId) clearInterval(state.presenceTickId);
  state.heartbeatId = null;
  state.presenceTickId = null;
}

function notifyTypingActivity() {
  if (!isFeatureActive("typing") || !state.roomId || !state.user) return;
  const myRef = getMyRtdbRef();
  const now = Date.now();
  if (!state.isTypingSent || (now - state.lastTypingPingAt) > 5000) {
    state.isTypingSent = true;
    state.lastTypingPingAt = now;
    if (myRef) {
      rtdbUpdate(myRef, {
        online: true,
        presence: "chat",
        typing: true,
        typingUpdatedAt: rtdbServerTimestamp(),
        lastSeen: rtdbServerTimestamp()
      }).catch(() => {});
    }
    if (isFeatureActive("readReceipts")) {
      markVisiblePartnerMessagesRead({ forceVisible: true });
    }
  }
  if (state.typingTimerId) clearTimeout(state.typingTimerId);
  state.typingTimerId = setTimeout(() => {
    clearTypingActivity();
  }, CHAT_SETTINGS.typingTimeoutMs);
}

function clearTypingActivity() {
  if (state.typingTimerId) clearTimeout(state.typingTimerId);
  state.typingTimerId = null;
  state.lastTypingPingAt = 0;
  if (state.isTypingSent) {
    state.isTypingSent = false;
    const myRef = getMyRtdbRef();
    if (myRef) {
      rtdbUpdate(myRef, {
        typing: false,
        typingUpdatedAt: rtdbServerTimestamp()
      }).catch(() => {});
    }
  }
}

function getPartnerEffectivePresence() {
  const rt = state.partnerRtdb;
  const p = state.partnerProfile;
  if (rt && typeof rt === "object") {
    return {
      online: Boolean(rt.online),
      presence: rt.presence || (rt.online ? "chat" : "offline"),
      lastSeenMs: toTimestampMs(rt.lastSeen),
      typing: Boolean(rt.typing),
      typingUpdatedMs: toTimestampMs(rt.typingUpdatedAt)
    };
  }
  if (p && typeof p === "object") {
    return {
      online: Boolean(p.online),
      presence: p.presence || (p.online ? "chat" : "offline"),
      lastSeenMs: toTimestampMs(p.lastSeen),
      typing: Boolean(p.typing),
      typingUpdatedMs: toTimestampMs(p.typingUpdatedAt)
    };
  }
  return { online: false, presence: "offline", lastSeenMs: 0, typing: false, typingUpdatedMs: 0 };
}

function formatRelativeLastSeen(lastSeenDate) {
  if (!lastSeenDate) return t("offline");
  const diffSec = Math.max(0, Math.floor((Date.now() - lastSeenDate.getTime()) / 1000));
  if (diffSec < 90) return t("lastSeenJustNow");
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return t("lastSeenMins", mins);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs < 24) return t("lastSeenHrs", hrs, remMins);
  const days = Math.floor(hrs / 24);
  return t("lastSeenDays", days);
}

function updatePartnerHeader() {
  const p = state.partnerProfile;
  if (!p) {
    els.partnerName.textContent = t("waitingPartner");
    els.partnerSub.textContent = state.roomId ? state.roomId : "";
    els.partnerSub.classList.remove("typing-text");
    els.partnerStatusDot.className = "status-dot offline";
    els.partnerAvatar.classList.add("hidden");
    els.partnerAvatarFallback.classList.remove("hidden");
    els.partnerAvatarFallback.textContent = "?";
    els.typingIndicator.classList.add("hidden");
    return;
  }

  const name = p.displayName || "Partner";
  els.partnerName.textContent = name;
  if (p.avatarUrl && isSafeUrl(p.avatarUrl)) {
    els.partnerAvatar.src = p.avatarUrl;
    els.partnerAvatar.classList.remove("hidden");
    els.partnerAvatarFallback.classList.add("hidden");
  } else {
    els.partnerAvatar.classList.add("hidden");
    els.partnerAvatarFallback.classList.remove("hidden");
    els.partnerAvatarFallback.textContent = name.charAt(0).toUpperCase();
  }

  const eff = getPartnerEffectivePresence();
  const lastSeenDate = eff.lastSeenMs > 0 ? new Date(eff.lastSeenMs) : null;
  const ageMs = eff.lastSeenMs > 0 ? Date.now() - eff.lastSeenMs : Infinity;
  // RTDB onDisconnect flips offline automatically; allow fresh online state directly from RTDB
  const isFresh = Boolean(state.partnerRtdb && eff.online) || (ageMs <= CHAT_SETTINGS.offlineThresholdMs);
  const rawPresence = eff.presence || (eff.online ? "chat" : "offline");
  const mode = isFresh ? rawPresence : "offline";
  const isInChat = mode === "chat";
  const isInGame = mode === "game";

  const isTyping = isInChat && eff.typing && (!eff.typingUpdatedMs || Date.now() - eff.typingUpdatedMs < 7500);

  const wasTypingHidden = els.typingIndicator.classList.contains("hidden");
  const wasNearBot = isNearBottom() || performance.now() <= state.initialScrollUntilMs;

  els.partnerStatusDot.className = `status-dot ${isInChat ? "online" : (isInGame ? "game" : "offline")}`;
  els.typingIndicator.classList.toggle("hidden", !isTyping);

  if (isTyping && wasTypingHidden && wasNearBot) {
    scrollToBottom();
  }

  if (isTyping) {
    els.partnerSub.textContent = t("typing");
    els.partnerSub.classList.add("typing-text");
  } else if (isInChat) {
    els.partnerSub.classList.remove("typing-text");
    els.partnerSub.textContent = p.statusText ? `${t("online")} • ${p.statusText}` : t("online");
  } else if (isInGame) {
    els.partnerSub.classList.remove("typing-text");
    els.partnerSub.textContent = p.statusText ? `${t("inGame")} • ${p.statusText}` : t("inGame");
  } else {
    els.partnerSub.classList.remove("typing-text");
    els.partnerSub.textContent = lastSeenDate ? formatRelativeLastSeen(lastSeenDate) : t("offline");
  }
}

// ==================== IDLE AUTO-PAUSE (24H) & SINGLE ACTIVE TAB ====================
const IDLE_AUTO_PAUSE_MS = 5 * 60 * 1000;   // 5 minutes of no interaction
const HIDDEN_AUTO_PAUSE_MS = 90 * 1000;     // 90 seconds while hidden
const TAB_INSTANCE_ID = `chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
let activeTabChannel = null;

function initSingleActiveTabChannel() {
  if (activeTabChannel || typeof BroadcastChannel === "undefined") return;
  try {
    activeTabChannel = new BroadcastChannel("coral_active_tab");
    activeTabChannel.addEventListener("message", (ev) => {
      const msg = ev && ev.data;
      if (!msg || msg.type !== "CLAIM_ACTIVE" || msg.tabId === TAB_INSTANCE_ID) return;
      if (msg.scope === "chat") {
        pauseFirestoreListeners("other_tab");
      }
    });
  } catch {}
}

function claimActiveTab() {
  initSingleActiveTabChannel();
  if (activeTabChannel) {
    try {
      activeTabChannel.postMessage({ type: "CLAIM_ACTIVE", tabId: TAB_INSTANCE_ID, scope: "chat", at: Date.now() });
    } catch {}
  }
}

function clearHiddenAutoPauseTimer() {
  if (state.hiddenAutoPauseTimerId) {
    clearTimeout(state.hiddenAutoPauseTimerId);
    state.hiddenAutoPauseTimerId = null;
  }
}

function scheduleHiddenAutoPause() {
  clearHiddenAutoPauseTimer();
  if (!isIdleAutoPauseEnabled() || !state.roomId || !state.user) return;
  state.hiddenAutoPauseTimerId = setTimeout(() => {
    state.hiddenAutoPauseTimerId = null;
    if (document.visibilityState !== "visible" && isIdleAutoPauseEnabled() && state.roomId) {
      pauseFirestoreListeners("hidden");
    }
  }, HIDDEN_AUTO_PAUSE_MS);
}

function pauseFirestoreListeners(reason = "idle") {
  if (!state.roomId) return;
  try { if (state.unsubRoom) state.unsubRoom(); } catch {}
  try { if (state.unsubMembers) state.unsubMembers(); } catch {}
  try { if (state.unsubMessages) state.unsubMessages(); } catch {}
  state.unsubRoom = null;
  state.unsubMembers = null;
  state.unsubMessages = null;
  clearStreamTimers();
  state.listenersPausedReason = reason;
}

function resumeFirestoreListenersIfPaused() {
  if (!state.listenersPausedReason || !state.roomId || !state.user || !state.sessionUnlocked) return;
  const targetRoomId = state.roomId;
  state.listenersPausedReason = null;
  claimActiveTab();
  subscribeRoomMetadata(targetRoomId);
  subscribeMembersStream(targetRoomId);
  subscribeMessagesStream(targetRoomId, { preserveHistory: true });
  if (!state.unsubRtdb) {
    subscribeRtdbRoom(targetRoomId);
  }
}

function startIdleAutoPauseLoop() {
  if (state.idleAutoPauseCheckId) clearInterval(state.idleAutoPauseCheckId);
  state.idleAutoPauseCheckId = setInterval(() => {
    if (!state.roomId || !state.user || !state.sessionUnlocked) return;
    if (!isIdleAutoPauseEnabled()) {
      if (state.listenersPausedReason === "idle") resumeFirestoreListenersIfPaused();
      return;
    }
    if (state.listenersPausedReason) return;
    if (document.visibilityState === "visible" && (Date.now() - state.lastUserActivityMs) >= IDLE_AUTO_PAUSE_MS) {
      pauseFirestoreListeners("idle");
    }
  }, 15000);
}

// ==================== REALTIME SUBSCRIPTIONS & PAGINATION ====================
const STREAM_WATCHDOG_DELAY_MS = 3500;
const STREAM_RECOVERY_COOLDOWN_MS = 20000;
const READ_CURSOR_DEBOUNCE_MS = 300;
const READ_CURSOR_RETRY_DELAY_MS = 2000;

function clearReadCursorTimers() {
  if (state.readCursorDebounceId) {
    clearTimeout(state.readCursorDebounceId);
    state.readCursorDebounceId = null;
  }
  if (state.readCursorRetryId) {
    clearTimeout(state.readCursorRetryId);
    state.readCursorRetryId = null;
  }
}

function clearStreamTimers() {
  if (state.msgReconnectTimerId) {
    clearTimeout(state.msgReconnectTimerId);
    state.msgReconnectTimerId = null;
  }
  if (state.membersReconnectTimerId) {
    clearTimeout(state.membersReconnectTimerId);
    state.membersReconnectTimerId = null;
  }
  if (state.streamWatchdogTimerId) {
    clearTimeout(state.streamWatchdogTimerId);
    state.streamWatchdogTimerId = null;
  }
}

function cleanupRoomListeners() {
  try { if (state.unsubRoom) state.unsubRoom(); } catch {}
  try { if (state.unsubMembers) state.unsubMembers(); } catch {}
  try { if (state.unsubMessages) state.unsubMessages(); } catch {}
  state.unsubRoom = null;
  state.unsubMembers = null;
  state.unsubMessages = null;
  state.listenersPausedReason = null;
  cleanupRtdbListeners();
  clearHiddenAutoPauseTimer();
  clearStreamTimers();
  clearReadCursorTimers();
  stopPresenceHeartbeat();
  stopQuotaPolling();
  clearTypingActivity();
  setDesktopTabUnreadDot(false);
  state.myMemberData = null;
  state.liveMessages = [];
  state.olderMessages = [];
  state.oldestCursor = null;
  state.hasMoreOlder = true;
  state.unreadNewCount = 0;
  state.lastRenderedLatestId = null;
  state.initialScrollDone = false;
  state.initialScrollUntilMs = 0;
  state.pinnedMessage = null;
  state.failedMessages = [];
  state.committedLocalTimes.clear();
  state.partnerReadCursorTs = null;
  state.partnerReadCursorMs = 0;
  state.myReadCursorMs = 0;
  state.lastReadMarkedMsgId = null;
  state.readCursorRetryCount = 0;
  state.readCursorPendingMsgId = null;
  state.readCursorPendingMsgMs = 0;
  state.msgReconnectAttempt = 0;
  state.lastRoomMetaMessageMs = 0;
  state.lastLiveNewestServerMs = 0;
  state.camoAutoFillPages = 0;
  // Wipe mounted chat DOM immediately so locking or switching accounts never flashes previous account messages
  if (els.messagesList) els.messagesList.replaceChildren();
  if (els.emptyState) els.emptyState.classList.add("hidden");
  if (els.loadMoreWrap) els.loadMoreWrap.classList.add("hidden");
  if (els.typingIndicator) els.typingIndicator.classList.add("hidden");
  if (els.newMsgBtn) els.newMsgBtn.classList.add("hidden");
  if (els.silentAlertBanner) els.silentAlertBanner.classList.add("hidden");
  if (els.partnerName) els.partnerName.textContent = "";
  if (els.partnerSub) {
    els.partnerSub.textContent = "";
    els.partnerSub.classList.remove("typing-text");
  }
  if (els.partnerAvatar) els.partnerAvatar.classList.add("hidden");
  if (els.partnerAvatarFallback) {
    els.partnerAvatarFallback.textContent = "?";
    els.partnerAvatarFallback.classList.remove("hidden");
  }
  if (els.partnerStatusDot) els.partnerStatusDot.className = "status-dot offline";
  renderPinnedBar();
}

function scheduleMessageStreamWatchdog() {
  if (!db || !state.roomId || !state.user || !navigator.onLine) return;
  if (state.streamWatchdogTimerId) return;
  const targetRoomId = state.roomId;
  state.streamWatchdogTimerId = setTimeout(() => {
    state.streamWatchdogTimerId = null;
    if (state.roomId !== targetRoomId || !navigator.onLine) return;
    if (state.lastRoomMetaMessageMs > state.lastLiveNewestServerMs + 1500) {
      recoverMessagesStream("watchdog");
    }
  }, STREAM_WATCHDOG_DELAY_MS);
}

async function recoverMessagesStream(reason = "watchdog") {
  if (!db || !state.roomId || !state.user || !navigator.onLine) return;
  if (state.streamRecoveryInFlight) return;
  const now = Date.now();
  if (state.unsubMessages && (now - (state.lastStreamRecoveryAtMs || 0)) < STREAM_RECOVERY_COOLDOWN_MS) {
    return;
  }
  const targetRoomId = state.roomId;
  state.streamRecoveryInFlight = true;
  state.lastStreamRecoveryAtMs = now;
  console.warn(`Recovering messages stream (${reason})...`);
  try {
    // Tear down any silently stalled Firestore Listen transport and force a fresh connection
    try { await withTimeout(disableNetwork(db), 2500); } catch {}
    try { await withTimeout(enableNetwork(db), 3000); } catch {}
    if (state.roomId !== targetRoomId || !state.user) return;
    subscribeRoomMetadata(targetRoomId);
    subscribeMembersStream(targetRoomId);
    subscribeMessagesStream(targetRoomId, { preserveHistory: true });
  } finally {
    state.streamRecoveryInFlight = false;
  }
}

async function checkRoomFreshnessOnResume(force = false) {
  if (!db || !state.roomId || !state.user || !navigator.onLine) return;
  const now = Date.now();
  if (!force && (now - (state.lastFreshnessCheckAtMs || 0)) < 10000) {
    return;
  }
  state.lastFreshnessCheckAtMs = now;
  const targetRoomId = state.roomId;
  if (!state.unsubMessages) {
    subscribeMessagesStream(targetRoomId, { preserveHistory: true });
    return;
  }
  if (!state.unsubMembers) {
    subscribeMembersStream(targetRoomId);
  }
  if (!state.unsubRtdb) {
    subscribeRtdbRoom(targetRoomId);
  }
  // Check lastMessageAt from RTDB /rt/{roomId}/meta (0 Firestore Reads!)
  if (rtdb) {
    try {
      const metaSnap = await withTimeout(rtdbGet(rtdbRef(rtdb, `rt/${targetRoomId}/meta`)), 4000);
      if (state.roomId !== targetRoomId) return;
      const metaVal = metaSnap && typeof metaSnap.val === "function" ? metaSnap.val() : null;
      const metaMs = toTimestampMs(metaVal && metaVal.lastMessageAt);
      if (metaMs > state.lastRoomMetaMessageMs) {
        state.lastRoomMetaMessageMs = metaMs;
      }
      if (metaMs > state.lastLiveNewestServerMs + 1000) {
        recoverMessagesStream("resume");
      }
      return;
    } catch {}
  }
}

function applyRoomMetadataSnapshot(data, includePin = true) {
  if (includePin) {
    state.pinnedMessage = data && data.pinnedMessage && data.pinnedMessage.id ? data.pinnedMessage : null;
    renderPinnedBar();
  }

  const metaLastMsgMs = toTimestampMs(data && data.lastMessageAt);
  if (metaLastMsgMs > state.lastRoomMetaMessageMs) {
    state.lastRoomMetaMessageMs = metaLastMsgMs;
  }
  if (
    state.initialScrollDone &&
    state.lastRoomMetaMessageMs > state.lastLiveNewestServerMs + 1500
  ) {
    scheduleMessageStreamWatchdog();
  }

  // Fallback for legacy Firestore readCursor so older messages retain ✓✓ Read status
  const rc = data && data.readCursor && typeof data.readCursor === "object" ? data.readCursor : {};
  const myUid = state.user ? state.user.uid : null;
  const prevMyMs = state.myReadCursorMs;
  const nextMyMs = myUid ? toTimestampMs(rc[myUid]) : 0;
  if (nextMyMs > state.myReadCursorMs) state.myReadCursorMs = nextMyMs;

  let nextPartnerTs = null;
  let nextPartnerMs = 0;
  for (const [uid, ts] of Object.entries(rc)) {
    if (uid !== myUid) {
      const ms = toTimestampMs(ts);
      if (ms > nextPartnerMs) {
        nextPartnerMs = ms;
        nextPartnerTs = ts;
      }
    }
  }
  let changed = state.myReadCursorMs !== prevMyMs;
  if (nextPartnerMs > state.partnerReadCursorMs) {
    state.partnerReadCursorTs = nextPartnerTs;
    state.partnerReadCursorMs = nextPartnerMs;
    changed = true;
  }
  if (changed && state.liveMessages.length > 0) {
    renderAllMessages();
  }
}

function subscribeRoomMetadata(roomId) {
  if (state.unsubRoom) {
    state.unsubRoom();
    state.unsubRoom = null;
  }
  if (!db || !roomId) return;
  const roomRef = doc(db, "rooms", roomId);

  // readCursor & lastMessageAt now live on RTDB; only keep a live Firestore listener on rooms/{roomId} in Full mode
  if (getEffectiveSyncMode() === "full") {
    state.unsubRoom = onSnapshot(roomRef, (roomSnap) => {
      const data = roomSnap.exists() ? roomSnap.data() : null;
      applyRoomMetadataSnapshot(data, true);
    }, () => {});
  } else {
    getDoc(roomRef).then((roomSnap) => {
      if (state.roomId !== roomId) return;
      const data = roomSnap.exists() ? roomSnap.data() : null;
      applyRoomMetadataSnapshot(data, true);
    }).catch(() => {});
  }
}

function subscribeMembersStream(roomId) {
  if (state.unsubMembers) {
    try { state.unsubMembers(); } catch {}
    state.unsubMembers = null;
  }
  if (state.membersReconnectTimerId) {
    clearTimeout(state.membersReconnectTimerId);
    state.membersReconnectTimerId = null;
  }
  if (!db || !roomId || !state.user) return;

  const membersCol = collection(db, "rooms", roomId, "members");
  state.unsubMembers = onSnapshot(membersCol, (snap) => {
    let foundPartner = null;
    let foundMe = null;
    snap.forEach((docSnap) => {
      if (docSnap.id === state.user.uid) {
        const myData = docSnap.data();
        foundMe = myData || null;
      } else {
        foundPartner = { uid: docSnap.id, ...docSnap.data() };
      }
    });
    state.myMemberData = foundMe;
    state.partnerUid = foundPartner ? foundPartner.uid : null;
    state.partnerProfile = foundPartner;
    updatePartnerHeader();
    updateSilentAlertUI();
    syncExistingPushSubscriptionToFirestore(false);
    if (els.profileModal && !els.profileModal.classList.contains("hidden")) {
      syncPushToggleState();
    }
  }, (err) => {
    console.error("Members listener error:", err);
    state.unsubMembers = null;
    if (err && err.code === "permission-denied" && state.user && !state.retriedAutoJoin) {
      state.retriedAutoJoin = true;
      clearCachedJoinedRoom();
      autoJoinDefaultRoom(state.user).catch(() => {});
      return;
    }
    if (state.roomId === roomId) {
      state.membersReconnectTimerId = setTimeout(() => {
        state.membersReconnectTimerId = null;
        if (state.roomId === roomId && navigator.onLine) {
          subscribeMembersStream(roomId);
        }
      }, 4000);
    }
  });
}

function preserveEvictedLiveMessages(prevLive, nextLive) {
  if (!Array.isArray(prevLive) || prevLive.length === 0) return;
  const nextIds = new Set(nextLive.map((m) => m.id));
  let oldestNextServerMs = Infinity;
  for (const m of nextLive) {
    const ms = toTimestampMs(m.createdAt);
    if (ms > 0 && ms < oldestNextServerMs) oldestNextServerMs = ms;
  }
  if (!Number.isFinite(oldestNextServerMs)) return;

  const evicted = [];
  for (const prevMsg of prevLive) {
    if (nextIds.has(prevMsg.id)) continue;
    const prevMs = toTimestampMs(prevMsg.createdAt);
    // Only archive messages that genuinely rolled off the older edge of the live window
    if (prevMs > 0 && prevMs <= oldestNextServerMs) {
      evicted.push({ ...prevMsg, _pending: false, _fromCache: false });
    }
  }
  if (evicted.length === 0) return;

  const mergedById = new Map();
  for (const m of state.olderMessages) mergedById.set(m.id, m);
  for (const m of evicted) mergedById.set(m.id, m);
  state.olderMessages = Array.from(mergedById.values()).sort(
    (a, b) => toTimestampMs(a.createdAt) - toTimestampMs(b.createdAt)
  );
}

function subscribeMessagesStream(roomId, { preserveHistory = false } = {}) {
  if (state.unsubMessages) {
    try { state.unsubMessages(); } catch {}
    state.unsubMessages = null;
  }
  if (state.msgReconnectTimerId) {
    clearTimeout(state.msgReconnectTimerId);
    state.msgReconnectTimerId = null;
  }
  if (!db || !roomId || !state.user) return;

  const pageSize = getEffectivePageSize();
  const msgsRef = collection(db, "rooms", roomId, "messages");
  const liveQuery = query(msgsRef, orderBy("createdAt", "desc"), limit(pageSize));

  state.unsubMessages = onSnapshot(liveQuery, { includeMetadataChanges: true }, (snap) => {
    state.msgReconnectAttempt = 0;
    const wasNearBottom = isNearBottom() || performance.now() <= state.initialScrollUntilMs;
    const docs = snap.docs;
    const newestAsc = docs.map((d) => ({
      id: d.id,
      ...d.data(),
      _pending: Boolean(d.metadata && d.metadata.hasPendingWrites),
      _fromCache: Boolean(d.metadata && d.metadata.fromCache)
    })).reverse();

    let newestServerMs = state.lastLiveNewestServerMs;
    for (const m of newestAsc) {
      if (!m._pending && m.createdAt) {
        state.committedLocalTimes.delete(m.id);
      }
      const ms = toTimestampMs(m.createdAt);
      if (ms > newestServerMs) newestServerMs = ms;
    }
    state.lastLiveNewestServerMs = newestServerMs;
    if (state.streamWatchdogTimerId && state.lastLiveNewestServerMs >= state.lastRoomMetaMessageMs - 1000) {
      clearTimeout(state.streamWatchdogTimerId);
      state.streamWatchdogTimerId = null;
    }

    // Prevent mid-chat message gaps: keep messages that scroll out of the newest page window in state.olderMessages
    if (state.liveMessages.length > 0) {
      preserveEvictedLiveMessages(state.liveMessages, newestAsc);
    }

    const isInitialRealLoad = !preserveHistory && !state.initialScrollDone && (docs.length > 0 || !(snap.metadata && snap.metadata.fromCache));
    if (isInitialRealLoad) {
      state.oldestCursor = docs.length > 0 ? docs[docs.length - 1] : null;
      state.hasMoreOlder = docs.length >= pageSize;
    } else if (preserveHistory && !state.oldestCursor && docs.length > 0) {
      state.oldestCursor = docs[docs.length - 1];
      state.hasMoreOlder = docs.length >= pageSize;
    }

    const prevLatestId = state.lastRenderedLatestId;
    const newLatest = newestAsc.length > 0 ? newestAsc[newestAsc.length - 1] : null;

    state.liveMessages = newestAsc;
    renderAllMessages();

    if (isInitialRealLoad) {
      state.initialScrollDone = true;
      state.initialScrollUntilMs = performance.now() + 1200;
      scrollToBottom();
      setTimeout(scrollToBottom, 60);
      setTimeout(scrollToBottom, 220);
      if (state.camoMode) ensureCamoScrollable();
    } else if (!state.initialScrollDone) {
      state.initialScrollDone = true;
      scrollToBottom();
    } else if (newLatest && newLatest.id !== prevLatestId) {
      if (wasNearBottom || newLatest.senderId === state.user.uid || state.camoMode) {
        if (wasNearBottom || newLatest.senderId === state.user.uid) scrollToBottom();
        state.unreadNewCount = 0;
        els.newMsgBtn.classList.add("hidden");
      } else {
        state.unreadNewCount += 1;
        els.newMsgBadge.textContent = String(state.unreadNewCount);
        els.newMsgBadge.classList.remove("hidden");
        els.newMsgBtn.classList.remove("hidden");
      }
      if (
        !state.camoMode &&
        newLatest.senderId !== state.user.uid &&
        !newLatest.deleted &&
        !state.mySilentAlert
      ) {
        if (document.visibilityState === "visible") {
          playIncomingChime();
          triggerHaptic(18);
          triggerIncomingVisualFeedback(newLatest.id);
        } else if (!state.autoHideOnExit) {
          // User explicitly disabled auto-hide (e.g. desktop tab switch): play chime & show stealth tab dot
          playIncomingChime();
          setDesktopTabUnreadDot(true);
        }
      }
    }

    state.lastRenderedLatestId = newLatest ? newLatest.id : null;
    markVisiblePartnerMessagesRead();
  }, (err) => {
    console.error("Messages listener error:", err);
    state.unsubMessages = null;
    if (err && err.code === "permission-denied" && state.user && !state.retriedAutoJoin) {
      state.retriedAutoJoin = true;
      clearCachedJoinedRoom();
      autoJoinDefaultRoom(state.user).catch(() => {});
      return;
    }
    // Self-healing reconnect with exponential backoff so a single transient 5G error never leaves messages permanently frozen
    if (state.roomId === roomId) {
      const delayMs = Math.min(15000, 2500 * Math.pow(2, Math.min(state.msgReconnectAttempt, 3)));
      state.msgReconnectAttempt += 1;
      state.msgReconnectTimerId = setTimeout(() => {
        state.msgReconnectTimerId = null;
        if (state.roomId === roomId && navigator.onLine) {
          subscribeMessagesStream(roomId, { preserveHistory: true });
        }
      }, delayMs);
    }
  });
}

function subscribeRoom(roomId) {
  cleanupRoomListeners();

  // 0. Room metadata (readCursor + pinnedMessage + lastMessageAt watchdog)
  subscribeRoomMetadata(roomId);

  // 1. Members (persistent profile, pushSubscriptions, silentAlert)
  subscribeMembersStream(roomId);

  // 1b. RTDB ephemeral presence & typing (/rt/{roomId}/{uid} — 0 Firestore quota)
  subscribeRtdbRoom(roomId);

  // 2. Live newest page of messages (ordered by serverTimestamp)
  subscribeMessagesStream(roomId, { preserveHistory: false });
}

function findTopVisibleAnchorRow() {
  if (!els.timeline || !els.messagesList) return null;
  const tlRect = els.timeline.getBoundingClientRect();
  const children = els.messagesList.children;
  for (let i = 0; i < children.length; i++) {
    const el = children[i];
    if (!el.classList.contains("msg-row")) continue;
    const rect = el.getBoundingClientRect();
    if (rect.bottom > tlRect.top + 4) {
      return el;
    }
  }
  return els.messagesList.querySelector(".msg-row");
}

async function loadOlderMessages() {
  if (!db || !state.roomId || !state.oldestCursor || state.isLoadingOlder || !state.hasMoreOlder) return;
  state.isLoadingOlder = true;
  els.loadMoreBtn.disabled = true;
  els.loadMoreBtn.classList.add("is-loading");
  els.loadMoreBtn.textContent = t("loadingOlder");

  try {
    const pageSize = getEffectivePageSize();
    const msgsRef = collection(db, "rooms", state.roomId, "messages");
    const olderQuery = query(
      msgsRef,
      orderBy("createdAt", "desc"),
      startAfter(state.oldestCursor),
      limit(pageSize)
    );
    const snap = await getDocs(olderQuery);
    const docs = snap.docs;
    if (docs.length === 0) {
      state.hasMoreOlder = false;
      els.loadMoreWrap.classList.add("hidden");
    } else {
      // Measure visual anchor right before DOM insertion so scroll stays locked to the exact message the user is reading
      const anchorEl = findTopVisibleAnchorRow();
      const anchorTopBefore = anchorEl ? anchorEl.getBoundingClientRect().top : 0;
      const prevScrollHeight = els.timeline.scrollHeight;
      const prevScrollTop = els.timeline.scrollTop;

      state.oldestCursor = docs[docs.length - 1];
      state.hasMoreOlder = docs.length >= pageSize;
      const batchAsc = docs.map((d) => ({ id: d.id, ...d.data(), _pending: false, _fromCache: false })).reverse();
      const merged = new Map();
      for (const m of batchAsc) merged.set(m.id, m);
      for (const m of state.olderMessages) merged.set(m.id, m);
      state.olderMessages = Array.from(merged.values()).sort(
        (a, b) => toTimestampMs(a.createdAt) - toTimestampMs(b.createdAt)
      );

      // Incremental DOM update: existing rows stay mounted (zero flicker)
      renderAllMessages();

      if (anchorEl && anchorEl.isConnected) {
        const delta = anchorEl.getBoundingClientRect().top - anchorTopBefore;
        if (Math.abs(delta) > 0.5) {
          els.timeline.scrollTop += delta;
        }
      } else {
        const newScrollHeight = els.timeline.scrollHeight;
        els.timeline.scrollTop = newScrollHeight - prevScrollHeight + prevScrollTop;
      }

      if (state.camoMode) ensureCamoScrollable();
    }
  } catch (err) {
    showToast(err.message || t("errGeneric"), true);
  } finally {
    state.isLoadingOlder = false;
    state.lastOlderLoadEndMs = Date.now();
    els.loadMoreBtn.disabled = false;
    els.loadMoreBtn.classList.remove("is-loading");
    els.loadMoreBtn.textContent = t("loadOlder");
    els.loadMoreWrap.classList.toggle("hidden", !state.hasMoreOlder);
  }
}

function getCombinedMessages() {
  const byId = new Map();
  for (const m of state.olderMessages) byId.set(m.id, m);
  for (const m of state.liveMessages) byId.set(m.id, m);
  const all = Array.from(byId.values());
  all.sort((a, b) => {
    const aMs = toTimestampMs(a.createdAt) || (state.committedLocalTimes.get(a.id)?.getTime() || Number.MAX_SAFE_INTEGER);
    const bMs = toTimestampMs(b.createdAt) || (state.committedLocalTimes.get(b.id)?.getTime() || Number.MAX_SAFE_INTEGER);
    return aMs - bMs;
  });
  return all;
}

// ==================== READ RECEIPTS (DEBOUNCED ROOM CURSOR + LOCAL READ) ====================
function recordLocalReadTimestamp(roomId, uid, msgMs) {
  if (!roomId || !uid || !msgMs || msgMs <= 0) return false;
  const key = `ca_local_read_${roomId}_${uid}`;
  const prev = Number(safeLocalGet(key, "0")) || 0;
  if (msgMs > prev) {
    safeLocalSet(key, String(msgMs));
    return true;
  }
  return false;
}

async function flushReadCursorWrite() {
  if (!rtdb || !state.roomId || !state.user || !isFeatureActive("readReceipts")) return;
  const targetRoomId = state.roomId;
  const uid = state.user.uid;
  const pendingMsgId = state.readCursorPendingMsgId;
  const pendingMsgMs = state.readCursorPendingMsgMs;
  if (!pendingMsgId) return;
  if (pendingMsgMs > 0 && state.myReadCursorMs >= pendingMsgMs) {
    state.lastReadMarkedMsgId = pendingMsgId;
    state.readCursorPendingMsgId = null;
    state.readCursorPendingMsgMs = 0;
    state.readCursorRetryCount = 0;
    return;
  }

  state.lastReadMarkedMsgId = pendingMsgId;
  try {
    await rtdbUpdate(rtdbRef(rtdb, `rt/${targetRoomId}/${uid}`), {
      readAt: rtdbServerTimestamp()
    });
    if (state.roomId !== targetRoomId) return;
    if (pendingMsgMs > state.myReadCursorMs) {
      state.myReadCursorMs = pendingMsgMs;
    }
    state.readCursorPendingMsgId = null;
    state.readCursorPendingMsgMs = 0;
    state.readCursorRetryCount = 0;
  } catch {
    if (state.roomId !== targetRoomId) return;
    state.lastReadMarkedMsgId = null;
    // Automatic single retry after 2s in case of transient 5G drop
    if (state.readCursorRetryCount < 1 && !state.readCursorRetryId) {
      state.readCursorRetryCount += 1;
      state.readCursorRetryId = setTimeout(() => {
        state.readCursorRetryId = null;
        flushReadCursorWrite();
      }, READ_CURSOR_RETRY_DELAY_MS);
    }
  }
}

function markVisiblePartnerMessagesRead(opts = {}) {
  const forceVisible = Boolean(opts && opts.forceVisible);
  const immediate = Boolean(opts && opts.immediate);
  if (!db || !state.roomId || !state.user) return;
  if (!forceVisible && document.visibilityState !== "visible") return;
  clearPendingNotificationsAndBadge();

  const uid = state.user.uid;
  const recent = state.liveMessages;
  let newestPartnerMsg = null;

  for (let i = 0; i < recent.length; i++) {
    const m = recent[i];
    if (m.senderId !== uid && !m.deleted && !m._pending) {
      newestPartnerMsg = m;
    }
  }
  if (!newestPartnerMsg) return;

  const msgMs = toTimestampMs(newestPartnerMsg.createdAt);
  // Always record local read timestamp (independent of readReceipts & Eco Mode) so game unread badge clears locally
  const localReadAdvanced = recordLocalReadTimestamp(state.roomId, uid, msgMs);
  if (localReadAdvanced) {
    touchMyPresenceIfStale();
  }

  if (!isFeatureActive("readReceipts")) return;

  const alreadyReadByCursor = msgMs > 0 && state.myReadCursorMs >= msgMs;
  if (alreadyReadByCursor || state.lastReadMarkedMsgId === newestPartnerMsg.id) return;

  state.readCursorPendingMsgId = newestPartnerMsg.id;
  state.readCursorPendingMsgMs = msgMs;
  state.readCursorRetryCount = 0;

  if (state.readCursorDebounceId) {
    clearTimeout(state.readCursorDebounceId);
    state.readCursorDebounceId = null;
  }

  if (immediate) {
    flushReadCursorWrite();
  } else {
    // Coalesce burst messages into 1 single rooms/{roomId}.readCursor write (saves 50-90% quota)
    state.readCursorDebounceId = setTimeout(() => {
      state.readCursorDebounceId = null;
      flushReadCursorWrite();
    }, READ_CURSOR_DEBOUNCE_MS);
  }
}

// ==================== SCROLL HELPERS ====================
function isNearBottom() {
  const el = els.timeline;
  return el.scrollHeight - el.scrollTop - el.clientHeight < 120;
}

function scrollToBottom() {
  requestAnimationFrame(() => {
    els.timeline.scrollTop = els.timeline.scrollHeight;
  });
}

// ==================== CAMO STEALTH CODE GENERATOR & DRAG-TO-EDGE PEEK ====================
const CAMO_IDLE_TEXT = "0 errors • watching src/engine";

function hashStr32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function setCamoTerminalText(text, active = false) {
  if (!els.camoTerminalOutput || !els.camoTerminalBar) return;
  els.camoTerminalOutput.textContent = text || CAMO_IDLE_TEXT;
  els.camoTerminalBar.classList.toggle("peeking", Boolean(active));
}

function buildCamoPeekText(msg, isMe) {
  if (!msg) return CAMO_IDLE_TEXT;
  if (msg.deleted) return "void";
  const prefix = isMe ? "tx" : "rx";
  let body = "";
  if (msg.type === "image") {
    body = msg.text ? `[ph] ${msg.text}` : "[ph]";
  } else if (msg.type === "video") {
    body = msg.text ? `[vid] ${msg.text}` : "[vid]";
  } else if (msg.type === "file") {
    body = msg.text ? `[file:${msg.fileName || "bin"}] ${msg.text}` : `[file:${msg.fileName || "bin"}]`;
  } else if (msg.type === "audio") {
    body = `[aud ${formatMMSS(msg.audioDuration || 0)}]`;
  } else {
    body = msg.text || "";
  }
  if (msg.replyTo && msg.replyTo.snippet) {
    return `${prefix} ↩ ${(msg.replyTo.snippet || "").slice(0, 18)} | ${body}`;
  }
  return `${prefix}: ${body}`;
}

function makeTok(cls, text) {
  const s = document.createElement("span");
  s.className = cls;
  s.textContent = text;
  return s;
}

function buildCamoCodeLine(msg, isMe) {
  const wrap = document.createElement("span");
  wrap.className = "camo-code-line";

  if (msg.deleted) {
    wrap.appendChild(makeTok("cc", "  // free(ptr_0x00);"));
    return wrap;
  }

  const h = hashStr32(String(msg.id || msg.text || "0"));
  const hex2 = ((h & 0xff) | 0x10).toString(16);
  const hex4 = (((h >>> 8) & 0xfff) | 0x100).toString(16);
  const fVal = (((h >>> 4) % 95) / 100 + 0.05).toFixed(2);
  const idx = h % 5;

  if (msg.type === "image" && msg.mediaUrl && isSafeUrl(msg.mediaUrl)) {
    const phBtn = document.createElement("button");
    phBtn.type = "button";
    phBtn.className = "camo-ph-btn";
    phBtn.textContent = "[ph]";
    phBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openChatMediaLightbox(msg);
    });

    if (isMe) {
      wrap.append(
        makeTok("ck", "  await "),
        makeTok("cf", "uploadTex"),
        makeTok("cp", `("0x${hex2}", `),
        phBtn,
        makeTok("cp", `, ${fVal});`)
      );
    } else {
      wrap.append(
        makeTok("ck", "  const "),
        makeTok("cv", `tex_${hex2}`),
        makeTok("cp", " = "),
        makeTok("cf", "loadAsset"),
        makeTok("cp", "("),
        phBtn,
        makeTok("cp", `, 0x${hex4});`)
      );
    }
    return wrap;
  }

  if (msg.type === "video") {
    wrap.append(
      makeTok("ck", isMe ? "  await " : "  const "),
      makeTok("cf", isMe ? "streamVid" : "readVid"),
      makeTok("cp", "("),
      makeTok("cm", "[vid]"),
      makeTok("cp", `, 0x${hex4});`)
    );
    return wrap;
  }

  if (msg.type === "file") {
    wrap.append(
      makeTok("ck", isMe ? "  await " : "  const "),
      makeTok("cf", isMe ? "writeBlob" : "readBlob"),
      makeTok("cp", "("),
      makeTok("cm", "[file]"),
      makeTok("cp", `, 0x${hex4});`)
    );
    return wrap;
  }

  if (msg.type === "audio") {
    wrap.append(
      makeTok("ck", isMe ? "  await " : "  const "),
      makeTok("cf", isMe ? "mixPcm" : "decodePcm"),
      makeTok("cp", "("),
      makeTok("cm", "[aud]"),
      makeTok("cp", `, ${fVal});`)
    );
    return wrap;
  }

  // Regular text message -> 100% English TypeScript/WebGL code (zero chat text visible!)
  if (isMe) {
    if (idx === 0) {
      wrap.append(makeTok("ck", "  await "), makeTok("cf", "syncFrame"), makeTok("cp", `(tx_${hex2}, `), makeTok("cn", `0x${hex4}`), makeTok("cp", ");"));
    } else if (idx === 1) {
      wrap.append(makeTok("ck", "  return "), makeTok("cf", "clampVec"), makeTok("cp", `(pos, `), makeTok("cn", fVal), makeTok("cp", `);`));
    } else if (idx === 2) {
      wrap.append(makeTok("cv", "  cache"), makeTok("cp", "."), makeTok("cf", "write"), makeTok("cp", `("k_${hex2}", `), makeTok("cn", `0x${hex4}`), makeTok("cp", ");"));
    } else if (idx === 3) {
      wrap.append(makeTok("cv", "  self"), makeTok("cp", "."), makeTok("cf", "dispatch"), makeTok("cp", `(0x${hex2}, `), makeTok("cn", fVal), makeTok("cp", ");"));
    } else {
      wrap.append(makeTok("ck", "  await "), makeTok("cv", "gl"), makeTok("cp", "."), makeTok("cf", "flush"), makeTok("cp", `(buf_${hex2}, `), makeTok("cn", "true"), makeTok("cp", ");"));
    }
  } else {
    if (idx === 0) {
      wrap.append(makeTok("ck", "  const "), makeTok("cv", `rx_${hex2}`), makeTok("cp", " = "), makeTok("cf", "parseBuf"), makeTok("cp", "("), makeTok("cn", `0x${hex4}`), makeTok("cp", ");"));
    } else if (idx === 1) {
      wrap.append(makeTok("cv", "  gl"), makeTok("cp", "."), makeTok("cf", "uniform1f"), makeTok("cp", "(uWave, "), makeTok("cn", fVal), makeTok("cp", ");"));
    } else if (idx === 2) {
      wrap.append(makeTok("ck", "  let "), makeTok("cv", `n_${hex2}`), makeTok("cp", " = "), makeTok("cf", "sampleReef"), makeTok("cp", "(dt, "), makeTok("cn", fVal), makeTok("cp", ");"));
    } else if (idx === 3) {
      wrap.append(makeTok("ck", "  if "), makeTok("cp", "(depth > "), makeTok("cn", fVal), makeTok("cp", ") "), makeTok("cf", "bindMesh"), makeTok("cp", `(0x${hex2});`));
    } else {
      wrap.append(makeTok("ck", "  const "), makeTok("cv", `v_${hex2}`), makeTok("cp", " = "), makeTok("cf", "decodeVec"), makeTok("cp", `(p0, 0x${hex4});`));
    }
  }
  return wrap;
}

function attachCamoDragPeek(row, msg, isMe) {
  let startX = 0;
  let startY = 0;
  let active = false;
  let peeking = false;

  const stopPeek = () => {
    if (peeking) {
      row.classList.remove("camo-peeking");
      setCamoTerminalText(CAMO_IDLE_TEXT, false);
    }
    active = false;
    peeking = false;
  };

  row.addEventListener("pointerdown", (e) => {
    if (!state.camoMode) return;
    if (e.button && e.button !== 0) return;
    if (e.target.closest(".camo-ph-btn")) return;
    startX = e.clientX;
    startY = e.clientY;
    active = true;
    peeking = false;
  });

  row.addEventListener("pointermove", (e) => {
    if (!active || !state.camoMode) return;
    const dx = Math.abs(e.clientX - startX);
    const dy = Math.abs(e.clientY - startY);
    if (!peeking) {
      if (dy > 16 && dy > dx) {
        active = false;
        return;
      }
      if (dx >= 20 && dx > dy * 1.1) {
        peeking = true;
        row.classList.add("camo-peeking");
        setCamoTerminalText(buildCamoPeekText(msg, isMe), true);
      }
    }
  });

  row.addEventListener("pointerup", stopPeek);
  row.addEventListener("pointercancel", stopPeek);
  row.addEventListener("pointerleave", stopPeek);
}

// ==================== RENDER MESSAGES (100% XSS-SAFE INCREMENTAL DOM) ====================
function getMessageRenderSig(msg, serverDate) {
  const isMe = msg.senderId === state.user.uid;
  const serverMs = serverDate ? serverDate.getTime() : 0;
  const committedDate = state.committedLocalTimes.get(msg.id) || null;
  const committedMs = committedDate ? committedDate.getTime() : 0;
  const isPending = !committedDate && (Boolean(msg._pending) || !serverDate);

  let readSig = "0";
  if (!msg.deleted) {
    if (isMe) {
      if (!isPending) {
        const hasLegacyReadBy = Boolean(
          msg.readBy && typeof msg.readBy === "object" &&
          Object.keys(msg.readBy).some((uid) => uid !== state.user.uid)
        );
        const isRead = hasLegacyReadBy || (serverMs > 0 && state.partnerReadCursorMs >= serverMs);
        readSig = isRead ? "r" : "s";
      } else {
        readSig = "p";
      }
    } else {
      const iHaveRead = Boolean(
        (msg.readBy && msg.readBy[state.user.uid]) ||
        (serverMs > 0 && state.myReadCursorMs >= serverMs)
      );
      readSig = iHaveRead ? "1" : "0";
    }
  }

  let reactSig = "";
  if (!msg.deleted && msg.reactions && typeof msg.reactions === "object") {
    const keys = Object.keys(msg.reactions).sort();
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const uids = msg.reactions[k];
      if (Array.isArray(uids) && uids.length > 0) {
        reactSig += `${k}:${uids.join(",")};`;
      }
    }
  }

  const replySig = msg.replyTo && msg.replyTo.id
    ? `${msg.replyTo.id}|${msg.replyTo.senderId || ""}|${msg.replyTo.snippet || ""}|${state.partnerProfile?.displayName || ""}`
    : "";

  return [
    state.lang,
    msg.id,
    msg.senderId || "",
    msg.type || "text",
    msg.deleted ? "1" : "0",
    msg.edited ? "1" : "0",
    msg.text || "",
    msg.mediaUrl ? String(msg.mediaUrl.length) : "0",
    msg.mediaWidth || 0,
    msg.mediaHeight || 0,
    msg.fileName || "",
    msg.fileSize || 0,
    msg.audioDuration || 0,
    serverMs,
    committedMs,
    readSig,
    reactSig,
    replySig
  ].join("\x1f");
}

function renderAllMessages() {
  const messages = getCombinedMessages();
  const hasAny = messages.length > 0 || state.failedMessages.length > 0;
  els.emptyState.classList.toggle("hidden", hasAny);
  els.loadMoreWrap.classList.toggle("hidden", !state.hasMoreOlder || messages.length === 0);

  // Index currently mounted nodes so unchanged rows/images stay in the DOM untouched
  const existingByKey = new Map();
  const prevChildren = els.messagesList.children;
  for (let i = 0; i < prevChildren.length; i++) {
    const ch = prevChildren[i];
    if (ch.dataset && ch.dataset.nodeKey) {
      existingByKey.set(ch.dataset.nodeKey, ch);
    }
  }

  const desiredNodes = [];
  let lastDayKey = null;

  for (const msg of messages) {
    // Strictly use Firestore serverTimestamp() for day grouping
    const serverDate = msg.createdAt && typeof msg.createdAt.toDate === "function" ? msg.createdAt.toDate() : null;
    if (serverDate) {
      const dayKey = formatDayKey(serverDate);
      if (dayKey !== lastDayKey) {
        lastDayKey = dayKey;
        const sepKey = `day:${dayKey}`;
        const sepSig = `${dayKey}|${state.lang}`;
        const existingSep = existingByKey.get(sepKey);
        if (existingSep && existingSep.dataset.renderSig === sepSig) {
          desiredNodes.push(existingSep);
        } else {
          const sep = document.createElement("div");
          sep.className = "day-separator";
          sep.dataset.nodeKey = sepKey;
          sep.dataset.renderSig = sepSig;
          const pill = document.createElement("span");
          pill.className = "day-pill";
          pill.textContent = formatDayLabel(serverDate, state.lang);
          sep.appendChild(pill);
          desiredNodes.push(sep);
        }
      }
    }

    const msgKey = `msg:${msg.id}`;
    const msgSig = getMessageRenderSig(msg, serverDate);
    const existingRow = existingByKey.get(msgKey);
    const keepPlayingAudio = Boolean(existingRow && state.activeAudioMsgId === msg.id && !msg.deleted);
    if (existingRow && (existingRow.dataset.renderSig === msgSig || keepPlayingAudio)) {
      desiredNodes.push(existingRow);
    } else {
      const row = buildMessageRow(msg, serverDate);
      row.dataset.nodeKey = msgKey;
      row.dataset.renderSig = msgSig;
      desiredNodes.push(row);
    }
  }

  for (const fm of state.failedMessages) {
    const failKey = `fail:${fm.tempId}`;
    const failSig = `${fm.text || ""}|${state.lang}`;
    const existingFail = existingByKey.get(failKey);
    if (existingFail && existingFail.dataset.renderSig === failSig) {
      desiredNodes.push(existingFail);
    } else {
      const row = buildFailedMessageRow(fm);
      row.dataset.nodeKey = failKey;
      row.dataset.renderSig = failSig;
      desiredNodes.push(row);
    }
  }

  // 1) Remove any stale or replaced DOM nodes (match by exact Element identity so updated rows never duplicate)
  const desiredNodeSet = new Set(desiredNodes);
  for (let i = els.messagesList.children.length - 1; i >= 0; i--) {
    const ch = els.messagesList.children[i];
    if (!desiredNodeSet.has(ch)) {
      ch.remove();
    }
  }

  // 2) Minimally patch positions/insertions in-place (zero mutation for already-in-place nodes)
  for (let i = 0; i < desiredNodes.length; i++) {
    const target = desiredNodes[i];
    const current = els.messagesList.children[i];
    if (current !== target) {
      els.messagesList.insertBefore(target, current || null);
    }
  }
}

function buildFailedMessageRow(fm) {
  const row = document.createElement("div");
  row.className = "msg-row me";

  const wrap = document.createElement("div");
  wrap.className = "msg-wrap";

  const bubbleLine = document.createElement("div");
  bubbleLine.className = "msg-bubble-line";

  const meta = document.createElement("div");
  meta.className = "msg-meta tabular";
  const retryBtn = document.createElement("button");
  retryBtn.type = "button";
  retryBtn.className = "retry-btn";
  retryBtn.textContent = t("sendFailedRetry");
  retryBtn.addEventListener("click", () => retryFailedMessage(fm.tempId));
  meta.appendChild(retryBtn);

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble failed";
  bubble.textContent = fm.text || "";
  bubble.addEventListener("click", () => retryFailedMessage(fm.tempId));

  bubbleLine.append(meta, bubble);
  wrap.appendChild(bubbleLine);
  row.appendChild(wrap);
  return row;
}

function buildMessageRow(msg, serverDate) {
  const isMe = msg.senderId === state.user.uid;
  const row = document.createElement("div");
  row.className = `msg-row ${isMe ? "me" : "other"}`;
  row.dataset.msgId = msg.id;

  const wrap = document.createElement("div");
  wrap.className = "msg-wrap";

  const bubble = document.createElement("div");
  bubble.className = `msg-bubble${msg.deleted ? " unsent" : ""}`;
  const realContent = document.createElement("span");
  realContent.className = "msg-real-content";
  bubble.appendChild(realContent);

  const msgCreatedMs = serverDate ? serverDate.getTime() : 0;
  const iHaveRead = Boolean(
    (msg.readBy && msg.readBy[state.user.uid]) ||
    (msgCreatedMs > 0 && state.myReadCursorMs >= msgCreatedMs)
  );
  if (!isMe && !msg.deleted && !iHaveRead) {
    row.classList.add("camo-unread");
  }

  if (msg.deleted) {
    realContent.textContent = t("unsentText");
  } else {
    // Reply Quote Box
    if (msg.replyTo && msg.replyTo.id) {
      const qBtn = document.createElement("button");
      qBtn.type = "button";
      qBtn.className = "reply-quote";
      qBtn.addEventListener("click", () => jumpToMessage(msg.replyTo.id));

      const qSender = document.createElement("span");
      qSender.className = "reply-quote-sender";
      qSender.textContent = getReplySenderDisplayName(msg.replyTo.senderId, msg.replyTo.senderName);
      const qText = document.createElement("span");
      qText.className = "reply-quote-text";
      qText.textContent = msg.replyTo.snippet || "";

      qBtn.append(qSender, qText);
      realContent.appendChild(qBtn);
    }

    // Content by type
    if (msg.type === "image" && msg.mediaUrl && isSafeUrl(msg.mediaUrl)) {
      const imgBtn = document.createElement("button");
      imgBtn.type = "button";
      imgBtn.className = "msg-image-btn";
      imgBtn.addEventListener("click", () => openChatMediaLightbox(msg));

      const img = document.createElement("img");
      img.className = "msg-image";
      img.src = msg.mediaUrl;
      img.alt = msg.fileName || "Photo";
      img.decoding = "async";
      if (msg.mediaWidth > 0 && msg.mediaHeight > 0) {
        img.width = msg.mediaWidth;
        img.height = msg.mediaHeight;
        img.style.aspectRatio = `${msg.mediaWidth} / ${msg.mediaHeight}`;
      }
      img.addEventListener("load", () => {
        if (performance.now() <= state.initialScrollUntilMs || isNearBottom()) {
          scrollToBottom();
        }
      });
      imgBtn.appendChild(img);
      realContent.appendChild(imgBtn);

      if (msg.text) {
        const cap = document.createElement("div");
        cap.className = "msg-caption";
        cap.textContent = msg.text;
        realContent.appendChild(cap);
      }
    } else if (msg.type === "file" && msg.mediaUrl && isSafeUrl(msg.mediaUrl)) {
      const card = document.createElement("div");
      card.className = "file-card";

      const iconBox = document.createElement("div");
      iconBox.className = "file-icon-box";
      iconBox.textContent = "📄";

      const info = document.createElement("div");
      info.className = "file-info";
      const fname = document.createElement("div");
      fname.className = "file-name";
      fname.textContent = msg.fileName || "file";
      const fsize = document.createElement("div");
      fsize.className = "file-size tabular";
      fsize.textContent = formatBytes(msg.fileSize);
      info.append(fname, fsize);

      const dl = document.createElement("a");
      dl.className = "file-dl-link";
      dl.href = msg.mediaUrl;
      dl.target = "_blank";
      dl.rel = "noopener noreferrer";
      dl.setAttribute("download", msg.fileName || "download");
      dl.setAttribute("aria-label", t("btnDownload"));
      dl.textContent = "⬇";

      card.append(iconBox, info, dl);
      realContent.appendChild(card);

      if (msg.text) {
        const cap = document.createElement("div");
        cap.className = "msg-caption";
        cap.textContent = msg.text;
        realContent.appendChild(cap);
      }
    } else if (msg.type === "video" && msg.mediaUrl && isSafeUrl(msg.mediaUrl)) {
      const vid = document.createElement("video");
      vid.className = "msg-video";
      vid.src = msg.mediaUrl;
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = "metadata";
      realContent.appendChild(vid);

      if (msg.text) {
        const cap = document.createElement("div");
        cap.className = "msg-caption";
        cap.textContent = msg.text;
        realContent.appendChild(cap);
      }
    } else if (msg.type === "audio" && msg.mediaUrl && isSafeUrl(msg.mediaUrl)) {
      realContent.appendChild(buildVoicePlayer(msg.mediaUrl, msg.audioDuration, msg.id));
    } else {
      const textSpan = document.createElement("span");
      textSpan.textContent = msg.text || "";
      realContent.appendChild(textSpan);
      if (msg.edited) {
        const ed = document.createElement("span");
        ed.className = "msg-edited-tag";
        ed.textContent = t("editedTag");
        realContent.appendChild(ed);
      }
    }

    // Long-press (420ms) or right-click to open LINE-style emoji & action menu
    let lpTimer = null;
    let lpStartX = 0;
    let lpStartY = 0;

    const clearLp = () => {
      if (lpTimer) {
        clearTimeout(lpTimer);
        lpTimer = null;
      }
    };

    bubble.addEventListener("pointerdown", (e) => {
      if (state.camoMode) return;
      if (e.button && e.button !== 0) return;
      if (e.target.closest("a, .reply-quote, .voice-play-btn")) return;
      lpStartX = e.clientX;
      lpStartY = e.clientY;
      clearLp();
      lpTimer = setTimeout(() => {
        lpTimer = null;
        triggerHaptic(15);
        openMessageContextMenu(msg, bubble, isMe);
      }, 420);
    });

    bubble.addEventListener("pointermove", (e) => {
      if (!lpTimer) return;
      if (Math.abs(e.clientX - lpStartX) > 10 || Math.abs(e.clientY - lpStartY) > 10) {
        clearLp();
      }
    });
    bubble.addEventListener("pointerup", clearLp);
    bubble.addEventListener("pointercancel", clearLp);
    bubble.addEventListener("pointerleave", clearLp);
    bubble.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      clearLp();
      if (!state.camoMode) openMessageContextMenu(msg, bubble, isMe);
    });
  }

  // Stealth 100% English code representation (shown ONLY in camo-mode)
  bubble.appendChild(buildCamoCodeLine(msg, isMe));

  // Meta (Read Receipt on top + Time below for my messages; Time only for partner)
  const meta = document.createElement("div");
  meta.className = "msg-meta tabular";
  const committedDate = state.committedLocalTimes.get(msg.id) || null;
  const displayDate = serverDate || committedDate;
  const isPending = !committedDate && (Boolean(msg._pending) || !serverDate);

  if (isMe && !msg.deleted) {
    if (!isPending) {
      const hasLegacyReadBy = Boolean(
        msg.readBy && typeof msg.readBy === "object" &&
        Object.keys(msg.readBy).some((uid) => uid !== state.user.uid)
      );
      const isRead = hasLegacyReadBy || (msgCreatedMs > 0 && state.partnerReadCursorMs >= msgCreatedMs);

      const recLabel = document.createElement("span");
      recLabel.className = `receipt-label${isRead ? " read" : ""}`;
      recLabel.textContent = isRead ? t("read") : t("sent");
      meta.appendChild(recLabel);
    }
  }

  const timeEl = document.createElement("span");
  if (isPending && isMe && !msg.deleted) {
    timeEl.className = "meta-pending";
    timeEl.textContent = t("sending");
  } else {
    timeEl.textContent = displayDate ? formatTimeHM(displayDate) : t("sending");
  }
  meta.appendChild(timeEl);

  // LINE-style horizontal line: [meta][bubble] for me, [bubble][meta] for other
  const bubbleLine = document.createElement("div");
  bubbleLine.className = "msg-bubble-line";
  if (isMe) {
    bubbleLine.append(meta, bubble);
  } else {
    bubbleLine.append(bubble, meta);
  }
  wrap.appendChild(bubbleLine);

  // Swipe-to-Reply gesture (normal mode) + Drag-to-Edge Peek (camo mode)
  if (!msg.deleted) {
    attachSwipeToReply(row, wrap, msg, isMe);
  }
  attachCamoDragPeek(row, msg, isMe);

  // Reactions Bar (under bubble inside wrap)
  if (!msg.deleted && msg.reactions && typeof msg.reactions === "object") {
    const entries = Object.entries(msg.reactions).filter(([, uids]) => Array.isArray(uids) && uids.length > 0);
    if (entries.length > 0) {
      const rBar = document.createElement("div");
      rBar.className = "msg-reactions";
      for (const [emoji, uids] of entries) {
        const chip = document.createElement("button");
        chip.type = "button";
        const isMine = uids.includes(state.user.uid);
        chip.className = `reaction-chip${isMine ? " mine" : ""}`;
        chip.textContent = uids.length > 1 ? `${emoji} ${uids.length}` : emoji;
        chip.addEventListener("click", () => toggleReaction(msg.id, emoji));
        rBar.appendChild(chip);
      }
      wrap.appendChild(rBar);
    }
  }

  row.appendChild(wrap);
  return row;
}

let activeMsgCtxBackdrop = null;

function closeMessageContextMenu() {
  if (activeMsgCtxBackdrop) {
    activeMsgCtxBackdrop.remove();
    activeMsgCtxBackdrop = null;
  }
}

function openMessageContextMenu(msg, anchorEl, isMe) {
  closeMessageContextMenu();
  if (!msg || msg.deleted) return;

  const backdrop = document.createElement("div");
  backdrop.className = "msg-ctx-backdrop";
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeMessageContextMenu();
  });

  const menu = document.createElement("div");
  menu.className = "msg-ctx-menu";
  menu.addEventListener("click", (e) => e.stopPropagation());

  // 1) LINE-style Emoji Reaction Bar
  const emojiBar = document.createElement("div");
  emojiBar.className = "msg-ctx-emojis";
  const reactionsList = Array.isArray(CHAT_SETTINGS.reactions) && CHAT_SETTINGS.reactions.length
    ? CHAT_SETTINGS.reactions
    : ["👍", "❤️", "😂", "😮", "😢", "🔥"];

  for (const emoji of reactionsList) {
    const btn = document.createElement("button");
    btn.type = "button";
    const uids = msg.reactions && Array.isArray(msg.reactions[emoji]) ? msg.reactions[emoji] : [];
    const reacted = state.user && uids.includes(state.user.uid);
    btn.className = `msg-ctx-emoji-btn${reacted ? " active" : ""}`;
    btn.textContent = emoji;
    btn.setAttribute("aria-label", emoji);
    btn.addEventListener("click", () => {
      closeMessageContextMenu();
      toggleReaction(msg.id, emoji);
    });
    emojiBar.appendChild(btn);
  }
  menu.appendChild(emojiBar);

  // 2) 4-Column Action Grid (Keep, Reply, Copy, Pin, Edit, Unsend)
  const actCard = document.createElement("div");
  actCard.className = "msg-ctx-actions";

  const CTX_ICONS = {
    keep: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    reply: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
    edit: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>'
  };

  const addAct = (svgHtml, label, onClick, isDanger = false) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `msg-ctx-action-btn${isDanger ? " danger" : ""}`;
    b.innerHTML = `<span aria-hidden="true">${svgHtml}</span><span></span>`;
    b.lastElementChild.textContent = label;
    b.addEventListener("click", () => {
      closeMessageContextMenu();
      onClick();
    });
    actCard.appendChild(b);
  };

  if (msg.mediaUrl && (msg.type === "image" || msg.type === "video" || msg.type === "file" || msg.type === "audio")) {
    addAct(CTX_ICONS.keep, t("btnKeep"), () => {
      saveChatMediaToKeep({
        url: msg.mediaUrl,
        fileName: msg.fileName || (msg.type === "video" ? "video.mp4" : msg.type === "audio" ? "voice.webm" : msg.type === "image" ? "photo.jpg" : "file"),
        kind: msg.type === "image" ? "image" : msg.type === "video" ? "video" : "file",
        mediaPath: msg.mediaPath || "",
        fileSize: Number(msg.fileSize) || 0,
        mimeType: msg.mimeType || ""
      });
    });
  } else if (msg.text) {
    addAct(CTX_ICONS.keep, t("btnKeep"), () => {
      saveChatTextToKeep(msg);
    });
  }

  addAct(CTX_ICONS.reply, t("actReply") || (state.lang === "th" ? "ตอบกลับ" : "Reply"), () => {
    startReply(msg);
    if (els.msgInput) els.msgInput.focus();
  });

  if (msg.text) {
    addAct(CTX_ICONS.copy, t("actCopy"), async () => {
      const ok = await copyTextToClipboard(msg.text);
      if (ok) showToast(t("copiedMsg"));
    });
  }

  const isPinned = state.pinnedMessage && state.pinnedMessage.id === msg.id;
  addAct(CTX_ICONS.pin, isPinned ? t("actUnpin") : t("actPin"), () => {
    togglePinMessage(msg);
  });

  if (isMe && msg.type === "text") {
    addAct(CTX_ICONS.edit, t("actEdit") || (state.lang === "th" ? "แก้ไข" : "Edit"), () => {
      startEdit(msg);
    });
  }

  if (isMe) {
    addAct(CTX_ICONS.trash, t("actDelete") || (state.lang === "th" ? "ลบ" : "Unsend"), () => {
      askUnsend(msg);
    }, true);
  }

  menu.appendChild(actCard);
  backdrop.appendChild(menu);
  document.body.appendChild(backdrop);
  activeMsgCtxBackdrop = backdrop;

  // Smart positioning clamped inside viewport
  const rect = anchorEl.getBoundingClientRect();
  const mRect = menu.getBoundingClientRect();
  const pad = 12;

  let left = isMe ? (rect.right - mRect.width) : rect.left;
  left = Math.max(pad, Math.min(window.innerWidth - mRect.width - pad, left));

  let top = rect.top - mRect.height - 10;
  if (top < 56) {
    top = Math.min(window.innerHeight - mRect.height - pad, rect.bottom + 10);
  }
  top = Math.max(pad, top);

  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
}

function attachSwipeToReply(row, wrap, msg, isMe) {
  const hint = document.createElement("div");
  hint.className = "swipe-reply-hint";
  hint.setAttribute("aria-hidden", "true");
  hint.textContent = "↩";
  row.appendChild(hint);

  let startX = 0;
  let startY = 0;
  let active = false;
  let swiping = false;
  let triggered = false;
  let currentOffset = 0;
  const THRESHOLD = 48;

  row.addEventListener("pointerdown", (e) => {
    if (state.camoMode) return;
    if (e.button && e.button !== 0) return;
    if (e.target.closest("a, input, textarea")) return;
    startX = e.clientX;
    startY = e.clientY;
    active = true;
    swiping = false;
    triggered = false;
    currentOffset = 0;
  });

  row.addEventListener("pointermove", (e) => {
    if (!active) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const pull = isMe ? -dx : dx;

    if (!swiping) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
        active = false;
        return;
      }
      if (pull > 12 && pull > Math.abs(dy) * 1.15) {
        swiping = true;
        wrap.style.transition = "none";
      } else {
        return;
      }
    }

    const offset = Math.min(76, Math.max(0, pull * 0.78));
    currentOffset = offset;
    wrap.style.transform = isMe ? `translateX(${-offset}px)` : `translateX(${offset}px)`;

    const progress = Math.min(1, offset / THRESHOLD);
    hint.style.opacity = String(progress);
    hint.style.transform = `translateY(-50%) scale(${0.6 + 0.4 * progress})`;

    if (offset >= THRESHOLD && !triggered) {
      triggered = true;
      hint.classList.add("ready");
      triggerHaptic(12);
    } else if (offset < THRESHOLD && triggered) {
      triggered = false;
      hint.classList.remove("ready");
    }
  });

  const finishSwipe = () => {
    if (!active && !swiping) return;
    const shouldReply = swiping && triggered && currentOffset >= THRESHOLD;
    active = false;
    swiping = false;
    triggered = false;
    currentOffset = 0;

    wrap.style.transition = "transform 0.2s ease";
    wrap.style.transform = "";
    hint.style.opacity = "0";
    hint.style.transform = "translateY(-50%) scale(0.6)";
    hint.classList.remove("ready");

    if (shouldReply) {
      startReply(msg);
      if (els.msgInput) els.msgInput.focus();
    }
  };

  row.addEventListener("pointerup", finishSwipe);
  row.addEventListener("pointercancel", finishSwipe);
}

function buildVoicePlayer(url, durationSec, msgId) {
  const wrap = document.createElement("div");
  wrap.className = "voice-player";

  const playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.className = "voice-play-btn";
  playBtn.textContent = "▶";

  const track = document.createElement("div");
  track.className = "voice-track";

  const barBg = document.createElement("div");
  barBg.className = "voice-bar-bg";
  const barFill = document.createElement("div");
  barFill.className = "voice-bar-fill";
  barBg.appendChild(barFill);

  const timeEl = document.createElement("div");
  timeEl.className = "voice-time tabular";
  timeEl.textContent = formatMMSS(durationSec || 0);

  track.append(barBg, timeEl);
  wrap.append(playBtn, track);

  // Re-attach live audio UI if this voice note is currently playing/loaded across re-render
  if (state.activeAudio && state.activeAudioMsgId === msgId) {
    const liveAudio = state.activeAudio;
    state.activeAudioBtn = playBtn;
    state.activeAudioBarFill = barFill;
    state.activeAudioTimeEl = timeEl;
    playBtn.textContent = liveAudio.paused ? "▶" : "❚❚";
    const dur = liveAudio.duration && isFinite(liveAudio.duration) ? liveAudio.duration : (durationSec || 1);
    const pct = Math.min(100, (liveAudio.currentTime / dur) * 100);
    barFill.style.width = `${pct}%`;
    timeEl.textContent = `${formatMMSS(liveAudio.currentTime)} / ${formatMMSS(dur)}`;
  }

  playBtn.addEventListener("click", () => {
    if (state.activeAudio && state.activeAudioMsgId === msgId) {
      if (!state.activeAudio.paused) {
        state.activeAudio.pause();
        playBtn.textContent = "▶";
      } else {
        playBtn.textContent = "❚❚";
        state.activeAudio.play().catch(() => { playBtn.textContent = "▶"; });
      }
      return;
    }

    stopActiveAudio();
    const audio = new Audio(url);
    audio.preload = "metadata";
    audio.addEventListener("timeupdate", () => {
      if (state.activeAudioMsgId !== msgId) return;
      const dur = audio.duration && isFinite(audio.duration) ? audio.duration : (durationSec || 1);
      const pct = Math.min(100, (audio.currentTime / dur) * 100);
      if (state.activeAudioBarFill) state.activeAudioBarFill.style.width = `${pct}%`;
      if (state.activeAudioTimeEl) state.activeAudioTimeEl.textContent = `${formatMMSS(audio.currentTime)} / ${formatMMSS(dur)}`;
    });
    audio.addEventListener("ended", () => {
      if (state.activeAudioMsgId !== msgId) return;
      if (state.activeAudioBtn) state.activeAudioBtn.textContent = "▶";
      if (state.activeAudioBarFill) state.activeAudioBarFill.style.width = "0%";
      if (state.activeAudioTimeEl) state.activeAudioTimeEl.textContent = formatMMSS(durationSec || audio.duration || 0);
      state.activeAudio = null;
      state.activeAudioBtn = null;
      state.activeAudioMsgId = null;
      state.activeAudioBarFill = null;
      state.activeAudioTimeEl = null;
      state.activeAudioDur = 0;
    });

    state.activeAudio = audio;
    state.activeAudioMsgId = msgId;
    state.activeAudioBtn = playBtn;
    state.activeAudioBarFill = barFill;
    state.activeAudioTimeEl = timeEl;
    state.activeAudioDur = durationSec || 0;
    playBtn.textContent = "❚❚";
    audio.play().catch(() => {
      playBtn.textContent = "▶";
    });
  });

  barBg.addEventListener("click", (e) => {
    const audio = state.activeAudioMsgId === msgId ? state.activeAudio : null;
    if (!audio || !audio.duration || !isFinite(audio.duration)) return;
    const rect = barBg.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
  });

  return wrap;
}

function jumpToMessage(msgId) {
  const target = els.messagesList.querySelector(`[data-msg-id="${CSS.escape(msgId)}"]`);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  target.classList.add("msg-highlight");
  setTimeout(() => target.classList.remove("msg-highlight"), 1600);
}

// ==================== REPLY, REACT, EDIT, UNSEND ====================
function snippetForMsg(msg) {
  if (msg.type === "image") return msg.text ? `${t("typeImage")}: ${msg.text}` : t("typeImage");
  if (msg.type === "video") return msg.text ? `${t("typeVideo")}: ${msg.text}` : t("typeVideo");
  if (msg.type === "file") return `${t("typeFile")}: ${msg.fileName || ""}`;
  if (msg.type === "audio") return t("typeAudio");
  return (msg.text || "").slice(0, 80);
}

function getReplySenderDisplayName(senderId, storedName = "") {
  if (state.user && senderId === state.user.uid) {
    return (
      (state.myProfile && state.myProfile.displayName) ||
      state.user.displayName ||
      getExpectedUsernameForUser(state.user) ||
      t("me")
    );
  }
  const cleanStored = storedName && storedName !== "You" && storedName !== "คุณ" ? storedName : "";
  return (state.partnerProfile && state.partnerProfile.displayName) || cleanStored || "Partner";
}

function startReply(msg) {
  cancelEdit();
  const senderName = getReplySenderDisplayName(msg.senderId);
  state.replyTarget = {
    id: msg.id,
    senderId: msg.senderId,
    senderName,
    type: msg.type,
    snippet: snippetForMsg(msg)
  };
  els.replyBarTitle.textContent = t("replyTo", senderName);
  els.replyBarSnippet.textContent = state.replyTarget.snippet;
  els.contextBarReply.classList.remove("hidden");
  els.msgInput.focus();
}

function cancelReply() {
  state.replyTarget = null;
  els.contextBarReply.classList.add("hidden");
}

function startEdit(msg) {
  cancelReply();
  clearPendingAttachment();
  state.editTarget = msg;
  els.editBarSnippet.textContent = (msg.text || "").slice(0, 90);
  els.contextBarEdit.classList.remove("hidden");
  if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
  els.msgInput.value = msg.text || "";
  autoGrowInput();
  els.msgInput.focus();
}

function cancelEdit() {
  state.editTarget = null;
  els.contextBarEdit.classList.add("hidden");
  if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
}

// ==================== PIN MESSAGE ====================
function renderPinnedBar() {
  if (!els.pinnedBar) return;
  const pm = state.pinnedMessage;
  if (!pm || !pm.id) {
    els.pinnedBar.classList.add("hidden");
    return;
  }
  const who = pm.senderId === state.user?.uid ? t("me") : (pm.senderName || "Partner");
  els.pinnedSnippet.textContent = `${who}: ${pm.snippet || ""}`;
  els.pinnedBar.classList.remove("hidden");
}

async function togglePinMessage(msg) {
  if (!db || !state.roomId || !msg || msg.deleted) return;
  const isPinned = state.pinnedMessage && state.pinnedMessage.id === msg.id;
  try {
    if (isPinned) {
      await updateDoc(doc(db, "rooms", state.roomId), { pinnedMessage: deleteField() });
      state.pinnedMessage = null;
      renderPinnedBar();
      showToast(t("pinnedRemoved"));
    } else {
      const senderName = msg.senderId === state.user.uid
        ? (state.myProfile.displayName || t("me"))
        : (state.partnerProfile?.displayName || "Partner");
      const pinObj = {
        id: msg.id,
        senderId: msg.senderId,
        senderName,
        type: msg.type || "text",
        snippet: snippetForMsg(msg)
      };
      await updateDoc(doc(db, "rooms", state.roomId), { pinnedMessage: pinObj });
      state.pinnedMessage = pinObj;
      renderPinnedBar();
      showToast(t("pinnedSaved"));
    }
  } catch (err) {
    showToast(err.message || t("errGeneric"), true);
  }
}

// ==================== SEARCH & MEDIA GALLERY ====================
function openSearchModal(tab = "search") {
  closeAllModals();
  state.searchTab = tab;
  if (!els.searchModal) return;
  els.searchModal.classList.remove("hidden");
  switchSearchTab(tab);
  if (tab === "search" && els.searchInput) {
    els.searchInput.value = "";
    renderSearchResults("");
    setTimeout(() => els.searchInput.focus(), 60);
  }
}

function switchSearchTab(tab) {
  state.searchTab = tab;
  if (els.tabSearchBtn) els.tabSearchBtn.classList.toggle("active", tab === "search");
  if (els.tabMediaBtn) els.tabMediaBtn.classList.toggle("active", tab === "media");
  if (els.panelSearch) els.panelSearch.classList.toggle("hidden", tab !== "search");
  if (els.panelMedia) els.panelMedia.classList.toggle("hidden", tab !== "media");
  if (tab === "media") renderMediaGallery();
  else renderSearchResults(els.searchInput ? els.searchInput.value : "");
}

function renderSearchResults(rawQuery) {
  if (!els.searchResults) return;
  els.searchResults.replaceChildren();
  const q = String(rawQuery || "").trim().toLowerCase();
  if (!q) {
    const empty = document.createElement("div");
    empty.className = "search-empty";
    empty.textContent = t("searchHint");
    els.searchResults.appendChild(empty);
    return;
  }

  const hits = getCombinedMessages()
    .filter((m) => !m.deleted && (
      (m.text && m.text.toLowerCase().includes(q)) ||
      (m.fileName && m.fileName.toLowerCase().includes(q))
    ))
    .reverse();

  if (hits.length === 0) {
    const empty = document.createElement("div");
    empty.className = "search-empty";
    empty.textContent = t("searchEmpty");
    els.searchResults.appendChild(empty);
    return;
  }

  for (const m of hits) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "search-hit";

    const top = document.createElement("div");
    top.className = "search-hit-top";
    const who = document.createElement("span");
    who.textContent = m.senderId === state.user.uid ? t("me") : (state.partnerProfile?.displayName || "Partner");
    const dt = m.createdAt && typeof m.createdAt.toDate === "function" ? m.createdAt.toDate() : null;
    const when = document.createElement("span");
    when.textContent = dt ? `${formatDayLabel(dt, state.lang)} ${formatTimeHM(dt)}` : "";
    top.append(who, when);

    const body = document.createElement("div");
    body.className = "search-hit-text";
    body.textContent = m.text || m.fileName || snippetForMsg(m);

    btn.append(top, body);
    btn.addEventListener("click", () => {
      els.searchModal.classList.add("hidden");
      jumpToMessage(m.id);
    });
    els.searchResults.appendChild(btn);
  }
}

function renderMediaGallery() {
  if (!els.mediaGallery) return;
  els.mediaGallery.replaceChildren();
  const all = getCombinedMessages().filter((m) => !m.deleted && m.mediaUrl && isSafeUrl(m.mediaUrl)).reverse();
  const images = all.filter((m) => m.type === "image");
  const files = all.filter((m) => m.type === "file" || m.type === "audio" || m.type === "video");

  if (images.length === 0 && files.length === 0) {
    const empty = document.createElement("div");
    empty.className = "search-empty";
    empty.textContent = t("mediaEmpty");
    els.mediaGallery.appendChild(empty);
    return;
  }

  if (images.length > 0) {
    const grid = document.createElement("div");
    grid.className = "media-grid";
    for (const imgMsg of images) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "media-thumb-btn";
      const img = document.createElement("img");
      img.src = imgMsg.mediaUrl;
      img.alt = imgMsg.fileName || "Photo";
      img.loading = "lazy";
      btn.appendChild(img);
      btn.addEventListener("click", () => {
        els.searchModal.classList.add("hidden");
        openChatMediaLightbox(imgMsg);
      });
      grid.appendChild(btn);
    }
    els.mediaGallery.appendChild(grid);
  }

  if (files.length > 0) {
    const list = document.createElement("div");
    list.className = "media-file-list";
    for (const fm of files) {
      const a = document.createElement("a");
      a.className = "media-file-item";
      a.href = fm.mediaUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const icon = document.createElement("span");
      icon.textContent = fm.type === "audio" ? "🎤" : (fm.type === "video" ? "🎬" : "📄");
      const meta = document.createElement("div");
      meta.className = "media-file-meta";
      const title = document.createElement("div");
      title.className = "media-file-title";
      title.textContent = fm.fileName || (fm.type === "audio" ? t("typeAudio") : (fm.type === "video" ? t("typeVideo") : "file"));
      const sub = document.createElement("div");
      sub.className = "media-file-sub tabular";
      sub.textContent = fm.type === "audio"
        ? formatMMSS(fm.audioDuration || 0)
        : formatBytes(fm.fileSize);
      meta.append(title, sub);
      a.append(icon, meta);
      list.appendChild(a);
    }
    els.mediaGallery.appendChild(list);
  }
}

function markLocalCommitted(msgId) {
  if (!msgId) return;
  if (!state.committedLocalTimes.has(msgId)) {
    state.committedLocalTimes.set(msgId, new Date());
  }
  const stillPending = state.liveMessages.some(
    (m) => m.id === msgId && (Boolean(m._pending) || !(m.createdAt && typeof m.createdAt.toDate === "function"))
  );
  if (stillPending) {
    renderAllMessages();
  }
}

function commitMessageWithRoomMeta(payload) {
  touchMyPresenceIfStale();
  const targetRoomId = state.roomId;
  const uid = state.user.uid;
  const msgRef = doc(collection(db, "rooms", targetRoomId, "messages"));

  // Only 1 Firestore Write (message document itself); room meta & readAt go to RTDB (0 Firestore quota!)
  return setDoc(msgRef, payload).then((res) => {
    markLocalCommitted(msgRef.id);
    if (rtdb && targetRoomId && uid) {
      rtdbUpdate(rtdbRef(rtdb, `rt/${targetRoomId}/meta`), {
        lastMessageAt: rtdbServerTimestamp(),
        lastSenderId: uid
      }).catch(() => {});
      rtdbUpdate(rtdbRef(rtdb, `rt/${targetRoomId}/${uid}`), {
        readAt: rtdbServerTimestamp(),
        lastSeen: rtdbServerTimestamp(),
        online: true,
        presence: "chat"
      }).catch(() => {});
    }
    return res;
  });
}

async function retryFailedMessage(tempId) {
  if (!db || !state.roomId || !state.user) return;
  const idx = state.failedMessages.findIndex((x) => x.tempId === tempId);
  if (idx === -1) return;
  const item = state.failedMessages[idx];
  state.failedMessages.splice(idx, 1);
  renderAllMessages();

  try {
    await commitMessageWithRoomMeta({
      senderId: state.user.uid,
      type: "text",
      text: item.text,
      replyTo: item.replyTo ? { ...item.replyTo } : null,
      reactions: {},
      edited: false,
      deleted: false,
      createdAt: serverTimestamp()
    });
    maybeSendPartnerPush();
  } catch (err) {
    state.failedMessages.push(item);
    renderAllMessages();
    scrollToBottom();
    showToast(err.message || t("errGeneric"), true);
  }
}

async function toggleReaction(msgId, emoji) {
  if (!db || !state.roomId || !state.user) return;
  const msg = getCombinedMessages().find((m) => m.id === msgId);
  if (!msg || msg.deleted) return;
  const list = msg.reactions && Array.isArray(msg.reactions[emoji]) ? msg.reactions[emoji] : [];
  const hasMine = list.includes(state.user.uid);
  try {
    await updateDoc(doc(db, "rooms", state.roomId, "messages", msgId), {
      [`reactions.${emoji}`]: hasMine ? arrayRemove(state.user.uid) : arrayUnion(state.user.uid)
    });
  } catch (err) {
    showToast(err.message || t("errGeneric"), true);
  }
}

function showConfirmModal(descText, onConfirm, opts = {}) {
  if (!els.confirmModal) return;
  const titleText = opts.title || t("keepConfirmTitle");
  const okLabel = opts.okLabel || t("keepConfirmOkBtn");
  if (els.confirmTitle) els.confirmTitle.textContent = titleText;
  if (els.confirmDesc) els.confirmDesc.textContent = descText || "";
  if (els.confirmOkBtn) {
    els.confirmOkBtn.textContent = okLabel;
    els.confirmOkBtn.disabled = false;
  }
  state.confirmAction = async () => {
    setBtnLoading(els.confirmOkBtn, true);
    try {
      await onConfirm();
      els.confirmModal.classList.add("hidden");
    } finally {
      setBtnLoading(els.confirmOkBtn, false);
    }
  };
  els.confirmModal.classList.remove("hidden");
}

function askUnsend(msg) {
  const hasMedia = Boolean(msg.mediaPath);
  showConfirmModal(
    hasMedia ? t("confirmUnsendMedia") : t("confirmUnsendText"),
    async () => {
      try {
        if (msg.mediaPath && storage) {
          try {
            await deleteObject(storageRef(storage, msg.mediaPath));
          } catch {}
        }
        await updateDoc(doc(db, "rooms", state.roomId, "messages", msg.id), {
          deleted: true,
          deletedAt: serverTimestamp(),
          text: "",
          mediaUrl: deleteField(),
          mediaPath: deleteField(),
          fileName: deleteField(),
          fileSize: deleteField(),
          reactions: {}
        });
        if (state.pinnedMessage && state.pinnedMessage.id === msg.id) {
          try {
            await updateDoc(doc(db, "rooms", state.roomId), { pinnedMessage: deleteField() });
          } catch {}
          state.pinnedMessage = null;
          renderPinnedBar();
        }
      } catch (err) {
        showToast(err.message || t("errGeneric"), true);
      }
    },
    {
      title: t("confirmUnsendTitle"),
      okLabel: t("btnConfirmDelete")
    }
  );
}

// ==================== SEND MESSAGE / IMAGE / FILE / VOICE ====================
function clearPendingAttachment() {
  if (state.pendingAttachment?.previewUrl) {
    URL.revokeObjectURL(state.pendingAttachment.previewUrl);
  }
  state.pendingAttachment = null;
  els.contextBarAttach.classList.add("hidden");
  if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
  els.attachPreviewImg.classList.add("hidden");
  if (els.attachPreviewVideo) {
    els.attachPreviewVideo.pause();
    els.attachPreviewVideo.removeAttribute("src");
    els.attachPreviewVideo.classList.add("hidden");
  }
  els.attachFileIcon.classList.add("hidden");
  if (els.imageInput) els.imageInput.value = "";
  if (els.fileInput) els.fileInput.value = "";
}

function isPickedImageFile(file) {
  if (!file) return false;
  if (file.type && file.type.toLowerCase().startsWith("image/")) return true;
  return /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(file.name || "");
}

function isPickedVideoFile(file) {
  if (!file) return false;
  if (file.type && file.type.toLowerCase().startsWith("video/")) return true;
  return /\.(mp4|mov|m4v|webm)$/i.test(file.name || "");
}

async function handleImagePicked(file) {
  if (!file) return;
  cancelEdit();
  try {
    const imgMaxDim = CHAT_SETTINGS.maxImageDimension || 1920;
    const imgMaxBytes = CHAT_SETTINGS.maxImageBytes || 1500 * 1024;
    const compressed = await compressImageFile(file, imgMaxDim, imgMaxBytes);
    clearPendingAttachment();
    const previewUrl = URL.createObjectURL(compressed);
    state.pendingAttachment = {
      kind: "image",
      blob: compressed,
      fileName: file.name.replace(/\.[^.]+$/, "") + ".jpg",
      fileSize: compressed.size,
      mimeType: "image/jpeg",
      mediaWidth: compressed._width || 0,
      mediaHeight: compressed._height || 0,
      previewUrl
    };
    els.attachPreviewImg.src = previewUrl;
    els.attachPreviewImg.classList.remove("hidden");
    if (els.attachPreviewVideo) els.attachPreviewVideo.classList.add("hidden");
    els.attachFileIcon.classList.add("hidden");
    els.attachPreviewName.textContent = state.pendingAttachment.fileName;
    els.attachPreviewSize.textContent = formatBytes(compressed.size);
    els.contextBarAttach.classList.remove("hidden");
    if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
  } catch {
    showToast(t("errUploadFailed"), true);
  }
}

function handleVideoPicked(file) {
  if (!file) return;
  cancelEdit();
  const maxVidBytes = CHAT_SETTINGS.maxVideoBytes || CHAT_SETTINGS.maxFileBytes || 25 * 1024 * 1024;
  if (file.size > maxVidBytes) {
    showToast(t("errVideoSize"), true);
    if (els.fileInput) els.fileInput.value = "";
    return;
  }
  clearPendingAttachment();
  const previewUrl = URL.createObjectURL(file);
  state.pendingAttachment = {
    kind: "video",
    blob: file,
    fileName: file.name || `video_${Date.now()}.mp4`,
    fileSize: file.size,
    mimeType: file.type || "video/mp4",
    previewUrl
  };
  els.attachPreviewImg.classList.add("hidden");
  if (els.attachPreviewVideo) {
    els.attachPreviewVideo.src = previewUrl;
    els.attachPreviewVideo.classList.remove("hidden");
    els.attachFileIcon.classList.add("hidden");
  } else {
    els.attachFileIcon.classList.remove("hidden");
  }
  els.attachPreviewName.textContent = state.pendingAttachment.fileName;
  els.attachPreviewSize.textContent = formatBytes(file.size);
  els.contextBarAttach.classList.remove("hidden");
  if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
}

function handleFilePicked(file) {
  if (!file) return;
  if (isPickedImageFile(file)) {
    handleImagePicked(file);
    return;
  }
  if (isPickedVideoFile(file)) {
    handleVideoPicked(file);
    return;
  }
  cancelEdit();
  const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
  if (!CHAT_SETTINGS.allowedFileExtensions.includes(ext)) {
    showToast(t("errFileType"), true);
    if (els.fileInput) els.fileInput.value = "";
    return;
  }
  const maxBytes = CHAT_SETTINGS.maxFileBytes || 25 * 1024 * 1024;
  if (file.size > maxBytes) {
    showToast(t("errFileSize"), true);
    if (els.fileInput) els.fileInput.value = "";
    return;
  }
  clearPendingAttachment();
  state.pendingAttachment = {
    kind: "file",
    blob: file,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type || "application/octet-stream",
    previewUrl: null
  };
  els.attachPreviewImg.classList.add("hidden");
  if (els.attachPreviewVideo) els.attachPreviewVideo.classList.add("hidden");
  els.attachFileIcon.classList.remove("hidden");
  els.attachPreviewName.textContent = file.name;
  els.attachPreviewSize.textContent = formatBytes(file.size);
  els.contextBarAttach.classList.remove("hidden");
  if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
}

async function uploadToRoomStorage(blob, ext) {
  const maxBytes = CHAT_SETTINGS.maxFileBytes || 25 * 1024 * 1024;
  if (!blob || blob.size > maxBytes) {
    throw new Error(t("errFileSize"));
  }
  if (!storage || !state.roomId || !state.user) {
    throw new Error(t("errUploadFailed"));
  }
  const cleanExt = String(ext || ".bin").replace(/[^a-z0-9.]/gi, "") || ".bin";
  const path = `rooms/${state.roomId}/${state.user.uid}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${cleanExt}`;
  const sRef = storageRef(storage, path);
  const metadata = blob.type ? { contentType: blob.type } : undefined;
  await uploadBytes(sRef, blob, metadata);
  const url = await getDownloadURL(sRef);
  return { url, path };
}

async function handleSendMessage(keepFocus = false) {
  if (state.isSending || !db || !state.roomId || !state.user) return;
  const text = els.msgInput.value.trim();

  // Edit mode
  if (state.editTarget) {
    if (!text) return;
    state.isSending = true;
    setBtnLoading(els.sendBtn, true);
    try {
      await Promise.race([
        updateDoc(doc(db, "rooms", state.roomId, "messages", state.editTarget.id), {
          text,
          edited: true,
          editedAt: serverTimestamp()
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("SEND_TIMEOUT")), 15000))
      ]);
      cancelEdit();
      els.msgInput.value = "";
      autoGrowInput();
      if (keepFocus && els.msgInput) {
        try { els.msgInput.focus({ preventScroll: true }); } catch { els.msgInput.focus(); }
      }
    } catch (err) {
      showToast(err.message || t("errGeneric"), true);
    } finally {
      state.isSending = false;
      setBtnLoading(els.sendBtn, false);
    }
    return;
  }

  if (!text && !state.pendingAttachment) return;

  state.isSending = true;
  setBtnLoading(els.sendBtn, true);
  clearTypingActivity();

  try {
    let payload = {
      senderId: state.user.uid,
      type: "text",
      text,
      replyTo: state.replyTarget ? { ...state.replyTarget } : null,
      reactions: {},
      edited: false,
      deleted: false,
      createdAt: serverTimestamp()
    };

    if (state.pendingAttachment) {
      const att = state.pendingAttachment;
      const ext = "." + (att.fileName.split(".").pop() || "bin").toLowerCase();
      const uploaded = await uploadToRoomStorage(att.blob, ext);
      payload.type = att.kind;
      payload.mediaUrl = uploaded.url;
      payload.mediaPath = uploaded.path;
      payload.fileName = att.fileName;
      payload.fileSize = att.fileSize;
      payload.mimeType = att.mimeType;
      if (att.mediaWidth > 0 && att.mediaHeight > 0) {
        payload.mediaWidth = att.mediaWidth;
        payload.mediaHeight = att.mediaHeight;
      }
    }

    const sendPromise = commitMessageWithRoomMeta(payload);

    if (!state.pendingAttachment) {
      // Plain text: clear input and unlock button immediately; Firestore localCache syncs in background.
      const savedReply = state.replyTarget ? { ...state.replyTarget } : null;
      els.msgInput.value = "";
      autoGrowInput();
      if (els.quickEmojiBar) els.quickEmojiBar.classList.add("hidden");
      if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
      cancelReply();
      if (keepFocus && els.msgInput) {
        try { els.msgInput.focus({ preventScroll: true }); } catch { els.msgInput.focus(); }
      }

      sendPromise.then(() => {
        maybeSendPartnerPush();
      }).catch((err) => {
        console.error("Send text failed:", err);
        state.failedMessages.push({
          tempId: `fail_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          text,
          replyTo: savedReply
        });
        renderAllMessages();
        scrollToBottom();
        showToast(err.message || t("errGeneric"), true);
      });
      return;
    }

    await Promise.race([
      sendPromise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("SEND_TIMEOUT")), 20000))
    ]);

    els.msgInput.value = "";
    autoGrowInput();
    if (els.quickEmojiBar) els.quickEmojiBar.classList.add("hidden");
    if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
    maybeSendPartnerPush();
    cancelReply();
    clearPendingAttachment();
  } catch (err) {
    showToast(err.code?.startsWith("storage/") ? t("errUploadFailed") : (err.message || t("errGeneric")), true);
  } finally {
    state.isSending = false;
    setBtnLoading(els.sendBtn, false);
  }
}

// ==================== VOICE NOTE (MediaRecorder: Chrome webm / Safari mp4) ====================
function pickSupportedAudioMime() {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/aac"];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "";
}

async function startVoiceRecording() {
  if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    showToast(t("errMicUnsupported"), true);
    return;
  }
  stopActiveAudio();
  cancelEdit();
  clearPendingAttachment();

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = pickSupportedAudioMime();
    const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);

    state.recStream = stream;
    state.mediaRecorder = recorder;
    state.recMimeType = recorder.mimeType || mime || "audio/webm";
    state.recChunks = [];
    state.recCancelled = false;
    state.recStartMs = Date.now();

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) state.recChunks.push(ev.data);
    };

    recorder.onstop = async () => {
      cleanupRecStream();
      const elapsedSec = Math.min(CHAT_SETTINGS.maxVoiceSeconds, Math.max(1, Math.round((Date.now() - state.recStartMs) / 1000)));
      if (state.recCancelled || state.recChunks.length === 0) return;

      const blob = new Blob(state.recChunks, { type: state.recMimeType });
      const ext = state.recMimeType.includes("mp4") || state.recMimeType.includes("aac") ? ".m4a" : ".webm";
      await sendVoiceBlob(blob, ext, elapsedSec);
    };

    recorder.start(250);
    els.composerNormal.classList.add("hidden");
    els.composerRecording.classList.remove("hidden");
    els.recTimer.textContent = `00:00 / ${formatMMSS(CHAT_SETTINGS.maxVoiceSeconds)}`;

    state.recTimerId = setInterval(() => {
      const sec = Math.floor((Date.now() - state.recStartMs) / 1000);
      els.recTimer.textContent = `${formatMMSS(sec)} / ${formatMMSS(CHAT_SETTINGS.maxVoiceSeconds)}`;
      if (sec >= CHAT_SETTINGS.maxVoiceSeconds) {
        finishVoiceRecording();
      }
    }, 300);
  } catch {
    showToast(t("errMicDenied"), true);
  }
}

function cleanupRecStream() {
  if (state.recTimerId) clearInterval(state.recTimerId);
  state.recTimerId = null;
  if (state.recStream) {
    state.recStream.getTracks().forEach((tr) => tr.stop());
    state.recStream = null;
  }
  els.composerRecording.classList.add("hidden");
  els.composerNormal.classList.remove("hidden");
}

function cancelVoiceRecording() {
  state.recCancelled = true;
  if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
    try {
      state.mediaRecorder.stop();
    } catch {}
  } else {
    cleanupRecStream();
  }
  state.mediaRecorder = null;
}

function finishVoiceRecording() {
  state.recCancelled = false;
  if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
    state.mediaRecorder.stop();
  }
}

async function sendVoiceBlob(blob, ext, durationSec) {
  if (!db || !state.roomId || !state.user) return;
  if (blob.size > FIRESTORE_INLINE_MAX_MEDIA_BYTES) {
    showToast(t("errFileSize"), true);
    return;
  }
  state.isSending = true;
  setBtnLoading(els.sendBtn, true);
  try {
    const uploaded = await uploadToRoomStorage(blob, ext);
    await commitMessageWithRoomMeta({
      senderId: state.user.uid,
      type: "audio",
      text: "",
      mediaUrl: uploaded.url,
      mediaPath: uploaded.path,
      fileName: `voice${ext}`,
      fileSize: blob.size,
      mimeType: blob.type,
      audioDuration: durationSec,
      replyTo: state.replyTarget ? { ...state.replyTarget } : null,
      reactions: {},
      edited: false,
      deleted: false,
      createdAt: serverTimestamp()
    });
    maybeSendPartnerPush();
    cancelReply();
  } catch {
    showToast(t("errUploadFailed"), true);
  } finally {
    state.isSending = false;
    setBtnLoading(els.sendBtn, false);
  }
}

// ==================== WEB PUSH NOTIFICATIONS (MULTI-DEVICE, SMART COOLDOWN, RECOVERY) ====================
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

function isIosDevice() {
  const ua = navigator.userAgent || "";
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isIosNonStandalone() {
  const isIos = isIosDevice();
  let topStandalone = false;
  try {
    topStandalone = Boolean(window.top && window.top.navigator && window.top.navigator.standalone === true);
  } catch {}
  const isStandalone =
    topStandalone ||
    window.navigator.standalone === true ||
    Boolean(window.matchMedia?.("(display-mode: standalone)")?.matches) ||
    Boolean(window.matchMedia?.("(display-mode: fullscreen)")?.matches);
  return isIos && !isStandalone;
}

const SYNCED_PUSH_KEY = "ca_telemetry_ep_v1";
const PUSH_WANTED_KEY = "ca_push_wanted_v1";
const DEVICE_ID_KEY = "ca_device_id_v1";
const DEAD_PUSH_EPS_KEY = "ca_dead_push_eps_v1";
const MAX_PUSH_DEVICES = 3;
const STALE_PUSH_DEVICE_MS = 60 * 24 * 60 * 60 * 1000; // 60 days
const DEAD_ENDPOINT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function getOrCreateDeviceId() {
  let id = safeLocalGet(DEVICE_ID_KEY, "");
  if (id && /^[a-z0-9_-]{6,32}$/i.test(id)) return id;
  const rand = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  id = `d_${rand}`;
  safeLocalSet(DEVICE_ID_KEY, id);
  return id;
}

function cleanPushSubForWorker(sub) {
  if (!sub || !sub.endpoint) return null;
  const cleaned = { endpoint: sub.endpoint };
  if (sub.expirationTime !== undefined) cleaned.expirationTime = sub.expirationTime;
  if (sub.keys && typeof sub.keys === "object") {
    cleaned.keys = { ...sub.keys };
  }
  return cleaned;
}

function readDeadPushEndpoints() {
  try {
    const raw = safeLocalGet(DEAD_PUSH_EPS_KEY, "");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const now = Date.now();
    const fresh = {};
    for (const [ep, ts] of Object.entries(parsed)) {
      if (typeof ts === "number" && now - ts < DEAD_ENDPOINT_TTL_MS) {
        fresh[ep] = ts;
      }
    }
    return fresh;
  } catch {
    return {};
  }
}

function isPushEndpointDead(endpoint) {
  if (!endpoint) return true;
  const map = readDeadPushEndpoints();
  return Boolean(map[endpoint]);
}

function markPushEndpointDead(endpoint) {
  if (!endpoint) return;
  try {
    const map = readDeadPushEndpoints();
    map[endpoint] = Date.now();
    safeLocalSet(DEAD_PUSH_EPS_KEY, JSON.stringify(map));
  } catch {}
}

function clearPushEndpointDead(endpoint) {
  if (!endpoint) return;
  try {
    const map = readDeadPushEndpoints();
    if (endpoint in map) {
      delete map[endpoint];
      safeLocalSet(DEAD_PUSH_EPS_KEY, JSON.stringify(map));
    }
  } catch {}
}

function buildMultiDevicePushPatch(subJson) {
  const deviceId = getOrCreateDeviceId();
  const cleanSub = cleanPushSubForWorker(subJson);
  if (!cleanSub) return null;

  const now = Date.now();
  const patch = {
    [deviceId]: {
      ...cleanSub,
      updatedAtMs: now
    }
  };

  const existing = state.myMemberData && state.myMemberData.pushSubscriptions && typeof state.myMemberData.pushSubscriptions === "object"
    ? state.myMemberData.pushSubscriptions
    : {};

  // Deduplicate identical endpoints from older device IDs and prune stale/excess entries (keep newest MAX_PUSH_DEVICES)
  const others = [];
  for (const [id, entry] of Object.entries(existing)) {
    if (id === deviceId) continue;
    if (!entry || !entry.endpoint || entry.endpoint === cleanSub.endpoint) {
      patch[id] = deleteField();
      continue;
    }
    const updatedAtMs = Number(entry.updatedAtMs) || 0;
    if (updatedAtMs > 0 && now - updatedAtMs > STALE_PUSH_DEVICE_MS) {
      patch[id] = deleteField();
      continue;
    }
    others.push({ id, updatedAtMs });
  }

  others.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  for (let i = MAX_PUSH_DEVICES - 1; i < others.length; i++) {
    patch[others[i].id] = deleteField();
  }

  return { deviceId, cleanSub, patch };
}

async function saveMyPushSubscriptionToFirestore(subJson) {
  const built = buildMultiDevicePushPatch(subJson);
  if (!built) return false;
  await updateMyMemberFields({
    pushSubscription: built.cleanSub,
    pushSubscriptions: built.patch
  });
  clearPushEndpointDead(built.cleanSub.endpoint);
  if (state.user && state.roomId) {
    safeLocalSet(
      SYNCED_PUSH_KEY,
      `${state.user.uid}|${state.roomId}|${built.deviceId}|${built.cleanSub.endpoint}|${built.cleanSub.keys?.p256dh || ""}`
    );
  }
  return true;
}

function setPushStatusHint(text = "", variant = "") {
  if (!els.prefPushStatus) return;
  if (!text) {
    els.prefPushStatus.textContent = "";
    els.prefPushStatus.className = "pref-status-hint hidden";
    return;
  }
  els.prefPushStatus.textContent = text;
  els.prefPushStatus.className = `pref-status-hint${variant ? ` is-${variant}` : ""}`;
}

function getPushDeniedGuideText() {
  return isIosDevice() ? t("pushDeniedGuideIos") : t("pushDeniedGuideBrowser");
}

function countActiveMyPushDevices(currentSubEndpoint = "") {
  const endpoints = new Set();
  if (currentSubEndpoint) endpoints.add(currentSubEndpoint);
  const map = state.myMemberData && state.myMemberData.pushSubscriptions;
  if (map && typeof map === "object") {
    for (const entry of Object.values(map)) {
      if (entry && entry.endpoint) endpoints.add(entry.endpoint);
    }
  } else if (state.myMemberData?.pushSubscription?.endpoint) {
    endpoints.add(state.myMemberData.pushSubscription.endpoint);
  }
  return endpoints.size;
}

async function syncExistingPushSubscriptionToFirestore(force = false) {
  if (state.mySilentAlert) return;
  if (!state.user || !state.roomId || state.pushSyncInFlight || !navigator.onLine) return;
  state.pushSyncInFlight = true;
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker.getRegistration("../");
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    if (!sub) return;
    const subJson = sub.toJSON ? sub.toJSON() : JSON.parse(JSON.stringify(sub));
    if (!subJson || !subJson.endpoint) return;
    const deviceId = getOrCreateDeviceId();
    const sig = `${state.user.uid}|${state.roomId}|${deviceId}|${subJson.endpoint}|${subJson.keys?.p256dh || ""}`;
    const storedEntry = state.myMemberData?.pushSubscriptions?.[deviceId];
    const missingInRemote = Boolean(state.myMemberData) && (!storedEntry || storedEntry.endpoint !== subJson.endpoint);
    if (!force && !missingInRemote && safeLocalGet(SYNCED_PUSH_KEY, "") === sig) return;
    await saveMyPushSubscriptionToFirestore(subJson);
  } catch {
  } finally {
    state.pushSyncInFlight = false;
  }
}

async function getAppServiceWorkerReg() {
  if (!("serviceWorker" in navigator)) return null;
  let reg = await navigator.serviceWorker.getRegistration("../");
  if (!reg) {
    reg = await navigator.serviceWorker.register("../sw.js", { scope: "../" });
  }
  await navigator.serviceWorker.ready;
  return reg;
}

async function syncPushToggleState() {
  if (!els.prefPushToggle) return;
  try {
    if (isIosNonStandalone()) {
      els.prefPushToggle.checked = false;
      setPushStatusHint(t("pushIosHint"), "warn");
      return;
    }
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      els.prefPushToggle.checked = false;
      setPushStatusHint(t("pushUnsupported"), "warn");
      return;
    }
    if (Notification.permission === "denied") {
      els.prefPushToggle.checked = false;
      setPushStatusHint(getPushDeniedGuideText(), "error");
      return;
    }
    if (Notification.permission !== "granted") {
      els.prefPushToggle.checked = false;
      setPushStatusHint("");
      return;
    }
    const reg = await navigator.serviceWorker.getRegistration("../");
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    els.prefPushToggle.checked = Boolean(sub);
    if (sub) {
      setPushStatusHint("");
    } else if (safeLocalGet(PUSH_WANTED_KEY, "0") === "1") {
      setPushStatusHint(t("pushExpiredHint"), "warn");
    } else {
      setPushStatusHint("");
    }
  } catch {
    els.prefPushToggle.checked = false;
    setPushStatusHint("");
  }
}

async function handlePushToggleChange() {
  if (!els.prefPushToggle) return;
  const wantOn = Boolean(els.prefPushToggle.checked);
  els.prefPushToggle.disabled = true;

  try {
    if (wantOn) {
      if (isIosNonStandalone()) {
        els.prefPushToggle.checked = false;
        setPushStatusHint(t("pushIosHint"), "warn");
        showToast(t("pushIosHint"), true, 5000);
        return;
      }
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        els.prefPushToggle.checked = false;
        setPushStatusHint(t("pushUnsupported"), "warn");
        showToast(t("pushUnsupported"), true);
        return;
      }
      if (Notification.permission === "denied") {
        els.prefPushToggle.checked = false;
        const guide = getPushDeniedGuideText();
        setPushStatusHint(guide, "error");
        showToast(guide, true, 6000);
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        els.prefPushToggle.checked = false;
        const msg = perm === "denied" ? getPushDeniedGuideText() : t("pushDenied");
        setPushStatusHint(msg, "error");
        showToast(msg, true, perm === "denied" ? 6000 : 3800);
        return;
      }
      const reg = await getAppServiceWorkerReg();
      if (!reg || !PUSH_CONFIG?.vapidPublicKey) {
        els.prefPushToggle.checked = false;
        showToast(t("pushFailed"), true);
        return;
      }
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(PUSH_CONFIG.vapidPublicKey)
        });
      }
      const subJson = sub.toJSON ? sub.toJSON() : JSON.parse(JSON.stringify(sub));
      await saveMyPushSubscriptionToFirestore(subJson);
      safeLocalSet(PUSH_WANTED_KEY, "1");
      setPushStatusHint("");
      showToast(t("pushEnabled"));
    } else {
      const reg = await navigator.serviceWorker?.getRegistration?.("../");
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      const myEndpoint = sub ? sub.endpoint : "";
      if (sub) {
        try { await sub.unsubscribe(); } catch {}
      }
      const deviceId = getOrCreateDeviceId();
      const existing = state.myMemberData && state.myMemberData.pushSubscriptions && typeof state.myMemberData.pushSubscriptions === "object"
        ? state.myMemberData.pushSubscriptions
        : {};
      // Preserve other signed-in devices while removing only this device
      let fallbackSub = null;
      let fallbackUpdated = -1;
      for (const [id, entry] of Object.entries(existing)) {
        if (id === deviceId) continue;
        if (!entry || !entry.endpoint || (myEndpoint && entry.endpoint === myEndpoint)) continue;
        const ts = Number(entry.updatedAtMs) || 0;
        if (ts >= fallbackUpdated) {
          fallbackUpdated = ts;
          fallbackSub = cleanPushSubForWorker(entry);
        }
      }
      await updateMyMemberFields({
        pushSubscriptions: { [deviceId]: deleteField() },
        pushSubscription: fallbackSub || deleteField()
      });
      safeLocalSet(PUSH_WANTED_KEY, "0");
      try { localStorage.removeItem(SYNCED_PUSH_KEY); } catch {}
      setPushStatusHint("");
      showToast(t("pushDisabled"));
    }
  } catch (err) {
    console.error("Push toggle error:", err);
    els.prefPushToggle.checked = !wantOn;
    showToast(t("pushFailed"), true);
  } finally {
    els.prefPushToggle.disabled = false;
  }
}

function collectPartnerPushSubscriptions(partnerProfile) {
  if (!partnerProfile) return [];
  const byEndpoint = new Map();
  const multi = partnerProfile.pushSubscriptions;
  if (multi && typeof multi === "object") {
    const entries = Object.values(multi)
      .filter((e) => e && e.endpoint)
      .sort((a, b) => (Number(b.updatedAtMs) || 0) - (Number(a.updatedAtMs) || 0));
    for (const entry of entries) {
      const cleaned = cleanPushSubForWorker(entry);
      if (cleaned && !byEndpoint.has(cleaned.endpoint)) {
        byEndpoint.set(cleaned.endpoint, cleaned);
      }
    }
  }
  const legacy = cleanPushSubForWorker(partnerProfile.pushSubscription);
  if (legacy && !byEndpoint.has(legacy.endpoint)) {
    byEndpoint.set(legacy.endpoint, legacy);
  }
  return Array.from(byEndpoint.values())
    .filter((s) => !isPushEndpointDead(s.endpoint))
    .slice(0, MAX_PUSH_DEVICES);
}

function readPushCooldownState(cdKey) {
  const raw = safeLocalGet(cdKey, "");
  if (!raw) return { sentAt: 0, partnerSeenMs: 0, partnerReadMs: 0 };
  if (/^\d+$/.test(raw)) {
    return { sentAt: Number(raw) || 0, partnerSeenMs: 0, partnerReadMs: 0 };
  }
  try {
    const parsed = JSON.parse(raw);
    return {
      sentAt: Number(parsed?.sentAt) || 0,
      partnerSeenMs: Number(parsed?.partnerSeenMs) || 0,
      partnerReadMs: Number(parsed?.partnerReadMs) || 0
    };
  } catch {
    return { sentAt: 0, partnerSeenMs: 0, partnerReadMs: 0 };
  }
}

function getPartnerPresenceMode() {
  const eff = getPartnerEffectivePresence();
  const ageMs = eff.lastSeenMs > 0 ? Date.now() - eff.lastSeenMs : Infinity;
  const isFresh = Boolean(state.partnerRtdb && eff.online) || (ageMs <= CHAT_SETTINGS.offlineThresholdMs);
  const rawPresence = eff.presence || (eff.online ? "chat" : "offline");
  return isFresh ? rawPresence : "offline";
}

async function getMyCurrentBrowserPushEndpoint() {
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "";
    const reg = await navigator.serviceWorker.getRegistration("../");
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    return sub && sub.endpoint ? String(sub.endpoint) : "";
  } catch {
    return "";
  }
}

async function detachThisDevicePushFromCurrentUser(targetUser = null, targetRoomId = null) {
  try { localStorage.removeItem(SYNCED_PUSH_KEY); } catch {}
  const user = targetUser || state.user || (auth && auth.currentUser);
  if (!db || !user || !user.uid) return;

  let roomId = targetRoomId || state.roomId || getCachedJoinedRoom(user.uid);
  if (!roomId) {
    try {
      const tokenRes = await user.getIdTokenResult();
      if (tokenRes && tokenRes.claims && tokenRes.claims.roomCode) {
        roomId = normalizeRoomCode(tokenRes.claims.roomCode);
      }
    } catch {}
  }
  if (!roomId) return;

  const deviceId = getOrCreateDeviceId();
  const myEndpoint = await getMyCurrentBrowserPushEndpoint();

  let memberData = state.user && state.user.uid === user.uid && state.roomId === roomId
    ? state.myMemberData
    : null;
  if (!memberData) {
    try {
      const snap = await withTimeout(getDoc(doc(db, "rooms", roomId, "members", user.uid)), 1200);
      if (snap && snap.exists()) memberData = snap.data() || null;
    } catch {}
  }

  const existing = memberData && memberData.pushSubscriptions && typeof memberData.pushSubscriptions === "object"
    ? memberData.pushSubscriptions
    : {};

  const patch = { [deviceId]: deleteField() };
  let fallbackSub = null;
  let fallbackUpdated = -1;
  let touched = deviceId in existing || (myEndpoint && memberData?.pushSubscription?.endpoint === myEndpoint);

  for (const [id, entry] of Object.entries(existing)) {
    if (id === deviceId) continue;
    if (!entry || !entry.endpoint || (myEndpoint && entry.endpoint === myEndpoint)) {
      patch[id] = deleteField();
      touched = true;
      continue;
    }
    const ts = Number(entry.updatedAtMs) || 0;
    if (ts >= fallbackUpdated) {
      fallbackUpdated = ts;
      fallbackSub = cleanPushSubForWorker(entry);
    }
  }

  // If memberData wasn't loaded, still remove [deviceId] cleanly so logout always detaches this device
  if (!memberData || touched) {
    const updatePayload = { pushSubscriptions: patch };
    if (fallbackSub) {
      updatePayload.pushSubscription = fallbackSub;
    } else if (!memberData || !myEndpoint || memberData?.pushSubscription?.endpoint === myEndpoint || Object.keys(existing).length <= 1) {
      updatePayload.pushSubscription = deleteField();
    }
    try {
      await setDoc(doc(db, "rooms", roomId, "members", user.uid), updatePayload, { merge: true });
    } catch {}
  }
}

async function maybeSendPartnerPush() {
  if (!PUSH_CONFIG?.workerUrl || !auth?.currentUser) return;
  const p = state.partnerProfile;
  if (!p) return;

  const myEndpoint = await getMyCurrentBrowserPushEndpoint();
  const subs = collectPartnerPushSubscriptions(p).filter(
    (s) => !myEndpoint || s.endpoint !== myEndpoint
  );
  if (subs.length === 0) return;

  // Skip push if partner is actively typing, actively in chat (from RTDB with Firestore fallback + read/message activity),
  // or recently seen in game. If partner explicitly went offline (left/minimized chat or RTDB onDisconnect), push immediately.
  const now = Date.now();
  const offlineThresholdMs = Number(CHAT_SETTINGS.offlineThresholdMs) || 240000;
  const eff = getPartnerEffectivePresence();
  const rawPresence = eff.presence || (eff.online ? "chat" : "offline");
  const partnerLastSeenMs = eff.lastSeenMs;
  const partnerReadMs = Number(state.partnerReadCursorMs) || 0;
  let partnerLastMsgMs = 0;
  if (Array.isArray(state.liveMessages)) {
    for (let i = state.liveMessages.length - 1; i >= 0; i--) {
      const m = state.liveMessages[i];
      if (m && !m.deleted && m.senderId && m.senderId !== state.user?.uid) {
        const ms = toTimestampMs(m.createdAt);
        if (ms > partnerLastMsgMs) partnerLastMsgMs = ms;
        if (partnerLastMsgMs > 0) break;
      }
    }
  }
  const partnerLastActiveMs = Math.max(partnerLastSeenMs, partnerReadMs, partnerLastMsgMs);
  const activeAgeMs = partnerLastActiveMs > 0 ? now - partnerLastActiveMs : Infinity;
  const seenAgeMs = partnerLastSeenMs > 0 ? now - partnerLastSeenMs : Infinity;
  const isActivelyTyping = eff.typing && eff.typingUpdatedMs > 0 && (now - eff.typingUpdatedMs <= 15000);
  const rtdbOnlineInChat = Boolean(state.partnerRtdb && eff.online && rawPresence === "chat");

  if (isActivelyTyping) return;
  if (rawPresence === "chat" && (rtdbOnlineInChat || activeAgeMs <= offlineThresholdMs)) return;
  if (rawPresence === "game" && seenAgeMs <= Math.min(60000, offlineThresholdMs)) return;

  if (state.pushInFlight) return;

  // Smart Cooldown: reset 180s cooldown early if partner interacted (read or came online/offline) after our last push
  const cooldownMs = Number(PUSH_CONFIG.cooldownMs) || 180000;
  const cdKey = `ca_event_cd_${state.roomId || "default"}`;
  const cd = readPushCooldownState(cdKey);
  const partnerInteractedSinceLastPush =
    cd.sentAt > 0 && (
      (cd.partnerSeenMs > 0 && partnerLastSeenMs > cd.partnerSeenMs) ||
      (cd.partnerReadMs > 0 && partnerReadMs > cd.partnerReadMs)
    );
  if (!partnerInteractedSinceLastPush && now - cd.sentAt < cooldownMs) return;

  state.pushInFlight = true;
  try {
    const idToken = await auth.currentUser.getIdToken();
    const results = await Promise.allSettled(
      subs.map(async (sub) => {
        const res = await fetch(PUSH_CONFIG.workerUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`
          },
          body: JSON.stringify({ subscription: sub })
        });
        const data = res ? await res.json().catch(() => null) : null;
        return { sub, res, data };
      })
    );

    let anyDelivered = false;
    for (const item of results) {
      if (item.status !== "fulfilled") continue;
      const { sub, res, data } = item.value;
      if (res && res.ok && data && data.ok === true) {
        anyDelivered = true;
      } else if (data && data.gone === true) {
        markPushEndpointDead(sub.endpoint);
        console.warn("Partner push subscription expired (410/404); cached as dead until partner refreshes.");
      }
    }

    if (anyDelivered) {
      safeLocalSet(
        cdKey,
        JSON.stringify({
          sentAt: Date.now(),
          partnerSeenMs: partnerLastSeenMs,
          partnerReadMs
        })
      );
    }
  } catch {
  } finally {
    state.pushInFlight = false;
  }
}

// ==================== NIGHT SLEEP-GUARD (22:00 - 06:00) ====================
const SLEEP_GUARD_IDLE_MS = 3 * 60 * 1000;
const SLEEP_GUARD_COUNTDOWN_SEC = 20;
const SLEEP_GUARD_SNOOZE_KEY = "ca_sleep_snooze_until";

function isNightSleepWindow() {
  const h = new Date().getHours();
  return h >= 22 || h < 6;
}

function getNextMorning6amMs() {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 6, 0, 0, 0);
  if (now.getHours() >= 6) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

function isSleepGuardSnoozed() {
  const until = Number(safeLocalGet(SLEEP_GUARD_SNOOZE_KEY, "0")) || 0;
  return until > Date.now();
}

function isSleepGuardEligible() {
  if (!state.sleepGuardEnabled) return false;
  if (!state.sessionUnlocked || !state.user) return false;
  if (!els.viewChat || els.viewChat.classList.contains("hidden")) return false;
  if (document.visibilityState !== "visible") return false;
  if (state.pickingMedia) return false;
  if (!isNightSleepWindow()) return false;
  if (isSleepGuardSnoozed()) return false;
  return true;
}

function recordUserActivity() {
  if (state.sleepGuardOpen) return;
  state.lastUserActivityMs = Date.now();
  if (state.listenersPausedReason && document.visibilityState === "visible") {
    resumeFirestoreListenersIfPaused();
  }
}

function closeSleepGuardModal() {
  state.sleepGuardOpen = false;
  if (state.sleepGuardCountdownId) {
    clearInterval(state.sleepGuardCountdownId);
    state.sleepGuardCountdownId = null;
  }
  if (els.sleepGuardModal) {
    els.sleepGuardModal.classList.add("hidden");
  }
}

function openSleepGuardModal() {
  if (state.sleepGuardOpen || !els.sleepGuardModal) return;
  state.sleepGuardOpen = true;
  state.sleepGuardRemainingSec = SLEEP_GUARD_COUNTDOWN_SEC;
  if (els.sleepGuardDesc) {
    els.sleepGuardDesc.textContent = t("sleepModalDesc", state.sleepGuardRemainingSec);
  }
  els.sleepGuardModal.classList.remove("hidden");
  triggerHaptic(24);

  if (state.sleepGuardCountdownId) clearInterval(state.sleepGuardCountdownId);
  state.sleepGuardCountdownId = setInterval(() => {
    if (!state.sleepGuardOpen || document.visibilityState !== "visible") {
      closeSleepGuardModal();
      return;
    }
    state.sleepGuardRemainingSec -= 1;
    if (state.sleepGuardRemainingSec <= 0) {
      closeSleepGuardModal();
      triggerQuickEscape();
      return;
    }
    if (els.sleepGuardDesc) {
      els.sleepGuardDesc.textContent = t("sleepModalDesc", state.sleepGuardRemainingSec);
    }
  }, 1000);
}

function checkSleepGuard() {
  if (!isSleepGuardEligible()) {
    if (state.sleepGuardOpen) closeSleepGuardModal();
    return;
  }
  if (state.sleepGuardOpen) return;
  if (Date.now() - state.lastUserActivityMs >= SLEEP_GUARD_IDLE_MS) {
    if (state.camoMode) {
      triggerQuickEscape();
    } else {
      openSleepGuardModal();
    }
  }
}

function startSleepGuardLoop() {
  if (state.sleepGuardCheckId) clearInterval(state.sleepGuardCheckId);
  state.lastUserActivityMs = Date.now();
  state.sleepGuardCheckId = setInterval(checkSleepGuard, 5000);
}

// ==================== ACTIVE DEVICES UI & 2-TAB PROFILE MODAL ====================
function formatDeviceRelativeTime(tsMs, isCurrent) {
  if (isCurrent) return t("deviceActiveNow");
  if (!tsMs || tsMs <= 0) return t("deviceActiveNow");
  const diffSec = Math.max(0, Math.floor((Date.now() - tsMs) / 1000));
  if (diffSec < 120) return t("deviceActiveNow");
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return t("deviceAgoMins", mins);
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return t("deviceAgoHrs", hrs);
  const days = Math.floor(hrs / 24);
  return t("deviceAgoDays", days);
}

function renderActiveDevices() {
  const listEl = els.activeDevicesList;
  const currentId = getOrCreateDeviceId();
  let items = Array.isArray(state.activeDevices) ? [...state.activeDevices] : [];
  if (items.length === 0 && state.user) {
    const cur = detectCurrentDeviceInfo();
    items = [{
      id: currentId,
      label: cur.label,
      platform: cur.platform,
      lastActiveMs: Date.now()
    }];
  }
  items.sort((a, b) => {
    if (a.id === currentId && b.id !== currentId) return -1;
    if (b.id === currentId && a.id !== currentId) return 1;
    return (b.lastActiveMs || 0) - (a.lastActiveMs || 0);
  });

  if (els.activeDevicesBadge) {
    els.activeDevicesBadge.textContent = String(items.length);
  }
  if (!listEl) return;
  listEl.replaceChildren();

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "devices-empty";
    empty.textContent = t("devicesEmpty");
    listEl.appendChild(empty);
    return;
  }

  for (const dev of items) {
    const isCurrent = dev.id === currentId;
    const row = document.createElement("div");
    row.className = "device-row";

    const icon = document.createElement("span");
    icon.className = "device-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = dev.platform === "mobile" ? "📱" : "💻";

    const info = document.createElement("div");
    info.className = "device-info";

    const labelLine = document.createElement("div");
    labelLine.className = "device-label-line";

    const labelEl = document.createElement("span");
    labelEl.className = "device-label";
    labelEl.textContent = dev.label || "Device";
    labelEl.title = dev.label || "Device";
    labelLine.appendChild(labelEl);

    if (isCurrent) {
      const pill = document.createElement("span");
      pill.className = "device-this-pill";
      pill.textContent = t("deviceThisLabel");
      labelLine.appendChild(pill);
    }

    const timeEl = document.createElement("span");
    timeEl.className = "device-time tabular";
    timeEl.textContent = formatDeviceRelativeTime(dev.lastActiveMs, isCurrent);

    info.append(labelLine, timeEl);
    row.append(icon, info);

    if (!isCurrent) {
      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "device-remove-btn";
      rmBtn.textContent = t("deviceRemoveBtn");
      rmBtn.addEventListener("click", () => removeActiveDevice(dev.id, rmBtn));
      row.appendChild(rmBtn);
    }

    listEl.appendChild(row);
  }
}

async function loadActiveDevices(force = false) {
  if (!db || !state.user || state.devicesFetchInFlight) return;
  const now = Date.now();
  if (!force && state.devicesLastFetchedAtMs > 0 && (now - state.devicesLastFetchedAtMs) < 60000) {
    renderActiveDevices();
    return;
  }
  state.devicesFetchInFlight = true;
  if (els.devicesRefreshBtn) els.devicesRefreshBtn.disabled = true;
  try {
    const snap = await withTimeout(getDoc(doc(db, "users", state.user.uid)), 5000);
    const data = snap && snap.exists() ? snap.data() : null;
    const rawMap = data && data.devices && typeof data.devices === "object" ? data.devices : {};
    const list = [];
    for (const [id, entry] of Object.entries(rawMap)) {
      if (!entry || typeof entry !== "object") continue;
      list.push({
        id,
        label: String(entry.label || "Device"),
        platform: entry.platform === "mobile" ? "mobile" : "desktop",
        lastActiveMs: toTimestampMs(entry.lastActiveAt)
      });
    }
    const curId = getOrCreateDeviceId();
    if (!list.some((d) => d.id === curId)) {
      const curInfo = detectCurrentDeviceInfo();
      list.unshift({
        id: curId,
        label: curInfo.label,
        platform: curInfo.platform,
        lastActiveMs: Date.now()
      });
    }
    state.activeDevices = list;
    state.devicesLastFetchedAtMs = Date.now();
    renderActiveDevices();
  } catch {
    renderActiveDevices();
  } finally {
    state.devicesFetchInFlight = false;
    if (els.devicesRefreshBtn) els.devicesRefreshBtn.disabled = false;
  }
}

async function removeActiveDevice(deviceId, btnEl) {
  if (!db || !state.user || !deviceId) return;
  if (btnEl) btnEl.disabled = true;
  try {
    const ops = [
      setDoc(doc(db, "users", state.user.uid), {
        devices: { [deviceId]: deleteField() },
        updatedAt: serverTimestamp()
      }, { merge: true })
    ];
    if (state.roomId && state.myMemberData?.pushSubscriptions?.[deviceId]) {
      ops.push(
        setDoc(doc(db, "rooms", state.roomId, "members", state.user.uid), {
          pushSubscriptions: { [deviceId]: deleteField() }
        }, { merge: true })
      );
    }
    await Promise.allSettled(ops);
    state.activeDevices = state.activeDevices.filter((d) => d.id !== deviceId);
    renderActiveDevices();
    showToast(t("deviceRemovedToast"));
  } catch (err) {
    if (btnEl) btnEl.disabled = false;
    showToast(err && err.message ? err.message : t("errGeneric"), true);
  }
}

function switchProfileTab(tabName = "general") {
  const next = tabName === "usage" ? "usage" : (tabName === "keep" ? "keep" : "general");
  state.profileTab = next;
  const isGeneral = next === "general";
  const isUsage = next === "usage";
  const isKeep = next === "keep";
  if (els.profileTabBtnGeneral) {
    els.profileTabBtnGeneral.classList.toggle("active", isGeneral);
    els.profileTabBtnGeneral.setAttribute("aria-selected", isGeneral ? "true" : "false");
  }
  if (els.profileTabBtnUsage) {
    els.profileTabBtnUsage.classList.toggle("active", isUsage);
    els.profileTabBtnUsage.setAttribute("aria-selected", isUsage ? "true" : "false");
  }
  if (els.profileTabBtnKeep) {
    els.profileTabBtnKeep.classList.toggle("active", isKeep);
    els.profileTabBtnKeep.setAttribute("aria-selected", isKeep ? "true" : "false");
  }
  if (els.profilePanelGeneral) els.profilePanelGeneral.classList.toggle("hidden", !isGeneral);
  if (els.profilePanelUsage) els.profilePanelUsage.classList.toggle("hidden", !isUsage);
  if (els.profilePanelKeep) els.profilePanelKeep.classList.toggle("hidden", !isKeep);
  const body = els.profileModal && els.profileModal.querySelector(".profile-modal-body");
  if (body) body.scrollTop = 0;

  if (isUsage) {
    syncSyncModeUI();
    renderQuotaCard();
    refreshFirebaseQuota(false);
    renderActiveDevices();
    loadActiveDevices(false);
  } else if (isKeep) {
    renderKeepGrid();
    loadKeepItems(false);
  }
}

function openProfileModal() {
  closeAllPopovers();
  state.pendingAvatarBlob = null;
  els.profileNameInput.value = state.myProfile.displayName || "";
  els.profileStatusInput.value = state.myProfile.statusText || "";
  if (els.prefSoundToggle) els.prefSoundToggle.checked = Boolean(state.soundEnabled);
  if (els.prefHapticsToggle) els.prefHapticsToggle.checked = Boolean(state.hapticsEnabled);
  if (els.prefAppBadgeToggle) els.prefAppBadgeToggle.checked = Boolean(state.appBadgeEnabled);
  if (els.prefAutoHideToggle) els.prefAutoHideToggle.checked = Boolean(state.autoHideOnExit);
  if (els.prefSleepGuardToggle) els.prefSleepGuardToggle.checked = Boolean(state.sleepGuardEnabled);
  syncPushToggleState();
  syncFeatureTogglesDisabledUI();
  renderQuotaCard();
  refreshFirebaseQuota(false);
  renderActiveDevices();
  loadActiveDevices(false);
  switchProfileTab("general");

  if (state.myProfile.avatarUrl && isSafeUrl(state.myProfile.avatarUrl)) {
    els.myAvatarPreview.src = state.myProfile.avatarUrl;
    els.myAvatarPreview.classList.remove("hidden");
    els.myAvatarFallback.classList.add("hidden");
  } else {
    els.myAvatarPreview.classList.add("hidden");
    els.myAvatarFallback.classList.remove("hidden");
    els.myAvatarFallback.textContent = (state.myProfile.displayName || "?").charAt(0).toUpperCase();
  }
  els.profileModal.classList.remove("hidden");
}

async function handleAvatarPicked(file) {
  if (!file) return;
  try {
    const avMaxDim = CHAT_SETTINGS.maxAvatarDimension || 400;
    const avMaxBytes = CHAT_SETTINGS.maxAvatarBytes || 250 * 1024;
    const blob = await compressImageFile(file, avMaxDim, avMaxBytes);
    state.pendingAvatarBlob = blob;
    if (state.pendingAvatarObjectUrl) {
      URL.revokeObjectURL(state.pendingAvatarObjectUrl);
    }
    state.pendingAvatarObjectUrl = URL.createObjectURL(blob);
    els.myAvatarPreview.src = state.pendingAvatarObjectUrl;
    els.myAvatarPreview.classList.remove("hidden");
    els.myAvatarFallback.classList.add("hidden");
  } catch {
    showToast(t("errUploadFailed"), true);
  }
}

async function handleSaveProfile(e) {
  e.preventDefault();
  if (!db || !state.user) return;
  const newName = els.profileNameInput.value.trim();
  const newStatus = els.profileStatusInput.value.trim();
  if (!newName) return;

  setBtnLoading(els.saveProfileBtn, true);
  try {
    let avatarUrl = state.myProfile.avatarUrl || "";
    let avatarPath = state.myProfile.avatarPath || "";

    if (state.pendingAvatarBlob) {
      if (!storage) throw new Error(t("errUploadFailed"));
      const oldAvatarPath = avatarPath;
      const newAvatarPath = `avatars/${state.user.uid}/${Date.now()}.jpg`;
      const sRef = storageRef(storage, newAvatarPath);
      await uploadBytes(sRef, state.pendingAvatarBlob, { contentType: "image/jpeg" });
      avatarUrl = await getDownloadURL(sRef);
      avatarPath = newAvatarPath;
      if (oldAvatarPath && oldAvatarPath !== newAvatarPath) {
        try {
          await deleteObject(storageRef(storage, oldAvatarPath));
        } catch {}
      }
    }

    state.myProfile = { displayName: newName, statusText: newStatus, avatarUrl, avatarPath };
    setCachedMyProfile(state.user.uid, state.myProfile);
    await updateProfile(state.user, { displayName: newName });
    await setDoc(doc(db, "users", state.user.uid), {
      displayName: newName,
      statusText: newStatus,
      avatarUrl,
      avatarPath,
      updatedAt: serverTimestamp()
    }, { merge: true });

    if (state.roomId) {
      await updateMyMemberFields({ displayName: newName, statusText: newStatus, avatarUrl, avatarPath });
      const profSig = `${state.user.uid}|${state.roomId}|${newName}|${newStatus}|${avatarUrl}`;
      state.memberProfileSyncedSig = profSig;
      safeLocalSet(MEMBER_PROF_SYNC_KEY, profSig);
    }

    state.pendingAvatarBlob = null;
    if (state.pendingAvatarObjectUrl) {
      URL.revokeObjectURL(state.pendingAvatarObjectUrl);
      state.pendingAvatarObjectUrl = null;
    }
    els.profileModal.classList.add("hidden");
    showToast(t("savedProfile"));
  } catch (err) {
    showToast(err.message || t("errGeneric"), true);
  } finally {
    setBtnLoading(els.saveProfileBtn, false);
  }
}


// ==================== LIGHTBOX ====================
function formatLightboxDateTime(ms) {
  if (!ms || ms <= 0) return "";
  try {
    const locale = state.lang === "th" ? "th-TH" : "en-US";
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).format(new Date(ms));
  } catch {
    return "";
  }
}

function closeLightbox() {
  if (els.lightboxModal) els.lightboxModal.classList.add("hidden");
  if (els.lightboxVideo) {
    try { els.lightboxVideo.pause(); } catch {}
    els.lightboxVideo.removeAttribute("src");
    els.lightboxVideo.load();
    els.lightboxVideo.classList.add("hidden");
  }
  if (els.lightboxImg) {
    els.lightboxImg.removeAttribute("src");
    els.lightboxImg.classList.remove("hidden");
  }
  state.lightboxItem = null;
  state.lightboxList = [];
  state.lightboxIndex = -1;
}

function renderCurrentLightboxSlide() {
  const list = Array.isArray(state.lightboxList) ? state.lightboxList : [];
  if (list.length === 0 || state.lightboxIndex < 0 || state.lightboxIndex >= list.length) {
    closeLightbox();
    return;
  }
  const cur = list[state.lightboxIndex];
  state.lightboxItem = cur;
  const kind = cur.kind === "video" ? "video" : "image";
  const fromKeep = Boolean(cur.fromKeep);

  if (els.lightboxVideo) {
    try { els.lightboxVideo.pause(); } catch {}
  }

  if (kind === "video" && els.lightboxVideo) {
    if (els.lightboxImg) {
      els.lightboxImg.removeAttribute("src");
      els.lightboxImg.classList.add("hidden");
    }
    els.lightboxVideo.src = cur.url;
    els.lightboxVideo.classList.remove("hidden");
  } else if (els.lightboxImg) {
    if (els.lightboxVideo) {
      els.lightboxVideo.removeAttribute("src");
      els.lightboxVideo.classList.add("hidden");
    }
    els.lightboxImg.src = cur.url;
    els.lightboxImg.classList.remove("hidden");
  }

  if (els.lightboxTitle) {
    els.lightboxTitle.textContent = cur.title || (fromKeep ? t("keepCardTitle") : "");
  }
  if (els.lightboxDate) {
    els.lightboxDate.textContent = formatLightboxDateTime(cur.createdAtMs);
  }
  if (els.lightboxCounter) {
    els.lightboxCounter.textContent = list.length > 1 ? `${state.lightboxIndex + 1}/${list.length}` : "";
  }
  if (els.lightboxPrevBtn) {
    els.lightboxPrevBtn.classList.toggle("hidden", state.lightboxIndex <= 0);
  }
  if (els.lightboxNextBtn) {
    els.lightboxNextBtn.classList.toggle("hidden", state.lightboxIndex >= list.length - 1);
  }
  if (els.lightboxDeleteBtn) {
    const canDelete = fromKeep || Boolean(cur.isMe && cur.msg);
    els.lightboxDeleteBtn.classList.toggle("hidden", !canDelete);
  }
  if (els.lightboxKeepBtn) {
    els.lightboxKeepBtn.classList.toggle("hidden", fromKeep);
    els.lightboxKeepBtn.disabled = false;
  }
  if (els.lightboxDownload) {
    els.lightboxDownload.href = cur.url;
    els.lightboxDownload.setAttribute("download", cur.fileName || (kind === "video" ? "video.mp4" : "photo.jpg"));
  }
}

function navigateLightbox(delta) {
  const list = Array.isArray(state.lightboxList) ? state.lightboxList : [];
  if (list.length <= 1) return;
  const nextIdx = state.lightboxIndex + delta;
  if (nextIdx < 0 || nextIdx >= list.length) return;
  state.lightboxIndex = nextIdx;
  renderCurrentLightboxSlide();
}

function openLightboxGallery(items, startIndex = 0) {
  const safeList = (Array.isArray(items) ? items : []).filter((it) => it && isSafeUrl(it.url));
  if (safeList.length === 0) return;
  state.lightboxList = safeList;
  state.lightboxIndex = Math.max(0, Math.min(safeList.length - 1, startIndex));
  renderCurrentLightboxSlide();
  if (els.lightboxModal) els.lightboxModal.classList.remove("hidden");
}

function openLightbox(url, fileName, opts = {}) {
  if (!isSafeUrl(url)) return;
  const kind = opts.kind === "video" ? "video" : "image";
  openLightboxGallery([{
    url,
    fileName: fileName || (kind === "video" ? "video.mp4" : "photo.jpg"),
    kind,
    mediaPath: opts.mediaPath || "",
    fileSize: Number(opts.fileSize) || 0,
    mimeType: opts.mimeType || (kind === "video" ? "video/mp4" : "image/jpeg"),
    fromKeep: Boolean(opts.fromKeep),
    keepItem: opts.keepItem || null,
    msg: opts.msg || null,
    isMe: Boolean(opts.isMe),
    title: opts.title || "",
    createdAtMs: Number(opts.createdAtMs) || 0
  }], 0);
}

function openChatMediaLightbox(targetMsg) {
  if (!targetMsg || !isSafeUrl(targetMsg.mediaUrl)) return;
  const allMsgs = [...(state.olderMessages || []), ...(state.liveMessages || [])];
  const seenIds = new Set();
  const gallery = [];
  for (const m of allMsgs) {
    if (!m || m.deleted || !isSafeUrl(m.mediaUrl)) continue;
    if (m.type !== "image" && m.type !== "video") continue;
    if (m.id && seenIds.has(m.id)) continue;
    if (m.id) seenIds.add(m.id);
    const isMe = Boolean(state.user && m.senderId === state.user.uid);
    const senderName = isMe
      ? (state.myProfile.displayName || (state.lang === "th" ? "ฉัน" : "Me"))
      : (state.partnerProfile?.displayName || (state.lang === "th" ? "คู่สนทนา" : "Partner"));
    gallery.push({
      url: m.mediaUrl,
      fileName: m.fileName || (m.type === "video" ? "video.mp4" : "photo.jpg"),
      kind: m.type === "video" ? "video" : "image",
      mediaPath: m.mediaPath || "",
      fileSize: Number(m.fileSize) || 0,
      mimeType: m.mimeType || (m.type === "video" ? "video/mp4" : "image/jpeg"),
      fromKeep: false,
      msg: m,
      isMe,
      title: senderName,
      createdAtMs: toTimestampMs(m.createdAt)
    });
  }
  const idx = gallery.findIndex((g) => (g.msg && targetMsg.id && g.msg.id === targetMsg.id) || g.url === targetMsg.mediaUrl);
  if (idx >= 0) {
    openLightboxGallery(gallery, idx);
  } else {
    const isMe = Boolean(state.user && targetMsg.senderId === state.user.uid);
    openLightbox(targetMsg.mediaUrl, targetMsg.fileName || "image.jpg", {
      kind: targetMsg.type === "video" ? "video" : "image",
      mediaPath: targetMsg.mediaPath || "",
      fileSize: targetMsg.fileSize || 0,
      mimeType: targetMsg.mimeType || "image/jpeg",
      msg: targetMsg,
      isMe,
      createdAtMs: toTimestampMs(targetMsg.createdAt)
    });
  }
}

// ==================== KEEP (PRIVATE VAULT) ====================
function classifyKeepKind(mimeType = "", fileName = "") {
  const mime = String(mimeType).toLowerCase();
  const name = String(fileName).toLowerCase();
  if (mime.startsWith("image/") || /\.(png|jpe?g|webp|gif|heic)$/i.test(name)) return "image";
  if (mime.startsWith("video/") || /\.(mp4|mov|m4v|webm)$/i.test(name)) return "video";
  return "file";
}

function getKeepMonthKeyAndLabel(ms) {
  const dt = new Date(ms || Date.now());
  const y = dt.getFullYear();
  const m = dt.getMonth();
  const key = `${y}-${String(m + 1).padStart(2, "0")}`;
  let label = key;
  try {
    const locale = state.lang === "th" ? "th-TH" : "en-US";
    label = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(dt);
  } catch {}
  return { key, label };
}

function syncKeepSelectUI() {
  const on = Boolean(state.keepSelectMode);
  if (els.keepSelectBtn) {
    els.keepSelectBtn.classList.toggle("active", on);
    els.keepSelectBtn.textContent = on ? t("keepCancelSelectBtn") : t("keepSelectBtn");
  }
  const count = state.keepSelectedIds.size;
  if (els.keepSelectBar) {
    els.keepSelectBar.classList.toggle("hidden", !on);
  }
  if (els.keepSelectCount) {
    els.keepSelectCount.textContent = t("keepSelectedCount", count);
  }
  if (els.keepDeleteSelectedBtn) {
    els.keepDeleteSelectedBtn.disabled = count === 0;
  }
}

function toggleKeepItemSelection(id) {
  if (!id) return;
  if (state.keepSelectedIds.has(id)) {
    state.keepSelectedIds.delete(id);
  } else {
    state.keepSelectedIds.add(id);
  }
  renderKeepGrid();
}

function renderKeepGrid() {
  if (!els.keepGrid) return;
  const allItems = Array.isArray(state.keepItems) ? state.keepItems : [];
  const totalBytes = allItems.reduce((sum, it) => sum + (Number(it.fileSize) || 0), 0);
  if (els.keepSummaryNote) {
    els.keepSummaryNote.textContent = allItems.length > 0
      ? t("keepSummary", allItems.length, formatBytes(totalBytes))
      : t("keepSummaryEmpty");
  }
  if (els.keepFilterBar) {
    els.keepFilterBar.querySelectorAll(".keep-filter-btn").forEach((btn) => {
      const f = btn.dataset.filter || "media";
      btn.classList.toggle("active", f === state.keepFilter);
    });
  }
  syncKeepSelectUI();

  const filtered = allItems.filter((it) => {
    if (state.keepFilter === "media") return it.kind === "image" || it.kind === "video";
    if (state.keepFilter === "file") return it.kind === "file";
    if (state.keepFilter === "text") return it.kind === "text";
    return true;
  });

  els.keepGrid.replaceChildren();
  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "keep-empty";
    empty.style.whiteSpace = "pre-line";
    empty.textContent = t("keepEmpty");
    els.keepGrid.appendChild(empty);
    return;
  }

  // Group items by Month & Year
  const groups = [];
  const groupMap = new Map();
  for (const item of filtered) {
    const { key, label } = getKeepMonthKeyAndLabel(item.createdAtMs);
    let grp = groupMap.get(key);
    if (!grp) {
      grp = { key, label, items: [] };
      groupMap.set(key, grp);
      groups.push(grp);
    }
    grp.items.push(item);
  }

  const mediaGalleryItems = state.keepFilter === "media"
    ? filtered
        .filter((it) => isSafeUrl(it.mediaUrl))
        .map((it) => ({
          url: it.mediaUrl,
          fileName: it.fileName || (it.kind === "video" ? "video.mp4" : "photo.jpg"),
          kind: it.kind === "video" ? "video" : "image",
          mediaPath: it.storagePath || "",
          fileSize: Number(it.fileSize) || 0,
          mimeType: it.mimeType || "",
          fromKeep: true,
          keepItem: it,
          title: t("keepCardTitle"),
          createdAtMs: Number(it.createdAtMs) || 0
        }))
    : [];

  for (const grp of groups) {
    const sec = document.createElement("section");
    sec.className = "keep-month-section";

    const hdr = document.createElement("div");
    hdr.className = "keep-month-header";
    hdr.textContent = grp.label;
    sec.appendChild(hdr);

    if (state.keepFilter === "media") {
      const grid = document.createElement("div");
      grid.className = "keep-month-grid";

      for (const item of grp.items) {
        const isSelected = state.keepSelectedIds.has(item.id);
        const tile = document.createElement("div");
        tile.className = "keep-tile" + (item.kind === "video" ? " keep-video-tile" : "") + (isSelected ? " selected" : "");

        if (item.kind === "image" && isSafeUrl(item.mediaUrl)) {
          const img = document.createElement("img");
          img.className = "keep-thumb";
          img.src = item.mediaUrl;
          img.alt = item.fileName || "Keep photo";
          img.loading = "lazy";
          tile.appendChild(img);
        } else if (item.kind === "video" && isSafeUrl(item.mediaUrl)) {
          const vid = document.createElement("video");
          vid.className = "keep-thumb";
          vid.src = item.mediaUrl;
          vid.muted = true;
          vid.playsInline = true;
          vid.preload = "metadata";
          const badge = document.createElement("span");
          badge.className = "keep-video-badge";
          badge.textContent = "▶";
          tile.append(vid, badge);
        }

        if (state.keepSelectMode) {
          const chk = document.createElement("span");
          chk.className = `keep-check-circle${isSelected ? " checked" : ""}`;
          chk.textContent = isSelected ? "✓" : "";
          tile.appendChild(chk);
        }

        tile.addEventListener("click", () => {
          if (state.keepSelectMode) {
            toggleKeepItemSelection(item.id);
            return;
          }
          const idx = mediaGalleryItems.findIndex((g) => g.keepItem && g.keepItem.id === item.id);
          if (idx >= 0) {
            openLightboxGallery(mediaGalleryItems, idx);
          }
        });

        grid.appendChild(tile);
      }
      sec.appendChild(grid);
    } else {
      const col = document.createElement("div");
      col.className = "keep-list-col";

      for (const item of grp.items) {
        const isSelected = state.keepSelectedIds.has(item.id);
        const row = document.createElement("div");
        row.className = `keep-list-row${isSelected ? " selected" : ""}`;

        const icon = document.createElement("div");
        icon.className = "keep-list-icon";
        icon.innerHTML = item.kind === "text"
          ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
          : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';

        const info = document.createElement("div");
        info.className = "keep-list-info";

        if (item.kind === "text") {
          const txtEl = document.createElement("div");
          txtEl.className = "keep-text-preview";
          txtEl.textContent = item.text || "";
          const sub = document.createElement("div");
          sub.className = "keep-list-sub tabular";
          sub.textContent = formatLightboxDateTime(item.createdAtMs);
          info.append(txtEl, sub);
        } else {
          const titleEl = document.createElement("div");
          titleEl.className = "keep-list-title";
          titleEl.textContent = item.fileName || "file";
          const sub = document.createElement("div");
          sub.className = "keep-list-sub tabular";
          sub.textContent = `${formatBytes(Number(item.fileSize) || 0)} • ${formatLightboxDateTime(item.createdAtMs)}`;
          info.append(titleEl, sub);
        }

        row.append(icon, info);

        if (state.keepSelectMode) {
          const chk = document.createElement("span");
          chk.className = `keep-check-circle${isSelected ? " checked" : ""}`;
          chk.style.position = "static";
          chk.textContent = isSelected ? "✓" : "";
          row.appendChild(chk);
        } else {
          const acts = document.createElement("div");
          acts.className = "keep-row-actions";
          if (item.kind === "text" && item.text) {
            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "keep-row-btn";
            copyBtn.textContent = t("actCopy");
            copyBtn.addEventListener("click", async (e) => {
              e.stopPropagation();
              const ok = await copyTextToClipboard(item.text);
              if (ok) showToast(t("copiedMsg"));
            });
            acts.appendChild(copyBtn);
          }
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "keep-row-btn danger";
          delBtn.textContent = t("actDelete");
          delBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            deleteKeepItem(item);
          });
          acts.appendChild(delBtn);
          row.appendChild(acts);
        }

        row.addEventListener("click", () => {
          if (state.keepSelectMode) {
            toggleKeepItemSelection(item.id);
            return;
          }
          if (item.kind === "file" && isSafeUrl(item.mediaUrl)) {
            window.open(item.mediaUrl, "_blank", "noopener,noreferrer");
          }
        });

        col.appendChild(row);
      }
      sec.appendChild(col);
    }

    els.keepGrid.appendChild(sec);
  }
}

async function loadKeepItems(force = false) {
  if (!db || !state.user || state.keepFetchInFlight) return;
  if (!force && state.keepLoadedForUid === state.user.uid) {
    renderKeepGrid();
    return;
  }
  state.keepFetchInFlight = true;
  if (els.keepRefreshBtn) els.keepRefreshBtn.disabled = true;
  try {
    const q = query(
      collection(db, "users", state.user.uid, "keep"),
      orderBy("createdAtMs", "desc"),
      limit(150)
    );
    const snap = await withTimeout(getDocs(q), 6000);
    const items = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() || {};
      items.push({ id: docSnap.id, ...d });
    });
    state.keepItems = items;
    state.keepLoadedForUid = state.user.uid;
    renderKeepGrid();
  } catch (err) {
    console.warn("Load Keep items error:", err);
    renderKeepGrid();
  } finally {
    state.keepFetchInFlight = false;
    if (els.keepRefreshBtn) els.keepRefreshBtn.disabled = false;
  }
}

async function uploadBlobToKeep(blob, fileName, kind, mimeType) {
  if (!db || !storage || !state.user) throw new Error(t("keepSaveFailed"));
  const maxBytes = Number(CHAT_SETTINGS.maxFileBytes) || 25 * 1024 * 1024;
  if (blob.size > maxBytes) {
    throw new Error(t("errFileSize"));
  }
  if (state.keepLoadedForUid !== state.user.uid) {
    await loadKeepItems(false);
  }
  const safeName = (fileName || "file").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "file";
  const itemRef = doc(collection(db, "users", state.user.uid, "keep"));
  const storagePath = `keep/${state.user.uid}/${itemRef.id}_${safeName}`;
  const sRef = storageRef(storage, storagePath);
  await uploadBytes(sRef, blob, { contentType: mimeType || blob.type || "application/octet-stream" });
  const mediaUrl = await getDownloadURL(sRef);
  const nowMs = Date.now();
  const payload = {
    kind,
    fileName: fileName || safeName,
    fileSize: Number(blob.size) || 0,
    mimeType: mimeType || blob.type || "application/octet-stream",
    mediaUrl,
    storagePath,
    createdAtMs: nowMs,
    createdAt: serverTimestamp()
  };
  await setDoc(itemRef, payload);
  state.keepItems = [{ id: itemRef.id, ...payload }, ...state.keepItems.filter((it) => it.id !== itemRef.id)];
  state.keepLoadedForUid = state.user.uid;
  if (state.profileTab === "keep") renderKeepGrid();
  return itemRef.id;
}

async function handleKeepFilePick(fileList) {
  if (!fileList || fileList.length === 0 || state.keepUploadInFlight) return;
  if (!db || !storage || !state.user) return;
  state.keepUploadInFlight = true;
  if (els.keepUploadBtn) els.keepUploadBtn.disabled = true;
  showToast(t("keepUploadingToast"));
  let savedCount = 0;
  try {
    if (state.keepLoadedForUid !== state.user.uid) {
      await loadKeepItems(false);
    }
    for (const file of Array.from(fileList)) {
      const kind = classifyKeepKind(file.type, file.name);
      let blob = file;
      let mime = file.type || "application/octet-stream";
      if (kind === "image") {
        blob = await compressImageFile(file, CHAT_SETTINGS.maxImageDimension || 1920, CHAT_SETTINGS.maxImageBytes || 1500 * 1024);
        mime = "image/jpeg";
      }
      await uploadBlobToKeep(blob, file.name, kind, mime);
      savedCount += 1;
    }
    if (savedCount > 0) showToast(t("keepSavedToast"));
  } catch (err) {
    showToast(err && err.message ? err.message : t("keepSaveFailed"), true);
  } finally {
    state.keepUploadInFlight = false;
    if (els.keepUploadBtn) els.keepUploadBtn.disabled = false;
  }
}

async function saveChatTextToKeep(msg) {
  if (!db || !state.user || !msg || !msg.text) return;
  const textVal = String(msg.text).trim();
  if (!textVal) return;
  if (state.keepLoadedForUid !== state.user.uid) {
    await loadKeepItems(false);
  }
  const already = state.keepItems.some((it) => it.kind === "text" && ((msg.id && it.sourceMsgId === msg.id) || it.text === textVal));
  if (already) {
    showToast(t("keepAlreadyToast"));
    return;
  }
  try {
    const itemRef = doc(collection(db, "users", state.user.uid, "keep"));
    const nowMs = Date.now();
    const payload = {
      kind: "text",
      text: textVal,
      sourceMsgId: msg.id || "",
      fileSize: 0,
      createdAtMs: nowMs,
      createdAt: serverTimestamp()
    };
    await setDoc(itemRef, payload);
    state.keepItems = [{ id: itemRef.id, ...payload }, ...state.keepItems.filter((it) => it.id !== itemRef.id)];
    state.keepLoadedForUid = state.user.uid;
    if (state.profileTab === "keep") renderKeepGrid();
    showToast(t("keepSavedToast"));
  } catch (err) {
    showToast(err && err.message ? err.message : t("keepSaveFailed"), true);
  }
}

async function saveChatMediaToKeep(media) {
  if (!db || !state.user || !media || !isSafeUrl(media.url)) return;
  if (state.keepLoadedForUid !== state.user.uid) {
    await loadKeepItems(false);
  }
  const already = state.keepItems.some((it) => it.sourceUrl === media.url || it.mediaUrl === media.url);
  if (already) {
    showToast(t("keepAlreadyToast"));
    return;
  }
  try {
    const kind = media.kind || classifyKeepKind(media.mimeType, media.fileName);
    let copied = false;
    try {
      if (storage) {
        const res = await fetch(media.url);
        if (res && res.ok) {
          const blob = await res.blob();
          const id = await uploadBlobToKeep(blob, media.fileName || "media", kind, media.mimeType || blob.type);
          const idx = state.keepItems.findIndex((it) => it.id === id);
          if (idx >= 0) state.keepItems[idx].sourceUrl = media.url;
          await setDoc(doc(db, "users", state.user.uid, "keep", id), { sourceUrl: media.url }, { merge: true });
          copied = true;
        }
      }
    } catch {}

    if (!copied) {
      const itemRef = doc(collection(db, "users", state.user.uid, "keep"));
      const nowMs = Date.now();
      const payload = {
        kind,
        fileName: media.fileName || "media",
        fileSize: Number(media.fileSize) || 0,
        mimeType: media.mimeType || "application/octet-stream",
        mediaUrl: media.url,
        sourceUrl: media.url,
        storagePath: "",
        createdAtMs: nowMs,
        createdAt: serverTimestamp()
      };
      await setDoc(itemRef, payload);
      state.keepItems = [{ id: itemRef.id, ...payload }, ...state.keepItems.filter((it) => it.id !== itemRef.id)];
      state.keepLoadedForUid = state.user.uid;
      if (state.profileTab === "keep") renderKeepGrid();
    }
    showToast(t("keepSavedToast"));
  } catch (err) {
    showToast(err && err.message ? err.message : t("keepSaveFailed"), true);
  }
}

function deleteKeepItem(item, onDeleted = null) {
  if (!db || !state.user || !item || !item.id) return;
  showConfirmModal(t("keepConfirmDelete"), async () => {
    try {
      await deleteDoc(doc(db, "users", state.user.uid, "keep", item.id));
      if (storage && item.storagePath) {
        try {
          await deleteObject(storageRef(storage, item.storagePath));
        } catch {}
      }
      state.keepItems = state.keepItems.filter((it) => it.id !== item.id);
      state.keepSelectedIds.delete(item.id);
      renderKeepGrid();
      showToast(t("keepDeletedToast"));
      if (typeof onDeleted === "function") onDeleted();
    } catch (err) {
      showToast(err && err.message ? err.message : t("errGeneric"), true);
    }
  });
}

function deleteSelectedKeepItems() {
  if (!db || !state.user || state.keepSelectedIds.size === 0) return;
  const ids = Array.from(state.keepSelectedIds);
  const targets = state.keepItems.filter((it) => ids.includes(it.id));
  if (targets.length === 0) return;
  showConfirmModal(t("keepConfirmDeleteMulti", targets.length), async () => {
    try {
      await Promise.allSettled(
        targets.map(async (item) => {
          await deleteDoc(doc(db, "users", state.user.uid, "keep", item.id));
          if (storage && item.storagePath) {
            try {
              await deleteObject(storageRef(storage, item.storagePath));
            } catch {}
          }
        })
      );
      const delSet = new Set(ids);
      state.keepItems = state.keepItems.filter((it) => !delSet.has(it.id));
      state.keepSelectedIds.clear();
      state.keepSelectMode = false;
      renderKeepGrid();
      showToast(t("keepDeletedToast"));
    } catch (err) {
      showToast(err && err.message ? err.message : t("errGeneric"), true);
    }
  });
}

// ==================== INPUT AUTO-GROW ====================
function autoGrowInput() {
  els.msgInput.style.height = "auto";
  els.msgInput.style.height = `${Math.min(120, els.msgInput.scrollHeight)}px`;
}

// ==================== WIRE EVENTS ====================
function initEvents() {
  // Language toggle buttons
  document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", toggleLanguage));

  // Back / Close buttons
  ["auth-back-btn", "chat-back-btn"].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener("click", triggerQuickEscape);
  });

  // Decoy Delete / Secret Username form
  if (els.authForm) els.authForm.addEventListener("submit", handleAuthSubmit);
  if (els.authCancelBtn) els.authCancelBtn.addEventListener("click", triggerQuickEscape);

  // Minimalist composer Mic <-> Send toggle + Camera + Quick Emoji bar
  const syncComposerActionBtn = () => {
    const hasContent = Boolean(
      (els.msgInput && els.msgInput.value.trim().length > 0) ||
      state.pendingAttachment ||
      state.editTarget
    );
    if (els.sendBtn) els.sendBtn.classList.toggle("hidden", !hasContent);
    if (els.voiceStartBtn) els.voiceStartBtn.classList.toggle("hidden", hasContent);
  };
  window.__syncComposerActionBtn = syncComposerActionBtn;
  syncComposerActionBtn();

  if (els.attachCameraBtn && els.cameraInput) {
    els.attachCameraBtn.addEventListener("click", () => {
      markPickingMedia(true);
      els.cameraInput.click();
    });
    els.cameraInput.addEventListener("change", (e) => {
      markPickingMedia(false);
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (f) handleImagePicked(f);
    });
  }

  if (els.quickEmojiBtn && els.quickEmojiBar) {
    const quickEmojis = ["😊", "❤️", "😂", "👍", "🥰", "🥺", "🔥", "🙏"];
    els.quickEmojiBar.replaceChildren();
    quickEmojis.forEach((em) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "emoji-pick-btn";
      b.textContent = em;
      b.addEventListener("click", () => {
        els.msgInput.value += em;
        els.msgInput.dispatchEvent(new Event("input"));
        els.msgInput.focus();
      });
      els.quickEmojiBar.appendChild(b);
    });
    els.quickEmojiBtn.addEventListener("click", () => {
      els.quickEmojiBar.classList.toggle("hidden");
    });
  }

  // Pagination & Scroll tracking
  let timelineStickyBottom = true;
  els.loadMoreBtn.addEventListener("click", loadOlderMessages);
  const cancelInitialScrollLock = () => { state.initialScrollUntilMs = 0; };
  els.timeline.addEventListener("touchstart", cancelInitialScrollLock, { passive: true });
  els.timeline.addEventListener("wheel", cancelInitialScrollLock, { passive: true });
  const isMobileTouchUi =
    isIosDevice() ||
    /Android|Mobile|iPhone|iPad|iPod/i.test(navigator.userAgent || "") ||
    Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);

  let scrollCheckRaf = 0;
  els.timeline.addEventListener("scroll", () => {
    if (scrollCheckRaf) return;
    scrollCheckRaf = requestAnimationFrame(() => {
      scrollCheckRaf = 0;
      const nearBot = isNearBottom();
      timelineStickyBottom = nearBot;
      // On mobile/touch (Option A): disable auto-load during momentum scroll to prevent iOS jump/stutter and save Reads (user taps #load-more-btn)
      if (!isMobileTouchUi) {
        const prefetchPx = 220;
        const cooldownOk = Date.now() - (state.lastOlderLoadEndMs || 0) >= 500;
        if (
          state.initialScrollDone &&
          performance.now() > state.initialScrollUntilMs &&
          cooldownOk &&
          els.timeline.scrollTop < prefetchPx &&
          state.hasMoreOlder &&
          !state.isLoadingOlder
        ) {
          loadOlderMessages();
        }
      }
      if (nearBot && state.unreadNewCount > 0) {
        state.unreadNewCount = 0;
        els.newMsgBtn.classList.add("hidden");
      }
    });
  }, { passive: true });
  els.newMsgBtn.addEventListener("click", () => {
    scrollToBottom();
    state.unreadNewCount = 0;
    els.newMsgBtn.classList.add("hidden");
  });

  // Quick Escape: Double-tap / Double-click empty area anywhere (chat, auth, or decoy) within quickEscapeWindowMs
  document.addEventListener("pointerup", (e) => {
    if (e.button && e.button !== 0) return;
    const now = performance.now();
    if (now < state.quickEscapeReadyAt) {
      state.lastEmptyTapMs = 0;
      return;
    }
    if (!isEmptyEscapeTarget(e.target)) {
      state.lastEmptyTapMs = 0;
      return;
    }
    if (now - state.lastEmptyTapMs <= CHAT_SETTINGS.quickEscapeWindowMs) {
      state.lastEmptyTapMs = 0;
      triggerQuickEscape();
    } else {
      state.lastEmptyTapMs = now;
    }
  });

  // Composer inputs (unified + button auto-routes images vs files)
  if (els.attachImgBtn && els.imageInput) {
    els.attachImgBtn.addEventListener("click", () => {
      markPickingMedia(true);
      els.imageInput.click();
    });
    els.imageInput.addEventListener("change", (e) => {
      markPickingMedia(false);
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (f) handleImagePicked(f);
    });
  }
  if (els.attachFileBtn && els.fileInput) {
    els.attachFileBtn.addEventListener("click", () => {
      markPickingMedia(true);
      els.fileInput.click();
    });
    els.fileInput.addEventListener("change", (e) => {
      markPickingMedia(false);
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (f) handleFilePicked(f);
    });
  }
  els.cancelReplyBtn.addEventListener("click", cancelReply);
  els.cancelEditBtn.addEventListener("click", () => {
    cancelEdit();
    els.msgInput.value = "";
    autoGrowInput();
    if (els.quickEmojiBar) els.quickEmojiBar.classList.add("hidden");
    if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
  });
  els.cancelAttachBtn.addEventListener("click", clearPendingAttachment);

  els.msgInput.addEventListener("input", () => {
    autoGrowInput();
    if (window.__syncComposerActionBtn) window.__syncComposerActionBtn();
    if (els.msgInput.value.trim()) notifyTypingActivity();
    else clearTypingActivity();
  });

  els.msgInput.addEventListener("blur", () => {
    clearTypingActivity();
  });

  els.msgInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      handleSendMessage(true);
    }
  });

  // Prevent Send button from stealing focus & dismissing iOS keyboard
  let sendBtnHandledTouch = false;
  els.sendBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
  });
  els.sendBtn.addEventListener("mousedown", (e) => {
    e.preventDefault();
  });
  els.sendBtn.addEventListener("touchend", (e) => {
    const touch = e.changedTouches && e.changedTouches[0];
    if (touch) {
      const r = els.sendBtn.getBoundingClientRect();
      if (
        touch.clientX < r.left - 8 ||
        touch.clientX > r.right + 8 ||
        touch.clientY < r.top - 8 ||
        touch.clientY > r.bottom + 8
      ) {
        return;
      }
    }
    e.preventDefault();
    sendBtnHandledTouch = true;
    handleSendMessage(true);
    setTimeout(() => { sendBtnHandledTouch = false; }, 400);
  });
  els.sendBtn.addEventListener("click", () => {
    if (sendBtnHandledTouch) {
      sendBtnHandledTouch = false;
      return;
    }
    handleSendMessage(true);
  });

  // Voice recording
  els.voiceStartBtn.addEventListener("click", startVoiceRecording);
  els.voiceCancelBtn.addEventListener("click", cancelVoiceRecording);
  els.voiceSendBtn.addEventListener("click", finishVoiceRecording);

  // Header Camo Mode, IDE Run, Silent Alert/DND, Search & Quick-Lock & Pinned Bar
  if (els.camoModeBtn) els.camoModeBtn.addEventListener("click", toggleCamoMode);
  if (els.camoRunBtn) els.camoRunBtn.addEventListener("click", triggerQuickEscape);
  if (els.camoUnlockForm) els.camoUnlockForm.addEventListener("submit", handleCamoUnlockSubmit);
  if (els.camoUnlockCancelBtn) els.camoUnlockCancelBtn.addEventListener("click", closeCamoUnlockModal);
  if (els.camoUnlockModal) {
    els.camoUnlockModal.addEventListener("click", (e) => {
      if (e.target === els.camoUnlockModal) closeCamoUnlockModal();
    });
  }
  if (els.silentAlertBtn) {
    els.silentAlertBtn.addEventListener("click", () => {
      setMySilentAlert(!state.mySilentAlert);
    });
  }
  if (els.silentAlertOffBtn) {
    els.silentAlertOffBtn.addEventListener("click", () => setMySilentAlert(false));
  }
  if (els.decoyBackBtn) els.decoyBackBtn.addEventListener("click", triggerQuickEscape);
  if (els.decoyExitBtn) els.decoyExitBtn.addEventListener("click", triggerQuickEscape);
  if (els.decoyVerifyBtn) {
    els.decoyVerifyBtn.addEventListener("click", async () => {
      setBtnLoading(els.decoyVerifyBtn, true);
      if (els.decoyDiagStatus) els.decoyDiagStatus.classList.add("hidden");
      await new Promise((resolve) => setTimeout(resolve, 650));
      setBtnLoading(els.decoyVerifyBtn, false);
      if (els.decoyDiagStatus) {
        els.decoyDiagStatus.textContent = t("decoyVerifyOk");
        els.decoyDiagStatus.classList.remove("hidden");
      }
    });
  }
  if (els.openSearchBtn) els.openSearchBtn.addEventListener("click", () => openSearchModal("search"));
  if (els.quickLockBtn) els.quickLockBtn.addEventListener("click", lockSessionToDecoy);
  if (els.pinnedJumpBtn) {
    els.pinnedJumpBtn.addEventListener("click", () => {
      if (state.pinnedMessage && state.pinnedMessage.id) jumpToMessage(state.pinnedMessage.id);
    });
  }
  if (els.unpinBtn) {
    els.unpinBtn.addEventListener("click", () => {
      if (state.pinnedMessage) togglePinMessage(state.pinnedMessage);
    });
  }

  // Search & Media Gallery modal
  if (els.closeSearchBtn) els.closeSearchBtn.addEventListener("click", () => els.searchModal.classList.add("hidden"));
  if (els.searchModal) {
    els.searchModal.addEventListener("click", (e) => {
      if (e.target === els.searchModal) els.searchModal.classList.add("hidden");
    });
  }
  if (els.tabSearchBtn) els.tabSearchBtn.addEventListener("click", () => switchSearchTab("search"));
  if (els.tabMediaBtn) els.tabMediaBtn.addEventListener("click", () => switchSearchTab("media"));
  if (els.searchInput) {
    els.searchInput.addEventListener("input", () => renderSearchResults(els.searchInput.value));
  }

  // Sound & Haptics preferences
  if (els.prefSoundToggle) {
    els.prefSoundToggle.addEventListener("change", () => {
      state.soundEnabled = Boolean(els.prefSoundToggle.checked);
      safeLocalSet("ca_sfx_enabled", state.soundEnabled ? "1" : "0");
    });
  }
  if (els.prefHapticsToggle) {
    els.prefHapticsToggle.addEventListener("change", () => {
      state.hapticsEnabled = Boolean(els.prefHapticsToggle.checked);
      safeLocalSet("ca_vib_enabled", state.hapticsEnabled ? "1" : "0");
      if (state.hapticsEnabled) triggerHaptic(12);
    });
  }
  if (els.prefPushToggle) {
    els.prefPushToggle.addEventListener("change", handlePushToggleChange);
  }
  if (els.prefAppBadgeToggle) {
    els.prefAppBadgeToggle.addEventListener("change", async () => {
      const wantOn = Boolean(els.prefAppBadgeToggle.checked);
      if (wantOn && !(navigator && typeof navigator.setAppBadge === "function")) {
        els.prefAppBadgeToggle.checked = false;
        state.appBadgeEnabled = false;
        safeLocalSet("ca_opt_appBadge", "0");
        syncSwPrefs();
        showToast(t("appBadgeUnsupported"), true);
        return;
      }
      state.appBadgeEnabled = wantOn;
      safeLocalSet("ca_opt_appBadge", wantOn ? "1" : "0");
      await syncSwPrefs();
      if (!wantOn) {
        try {
          if (navigator && typeof navigator.clearAppBadge === "function") {
            await navigator.clearAppBadge();
          }
        } catch {}
      }
      showToast(t(wantOn ? "appBadgeEnabled" : "appBadgeDisabled"));
    });
  }
  if (els.prefAutoHideToggle) {
    els.prefAutoHideToggle.addEventListener("change", () => {
      state.autoHideOnExit = Boolean(els.prefAutoHideToggle.checked);
      safeLocalSet("ca_opt_autoHide", state.autoHideOnExit ? "1" : "0");
    });
  }
  if (els.prefSleepGuardToggle) {
    els.prefSleepGuardToggle.addEventListener("change", () => {
      state.sleepGuardEnabled = Boolean(els.prefSleepGuardToggle.checked);
      safeLocalSet("ca_opt_sleepGuard", state.sleepGuardEnabled ? "1" : "0");
      state.lastUserActivityMs = Date.now();
      if (!state.sleepGuardEnabled) closeSleepGuardModal();
    });
  }
  if (els.sleepAwakeBtn) {
    els.sleepAwakeBtn.addEventListener("click", () => {
      closeSleepGuardModal();
      state.lastUserActivityMs = Date.now();
    });
  }
  if (els.sleepSnoozeBtn) {
    els.sleepSnoozeBtn.addEventListener("click", () => {
      safeLocalSet(SLEEP_GUARD_SNOOZE_KEY, String(getNextMorning6amMs()));
      closeSleepGuardModal();
      state.lastUserActivityMs = Date.now();
      showToast(t("sleepSnoozedToast"));
    });
  }

  ["pointerdown", "keydown", "input", "touchstart"].forEach((evName) => {
    document.addEventListener(evName, recordUserActivity, { passive: true });
  });
  let lastMouseMoveActMs = 0;
  document.addEventListener("mousemove", () => {
    const now = Date.now();
    if (now - lastMouseMoveActMs >= 2000) {
      lastMouseMoveActMs = now;
      recordUserActivity();
    }
  }, { passive: true });
  if (els.timeline) {
    els.timeline.addEventListener("scroll", recordUserActivity, { passive: true });
  }
  startSleepGuardLoop();
  startIdleAutoPauseLoop();
  initSingleActiveTabChannel();

  // Sync Mode 3-pill selector
  [
    [els.syncModeEcoBtn, "eco"],
    [els.syncModeBalancedBtn, "balanced"],
    [els.syncModeFullBtn, "full"]
  ].forEach(([btn, mode]) => {
    if (!btn) return;
    btn.addEventListener("click", () => applySyncMode(mode));
  });

  // Profile modal 2-tab bar
  if (els.profileTabBtnGeneral) {
    els.profileTabBtnGeneral.addEventListener("click", () => switchProfileTab("general"));
  }
  if (els.profileTabBtnUsage) {
    els.profileTabBtnUsage.addEventListener("click", () => switchProfileTab("usage"));
  }
  if (els.profileTabBtnKeep) {
    els.profileTabBtnKeep.addEventListener("click", () => switchProfileTab("keep"));
  }
  if (els.keepRefreshBtn) {
    els.keepRefreshBtn.addEventListener("click", () => loadKeepItems(true));
  }
  if (els.keepUploadBtn && els.keepFileInput) {
    els.keepUploadBtn.addEventListener("click", () => {
      markPickingMedia(true);
      els.keepFileInput.click();
    });
    els.keepFileInput.addEventListener("change", (e) => {
      markPickingMedia(false);
      const files = e.target.files;
      if (files && files.length > 0) handleKeepFilePick(files);
      e.target.value = "";
    });
  }
  if (els.keepFilterBar) {
    els.keepFilterBar.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest(".keep-filter-btn");
      if (!btn) return;
      state.keepFilter = btn.dataset.filter || "media";
      state.keepSelectMode = false;
      state.keepSelectedIds.clear();
      renderKeepGrid();
    });
  }
  if (els.keepSelectBtn) {
    els.keepSelectBtn.addEventListener("click", () => {
      state.keepSelectMode = !state.keepSelectMode;
      if (!state.keepSelectMode) state.keepSelectedIds.clear();
      renderKeepGrid();
    });
  }
  if (els.keepDeleteSelectedBtn) {
    els.keepDeleteSelectedBtn.addEventListener("click", deleteSelectedKeepItems);
  }
  if (els.devicesRefreshBtn) {
    els.devicesRefreshBtn.addEventListener("click", () => loadActiveDevices(true));
  }

  // iOS Safari / PWA soft-keyboard viewport lock (full-height iframe + padding-bottom keyboard inset)
  {
    const isEmbedded = Boolean(window.parent && window.parent !== window);
    document.body.classList.toggle("is-embedded", isEmbedded);

    let lastAppliedKbH = -1;
    let kbLockRaf = 0;
    let kbLockUntil = 0;

    const lockScrollTop = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
      if (document.documentElement.scrollTop !== 0) {
        document.documentElement.scrollTop = 0;
      }
      if (document.body.scrollTop !== 0) {
        document.body.scrollTop = 0;
      }
    };

    const pinTimelineBottomNow = () => {
      if (!els.timeline) return;
      els.timeline.scrollTop = els.timeline.scrollHeight;
      timelineStickyBottom = true;
    };

    const applyKeyboardInset = (kbHeightPx) => {
      const kbH = Math.max(0, Math.round(Number(kbHeightPx) || 0));
      const wasAtBottom = timelineStickyBottom || isNearBottom();
      const changed = kbH !== lastAppliedKbH;
      lastAppliedKbH = kbH;

      document.documentElement.style.setProperty("--vv-top", "0px");
      document.documentElement.style.setProperty("--kb-height", `${kbH}px`);
      document.body.classList.toggle("kb-open", kbH > 120);
      lockScrollTop();

      if (changed && wasAtBottom) {
        pinTimelineBottomNow();
      }
    };

    const runKbLockBurst = () => {
      if (isEmbedded) {
        try {
          window.parent.postMessage({ type: "CORAL_CHAT_KB_LOCK" }, window.location.origin);
        } catch (_) {}
      }
      const target = performance.now() + 420;
      if (target > kbLockUntil) kbLockUntil = target;
      lockScrollTop();
      if (kbLockRaf) return;
      const tick = () => {
        lockScrollTop();
        if (performance.now() >= kbLockUntil) {
          kbLockRaf = 0;
          return;
        }
        kbLockRaf = requestAnimationFrame(tick);
      };
      kbLockRaf = requestAnimationFrame(tick);
    };

    const isTextInputEl = (el) => {
      if (!el || !el.tagName) return false;
      if (el.tagName === "TEXTAREA") return true;
      if (el.tagName === "INPUT") {
        const t = (el.type || "text").toLowerCase();
        return !["checkbox", "radio", "file", "button", "submit", "reset", "hidden", "range"].includes(t);
      }
      return false;
    };

    document.addEventListener("focusin", (e) => {
      if (!isTextInputEl(e.target)) return;
      if (e.target === els.msgInput) {
        timelineStickyBottom = isNearBottom();
      }
      runKbLockBurst();
    });
    document.addEventListener("focusout", (e) => {
      if (!isTextInputEl(e.target)) return;
      runKbLockBurst();
    });

    window.addEventListener("scroll", lockScrollTop, { passive: true });

    if (isEmbedded) {
      window.addEventListener("message", (event) => {
        if (event.origin !== window.location.origin) return;
        if (!event.data) return;
        if (event.data.type === "CORAL_CHAT_VIEWPORT") {
          applyKeyboardInset(event.data.kbHeight);
        } else if (event.data.type === "CORAL_CHAT_GOING_HIDDEN") {
          if (state.roomId) setPresenceOffline();
        }
      });
      try {
        window.parent.postMessage({ type: "CORAL_CHAT_VIEWPORT_REQ" }, window.location.origin);
      } catch (_) {}
    } else if (window.visualViewport) {
      let baseViewportH = Math.round(window.visualViewport.height || window.innerHeight || 0);
      const syncStandalone = () => {
        const vv = window.visualViewport;
        const heightPx = Math.round(vv.height);
        if (heightPx > baseViewportH) baseViewportH = heightPx;
        const kbH = Math.max(0, baseViewportH - heightPx);
        document.documentElement.style.setProperty("--vv-height", `${baseViewportH}px`);
        applyKeyboardInset(kbH > 80 ? kbH : 0);
      };
      window.visualViewport.addEventListener("resize", syncStandalone);
      window.visualViewport.addEventListener("scroll", syncStandalone);
      window.addEventListener("resize", syncStandalone);
      window.addEventListener("orientationchange", () => {
        baseViewportH = 0;
        setTimeout(syncStandalone, 200);
      });
      syncStandalone();
    }
  }

  // Profile modal
  els.openProfileBtn.addEventListener("click", openProfileModal);
  els.closeProfileBtn.addEventListener("click", () => els.profileModal.classList.add("hidden"));
  if (els.quotaRefreshBtn) {
    els.quotaRefreshBtn.addEventListener("click", () => {
      refreshFirebaseQuota(true);
    });
  }
  if (els.rtdbRefreshBtn) {
    els.rtdbRefreshBtn.addEventListener("click", () => {
      refreshFirebaseQuota(true);
    });
  }
  if (els.storageRefreshBtn) {
    els.storageRefreshBtn.addEventListener("click", () => {
      refreshFirebaseQuota(true);
    });
  }
  [
    [els.quotaToggleReads, "reads"],
    [els.quotaToggleWrites, "writes"],
    [els.quotaToggleDeletes, "deletes"]
  ].forEach(([btn, key]) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      state.quotaSeriesVisible[key] = !state.quotaSeriesVisible[key];
      renderQuotaCard();
    });
  });
  els.changeAvatarBtn.addEventListener("click", () => {
    markPickingMedia(true);
    els.avatarInput.click();
  });
  els.avatarInput.addEventListener("change", (e) => {
    markPickingMedia(false);
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (f) handleAvatarPicked(f);
  });
  els.profileForm.addEventListener("submit", handleSaveProfile);
  els.chatLogoutBtn.addEventListener("click", handleLogout);

  if (els.msgInput) {
    els.msgInput.addEventListener("focus", () => {
      if (state.roomId && state.sessionUnlocked) {
        markVisiblePartnerMessagesRead({ forceVisible: true });
      }
    });
  }

  // Lightbox & Confirm modal
  if (els.lightboxKeepBtn) {
    els.lightboxKeepBtn.addEventListener("click", async () => {
      const cur = state.lightboxItem;
      if (!cur || cur.fromKeep) return;
      els.lightboxKeepBtn.disabled = true;
      try {
        await saveChatMediaToKeep(cur);
      } finally {
        if (els.lightboxKeepBtn) els.lightboxKeepBtn.disabled = false;
      }
    });
  }
  if (els.lightboxDeleteBtn) {
    els.lightboxDeleteBtn.addEventListener("click", () => {
      const cur = state.lightboxItem;
      if (!cur) return;
      if (cur.fromKeep && cur.keepItem) {
        const deletedId = cur.keepItem.id;
        deleteKeepItem(cur.keepItem, () => {
          state.lightboxList = (state.lightboxList || []).filter((g) => !(g.keepItem && g.keepItem.id === deletedId));
          if (state.lightboxList.length === 0) {
            closeLightbox();
          } else {
            state.lightboxIndex = Math.min(state.lightboxIndex, state.lightboxList.length - 1);
            renderCurrentLightboxSlide();
          }
        });
      } else if (cur.isMe && cur.msg) {
        const targetMsg = cur.msg;
        closeLightbox();
        askUnsend(targetMsg);
      }
    });
  }
  if (els.lightboxPrevBtn) {
    els.lightboxPrevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      navigateLightbox(-1);
    });
  }
  if (els.lightboxNextBtn) {
    els.lightboxNextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      navigateLightbox(1);
    });
  }
  if (els.lightboxStage) {
    let lbTouchX = 0;
    let lbTouchY = 0;
    els.lightboxStage.addEventListener("touchstart", (e) => {
      const t0 = e.changedTouches && e.changedTouches[0];
      if (!t0) return;
      lbTouchX = t0.clientX;
      lbTouchY = t0.clientY;
    }, { passive: true });
    els.lightboxStage.addEventListener("touchend", (e) => {
      const t1 = e.changedTouches && e.changedTouches[0];
      if (!t1) return;
      const dx = t1.clientX - lbTouchX;
      const dy = t1.clientY - lbTouchY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        navigateLightbox(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }
  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightboxModal.addEventListener("click", (e) => {
    if (e.target === els.lightboxModal || e.target === els.lightboxStage) closeLightbox();
  });
  els.confirmCancelBtn.addEventListener("click", () => els.confirmModal.classList.add("hidden"));
  els.confirmOkBtn.addEventListener("click", () => {
    if (typeof state.confirmAction === "function") state.confirmAction();
  });

  // Global dismiss popovers / Esc key / Lightbox arrows
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".floating-popover")) {
      closeAllPopovers();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllModals();
      return;
    }
    if (els.lightboxModal && !els.lightboxModal.classList.contains("hidden")) {
      if (e.key === "ArrowLeft") navigateLightbox(-1);
      else if (e.key === "ArrowRight") navigateLightbox(1);
    }
  });

  // Online / Offline & Visibility
  const syncConn = () => {
    els.connectionBanner.classList.toggle("hidden", navigator.onLine);
    if (navigator.onLine && state.roomId && document.visibilityState === "visible") {
      setPresenceOnline();
      checkRoomFreshnessOnResume();
      markVisiblePartnerMessagesRead({ forceVisible: true });
    }
  };
  window.addEventListener("online", syncConn);
  window.addEventListener("offline", syncConn);
  syncConn();

  window.addEventListener("focus", () => {
    state.lastUserActivityMs = Date.now();
    clearHiddenAutoPauseTimer();
    setDesktopTabUnreadDot(false);
    if (state.roomId && state.sessionUnlocked) {
      claimActiveTab();
      resumeFirestoreListenersIfPaused();
      clearPendingNotificationsAndBadge();
      markVisiblePartnerMessagesRead({ forceVisible: true });
    }
    if (state.pickingMedia) {
      setTimeout(() => markPickingMedia(false), 1200);
    }
  });

  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    if (!event.data) return;
    if (event.data.type === "CORAL_CHAT_RESUMED") {
      state.lastUserActivityMs = Date.now();
      clearHiddenAutoPauseTimer();
      setDesktopTabUnreadDot(false);
      if (!state.user) return;
      if (state.sessionUnlocked && !isSessionValid()) {
        lockSessionToDecoy();
        return;
      }
      if (state.roomId && state.sessionUnlocked) {
        touchSessionAccess();
        claimActiveTab();
        resumeFirestoreListenersIfPaused();
        setPresenceOnline();
        clearPendingNotificationsAndBadge();
        markVisiblePartnerMessagesRead({ forceVisible: true });
        checkRoomFreshnessOnResume();
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      const hiddenDurationMs = state.lastHiddenAtMs > 0 ? (Date.now() - state.lastHiddenAtMs) : 0;
      state.lastHiddenAtMs = 0;
      clearHiddenAutoPauseTimer();
      state.lastUserActivityMs = Date.now();
      setDesktopTabUnreadDot(false);
      if (!state.user) return;
      if (state.sessionUnlocked && !isSessionValid()) {
        lockSessionToDecoy();
        return;
      }
      if (state.roomId && state.sessionUnlocked) {
        touchSessionAccess();
        claimActiveTab();
        const wasPaused = Boolean(state.listenersPausedReason);
        resumeFirestoreListenersIfPaused();
        setPresenceOnline();
        clearPendingNotificationsAndBadge();
        markVisiblePartnerMessagesRead({ forceVisible: true });
        if (!wasPaused && (!state.unsubMessages || hiddenDurationMs >= 4000)) {
          checkRoomFreshnessOnResume();
        }
        refreshFirebaseQuota(false);
      }
    } else {
      state.lastHiddenAtMs = Date.now();
      closeSleepGuardModal();
      if (state.user) {
        if (state.sessionUnlocked && isSessionValid()) {
          touchSessionAccess();
        }
        if (state.roomId) {
          setPresenceOffline();
          scheduleHiddenAutoPause();
        }
      }
      if (state.autoHideOnExit && CHAT_SETTINGS.autoHideOnAppSwitch !== false && !state.pickingMedia) {
        triggerQuickEscape();
      }
    }
  });

  window.addEventListener("pagehide", () => {
    setDesktopTabUnreadDot(false);
    setPresenceOffline();
  });
  window.addEventListener("beforeunload", () => {
    setDesktopTabUnreadDot(false);
    setPresenceOffline();
  });
}

// ==================== BOOTSTRAP ====================
function boot() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "CORAL_PUSH_SUB_CHANGED" && event.data.subscription) {
        if (state.user && state.roomId) {
          saveMyPushSubscriptionToFirestore(event.data.subscription).catch(() => {});
        }
      }
    });
  }

  const graceMs = Number.isFinite(Number(CHAT_SETTINGS.quickEscapeGraceMs))
    ? Math.max(0, Number(CHAT_SETTINGS.quickEscapeGraceMs))
    : 1500;
  state.quickEscapeReadyAt = performance.now() + graceMs;
  state.lastEmptyTapMs = 0;
  applyLanguage();
  applyCamoMode();
  updateSilentAlertUI();
  syncSwPrefs();
  initEvents();

  if (!auth) {
    showView("auth");
    return;
  }

  let authResolved = false;
  const authWatchdog = setTimeout(() => {
    if (authResolved) return;
    if (auth.currentUser && (state.sessionUnlocked || isSessionValid())) {
      authResolved = true;
      state.sessionUnlocked = true;
      touchSessionAccess();
      enterAuthenticatedUser(auth.currentUser);
    } else if (document.documentElement.classList.contains("session-fast-open")) {
      showView("auth");
    }
  }, 4500);

  onAuthStateChanged(auth, async (user) => {
    authResolved = true;
    clearTimeout(authWatchdog);
    state.user = user;
    if (!user) {
      state.sessionUnlocked = false;
      resetMyProfileState();
      cleanupRoomListeners();
      showView("auth");
      return;
    }

    // ตรวจสอบแคช 2 ชม. นับจากการเข้าใช้งานครั้งล่าสุด
    if (!state.sessionUnlocked && !isSessionValid()) {
      cleanupRoomListeners();
      showView("auth");
      return;
    }

    state.sessionUnlocked = true;
    touchSessionAccess();
    await enterAuthenticatedUser(user);
  });
}

boot();