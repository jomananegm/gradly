# Fitting room

Route: `/fitting-room`. It works today with no accounts and no server: the visitor adds a photo, and the clothes go on it.

## How the clothes get on the photo
1. Google's MediaPipe Pose (Apache 2.0) finds the shoulders, arms, hips and legs, and cuts the person out from the background. It runs in the visitor's browser. `npm run build` copies it to `public/pose`. About 12 MB downloads once, when someone opens the photo step.
2. `src/lib/fitting/warp.ts` cuts each garment into body, sleeves or legs, bends every part along the matching bone, and matches the light of the room.
3. The person's own head, hair and hands go back on top.

The photo is never uploaded. The visitor can drag 12 points to fix the fit, compare before and after, and save the picture. The chosen size makes the garment wider or narrower by the size chart.

This is a careful cut and paste, not an AI picture. It is strongest on a front-facing photo in close-fitting clothes with the arms slightly out. A bulky jacket in the photo shows at the edges, crossed arms confuse the sleeves, and the fabric does not fold like real cloth. The AI service below is the way past those limits. It is optional.

### Add a garment
Add its picture to `src/data/fitting-garments.json`, add its bend points to `src/data/fitting-rigs.ts` (fractions of the trimmed picture: neck, hem, collar, the crease between sleeve and body, elbow, cuff), then run `npm run tryon:assets`.

## Optional: open AI pictures (about 30 minutes)
You need Node 20 or later, the code, and your own accounts.

1. **Supabase.** Create a project at supabase.com. In Authentication, turn on anonymous sign-ins.
2. **FASHN.** Create an account at fashn.ai, buy API credits and create an API key.
3. In the project folder:
   ```
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   npx supabase secrets set FASHN_API_KEY=... TRYON_SECRET=$(openssl rand -hex 32) CRON_SECRET=$(openssl rand -hex 32) SITE_URL=https://jomananegm.github.io/gradly ALLOWED_ORIGINS=https://jomananegm.github.io
   npx supabase functions deploy tryon
   ```
   Keep the CRON_SECRET value for step 5. `db push` does not turn anonymous sign-ins on in the hosted project, so check step 1.
4. **GitHub.** Repository, Settings, Secrets and variables, Actions, Variables. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Supabase's API settings. Run the deploy workflow again. These two are public by design. The FASHN key stays in Supabase only.
5. **Daily cleanup.** In Supabase, turn on the `pg_cron` and `pg_net` extensions, then run in the SQL editor:
   ```sql
   select cron.schedule('fitting-cleanup', '15 2 * * *', $$ select net.http_post(
     url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/tryon',
     headers := '{"Content-Type":"application/json","x-cron-secret":"YOUR_CRON_SECRET"}'::jsonb,
     body := '{"action":"cleanup"}'::jsonb) $$);
   ```
   Without this step, photos are not removed after 30 days, and the site promises that they are.
6. Make one picture with your own photo before you tell anyone.

### Optional settings (Supabase secrets)
| Name | Default | Meaning |
|---|---|---|
| `TRYON_USER_DAILY` | 5 | Pictures per visitor per day |
| `TRYON_IP_DAILY` | 20 | Pictures per internet address per day. A campus network can share one address |
| `TRYON_SITE_DAILY` | 60 | Credits the whole site can use per day. This is your spending limit |
| `TRYON_MODE` | balanced | `performance`, `balanced` or `quality` |

Each garment uses one credit, so a jacket, a top and a skirt use three. At the listed 0.075 USD per credit that is 0.225 USD, and the default site limit is 4.50 USD a day. Check current prices on fashn.ai.

## Reports

**A. Existing site.** Next.js 16, React 19, TypeScript, Tailwind 4, npm. A static export on GitHub Pages, deployed by GitHub Actions. No database, no accounts, no server. Catalogue in `src/data/products.ts`, cart in the browser, orders on WhatsApp.

**B. Existing features kept.** Shop, collections, faculties and majors, product pages, 3D studio, idea upload, batch orders, lookbook, cart, required details, WhatsApp order.

**C. Reference features.** Compared with the video. Two things differ on purpose or by limit: the video turns the person to the side and back, which needs an AI service that makes new views, and its layout is in Arabic right to left, while this site is in English.

| Scene | Built as |
|---|---|
| 1 Catalogue | `Rack`: hanging rail, filters, arrows, keyboard |
| 2 Details | Panel under the rail: colours, sizes, add, try |
| 3, 4 Photo | `Onboarding`: upload, drag, checks, preview, replace, remove, consent |
| 5 Body | Height, weight (can be left empty), shape, skin tone |
| 6 Style | Styles, usual clothes, fit, sizes, liked and avoided colours |
| 7 Workspace | `Pieces`, `Stage`, `Details`: three columns, two on tablets, one on phones |
| 8 Changes | Swap, add, remove, recolour, resize. Other pieces stay |
| 9 Repeat | New photo without new answers, earlier pictures, saved looks |

**D. Gaps found.** No server, private storage, accounts or AI service. No separate photo of the joggers. No bottoms on sale yet.

**E. Architecture.** The static site talks to one Supabase function, `supabase/functions/tryon`. `core.ts` holds the rules, `provider.ts` the AI service, `index.ts` the platform wiring. Another AI service needs one new class with `generateTryOn`, `getJobStatus`, `retrieveResult` and `cancelJob`. Jobs move on polling and on the service's webhook, whichever comes first.

**F. Database.** `supabase/migrations/20261217000000_fitting_room.sql`: profiles, photos, jobs, saved outfits, a private bucket, access rules and limits. Products were not copied into the database, because the site already has one catalogue and two would drift apart.

**G. Services.** FASHN Virtual Try-On v1.6 was chosen: made for clothes, documented API, listed price, takes pictures as base64, says it does not train on customer pictures. Google's Virtual Try-On was the other candidate. It costs slightly less per picture, needs a Google Cloud project, and one listing gives March 2027 as its end date. Not checked: FASHN's terms for Egypt and for sending customers' photos abroad. Read both before launch.

**H, I. Size and phases.** Large. All ten chunks are built. Chunk 6 is tested against a mock only, and chunk 10 ends at deployment, which needs your accounts.

**J. Open decisions.** Who answers deletion requests, whether 30 days is right, and whether Egypt's data protection law asks for anything more. Ask a lawyer: this is photos of people sent to a company abroad.

## Privacy
- The photo and the dressed picture stay in the browser's own database. They leave the device only if AI pictures are open and someone presses Create my picture.
- Users confirm that the photo is theirs and that they are 18 or older. The site cannot verify age.
- The bucket is private. Pictures open through links that expire after 10 minutes.
- Delete my data removes the photo, its pictures and the answers, on the device and on the server. FASHN keeps a request record without the picture.
- The skin tone and shape are chosen by hand. Nothing is guessed from the photo.

## Garment pictures
`npm run tryon:assets` prepares them after any change in `src/data/fitting-garments.json`.

| Pieces | State |
|---|---|
| Hoodies, crewneck, tee, varsity, zip hoodie, sederi (front) | Usable: clear, plain background, 1600 px. They are enhanced images, so shoot the real samples before launch |
| Campus Sweat Set joggers | **Needs a photo.** One leg was hidden behind the hoodie. It was rebuilt by mirroring the visible leg |
| Side-stripe Trousers, Campus Skirt, Track Jacket | Usable, marked Not out yet, cannot be ordered |
| Navy pieces | Very dark. Brighter photos would keep the detail |
| Backs, names and crests | Not used. The picture shows the plain front |

## Tests
- `npm test` runs 46 unit, server and database tests. The database tests run the real migration in Postgres and try to read and write as another user.
- Browser journeys on desktop, tablet and phone, with AI off and with the mock service: upload checks, answers, swap, save, reload during a job, failure, stop, order, delete.
- To try the AI screens without an account: `node --experimental-strip-types tests/fake-backend.mts 3950 http://localhost:3000`, then run the site with the two public values set to `http://localhost:3950` and `mock`. Its pictures are stamped MOCK, NOT AI.

**Not tested:** real phones, iPhone HEIC photos, a real FASHN picture, a live Supabase project.

## Limits
- The figure view is a sketch. It shows colours and pieces together, not fit.
- FASHN works one garment at a time, so each extra piece adds time and can change small details of the earlier one. The face can change slightly too.
- Stop ends the wait. A piece already sent can still use its credit.
- A browser cannot tell if a full body is visible. The AI service checks that and the site explains the failure.
- Saved looks live on the device. A copy goes to the private account, but the site does not yet load it on a second device.
- On a site with price display off, the details panel says the price is sent on WhatsApp.
