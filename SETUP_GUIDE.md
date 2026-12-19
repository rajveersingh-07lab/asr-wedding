# Setup Guide — WhatsApp RSVP, Google Sheet & Netlify

## 1. Complete Google Sheet Setup (Uses `google-apps-script.js`)
Your complete, error-free script with automatic **`RSVPs`** + live **`Summary`** headcount tabs is in [`google-apps-script.js`](./google-apps-script.js).

1. Open your Google Sheet → **Extensions → Apps Script**.
2. Delete everything in `Code.gs` and paste the entire contents of [`google-apps-script.js`](./google-apps-script.js).
3. Press **Ctrl+S** to save.
4. *(Optional)* In the top toolbar dropdown, choose **`setupSheets`** and click **Run** once (authorize permissions) to create both styled tabs + live `=SUM(...)` formulas right away.
   *(You can also run **`testSampleRsvp`** to add one test row and watch the Summary tab update automatically!)*
5. Click **Deploy → New deployment** → gear icon → **Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Click **Deploy** and copy the **Web app URL** (it looks like `https://script.google.com/macros/s/AKfycb.../exec`).
7. **Step 9 (Where to paste it):**
   - **Easiest:** Simply paste that `/exec` URL in your chat with Antigravity — it will be added directly into `app.js` and pushed to GitHub for you automatically!
   - **Manual:** Open [`app.js`](./app.js) and paste the URL inside the quotes on line 15:
     ```js
     GOOGLE_SHEET_WEBHOOK_URL: 'https://script.google.com/macros/s/YOUR_ID/exec'
     ```

## 2. Connect Your Family WhatsApp Number
Open [`app.js`](./app.js) and put your country code + number (digits only, no `+` or spaces):
```js
WHATSAPP_NUMBER: '9198XXXXXXXX',
```
(Or just share the number in chat and it will be updated + pushed to GitHub automatically.)

## 3. Connect GitHub → Netlify (Auto-Updates!)
1. Go to [app.netlify.com](https://app.netlify.com).
2. Click **Add new site → Import an existing project → GitHub**.
3. Pick your **`asr-wedding`** repository.
4. Leave Build command empty and click **Deploy site**.
5. Optional: rename your link under **Site configuration → General → Change site name** (e.g., `abhimanyu-rathore-wedding.netlify.app`).
