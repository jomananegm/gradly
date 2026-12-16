# Pictures and WhatsApp

A `wa.me` link can carry text only. No website can attach a picture to a WhatsApp chat through it. The site has two modes.

## Off (the default)
1. The visitor presses the button. The GRADLY chat opens with the whole brief written.
2. Back on the site, a panel shows their pictures. On phones that support it, "شير الصور" opens the share sheet so they pick WhatsApp. Otherwise they save the pictures and send them in the chat.

## On (recommended)
Pictures upload first, and the message arrives with a link to each one. The visitor only presses Send.
1. Deploy on Vercel. In the project open Storage, create a Blob store with public access, and connect it. Vercel adds `BLOB_READ_WRITE_TOKEN`.
2. Add `NEXT_PUBLIC_UPLOADS=1` and redeploy.
3. Send one idea with a picture and open the link in the message.

Pictures are resized on the phone before upload. The route `src/app/api/upload/route.ts` accepts JPG only, up to 4 MB, from your own site, with a limit per visitor. The limit lives in memory, so add a firewall rule in Vercel if you get spam. Links are public to anyone who has them: delete old files from the Blob page now and then, and say so in your privacy page.

Uploading to a live Blob store has not been tested, because it needs your account.
