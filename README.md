# GRADLY

Online store MVP for GRADLY: collegiate streetwear from Egypt, embroidered with your faculty, major and name. Orders are sent as WhatsApp requests. There is no payment and no stock system yet.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Three.js and Lucide.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # optional, fill in what you have
npm run dev                  # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` then `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests for validation, cart and WhatsApp messages |
| `npm run images` | Rebuilds `public/images` from `assets/source` |
| `npm run preview:build` | Static single-page preview in `preview/dist`, for sharing only |

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose Add New, Project, and import the repository. The defaults are right.
3. Add `NEXT_PUBLIC_SITE_URL` with your domain, for example `https://gradly.example`.
4. Deploy, then connect the domain under Settings, Domains.

Any host that runs Node.js works the same way: `npm ci && npm run build && npm start`.

## Change the everyday things

| I want to change | File |
| --- | --- |
| A name, colour, size or description | `src/data/products.ts` |
| The inspiration gallery, vibes, ready phrases | `src/data/inspo.ts` |
| Back designs (retro, episode, pennants and the rest) | `src/data/taxonomy.ts`, drawn in `src/three/prints.ts` |
| Text limits, years, WhatsApp number, delivery text | `src/data/config.ts` |
| Faculties, majors, categories, collections | `src/data/taxonomy.ts` |
| Quiz, patches and card texts | `src/data/play.ts` |
| Opening 3D show: majors, colours, speed | `src/data/show.ts` |
| Lookbook, looks and films | `src/data/looks.ts` |
| FAQ, policies, size charts | `src/data/content.ts` |
| WhatsApp number, Instagram | `site` in `src/data/config.ts` |
| Photos | `docs/ASSETS.md` |

To open a new faculty, set its `status` to `"open"` in `taxonomy.ts`. Its major pages appear on the next build.

## How it is organised

```
src/data        Catalogue and copy. No logic.
src/lib         Commerce logic: pricing, validation, cart, WhatsApp. No interface.
src/three       3D scenes, garments and embroidery textures.
src/components  Reusable interface pieces.
src/views       One file per page or group of pages.
src/app         Routes, metadata, sitemap, robots.
assets/source   Original images. npm run images turns them into public/images.
tests           Unit tests.
```

To add a CMS, replace the arrays in `src/data` with fetched data of the same shape (`src/lib/types.ts`). To add real stock, set each product's `sizes` from your inventory. To add payments, replace `SendOrder` in `src/components/Cart.tsx`; nothing else assumes WhatsApp.

## More

- `docs/RESEARCH.md` research summary and design decisions
- `docs/SITEMAP.md` sitemap and customer journeys
- `docs/DESIGN-SYSTEM.md` brand design system
- `docs/ASSETS.md` replacing images and video, with a checklist
- `docs/UPLOADS.md` how pictures reach WhatsApp, and how to make it automatic
- `docs/LAUNCH-CHECKLIST.md` what was tested and what is left before launch
- `docs/FITTING-ROOM.md` the fitting room: how it is built, how to open AI pictures, tests and limits
