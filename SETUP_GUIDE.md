# Setup Guide — Google Sheet RSVP & Netlify Deployment

**Wedding:** Abhimanyu Singh Chandawat & Ashwini Shekhawat  
**Dates:** 19–20 February 2027 • Royal Mayura Palace, Foy Sagar Road, Ajmer

## 1. Complete Google Sheet RSVP Setup (Uses `google-apps-script.js`)
Your complete Google Apps Script with automatic **`RSVPs`** (all 7 functions across 19–20 February) and live **`Summary`** headcount tabs is in [`google-apps-script.js`](./google-apps-script.js).

1. Open your Google Sheet → **Extensions → Apps Script**.
2. Delete everything in `Code.gs` and paste the entire contents of [`google-apps-script.js`](./google-apps-script.js).
3. Press **Ctrl+S** to save.
4. *(Optional)* In the top toolbar dropdown, choose **`setupSheets`** and click **Run** once (authorize permissions) to create both styled tabs + live `=COUNTA(...)` / `=SUM(...)` formulas right away.
   *(You can also run **`testSampleRsvp`** to add one test row and watch the Summary tab update automatically — delete the sample row afterwards.)*
5. Click **Deploy → New deployment** → gear icon → **Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Click **Deploy** and copy the **Web app URL** (it looks like `https://script.google.com/macros/s/AKfycb.../exec`).
7. **Connect the Web App URL:**
   - **Easiest:** Simply paste that `/exec` URL in your chat — it can be added directly into `app.js` and pushed to GitHub automatically.
   - **Manual:** Open [`app.js`](./app.js) and paste the URL inside `CONFIG`:
     ```js
     GOOGLE_SHEET_WEBHOOK_URL: 'https://script.google.com/macros/s/YOUR_ID/exec'
     ```

## 2. Connect GitHub → Netlify (Auto-Updates!)
1. Go to [app.netlify.com](https://app.netlify.com).
2. Click **Add new site → Import an existing project → GitHub**.
3. Pick your wedding GitHub repository.
4. Leave Build command empty and Publish directory empty (or `.`), then click **Deploy site**.
5. Optional: rename your link under **Site configuration → General → Change site name** (e.g., `abhimanyu-ashwini-wedding.netlify.app`).
