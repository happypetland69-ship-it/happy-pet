// ค่าคงที่และชื่อคีย์ localStorage

export const PETS_KEY = 'mochi-pets-v2',
  THEME_KEY = 'mochi-mode';
export const LEGACY_KEYS = ['mochi-pet-v1', 'mochi-profile-v1', 'mochi-vaccines-v1'];
export const COLORS = ['#B9AEFF', '#FFB3A7', '#9FE0C0', '#FFD98A', '#A9D4FF'];
export const STATS = [
  ['food', 'อิ่มท้อง', '#E8833A', 40],
  ['fun', 'อารมณ์', '#D9508A', 50],
];
export const FIELDS = ['type', 'sex', 'birth', 'weight'];
export const PET_LIMIT = 3;
// โปรไฟล์ผู้ใช้: เก็บในเครื่อง ต้องยินยอมก่อนบันทึก (PDPA)
export const USER_KEY = 'happypet-user',
  NOTICE_VERSION = 4;
// ล็อกอิน/ล็อกเอาต์ในเครื่อง: ไม่มีเซิร์ฟเวอร์ จึงเป็นแค่ประตูของแอป ไม่ใช่การเข้ารหัสข้อมูล
export const ACCOUNT_KEY = 'happypet-account',
  SESSION_KEY = 'happypet-session';
// แกลเลอรี่: เก็บแยกคีย์จากข้อมูลสัตว์เลี้ยง เพราะ tick() บันทึกทุกวินาที
export const GALLERY_KEY = 'happypet-gallery',
  MAX_SHOTS = 20;
export const STORAGE_ERROR = 'เบราว์เซอร์ไม่อนุญาตให้เก็บข้อมูล';
// ตรวจสอบบัตร: ผู้ใช้ส่งข้อมูลและเอกสารได้เท่านั้น การอนุมัติต้องมาจากทีมแอปบนเซิร์ฟเวอร์ (ยังไม่มี)
export const VTAG = { pending: ['รอตรวจสอบ', 'wait'], none: ['ยังไม่ผ่าน verify', 'no'] };
export const DOCS_KEY = 'happypet-docs',
  MAX_DOCS = 3;
export const SEEN_KEY = 'happypet-seen';
