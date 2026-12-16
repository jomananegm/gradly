# Testing and launch checklist

## Tested on this version
Automated in Chrome at 1440 x 900 and 390 x 844, with touch on the small size:

- [x] Student: faculty, major, customizer with major carried over, missing-size error, Arabic name, patch, cart, quantity, WhatsApp message, reload
- [x] Batch leader: missing details error, size split adds up, WhatsApp inquiry
- [x] Explorer: lookbook, product, missing-size error, crest by major, second item in the cart
- [x] Filters, mobile menu, Escape closes panels
- [x] 46 pages at 1280 and 360 px: no sideways scroll, one main heading, image descriptions present, no dead internal links
- [x] Idea: like a design, upload two pictures, write, send to the right chat, pictures step. Hoodie studio: name, own photo, sleeve text, send
- [x] 13 unit tests: no prices anywhere, validation, ideas, WhatsApp encoding with Arabic and symbols, cart recovery, catalogue links
- [x] Reduced-motion mode loads every page, the pause button holds the opening still, and the opening shows a still image without WebGL
- [x] 3D scenes filmed frame by frame at phone and desktop sizes, with software rendering

Not tested: 3D frame rate on real phones (the test machine has no graphics card), a real iPhone or Android phone, Safari, Firefox, a screen reader, and sending to the real WhatsApp number.

## Before launch
- [ ] Turn on automatic picture links (`docs/UPLOADS.md`)
- [ ] Swap inspiration photos that show other schools' names, and confirm you may use the rest
- [ ] Product photos and the rest of `ASSETS.md`
- [ ] Real garment measurements in `src/data/content.ts`
- [ ] Fabric composition, weight and care confirmed against samples
- [ ] Sizes and colours confirmed with the producer
- [ ] Shipping cost and delivery time, or keep them confirmed on WhatsApp
- [ ] Returns, shipping and privacy text reviewed for Egyptian law
- [ ] Majors list checked against the target university's own names
- [ ] Watch the opening show on a mid-range Android phone and an older iPhone. If it is not smooth, lower the resolution cap (`dpr`) in `src/three/stage.ts`
- [ ] Open the site on a real iPhone and Android phone and send a test request to 01013707265
- [ ] WhatsApp Business greeting and quick replies set up
- [ ] Domain connected and `NEXT_PUBLIC_SITE_URL` set
- [ ] Sitemap submitted in Google Search Console

## Not connected yet
| Integration | State | What it needs |
| --- | --- | --- |
| Google Analytics 4 | Ready, off | `NEXT_PUBLIC_GA4_ID`, plus a consent choice if required |
| Meta Pixel | Ready, off | `NEXT_PUBLIC_META_PIXEL_ID`, plus a consent choice if required |
| Newsletter | WhatsApp and Instagram for now | `NEXT_PUBLIC_NEWSLETTER_ENDPOINT` |
| Payments | Not built | A provider and an order confirmation flow |
| Stock | Not built | An inventory source for `sizes` |
