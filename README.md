# Abhimanyu Singh Chandawat & Ashwini Shekhawat — Royal Rajputana Wedding Invitation

**Dates:** 19–20 February 2027 (`19–20 फ़रवरी 2027 • शुक्रवार एवं शनिवार`)  
**Venue:** Royal Mayura Palace, Foy Sagar Road (`फॉय सागर रोड`), Ajmer, Rajasthan (`26.460438° N, 74.603688° E`)  
**Host (Groom's Side / वर पक्ष):** Kunwar Jagdish Singh Chandawat & Smt. Suman Kanwar (`कुँवर जगदीश सिंह चांदावत एवं श्रीमती सुमन कँवर`)

## What's Inside
- `index.html` — Bilingual Hindi/English royal wedding invitation layout with inline Rajputana SVG motifs (*jharokha* arch, *gotapatti* corners, lotus watermark), custom hero & ceremony artwork, and embedded Google Map.
- `styles.css` — Antique Velvet Maroon (`#3A0A16` / `#5E1224`) × Burnished Gold (`#B08A42` / `#E6CB91`) × Silk Ivory (`#FAF5EC`) theme with royal curtain veil opening, gold-foil shimmer, and *jaali* lattice textures.
- `app.js` — Gold-dust & rose-petal opening cover canvas, scratch-to-reveal date card, live IST countdown to 19 February 2027 (8:15 AM), 7-event filterable ceremony schedule, looping wedding music player, and direct **Google Sheets RSVP** with an animated `Send → Sending… → ✓ Sent` button.
- `images/` — Custom Rajputana royal artwork including the hero palace banner (`hero-palace-banner.jpg`), Ganesha crest medallion (`ganesh-crest.jpg`), and 4:3 ceremony illustrations for all 7 functions (`event-*.jpg`).
- `google-apps-script.js` — Complete Google Apps Script that automatically creates formatted **`RSVPs`** (all 7 functions across 19–20 Feb) and **`Summary`** (live headcounts per function) tabs in Google Sheets.
- `SETUP_GUIDE.md` — Simple instructions for connecting the Google Sheet RSVP webhook URL and Netlify auto-deploy.

## Deploying on Netlify
1. Log in to [app.netlify.com](https://app.netlify.com) and click **Add new site → Import an existing project → GitHub**.
2. Choose your wedding GitHub repository.
3. Leave Build command blank and Publish directory empty (or `.`).
4. Click **Deploy site**.

Every future update pushed to GitHub will automatically update your live Netlify website in seconds!
