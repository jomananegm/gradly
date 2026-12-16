# Replacing images and video

## Prices
The site shows no prices. Every order and idea asks for the price in the WhatsApp chat.

## Inspiration gallery
`assets/source/inspo/` holds 14 pictures cut from the two screens you supplied. Names and lines are in `src/data/inspo.ts`.
- Childhood photos in `throwback` and `gameover` were replaced with an empty photo space. A cartoon patch on `leen` was replaced with the GRADLY emblem.
- `cinema`, `pennants` and others still show the names of other schools. Replace them with your own samples before launch.

## Images
1. Put your photo in `assets/source` with the same path and name as the one it replaces, for example `assets/source/products/hoodies/capital-navy.png`. PNG, JPG and WebP all work. Delete the old file if the extension changed.
2. Run `npm run images`.

- **Garment fronts and flat backs** are 1600 x 1920 WebP or PNG with a transparent background, garment centred at 90% of the width or height.
- **Hoodie backs** (`back-navy` and so on) are 1152 x 1534 photos of a plain back. Keep the same framing for all four colours.
- If a new photo is framed differently, adjust the embroidery position in `src/lib/placement.ts`.

## 3D garments
The 3D pieces are built from the flat fronts: `src/data/garment-shapes.json` holds the volume of each outline and `assets/source/3d/` holds the back of each piece, seen from behind with the same outline as the front. If you replace a front with a photo that has a different outline, its 3D version needs a new volume and back. `src/data/emblem-shape.json` is the outline of the supplied logo. For final quality, ask a 3D artist for GLB models of the real samples.

## Video
Replace `public/video/the-steps.mp4`, `the-stitch.mp4` and `the-jacket.mp4`. Use 4:5, H.264, no sound, under 3 MB. Titles and tagged products are in `src/data/looks.ts`.

## What every current asset is
All people and garments come from the GRADLY concept sheets that were supplied. They are **concept visuals**, not photos of finished products. They were cut out, enlarged with upscaling models, faces were restored with GFPGAN, fabric surface and grain were added, and the small blurred emblems were replaced with the supplied logo drawn as embroidery. No Pinterest or stock images were used.

### Replacement checklist

| Asset | Current state | Needed |
| --- | --- | --- |
| [ ] Logo | Cut from the supplied 1200 px image | Vector file (SVG, AI or PDF) |
| [ ] Hero, campaign and lookbook photos | Concept visuals, enlarged | Campaign shoot with signed model releases |
| [ ] Fronts: Capital (3 colours), Faculty ivory and charcoal, Zip navy, Crewneck burgundy, Varsity navy, Sederi, Tee ivory | Cut from concept sheets | Product photos |
| [ ] Fronts: Faculty burgundy | Concept image, right side mirrored, emblem added | Product photo |
| [ ] Fronts: Zip burgundy and charcoal, Crewneck navy and charcoal, Varsity burgundy, Tee navy | Recoloured from another colour | Product photos |
| [ ] Sweat set, both colours | Composite of a hoodie and joggers, joggers recoloured | Product photos |
| [ ] Hoodie backs, four colours | One concept photo, print removed, three colours recoloured | Plain back photos |
| [ ] Varsity back, both colours | Rebuilt from the front image | Plain back photos |
| [ ] 3D backs of every piece (`3d/`) | Painted from the fronts | Plain back photos or GLB models |
| [ ] Crewneck and tee backs | Front image with the emblem removed | Plain back photos |
| [ ] Accessories and pieces in development | Concept visuals | Photos once samples exist |
| [ ] Three films | Cut from concept stills and the supplied animation | Real 10 to 20 second clips |
| [ ] Crest artwork and major marks | Drawn for this prototype | Final artwork and stitch files from your embroiderer |
