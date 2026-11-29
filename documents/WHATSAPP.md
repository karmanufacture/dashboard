# WhatsApp — panduan setup (KARMA → Next.js)

> Satu kalimat: **Meta mengirim copy chat ke server kita; sales tetap balas di WhatsApp.**

---

## Peta “web”-nya — jangan tertukar

| Nama | URL / tempat | Dipakai untuk |
|------|----------------|---------------|
| **Meta for Developers** | https://developers.facebook.com/apps | Buat App, webhook, token, Phone Number ID |
| **Meta Business Suite** | https://business.facebook.com | Business Portfolio, System User, aset WA |
| **WhatsApp Business App** | HP (app hijau “Business”) | Nomor sales KARMA sehari-hari + approve Coexistence |
| **WhatsApp Web** | https://web.whatsapp.com | Sales **membalas** chat (setelah link device) |
| **Dashboard KARMA** | App Next.js di Vercel | Lihat chat, kategori, SLA, notifikasi — **bukan** tempat kirim WA |

Setup resmi = kolom Developers + Business Suite.  
Balas customer = WhatsApp Web / Business App.  
Dashboard = monitor saja.

---

## Gambar besar koneksi

```text
Customer  →  WA Business (nomor KARMA)
                    │
                    ▼
              Meta Cloud API
                    │  webhook HTTPS
                    ▼
         Next.js  /api/webhooks/whatsapp
                    │
                    ▼
              Database + UI Conversations
                    │
Sales balas di WA Web ──echo──▶ Meta ──webhook──▶ Next.js (tandai replied)
```

---

## Fase 0 — belum perlu Meta (Slice 1–4)

Bangun dashboard dulu dengan **chat palsu**. WA Sync page: status “belum dikonfigurasi”.

Tidak perlu daftar Meta sampai Slice 5.

---

## Jalur belajar: unofficial sementara (opsional)

Boleh dipakai **hanya untuk belajar** arsitektur chat → dashboard, sebelum Meta official siap.

Di komunitas Indo, yang paling sering dipakai: **[WAHA](https://waha.devlike.pro/)** (WhatsApp HTTP API, Docker) — dibungkus rapi, ada Swagger + webhook, jadi tidak perlu nulis Baileys dari nol.

### WAHA vs raw Baileys / whatsapp-web.js

| | **WAHA** (pilihan belajar umum) | Baileys / wweb.js langsung |
|--|--------------------------------|----------------------------|
| Setup | `docker run` + scan QR di dashboard WAHA | Coding session sendiri |
| Ke Next.js | WAHA **POST webhook** ke URL kita | Harus tulis forwarder |
| Docs | https://waha.devlike.pro/docs | Repo masing-masing |
| Cocok untuk | Cepat “chat masuk ke dashboard” | Kontrol penuh / custom engine |

Untuk KARMA lab: **adapter `waha`**, bukan nulis engine sendiri.

```text
HP  ←QR→  WAHA (Docker, lokal atau VPS)
                │  webhook event: message, message.any, …
                ▼
     Next.js  POST /api/webhooks/waha
                │  normalisasi → InboundMessage
                ▼
          Conversations UI  (== nanti Meta)
```

Vercel = tempat Next.js. **WAHA tidak jalan di Vercel** (butuh container selalu nyala) → laptop/VPS.

### Adapter pattern

```ts
type InboundMessage = {
  provider: 'mock' | 'waha' | 'meta'
  externalId: string
  from: string
  body: string
  timestamp: string
  direction: 'in' | 'out'
}

// WAHA webhook  → map event.message → InboundMessage
// Meta webhook  → map messages / smb_message_echoes → InboundMessage
```

UI / kategori / notifikasi **tidak berubah** saat ganti provider.

### Setup WAHA → Next.js (belajar)

1. **Nomor dummy** — jangan nomor produksi KARMA.  
2. Jalankan WAHA:

```bash
docker pull devlikeapro/waha
docker run -it -p 3000:3000 --name waha \
  -e WHATSAPP_HOOK_URL=https://<next-atau-tunnel>/api/webhooks/waha \
  -e WHATSAPP_HOOK_EVENTS=message,message.any,session.status \
  -e WHATSAPP_HOOK_HMAC_KEY=ganti-secret-lab \
  devlikeapro/waha
```

3. Buka http://localhost:3000 → Swagger / dashboard WAHA → start session → **scan QR**.  
4. Di Next.js: route `app/api/webhooks/waha/route.ts`  
   - verifikasi HMAC (`X-Webhook-Hmac`, sha512)  
   - parse event `message` / `message.any`  
   - simpan ke DB Conversations  
5. Local Next tanpa public URL: pakai **ngrok/cloudflared**, tempel URL itu ke `WHATSAPP_HOOK_URL`.  
6. Halaman **WhatsApp Sync**: mode `waha`, status session, last event.

Event penting untuk mirror spec:

| Butuh di dashboard | Event WAHA (kira-kira) |
|--------------------|-------------------------|
| Chat masuk | `message` / `message.any` |
| Sudah dibalas (dari HP/session) | `message.any` fromMe / `message.ack` |
| QR / putus | `session.status` |

Detail payload: https://waha.devlike.pro/docs/how-to/receive-messages/

### Risiko (sama seperti unofficial lain)

| Risiko | Dampak |
|--------|--------|
| Melanggar ToS Meta/WhatsApp | Nomor bisa **banned** |
| Tidak stabil | Break saat WA update |
| Session drop | Scan QR lagi |
| Bukan produk Meta | Tidak ada SLA resmi |

**Aturan KARMA:** WAHA = lab + nomor dummy. Customer production → **Meta Coexistence**.

### Kapan pindah ke official

| Sudah bisa… | Lanjut |
|-------------|--------|
| Chat WAHA muncul di Conversations | Siapkan Meta App |
| Kategori / unreplied jalan | Webhook Meta `/api/webhooks/whatsapp` |
| Ganti provider | Matikan WAHA; adapter `meta` |

### Rekomendasi praktis

| Tahap | Provider |
|-------|----------|
| Slice 1–2 | **`mock`** |
| Belajar sync hidup | **`waha`** + nomor dummy |
| Production | **`meta`** Coexistence |

---

## Fase 1 — daftar di Meta (sekali)

### 1. Akun

1. Login Facebook yang dipakai bisnis KARMA (ideal: milik Feri / admin IT).  
2. Daftar developer: https://developers.facebook.com/async/registration/  
3. Pastikan ada **Business Portfolio**: https://business.facebook.com/settings

### 2. Buat Meta App

1. Buka https://developers.facebook.com/apps → **Create App**.  
2. Use case: **Connect with customers through WhatsApp** (atau tambah produk WhatsApp ke app existing).  
3. Pilih / buat Business Portfolio KARMA.  
4. Setelah jadi → sidebar **WhatsApp → API Setup** (atau Quickstart).

### 3. Hubungkan nomor (Coexistence)

Tujuan: nomor yang **sudah** dipakai di WhatsApp Business App tetap hidup di HP, **plus** Meta kirim event ke kita.

Syarat kasar (Meta yang putuskan di layar):

- App WhatsApp Business di HP **≥ 2.24.17**
- Nomor aktif (bukan WA personal biasa)
- Wilayah / eligibility lolos di layar Meta

Alur di HP saat connect:

1. Di Meta / Embedded Signup pilih **connect existing WhatsApp Business account**.  
2. Di HP muncul chat dari Facebook Business → **Connect to the Business Platform**.  
3. Opsional: **Confirm** share history (max 180 hari, sekali).  
4. Masukkan kode verifikasi.  
5. **Linked devices** (WA Web) biasanya putus → scan ulang QR di https://web.whatsapp.com.

> Kalau nomor belum pernah di WA Business: bisa daftar nomor baru lewat API Setup dulu (lebih mudah untuk **uji**), production nanti Coexistence ke nomor real.

### 4. Ambil 5 kredensial

Di **WhatsApp → API Setup** / Configuration:

| Env di Vercel | Ambil dari mana |
|---------------|-----------------|
| `PHONE_NUMBER_ID` | API Setup → Phone number ID (bukan nomor `+62…`) |
| `BUSINESS_ACCOUNT_ID` | WhatsApp Business Account ID (WABA) |
| `ACCESS_TOKEN` | Business Settings → System users → Generate token (permanent). Permission: `whatsapp_business_messaging`, `whatsapp_business_management`, `business_management` |
| `APP_SECRET` | App Dashboard → Settings → Basic → App Secret |
| `WEBHOOK_VERIFY_TOKEN` | **Kamu buat sendiri** (string random), sama persis di Meta webhook form & di `.env` |

Temporary token di API Setup cepat expired — jangan pakai production.

### 5. Subscribe webhook fields

**WhatsApp → Configuration** (callback URL nanti Fase 2):

Wajib untuk Coexistence / monitoring KARMA:

- `messages` — chat masuk dari customer  
- `smb_message_echoes` — sales balas dari Business App / Web  
- `history` — impor riwayat onboarding  
- (disarankan) `account_update`, `smb_app_state_sync` — status akun & kontak  

---

## Fase 2 — sambungkan ke Next.js (Vercel)

### 1. Route webhook

File: `app/api/webhooks/whatsapp/route.ts`

- **GET** — Meta verifikasi: cocokkan `hub.verify_token` dengan `WEBHOOK_VERIFY_TOKEN`, return `hub.challenge`.  
- **POST** — baca body raw → cek header `X-Hub-Signature-256` pakai `APP_SECRET` → parse JSON → simpan pesan / echo.

Pseudocode:

```ts
// GET — verification
if (params['hub.mode'] === 'subscribe'
  && params['hub.verify_token'] === process.env.WEBHOOK_VERIFY_TOKEN) {
  return new Response(params['hub.challenge'], { status: 200 })
}
return new Response('Forbidden', { status: 403 })

// POST — events
// 1. verify signature (HMAC SHA-256 of raw body with APP_SECRET)
// 2. for each entry.changes:
//    - field === 'messages'            → inbound
//    - field === 'smb_message_echoes'  → sales replied
//    - field === 'history'             → backfill
// 3. return 200 quickly (proses berat boleh async)
```

### 2. Env di Vercel

Project → Settings → Environment Variables → isi 5 key di atas (Production + Preview bila perlu).

Redeploy setelah env berubah.

### 3. Callback URL publik

Meta **hanya** terima HTTPS publik, contoh:

```text
https://dashboard-karmanufacture.vercel.app/api/webhooks/whatsapp
```

Localhost **tidak** bisa langsung. Untuk dev pakai tunnel (`ngrok` / Cloudflare Tunnel) → temp URL yang sama path-nya.

### 4. Daftarkan di Meta

WhatsApp → Configuration:

1. Callback URL = URL di atas  
2. Verify token = nilai `WEBHOOK_VERIFY_TOKEN`  
3. Verify and save (Meta akan **GET** route kamu — harus 200 + challenge)  
4. Centang field: `messages`, `smb_message_echoes`, `history`, … → Subscribe  

### 5. Uji

1. Dari HP lain, chat nomor bisnis.  
2. Cek Vercel Function logs / DB: event `messages` masuk.  
3. Balas dari WhatsApp Web.  
4. Event `smb_message_echoes` masuk → Conversations status “replied”.

Halaman **WhatsApp Sync** di app: checklist 5 env + “last webhook at …”.

---

## Checklist operasional sales (setelah live)

- [ ] Balas lewat **WhatsApp Web** atau HP Business App (bukan WA Windows / Wear OS — echo sering absen)  
- [ ] Primary phone tetap aktif (≥1× / 14 hari) supaya linked device tidak putus  
- [ ] Grup Sales Hunter = **manual** (tidak sync ke dashboard)  
- [ ] Jangan andalkan auto-send API dulu (biaya + bypass approval)

---

## Urutan kerja yang disarankan

| Urutan | Kerjaan |
|--------|---------|
| 1 | Scaffold Next.js + Conversations mock |
| 2 | Implement `GET/POST` webhook + signature (masih tanpa nomor real) |
| 3 | Deploy Vercel + isi env test |
| 4 | Meta App + nomor **test** → verify webhook |
| 5 | Coexistence nomor produksi KARMA (jadwalkan: device unlink) |
| 6 | Nyalakan notifikasi 3× sehari dari data webhook nyata |

---

## Doc resmi Meta

- Get started Cloud API: https://developers.facebook.com/docs/whatsapp/cloud-api/get-started  
- Onboard WA Business app (Coexistence): https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users  
- Webhooks: https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks  

---

## Satu kalimat untuk tim

> “Daftar di developers.facebook.com → Meta kirim chat ke `/api/webhooks/whatsapp` → sales balas di web.whatsapp.com → dashboard hanya mengawasi.”
