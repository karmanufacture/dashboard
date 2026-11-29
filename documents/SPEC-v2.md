# KARMA Sales AI — Spesifikasi v2

Dokumen ini **tidak terikat platform**. Menggantikan prompt khusus Emergent. Bisa dipakai untuk membangun ulang atau melanjutkan di hosting mana pun.

**Tujuan:** membantu sales mengelola customer supaya tidak ada chat yang terlewat.

---

## 1. Masalah yang diselesaikan

Sales sering lupa menangani customer dan sering ada yang terlewat karena chat terlalu banyak. Solusinya: **pengelompokan otomatis** dan **notifikasi tiga kali sehari**.

---

## 2. Kategori percakapan

Dikelompokkan otomatis oleh AI; sales bisa mengoreksi manual.

| Kategori | Sub-tipe |
|----------|----------|
| 1. Customer baru | Tanya-tanya, mau pesan, pembayaran, invoice |
| 2. Customer existing | After sales, repeat order, maintenance |
| 3. Complain | — (selalu prioritas tinggi) |

**Aturan:** customer dianggap **existing** bila sudah pernah memesan; selain itu **baru**. Kategori tampil sebagai label dan filter di daftar percakapan.

---

## 3. Notifikasi untuk sales

Dikirim ke tiap sales (**Ardha Wangsa**, **Tania Tamara**), masing-masing hanya untuk chat miliknya.

### Pagi — 09:00 WITA (hari kerja, sesuai jam bisnis)

- Daftar chat yang belum dibalas, urut dari yang paling lama menunggu
- Isi singkat tiap chat (1 kalimat) + kategorinya
- Total customer baru, existing, dan complain
- Follow-up yang jatuh tempo hari ini

### Siang — usulan 12:30 WITA

- Hanya chat yang masih belum dibalas; complain di urutan teratas
- Lama menunggu tiap chat

### Sore — usulan 30 menit sebelum jam tutup

- Total chat hari ini, customer baru hari ini, complain hari ini
- Daftar yang masih belum dibalas
- Follow-up yang belum selesai untuk besok pagi

### Aturan tambahan

- Semua angka dari data tercatat — **tidak boleh diestimasi**. Jika kosong: tulis **"belum ada data"**.
- **Angita** (supervisor) menerima salinan gabungan kedua sales.
- **Feri** (owner) hanya menerima kasus penting atau terlambat.
- Tiap sales bisa mengatur jam notifikasinya sendiri.
- Setiap notifikasi terkirim dicatat di log.

> Fitur bagian 3 **belum dibangun** di Emergent — wajib dikerjakan di platform baru.

---

## 4. Fitur yang sudah ada dan harus dipertahankan

### 4.1 Akun dan peran

| Nama | Jabatan | Peran | Email |
|------|---------|-------|-------|
| FERI ANTARA | Company Owner & Super Administrator | Owner | feri@karmajewelry.com |
| ANGITA RATNA | Sales Operations Supervisor (L3) | Supervisor | angita@karmajewelry.com |
| ARDHA WANGSA | Senior Sales Administrator (L1/L2) | Sales admin | ardha@karmajewelry.com |
| TANIA TAMARA | Sales Administrator (L1/L2) | Sales admin | tania@karmajewelry.com |

Ardha dan Tania saling menjadi backup.

### 4.2 Approval

- AI **tidak pernah** menyetujui apa pun.
- Feri atau Angita punya wewenang setara; **satu persetujuan cukup**; keputusan pertama yang berlaku.
- Tidak ada penawaran yang boleh dikirim sebelum disetujui.
- Persetujuan operasional: MOQ, produksi, pembayaran, kompensasi.
- Draft AI yang memuat syarat komersial yang belum disetujui **diblokir**.

### 4.3 Eskalasi (L1–L4)

Alur: **L1 sales admin → L2 backup → L3 Angita → L4 Feri**.

| Prioritas | L2 | L3 | L4 |
|-----------|----|----|-----|
| normal | 30 menit | 60 menit | 120 menit |
| high | 15 menit | 30 menit | 60 menit |
| urgent | 5 menit | 15 menit | 30 menit |

- Target SLA balasan pertama: **8 menit** (dalam jam kerja).
- Penawaran pending **≥ Rp 150 juta** langsung naik ke L4.
- Feri hanya diberi tahu untuk kasus penting atau terlambat, bukan chat rutin.
- Timer SLA berhenti di luar jam kerja, kecuali kasus **urgent**.

### 4.4 Jam bisnis (Asia/Makassar, UTC+8)

| Hari | Jam |
|------|-----|
| Senin–Jumat | 09:00–17:00 |
| Sabtu | 09:00–12:00 atau 13:00 (**tentatif**) |
| Minggu | Tutup |

Hari libur: **25 Des 2026** (Natal), **12 Mar 2027** (Nyepi).

### 4.5 WhatsApp

- Integrasi **Meta Coexistence** resmi — **hanya menerima pesan**.
- Balasan dikirim **manual dari WhatsApp Web** (tanpa biaya pesan outbound API).
- Endpoint webhook: `/api/webhooks/whatsapp`
- Subscribe: `messages`, `smb_message_echoes`, `history`
- Verifikasi tanda tangan: `X-Hub-Signature-256`

**Kredensial:** `PHONE_NUMBER_ID`, `BUSINESS_ACCOUNT_ID`, `ACCESS_TOKEN`, `WEBHOOK_VERIFY_TOKEN`, `APP_SECRET`

**Batasan Meta:**

- Grup, panggilan, dan broadcast tidak tersinkron (grup KARMA Sales Hunter tetap manual)
- Perangkat tertaut diputus saat onboarding
- WhatsApp untuk Windows dan Wear OS tidak menghasilkan echo
- Impor riwayat maksimal 180 hari, hanya saat onboarding
- Pesan dari Business App tidak membuka jendela layanan API

Perkiraan biaya AI (monitoring + draft): **Rp 60.000–150.000 / bulan**.

### 4.6 Halaman aplikasi

1. Dashboard  
2. Morning Briefing  
3. Approval Center  
4. Conversations  
5. Escalations  
6. Quotations  
7. Follow-ups  
8. Customers  
9. AI Reports  
10. WhatsApp Sync  
11. Business Hours  
12. Team  

---

## 5. Yang perlu dibawa keluar dari Emergent

| Item | Keterangan |
|------|------------|
| Kode sumber | Backend Python (`backend/routers`, `seed.py`) + frontend (`frontend/src`). DB = koleksi dokumen — kemungkinan portabel |
| Akun pengguna | 4 akun. Hash password di DB — **lebih aman buat ulang** akun + password baru |
| Pengaturan | Jam bisnis, hari libur, aturan eskalasi & SLA |
| Data bisnis | Kosong; ada backup di `/app/backups/prelaunch-20261119-124649` |
| Kredensial Meta | Belum tersimpan — tidak ada yang dipindah |

---

## 6. Keputusan yang belum diambil

1. Platform / hosting baru yang dipakai.  
2. Saluran notifikasi sales: email / push (gratis) / WhatsApp kirim (berbayar Meta).  
3. Jam notifikasi siang dan sore (final).  
4. Jam Sabtu: 12:00 atau 13:00.  
5. Kapan aktifkan WhatsApp Sync + lengkapi 5 kredensial Meta.  
