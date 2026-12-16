# Brand design system

Tokens live in `src/app/globals.css`.

## Colour

| Name | Value | Use |
| --- | --- | --- |
| Midnight Navy | `#101A30` | Story sections, text, main button |
| Ivory | `#F4EBDD` | Text and buttons on navy and burgundy |
| Champagne Gold | `#D6BF91` | Thread only: crests, names, patches, the stitch line |
| Silver | `#C6CBD2` | Lines, quiet sections |
| Burgundy | `#642B3B` | Second story colour, batch sections |
| Mist `#ECEEF1`, Tile `#D8DCE2` | tints of Silver | Page and product backgrounds |
| Deep `#0A1122` | shade of Navy | Behind photos |

## Type

| Face | Role |
| --- | --- |
| Cormorant Garamond 500 | Editorial lines: `display-xl`, `display-lg`, `display-md` |
| Montserrat 600 | Product names, labels, buttons: `heading` |
| Inter 400 | Reading text, 16 px |
| Graduate | Only as embroidered names on garments, matching the supplied animation |

Sentence case everywhere in the interface. Capitals belong to the embroidery.

Arabic: Alexandria through `ar`, `ar-lg` and `ar-xl`. Egyptian slang, short, no forced jokes. Print artwork only: Shrikhand, Lalezar, Permanent Marker, Graduate.

## Logo
The supplied logo, separated from its background without redrawing. Silver version on navy and photos, one-colour navy version on light. The emblem may stand alone in small spaces, as it does on the garments.

## Parts
- **Buttons** `btn` with `btn-navy`, `btn-ivory`, `btn-burgundy`, `btn-line`, `btn-wa`. Sewn patches: corners cut like the block G in the logo, a running stitch inside, and an edge that presses down. Colours come from `--face` and `--ink`.
- **Play** Fit check quiz, patch pit, GRADLY card, cap toss and Surprise me. Their words and scoring are in `src/data/play.ts`.
- **Crest** (`Stitch.tsx`): three designs, one mark per major and per faculty, gold or navy thread by garment colour.
- **Garment** (`Garment.tsx`): a garment image plus embroidery. Positions are in `src/lib/placement.ts`.
- **Product card, size buttons, swatches, panel, rail, look builder, film card.**

## Motion
The site plays by itself. Visitors never have to scroll, hover or click to see something happen.

| Scene | What it does | Where |
| --- | --- | --- |
| Opening show | The emblem turns in 3D and bursts into a garment, which flies in, spins and gets its crest stitched. A new major, colour and word every 3.9 seconds | `HeroShow.tsx`, `heroScene` |
| New drop | Eight pieces travel on the logo's orbit. The front one does a full turn | `OrbitDrop.tsx`, `orbitScene` |
| Batch | Up to 150 garments in formation, turning in a wave | `BatchTease.tsx`, `crowdScene` |
| Product and customizer | One garment in 3D with live embroidery. Drag to turn it | `Garment3D.tsx`, `viewerScene` |
| Faculty names, campus wall, embroidery film, majors, sample names, lookbook | Keep moving with CSS or a short timer | `src/components` |

Change the acts, colours and speed of the opening in `src/data/show.ts`.

Rules: scenes stop when off screen and release their graphics memory when far away, resolution drops by itself on slow devices, a pause button stops everything and is remembered, and any touch hands control to the visitor. Without WebGL each scene shows a still image.

One curve, `cubic-bezier(.22,.8,.24,1)`. `prefers-reduced-motion` holds every scene still.
