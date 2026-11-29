# KARMA Jewelry Manufacturer — Dashboard Plan

**Business:** KARMA Jewelry Manufacturer (B2B casting, Bali)  
**Stack:** Next.js → Vercel  
**Design:** simple · clean · light · white  
**Repo target:** `dashboard-karmanufacture`

---

## Locked context

B2B jewelry manufacturing (casting) for wholesale / brand / white-label buyers — **not** D2C e-commerce.

| Layer | Decision |
|-------|----------|
| Funnel | inquiry → catalog/brief → sample → PO (no cart) |
| Channel | WhatsApp-first (Meta WA Cloud API later) |
| Ops automation | n8n optional, later |
| Deploy | Vercel |

---

## B2B funnel

```
Inquiry (WA / form)
    → Catalog / brief sent
        → Sample request / tech brief
            → PO / production
```

No shopping cart. Conversion = sample → PO, not add-to-cart.

---

## Bot intents (WhatsApp)

1. **Minta katalog** — send catalog / lookbook link
2. **Custom / white-label** — capture brief (material, MOQ, design refs)
3. **FAQ** — MOQ, material (silver / gold / brass), lead time, plating
4. **Visit workshop** — schedule Bali workshop visit
5. **Handoff** — escalate to human sales

---

## C-level KPI dashboard

| KPI | Meaning |
|-----|---------|
| Inquiry WA | New inbound conversations |
| Catalog sent | Catalog / lookbook deliveries |
| Sample / brief | Sample requests + tech briefs opened |
| Conversion | Sample → PO rate |
| Pipeline value | Estimated value of open deals |
| Mix silver / gold / brass | Material mix of pipeline / PO |

Design: light white UI, sparse cards/tables, clear hierarchy — manufacturer ops feel, not consumer storefront.

---

## Deploy path

1. **Now:** Next.js app on Vercel + seed manufacturing data  
2. **Later:** Meta WhatsApp Cloud API (webhook + intents)  
3. **Optional:** n8n for ops routing / CRM sync  

---

## Slice roadmap

### Slice 1 (next) — scaffold + C-level dashboard

- [ ] Next.js (App Router) + TypeScript + Tailwind
- [ ] Light/white shell layout (sidebar + top bar)
- [ ] C-level KPI page with seed B2B manufacturing data
- [ ] Seed entities: inquiries, catalogs, samples, POs, material mix
- [ ] Deploy skeleton to Vercel

### Slice 2 — funnel & inquiry board

- Inquiry list / kanban (inquiry → catalog → sample → PO)
- Detail drawer for brief + material + status
- Manual “catalog sent” / status update

### Slice 3 — WhatsApp Cloud API

- Webhook + verify token
- Bot intents listed above
- Persist messages → inquiry pipeline

### Slice 4 — ops polish

- Conversion + pipeline value charts
- Material mix reporting
- Optional n8n hooks

---

## Seed data shape (Slice 1)

```ts
type Inquiry = {
  id: string
  buyer: string          // brand / wholesaler
  channel: 'whatsapp' | 'form' | 'email'
  status: 'inquiry' | 'catalog_sent' | 'sample' | 'po' | 'lost'
  material: 'silver' | 'gold' | 'brass' | 'mixed'
  estimatedValueUsd: number
  createdAt: string
}
```

KPIs derived from this seed for the C-level home view.

---

## Out of scope (for now)

- Public e-commerce / cart / checkout  
- Full ERP / inventory / casting shop floor  
- Multi-tenant SaaS packaging  

---

## Next action

**Build Slice 1:** scaffold Next.js + C-level dashboard + manufacturing seed data.
