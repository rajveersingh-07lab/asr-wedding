/**
 * ============================================================================
 * Abhimanyu Singh Chandawat & Ashwini Shekhawat — Royal Wedding RSVP Script
 * ============================================================================
 * Dates: 19–20 February 2027 • Royal Mayura Palace, Foy Sagar Road, Ajmer
 *
 * Features:
 *   1. Automatically creates TWO formatted tabs in your Google Sheet:
 *      - "RSVPs"   : Every guest response (timestamp, name, phone, 7-event counts, note)
 *      - "Summary" : Live dashboard with auto-calculated totals per function
 *   2. Thread-safe (uses LockService so simultaneous RSVPs never collide)
 *   3. Safe phone formatting (keeps "+91..." as text, never breaks as a formula)
 *   4. Includes doGet() health check so opening the /exec URL shows "LIVE"
 *   5. Includes testSampleRsvp() to test everything in 1 click inside Apps Script
 *
 * HOW TO USE:
 *   1. Open your Google Sheet -> Extensions -> Apps Script
 *   2. Delete everything in Code.gs and paste THIS entire file
 *   3. Save (Ctrl+S)
 *   4. (Optional) Select "setupSheets" in the top dropdown and click "Run"
 *      to create both tabs + live Summary dashboard immediately
 *   5. Click "Deploy" -> "New deployment" -> Type: "Web app"
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   6. Copy the Web app URL (looks like: https://script.google.com/macros/s/.../exec)
 *   7. Paste that URL into CONFIG.GOOGLE_SHEET_WEBHOOK_URL in app.js
 * ============================================================================
 */

var RSVP_SHEET_NAME = 'RSVPs';
var SUMMARY_SHEET_NAME = 'Summary';

var MAROON_HEX = '#4A0E1C';
var WINE_HEX = '#5E1224';
var GOLD_HEX = '#E6CB91';
var IVORY_HEX = '#FAF5EC';
var PARCHMENT_HEX = '#F1E6D2';

/**
 * Ensures both "RSVPs" and "Summary" tabs exist with headers, styling, and live formulas.
 * Safe to run multiple times — it will NOT erase existing guest entries.
 */
function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // --- 1. RSVPs Tab ---
  var rsvpSheet = ss.getSheetByName(RSVP_SHEET_NAME);
  if (!rsvpSheet) {
    // Reuse the default first blank sheet if it has no data
    var first = ss.getSheets()[0];
    if (first && first.getLastRow() === 0 && first.getName() !== SUMMARY_SHEET_NAME) {
      first.setName(RSVP_SHEET_NAME);
      rsvpSheet = first;
    } else {
      rsvpSheet = ss.insertSheet(RSVP_SHEET_NAME);
    }
  }

  var headers = [
    'Timestamp',
    'Guest Name',
    'Phone Number',
    'Total Guests',
    'Functions Selected',
    'Ghritpaan (19 Feb 8:15 AM)',
    'Kalash Pujan (19 Feb 9:15 AM)',
    'Mayra / Bhaat (19 Feb 11:00 AM)',
    'Haldi Samaroh (19 Feb 3:15 PM)',
    'Mahila Sangeet (19 Feb 4:30 PM)',
    'Preetibhoj (19 Feb 7:30 PM)',
    'Baraat & Shubh Vivah (20 Feb — गोधूलि वेला)',
    'Blessings / Note'
  ];

  if (rsvpSheet.getLastRow() === 0) {
    rsvpSheet.appendRow(headers);
  }

  // Style Header Row
  var headerRange = rsvpSheet.getRange(1, 1, 1, headers.length);
  headerRange
    .setBackground(MAROON_HEX)
    .setFontColor(GOLD_HEX)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  rsvpSheet.setRowHeight(1, 34);
  rsvpSheet.setFrozenRows(1);

  // Set Comfortable Column Widths
  var widths = [165, 190, 145, 110, 310, 185, 195, 205, 195, 205, 185, 245, 250];
  for (var i = 0; i < widths.length; i++) {
    rsvpSheet.setColumnWidth(i + 1, widths[i]);
  }

  // Ensure Phone column stays plain text
  rsvpSheet.getRange('C2:C1000').setNumberFormat('@');

  // --- 2. Summary Dashboard Tab ---
  var summarySheet = ss.getSheetByName(SUMMARY_SHEET_NAME);
  if (!summarySheet) {
    summarySheet = ss.insertSheet(SUMMARY_SHEET_NAME);
  }

  // Build clean live-formula summary dashboard
  summarySheet.clear();

  summarySheet.getRange('A1:C1').merge();
  summarySheet.getRange('A1')
    .setValue('Abhimanyu Singh Chandawat & Ashwini Shekhawat — Wedding RSVP Headcount')
    .setBackground(MAROON_HEX)
    .setFontColor(GOLD_HEX)
    .setFontSize(13)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  summarySheet.setRowHeight(1, 40);

  summarySheet.getRange('A2:C2').merge();
  summarySheet.getRange('A2')
    .setValue('19–20 February 2027 • Royal Mayura Palace, Foy Sagar Road, Ajmer')
    .setBackground(WINE_HEX)
    .setFontColor(IVORY_HEX)
    .setFontSize(10)
    .setFontStyle('italic')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  summarySheet.setRowHeight(2, 26);

  var tableRows = [
    ['Metric / Function', 'Live Count', 'Notes'],
    ['Total RSVP Families Responded', '=COUNTA(RSVPs!B2:B1000)', 'Number of form submissions'],
    ['Total Expected Guests (Overall)', '=SUM(RSVPs!D2:D1000)', 'Sum of Total Guests column'],
    ['Ghritpaan — घृतपान (19 Feb • 8:15 AM)', '=SUM(RSVPs!F2:F1000)', 'Confirmed guests for Ghritpaan'],
    ['Kalash Pujan — कलश पूजन (19 Feb • 9:15 AM)', '=SUM(RSVPs!G2:G1000)', 'Confirmed guests for Kalash Pujan'],
    ['Mayra / Bhaat — मायरा (भात) (19 Feb • 11:00 AM)', '=SUM(RSVPs!H2:H1000)', 'Confirmed guests for Mayra / Bhaat'],
    ['Haldi Samaroh — हल्दी समारोह (19 Feb • 3:15 PM)', '=SUM(RSVPs!I2:I1000)', 'Confirmed guests for Haldi Samaroh'],
    ['Mahila Sangeet — महिला संगीत (19 Feb • 4:30 PM)', '=SUM(RSVPs!J2:J1000)', 'Confirmed guests for Mahila Sangeet'],
    ['Preetibhoj — प्रीतिभोज (19 Feb • 7:30 PM)', '=SUM(RSVPs!K2:K1000)', 'Confirmed guests for Preetibhoj'],
    ['Baraat & Shubh Vivah — बारात एवं शुभ विवाह (20 Feb • गोधूलि वेला)', '=SUM(RSVPs!L2:L1000)', 'Confirmed guests for Baraat & Shubh Vivah']
  ];

  summarySheet.getRange(4, 1, tableRows.length, 3).setValues(tableRows);

  summarySheet.getRange('A4:C4')
    .setBackground(MAROON_HEX)
    .setFontColor(GOLD_HEX)
    .setFontWeight('bold')
    .setHorizontalAlignment('left')
    .setVerticalAlignment('middle');
  summarySheet.setRowHeight(4, 30);

  summarySheet.getRange('A5:C13')
    .setBackground(IVORY_HEX)
    .setFontColor('#2B1418')
    .setVerticalAlignment('middle');

  // Highlight overall totals rows subtly
  summarySheet.getRange('A5:C6')
    .setBackground(PARCHMENT_HEX)
    .setFontWeight('bold');

  summarySheet.getRange('B5:B13')
    .setHorizontalAlignment('center')
    .setFontSize(12)
    .setFontWeight('bold')
    .setNumberFormat('#,##0');

  summarySheet.getRange('A4:C13').setBorder(true, true, true, true, true, true, '#B08A42', SpreadsheetApp.BorderStyle.SOLID);

  summarySheet.setColumnWidth(1, 410);
  summarySheet.setColumnWidth(2, 120);
  summarySheet.setColumnWidth(3, 260);

  for (var r = 5; r <= 13; r++) {
    summarySheet.setRowHeight(r, 28);
  }

  return { rsvpSheet: rsvpSheet, summarySheet: summarySheet };
}

/**
 * Health check — lets you open your /exec Web App URL in a browser to verify it works.
 */
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: true,
      status: 'Chandawat & Shekhawat Wedding RSVP Sheet is LIVE',
      event: 'Abhimanyu Singh Chandawat & Ashwini Shekhawat — 19–20 February 2027'
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Receives POST requests from the wedding website RSVP form.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var sheets = setupSheets();
    var sheet = sheets.rsvpSheet;

    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(rawBody);

    // Format timestamp in IST (India Standard Time)
    var istTime = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a');

    // Keep phone number safely formatted as text so "+91" never turns into a formula error
    var safePhone = data.phone ? ("'" + String(data.phone).trim()) : '';

    var row = [
      istTime,
      String(data.guestName || '').trim(),
      safePhone,
      Number(data.totalGuests) || 0,
      String(data.functions || '').trim(),
      Number(data.ghritpaan) || 0,
      Number(data.kalash) || 0,
      Number(data.mayra) || 0,
      Number(data.haldi) || 0,
      Number(data.sangeet) || 0,
      Number(data.preetibhoj) || 0,
      Number(data.vivah) || 0,
      String(data.note || '').trim()
    ];

    sheet.appendRow(row);

    // Alternating subtle parchment tint for readability
    var lastRow = sheet.getLastRow();
    var rowRange = sheet.getRange(lastRow, 1, 1, row.length);
    rowRange.setBackground(lastRow % 2 === 0 ? '#FFFDF9' : '#FAF5EC');
    rowRange.setVerticalAlignment('middle');
    sheet.getRange(lastRow, 4).setHorizontalAlignment('center');
    sheet.getRange(lastRow, 6, 1, 7).setHorizontalAlignment('center');

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, row: lastRow }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Optional 1-click test inside Apps Script:
 * Select "testSampleRsvp" from the dropdown and click "Run" to verify both tabs work.
 * Delete the sample row from "RSVPs" afterwards before sharing the invite.
 */
function testSampleRsvp() {
  var fakeEvent = {
    postData: {
      contents: JSON.stringify({
        guestName: 'Sample Test Guest',
        phone: '+91 98000 00000',
        totalGuests: 4,
        functions: 'घृतपान (Ghritpaan), हल्दी समारोह (Haldi Samaroh), प्रीतिभोज (Preetibhoj), बारात एवं शुभ विवाह (Baraat & Shubh Vivah)',
        ghritpaan: 4,
        kalash: 0,
        mayra: 0,
        haldi: 4,
        sangeet: 0,
        preetibhoj: 4,
        vivah: 4,
        note: 'Test entry — safe to delete!'
      })
    }
  };
  var result = doPost(fakeEvent);
  Logger.log(result.getContent());
}
