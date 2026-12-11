# Apna Catering — website

Static site (HTML/CSS/vanilla JS). The approved design is **Version 2, "Candlelit Durbar"** (wine and gold).
Live preview: https://apna-catering-durbar.vercel.app (Vercel project `apna-catering-durbar`, root directory `durbar`).

## Build
`python3 build.py` regenerates every page into `durbar/` and copies in the code and only the images the pages use.
Edit `build.py` (content and page structure), `site.css` + `durbar.css` (styles) or the scripts, then rebuild and commit `durbar/`.

- `site.css`, `site.js` — base layout, nav, footer, shared behaviour
- `durbar.css`, `durbar.js` — the Version 2 look and its tools (planner, countdown, 3D menu book, scroll effects)
- `thali-new.css`, `thali-new.js` — "Prepare your thali": two brass thalis served step by step (`/thali-new`; `/thali` forwards there)
- `img/` — source images; `img/hd/` and `img/cut/` are the dish cut-outs used on the thali page

## Content rules from the client
- Established 1995 ("30 years").
- No prices anywhere on the site; menus and the thali page lead to a personal quote.
- Diet labels: Veg, Jain, Non-veg.

## Still needed from the client
Original logo file, real dish and event photos (several thali dishes use stand-in photos), and the domain/DNS for apnacatering.co.uk.

Version 1 ("Ivory Palace") was retired; it remains in git history.
AI image prompts: `docs/ai-image-prompts.md`.

## Launch checklist
1. **Enquiry records (Web3Forms):** go to web3forms.com, enter the inbox that should receive enquiries, copy the access key from the email,
   put it in `FORM_KEY` at the top of `build.py`, run `python3 build.py`, commit. The contact form then shows "Send enquiry", and every
   enquiry (including ones sent on to WhatsApp) is emailed to that inbox. With `FORM_KEY` empty the form works as before (WhatsApp / email app).
2. **Hosting (IONOS webspace, the client's own account):** upload the *contents* of `durbar/` (not the folder itself) to the
   webspace root by SFTP or IONOS's File Manager, including the hidden `.htaccess` (HTTPS, `www` -> bare domain, clean URLs like
   `/about`, image caching). `vercel.json` is not needed there. In IONOS -> Domains & SSL, point `apnacatering.co.uk` and `www` at
   that webspace and turn on its SSL certificate. **Do not touch the MX records** (`mx00/mx01.ionos.co.uk`): they carry the email.
   Once it is live, remove `apnacatering.co.uk` from the Vercel project `apna-catering-durbar` and pause both Vercel projects.
3. **Background music:** the main site uses an original track (`audio/option-1.mp3`). The preview project `apna-catering-polish`
   plays an unlicensed trial recording (`polish/audio/trial-preview-only.mp3`) for client approval only. Never copy it into `durbar/`,
   and pause or delete the `apna-catering-polish` project before launch.

> **BEFORE THE DOMAIN GOES LIVE:** the main site plays `audio/tujhe-dekha-trial.mp3`, an unlicensed recording used only for the
> client preview. Change `MUSIC_SRC` in `music.js` to a licensed track or one of the original pieces (`audio/option-1.mp3`,
> `audio/celebration-*.mp3`), rebuild, and delete the trial file before pointing apnacatering.co.uk at Vercel.
