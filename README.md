# ndetobatteries.com

Minimal static site for **Ndeto Batteries** — vehicle battery sales, repair, swaps, testing and paid consultation with Bonface Ndeto (35+ years' experience).

No build step: plain HTML, CSS and JS.

| File | Purpose |
| --- | --- |
| `index.html` | Home: overview of batteries, services, about, consultation, FAQ and contact |
| `batteries.html`, `services.html`, `about.html`, `faq.html`, `contact.html` | One page per main section, linked from the menu and footer of every page |
| `consultation.html` + `booking.js` | Paywalled consultation booking (KES 2,500 via Paystack: M-Pesa or card) |
| `config.js` | **Edit this**: phone, WhatsApp, email, location, hours, fee, Paystack public key |
| `images/logo.svg`, `images/logo-dark.svg` | Wordmark for light and dark backgrounds (the header uses an inline copy that follows the theme) |
| `robots.txt`, `sitemap.xml` | Search engine files; they take effect once the site is served from ndetobatteries.com |
| `CNAME` | Custom domain for GitHub Pages: `ndetobatteries.com` |
| `favicon.ico`, `favicon.svg`, `images/icons/`, `site.webmanifest` | Site icon in browser tabs, Google results and phone home screens |
| `images/og.png` | Picture shown when a link to the site is shared (WhatsApp, Facebook, X) |
| `tools/build_sitemap.py` | Rebuilds `sitemap.xml` from the pages |
| `tools/page-template.html` | Starting point for a new page, with the search tags filled in |

## Before going live

1. Fill in the real contact details in `config.js`.
2. Create a Paystack Kenya account, then put the **public** key (`pk_live_…`) in `config.js`. Never commit the secret key.
3. Add a photo at `images/bonface-ndeto.jpg` and swap it into the portrait block in `index.html`.

Booking details (name, phone, date, topic) are attached to each payment and appear in the Paystack dashboard under Transactions. Paystack also emails the customer a receipt.

> A static site cannot verify payments on a server. If you later want automatic booking records or calendar invites, add a small serverless function that verifies the transaction with Paystack's API or receives its webhook.

## Search results (SEO)

Each page already has what Google uses for its result: a title, a one-line summary, the site icon, the site name ("Ndeto Batteries", from the `WebSite` data on the home page) and business details.

**Adding a page**

1. Copy `tools/page-template.html` to the site root, for example `warranty.html`.
2. Replace every CAPITALISED placeholder. Keep the title under about 60 characters, ending in "— Ndeto Batteries", and the description to one or two plain sentences of 120–160 characters.
3. Add a link to the new page in the footer of every page. Google picks the extra links under a result (sitelinks) from pages with clear titles that the site links to everywhere.
4. Run `python tools/build_sitemap.py`, then commit and push.

**Once the domain works**

1. Open [Google Search Console](https://search.google.com/search-console), add the domain `ndetobatteries.com` and verify it with the TXT record it gives you (add it in HostAfrica's DNS).
2. Under **Sitemaps**, submit `https://ndetobatteries.com/sitemap.xml`.
3. Use **URL inspection → Request indexing** on the home page to speed things up.

Google decides when to show the icon and sitelinks; they usually appear a few weeks after the site is indexed and gets visits.

## Hosting (GitHub Pages)

1. Pages serves `main`; the `CNAME` file sets the custom domain to `ndetobatteries.com`.
2. At your domain registrar, point `ndetobatteries.com`:
   - `A` records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` → `issimonmutunga.github.io`
3. Back in Pages settings, tick **Enforce HTTPS** once the certificate is issued.

## Local preview

```
python -m http.server 8000
```
