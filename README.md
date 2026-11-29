# KARMA Sales AI

Sales operations dashboard for **KARMA Jewelry Manufacturer** (B2B casting, Bali).

- Spec: [`documents/SPEC-v2.md`](./documents/SPEC-v2.md)
- Plan: [`documents/PLAN.md`](./documents/PLAN.md)
- WhatsApp: [`documents/WHATSAPP.md`](./documents/WHATSAPP.md)

## Stack

- Next.js (App Router) + TypeScript + Tailwind + PWA
- **Neon** (Postgres) + Drizzle
- **Cloudinary** (media)
- **Gemini** fallback: `3.5-flash-lite` → `3.1-flash-lite` → `3.6-flash` → `3.8-flash`
- Chat: **mock** → WAHA lab → Meta Coexistence

Copy `.env.example` → `.env.local` and fill keys. Check `/api/health/stack`.

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

PWA service worker **dimatikan di development**. Uji install:

```bash
npm run build && npm start
```

## Slice 1

- App shell + 12 routes
- Dashboard + seed conversations / team / SLA / jam bisnis
- WhatsApp Sync checklist (mock)
