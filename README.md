# ndetobatteries.com

Minimal static site for **Ndeto Batteries** — vehicle battery sales, repair, swaps, testing and paid consultation with Bonface Ndeto (35+ years' experience).

No build step: plain HTML, CSS and JS.

| File | Purpose |
| --- | --- |
| `index.html` | Home: services, about, consultation, FAQ, contact |
| `consultation.html` + `booking.js` | Paywalled consultation booking (KES 2,500 via Paystack: M-Pesa or card) |
| `config.js` | **Edit this**: phone, WhatsApp, email, location, hours, fee, Paystack public key |
| `images/logo.svg`, `images/logo-dark.svg` | Wordmark for light and dark backgrounds (the header uses an inline copy that follows the theme) |
| `robots.txt`, `sitemap.xml` | Search engine files; they take effect once the site is served from ndetobatteries.com |
| `CNAME` | (Removed for now) Re-add with `ndetobatteries.com` once the domain is registered |

## Before going live

1. Fill in the real contact details in `config.js`.
2. Create a Paystack Kenya account, then put the **public** key (`pk_live_…`) in `config.js`. Never commit the secret key.
3. Add a photo at `images/bonface-ndeto.jpg` and swap it into the portrait block in `index.html`.

Booking details (name, phone, date, topic) are attached to each payment and appear in the Paystack dashboard under Transactions. Paystack also emails the customer a receipt.

> A static site cannot verify payments on a server. If you later want automatic booking records or calendar invites, add a small serverless function that verifies the transaction with Paystack's API or receives its webhook.

## Hosting (GitHub Pages)

1. Pages is on, serving `main` at https://issimonmutunga.github.io/ndeto/ until the domain is registered.
   When it is: add a `CNAME` file containing `ndetobatteries.com`, then set DNS below.
2. At your domain registrar, point `ndetobatteries.com`:
   - `A` records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` → `issimonmutunga.github.io`
3. Back in Pages settings, tick **Enforce HTTPS** once the certificate is issued.

## Local preview

```
python -m http.server 8000
```
