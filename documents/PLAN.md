# KARMA Sales AI — Build Plan

**Product:** KARMA Sales AI (ops sales B2B jewelry, Bali)  
**Canonical spec:** [`SPEC-v2.md`](./SPEC-v2.md)  
**WhatsApp (jelas):** [`WHATSAPP.md`](./WHATSAPP.md)  
**Repo:** [wayphantomme/dashboard-karmanufacture](https://github.com/wayphantomme/dashboard-karmanufacture)  
**Design UI:** simple · clean · light · white  

Spec v2 **menggantikan** arah e-com / bot-reply. Fokus: chat tidak terlewat (kategori AI + notifikasi 3×/hari + approval + eskalasi + WA Coexistence receive-only).

---

## Locked (dari SPEC-v2)

| Area | Keputusan |
|------|-----------|
| Tujuan | Sales tidak melewatkan chat |
| Kategori | Baru / Existing / Complain (+ sub-tipe); AI classify, sales koreksi |
| Existing rule | Pernah order = existing; else baru |
| Notifikasi | Pagi 09:00 · Siang (usulan 12:30) · Sore (T−30 tutup); angka dari data nyata |
| Roles | Feri (Owner) · Angita (Supervisor L3) · Ardha & Tania (Sales L1/L2, saling backup) |
| Approval | AI tidak approve; Feri/Angita setara; 1 OK cukup; block draft komersial belum OK |
| Eskalasi | L1→L2→L3→L4; SLA per prioritas; first reply 8 menit; ≥Rp150jt → L4 |
| WA | Meta **Coexistence** — inbound only; balas via WA Web |
| Pages (fitur) | Spec v2 lengkap; **nav IA** dipangkas — lihat bawah |
| Nav IA | Sales: Conversations (+ tab Follow-ups) · Dashboard · Lead: Approval · Reports · Settings: WA / jam / team |

---

## Information architecture (nav)

Spec tetap punya semua fitur; **sidebar hanya kerjaan utama**.

| Role | Sidebar |
|------|---------|
| Sales | **Conversations** (tab Inbox · Follow-ups) · **Dashboard** |
| Supervisor / Owner | + **Approval** · **Reports** |
| Admin | **Settings** → WA Sync · Jam bisnis · Team |

Fitur di dalam flow (bukan nav utama): Morning Briefing (= dashboard/notifikasi), Escalations / Quotations / Customers (dari thread chat).

Redirect: `/follow-ups` → `/conversations/follow-ups`, `/ai-reports` → `/reports`, `/morning-briefing` → `/`.

---

## Stack (locked)

Detail: [`STACK.md`](./STACK.md)

| Layer | Choice | Catatan |
|-------|--------|---------|
| App | Next.js (App Router) + TypeScript + Tailwind + PWA | Vercel |
| DB | **Neon** (Postgres) + Drizzle | `DATABASE_URL` |
| Storage | **Cloudinary** | lampiran / media chat |
| LLM | **Gemini** fallback chain | lite dulu (RPD tinggi) → flash |
| Auth | Credentials / magic link; seed 4 user (password baru) | Jangan port hash lama |
| Cron notifikasi | Vercel Cron → pagi/siang/sore WITA | Channel: email dulu |
| WA | mock → WAHA lab → Meta Coexistence | Slice belakangan |

**Gemini order (high RPD/RPM → fallback):**  
`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-3.6-flash` → `gemini-3.8-flash`

Emergent Python backend **boleh** di-port selektif; Slice 1 tidak wajib clone 1:1 — yang wajib = perilaku SPEC-v2.

---

## Open decisions (block / soft-block)

| # | Keputusan | Impact | Default sementara |
|---|-----------|--------|-------------------|
| 1 | Platform/hosting | Stack & deploy | **Locked:** Next.js → Vercel + Neon + Cloudinary + Gemini |
| 2 | Channel notifikasi (email / push / WA berbayar) | Slice notifikasi | **Email** dulu (gratis, loggable) |
| 3 | Jam siang & sore final | Cron schedule | Siang **12:30**; sore **16:30** (Sen–Jum) / **11:30 atau 12:30** (Sabtu) |
| 4 | Sabtu tutup 12:00 vs 13:00 | Jam bisnis + sore | Tandai **TBD** di seed; UI editable |
| 5 | Kapan WA Sync + 5 kredensial Meta | Slice WA | **Belakangan**; mock → (opsional unofficial lab) → Meta |
| 6 | Provider chat sementara | Adapter WA | Default **`mock`**; lab pakai **WAHA** (Docker) + nomor dummy → production **Meta** |

---

## Slice roadmap

### Slice 1 — scaffold + shell + seed team

- [x] Next.js App Router + Tailwind, light/white layout (+ PWA)
- [x] Nav ke 12 halaman (stub OK kecuali Dashboard / Conversations / Team / Hours / WA Sync / Follow-ups)
- [x] Seed 4 akun, roles, jam bisnis, holiday, SLA table
- [x] Dashboard ringkas: unreplied count, by category, SLA at-risk (seed data)
- [ ] Deploy Vercel

### Slice 2 — Conversations + kategori

- Daftar percakapan + filter kategori / assignee
- Label AI + koreksi manual
- Detail thread (seed / mock messages)
- Customer baru vs existing dari flag `hasOrdered`

### Slice 3 — Approval + Quotations + Escalations

- Approval Center (Feri/Angita)
- Block kirim penawaran / draft komersial belum OK
- Escalation timers L1–L4 + SLA 8 menit
- ≥ Rp 150jt → L4

### Slice 4 — Notifikasi 3× sehari

- Jobs pagi / siang / sore (WITA, skip non-bisnis kecuali urgent path)
- Payload per sales; Angita = gabungan; Feri = penting/terlambat saja
- Angka dari DB; empty → "belum ada data"
- Preferensi jam per sales + notification log

### Slice 5 — WhatsApp Coexistence

- Webhook verify + `X-Hub-Signature-256`
- Subscribe `messages`, `smb_message_echoes`, `history`
- Persist inbound; echo untuk deteksi balasan manual
- WhatsApp Sync page + credential env checklist
- Hormati batasan Meta (no group sync, dll.)

### Slice 6 — Follow-ups, Morning Briefing, AI Reports

- Follow-up due / carry ke briefing pagi
- Morning Briefing page = mirror notifikasi pagi
- AI Reports (klasifikasi accuracy, response time)

---

## Seed roles (Slice 1)

```ts
type Role = 'owner' | 'supervisor' | 'sales_admin'

const TEAM = [
  { name: 'Feri Antara', email: 'feri@karmajewelry.com', role: 'owner' },
  { name: 'Angita Ratna', email: 'angita@karmajewelry.com', role: 'supervisor' },
  { name: 'Ardha Wangsa', email: 'ardha@karmajewelry.com', role: 'sales_admin', backupOf: 'tania' },
  { name: 'Tania Tamara', email: 'tania@karmajewelry.com', role: 'sales_admin', backupOf: 'ardha' },
] as const
```

Password: generate baru saat seed — **jangan** import hash Emergent.

---

## Out of scope (untuk sekarang)

- Auto-send balasan WhatsApp via Cloud API (Coexistence = receive + manual reply)
- E-commerce cart / checkout
- Sync grup / call / broadcast Meta
- Port data bisnis Emergent (DB kosong; backup hanya jika diminta)

---

## Next action

1. Konfirmasi open decisions §1–5 (atau terima default sementara di atas).  
2. **Build Slice 1** — scaffold Next.js + shell 12 halaman + seed team/SLA/jam bisnis + Dashboard seed.  
