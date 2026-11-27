# Hosting comparison (checked Nov 27, 2026 from official pages; Egypt payment UNCONFIRMED unless stated)
The platform needs a Linux process with a persistent disk (SQLite). Static hosts cannot run it. Free tiers that sleep or wipe the disk do not fit.
| Option | Cost seen on the official page | Payment methods listed | Notes |
|---|---|---|---|
| DigitalOcean droplet (digitalocean.com/pricing/droplets, docs.digitalocean.com/platform/billing/pay-bills) | USD 4 (512 MiB, 10 GiB) or USD 6 (1 GiB, 25 GiB) per month | cards (credit and debit), PayPal, Google Pay, Apple Pay | Egypt card acceptance UNCONFIRMED. Backup price not captured. |
| Hetzner Cloud (hetzner.com/cloud, docs.hetzner.com payment-overview) | about EUR 5.49 to 5.99 per month excl. VAT; exact plan names not captured | credit card, SEPA, bank transfer, PayPal (manual) | "not all payment options in every country": Egypt UNCONFIRMED. |
| Vultr (vultr.com/products/regular-performance-compute, docs.vultr.com payment methods) | from USD 2.50 per month (RAM and IPv4 not confirmed) | cards, PayPal, Alipay, UnionPay, crypto via BitPay | Egypt UNCONFIRMED. |
| Render free (render.com/docs/free, /docs/disks) | free web service | n/a | sleeps after 15 min idle; filesystem is not persistent without a paid disk; unsuitable for SQLite. |
| Supabase free (supabase.com/pricing) | free | n/a | pauses after about a week of low activity; would replace our own database and auth (rework). |
Not yet researched from official pages: Cloudflare Pages/Workers, Vercel, Netlify, Railway, Neon. EGP costs not computed (no exchange-rate source checked yet). Recommendation so far: a small VPS (DigitalOcean 1 GiB) because the code needs a disk, pending the Egypt-card check by the owner.
