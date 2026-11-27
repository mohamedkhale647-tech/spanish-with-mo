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

---
## Course-lane research merged Nov 27, 2026 (from hosting-comparison draft; its secondary-source and unverified items are marked in the text)

Checked: 27 Nov 2026. Research only. No sign-up, payment, DNS or deploy was done.
Money: USD and EUR converted to EGP with the Central Bank of Egypt rate of 26 Nov 2026: USD sell 54.9097, EUR sell 60.2524 (https://www.cbe.org.eg/en/). Rates move; recheck on the day.
Prices: A1 EGP 900, A2 EGP 1,000, B1 EGP 1,200 stay as they are.

## What the project needs (from the repo map, commit a2623d7)
- Part 1, the student site: static HTML built by `academy/build.py` into `academy/dist`. A static host is enough. No server code runs.
- Part 2, the platform: `platform/swm_platform.py` (Python) with a SQLite database, per `platform/README-PLATFORM.md` and `platform/DEPLOY.md`. It is not deployed today and the live site does not use it. It holds accounts, homework and attendance, so it needs a real server, a disk that survives restarts, and backups.
- NOTE: platform/DEPLOY.md says: needs a Linux host with a persistent disk, Python 3.10+, SQLite, TLS through a proxy (Caddy or nginx), owner account created on the server. The live website today is Surge static hosting; it does not use the platform.

## Table A: static site only (Part 1)
| Provider | Free plan fact | Commercial use | Fit | Source |
|---|---|---|---|---|
| Cloudflare Pages | Free: 500 builds a month, 20,000 files per site, 25 MiB per file, 100 custom domains, deployments kept 30 days | Allowed per a secondary summary of Cloudflare's agreement (convika.com, read 24 Nov 2026). Official agreement not read by me, verify | Best fit for static | https://developers.cloudflare.com/pages/platform/limits/ ; https://convika.com/compare/cloudflare-pages-commercial-use/ |
| Netlify | Free: $0, 300 credits, custom domains with SSL | Yes, "no restriction on commercial use" | Good fit, but usage is credit-based, check what a month of traffic uses | https://www.netlify.com/solutions/web-applications/ ; https://netlify.com/pricing |
| GitHub Pages | Published site max 1 GB, soft 100 GB bandwidth a month | NOT allowed for a site mainly for commercial transactions or commercial software. Spanish with Mo sells courses, so avoid | Do not use | https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits |
| Vercel Hobby | Free | Terms: Hobby is for personal or non-commercial use only | Do not use for the business | https://vercel.com/legal/terms |

## Table B: the platform backend (Python + SQLite, Part 2)
| Option | Cost | Disk survives restart | Fit | Source |
|---|---|---|---|---|
| Render free web service | $0 | NO. Local files, including SQLite, are lost on redeploy, restart or spin down. Spins down after 15 min idle, about 1 min to wake. Render says not for production | Not for student data | https://render.com/docs/free |
| Render Starter + persistent disk | $7 a month compute + $0.25 per GB a month for disk, about $7.25 for a 1 GB disk, about EGP 398 | Yes, with a paid disk | Works, simple, paid | https://hostcritiq.net/providers/render/plans/starter ; https://render.com/docs/free (disk is paid-only). Secondary source for price, verify on render.com/pricing |
| Hetzner Cloud VPS (shared vCPU entry plans) | from EUR 5.49 a month excl. VAT, about EGP 331 | Yes, it is a full server | Cheapest paid, but you manage the server (updates, backups, firewall). Matches `swm.service` and `run.sh` in the repo | https://www.hetzner.com/cloud/ |
| Oracle Cloud Always Free | $0 | Yes (boot volume) | Free but allowance was cut in 2026, signup needs a card, account rules differ by country. Not recommended for student data | https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm ; https://www.infoq.com/news/2026/07/oracle-cloud-free-tier-limits/ |

## Payment from Egypt: UNCONFIRMED
I did not verify whether each provider accepts an Egyptian-issued card or any local method. Do not assume. Before any paid step, check each provider's payment page with Muhammad's real card type. Nothing was tried.

## Provisional recommendation (to be confirmed with the website lane)
1. Student site: Cloudflare Pages or Netlify free plan. Zero cost, commercial use allowed, with the caveat above. Do not use GitHub Pages or Vercel Hobby.
2. Platform backend: do NOT put real student data on a free tier that loses files. Keep it local and untouched until he approves a paid step. When approved, the two real choices are Render Starter with a disk (about EGP 398 a month, easy) or a Hetzner VPS (about EGP 331 a month, more work, more control). Backups are needed either way.
3. Domain: a name costs money every year. Not priced here. No purchase without his word.
4. Nothing above is approved. Every paid step needs Muhammad's explicit yes.

## Not checked
Egypt payment support, domain prices, email hosting, exact Cloudflare/Netlify traffic limits for his expected traffic, what DEPLOY.md says.
