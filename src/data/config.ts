/** Product configuration defaults (not live metrics). Editable later via app_settings. */

export const FIRST_REPLY_SLA_MINUTES = 8;

export const BUSINESS_HOURS = [
  { day: "mon", label: "Senin", open: "09:00", close: "17:00" },
  { day: "tue", label: "Selasa", open: "09:00", close: "17:00" },
  { day: "wed", label: "Rabu", open: "09:00", close: "17:00" },
  { day: "thu", label: "Kamis", open: "09:00", close: "17:00" },
  { day: "fri", label: "Jumat", open: "09:00", close: "17:00" },
  {
    day: "sat",
    label: "Sabtu",
    open: "09:00",
    close: "12:00",
    note: "Tutup 12:00 atau 13:00 — TBD",
  },
  { day: "sun", label: "Minggu", open: null, close: null, note: "Tutup" },
] as const;

export const HOLIDAYS = [
  { date: "2026-12-25", name: "Natal" },
  { date: "2027-03-12", name: "Nyepi" },
] as const;

export const SLA_TIERS = [
  { priority: "normal", l2Minutes: 30, l3Minutes: 60, l4Minutes: 120 },
  { priority: "high", l2Minutes: 15, l3Minutes: 30, l4Minutes: 60 },
  { priority: "urgent", l2Minutes: 5, l3Minutes: 15, l4Minutes: 30 },
] as const;
