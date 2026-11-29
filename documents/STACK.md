# Stack — locked

| Layer | Choice |
|-------|--------|
| App | Next.js → Vercel |
| Database | **Neon** (Postgres, serverless) |
| Media / file storage | **Cloudinary** |
| LLM | **Google Gemini** dengan fallback berantai |

---

## Gemini fallback (3.1 → 3.8)

Urutan = **RPD/RPM tertinggi dulu**, lalu model lain jika 429 / overload / unavailable.

Sumber kuota free-tier (observasi AI Studio ~Nov 2026; cek ulang di project kamu):

| Model ID | RPM | RPD | Peran |
|----------|-----|-----|--------|
| `gemini-3.5-flash-lite` | 15 | **500** | Primary — klasifikasi & draft ringan |
| `gemini-3.1-flash-lite` | 15 | **500** | Fallback lite (shutdown dijadwalkan ~2027-05-07) |
| `gemini-3.6-flash` | 5 | 20 | Kualitas lebih tinggi |
| `gemini-3.8-flash` | 5 | 20 | Flash terbaru |
| `gemini-3.5-flash` | 5 | 20 | Alias → biasanya ke 3.6 |
| `gemini-3.7-flash` | 5 | 20 | Alias → biasanya ke 3.8 |

**Default chain di kode:**

```text
gemini-3.5-flash-lite
  → gemini-3.1-flash-lite
  → gemini-3.6-flash
  → gemini-3.8-flash
```

Override via env `GEMINI_FALLBACK_ORDER` (comma-separated).

Trigger pindah model: HTTP 429, `RESOURCE_EXHAUSTED`, 503, timeout. Error lain (4xx auth/bad request) **tidak** di-retry ke model lain tanpa log.

Kuota **per project**, bukan per API key. RPD reset tengah malam Pacific.

---

## Neon

- Connection: `DATABASE_URL` (pooled) + opsional `DATABASE_URL_UNPOOLED` untuk migrate
- ORM: Drizzle
- Schema awal: team, conversations, messages, approvals, follow_ups, notification_logs, settings

## Cloudinary

- Upload lampiran chat / sample photo / dokumen brief
- Env: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Folder prefix: `karma-sales/`

## Env ringkas

Lihat `.env.example` di root repo.
