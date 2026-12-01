export const APP_CONFIG = {
  name: "SlipFlow AI",
  subtitle: "ระบบบันทึกสลิปอัตโนมัติผ่าน LINE & n8n",
  description:
    "แดชบอร์ดติดตามรายจ่ายส่วนตัวแบบเรียลไทม์ เชื่อมต่อ LINE Bot, n8n และ Supabase Realtime",
  timezone: "Asia/Bangkok",
  locale: "th-TH",
} as const;

export const TIME_FILTERS = [
  { value: "today", label: "วันนี้" },
  { value: "month", label: "เดือนนี้" },
  { value: "all", label: "ทั้งหมด" },
] as const;

export const HIGHLIGHT_DURATION_MS = 3000;
