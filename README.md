# Trimonia Builders — Static Company Website

A responsive, premium, one-page **renovation-first** company site for **Trimonia Builders**, developed independently of the Trimonia BOQ Management application.

## What is included

- An **eight-stage old-house-to-renovated-home transformation** with subtle mouse-responsive 3D tilt, manual stage selection, pause/play and replay (SVG + CSS + JS, no heavy 3D library).
- Seven service sections led by **Renovation & Fit-Out**, followed by general construction, roofing, waterworks, electrical and auxiliary works, structural/exterior work, and repairs, with a gap-free responsive grid (4+3 on desktop).
- Residential, renovation, and construction-capability sections with sample photography.
- About, approach, and inquiry sections, plus a responsive mobile navigation.
- Accessibility touches: skip link, semantic headings, reduced-motion support, and form validation.
- SEO title/description and an icon/favicon derived from the supplied Trimonia Builders mark.
- **No company-side backend, database, API keys, tracking, or npm installation**. Inquiry emails use an optional third-party hosted form service.

## Open locally

Double-click `index.html`. For production-like local preview, run from this directory:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy

Upload `index.html`, `styles.css`, `script.js` and `assets/` as-is to any static host (e.g., GitHub Pages, Cloudflare Pages, Netlify, Vercel static site, or conventional web hosting). No build command is required.

## Before publishing

1. **Brand:** The supplied official Trimonia Builders artwork is now in the header and footer. The red building emblem is used as favicon and Apple touch icon. Files are in `assets/` (`logo-light.png`, `logo-dark.png`, `favicon.png`, `favicon.ico`, and `original-logo.png`).
2. **Company details:** Add verified phone number, email address, office address, and social links, if applicable. There are deliberately no fabricated credentials, projects, licenses, customer quotes, or contact details.
3. **Inquiry (REQUIRED):** Open `script.js` and replace `const CONTACT_EMAIL = '';` with the verified company inbox, e.g. `const CONTACT_EMAIL = 'your-real-inbox@example.com';`. The visitor-facing **Send project inquiry** button will send data using the [FormSubmit](https://formsubmit.co/documentation) hosted form service (AJAX) to that address without opening the visitor's email client. **The company inbox must click the one-time activation link** emailed by FormSubmit following the first test submission. Until configured, the site visibly reports that sending is unavailable—no false success message. Inquiries are forwarded by a third party; confirm its privacy and spam controls suit your business.
   - Test using an actual website deployment (`https://...`) or the local HTTP server below. **Double-clicking `index.html`** (`file://`) is not a reliable test for FormSubmit; the form displays an explanation and offers an email-app alternative if an inbox is configured.
   - After activation, send another real test inquiry and verify that it arrives in the inbox (check Spam/Junk too). Don't assume activation or inbox delivery from a website success banner alone.
   - Error cases retain the entered information and offer an **Open email app instead** alternative. This only opens a draft; the visitor must press Send in their mail app. No SMTP password or private API key belongs in the frontend.
4. **Photography:** Replace the representative stock-image URLs in `styles.css` with real Trimonia Builders work photos before publishing. The demo explicitly discloses sample imagery. Stock URLs require an internet connection.
5. **Business accuracy:** Review services, service territory, wording, and steps for alignment with the company's actual operations.
6. **Fonts:** DM Sans and Manrope load from Google Fonts while online; system font fallbacks are provided.

## Technology

Static HTML, modern CSS, plain JavaScript. The 3D-like hero is lightweight SVG and CSS perspective, not computationally expensive WebGL. Works without integrating the BOQ platform or Business Core API.

## Stock photo references

This demonstration uses a few sample images hosted by images.unsplash.com. Those photos are illustrative **not claimed as Trimonia Builders projects**. Source license: https://unsplash.com/license


## Renovation-first homepage (November 22, 2026)
The homepage now shows an existing, worn two-storey home transforming in eight stages: before, inspect, strip-out, roof upgrade, facade renewal, glazing, external works, and after. This replaces the earlier sand-to-house construction story because renovation is Trimonia Builders' primary service. The stages are interactive, autoplay with pause/replay, and stop while offscreen. The same building stays on screen throughout; the effect uses inline SVG/CSS/vanilla JS and does not require a backend. Renovation & Fit-Out is now the first service card.

The inquiry form remains unchanged: set `CONTACT_EMAIL` in `script.js` and activate the FormSubmit email address before real delivery works. Do not assume email inquiries work until configured.
