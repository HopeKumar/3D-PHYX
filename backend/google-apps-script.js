/**
 * ============================================================================
 * GOOGLE APPS SCRIPT FOR 3D PHYX REGISTRATION BACKEND
 * ============================================================================
 * Instructions:
 * 1. Open your Google Spreadsheet for 3D PHYX Registrations.
 * 2. Set up row 1 headers exactly as follows:
 *    Col A: Timestamp | Col B: Full Name | Col C: Register Number |
 *    Col D: Phone Number | Col E: Email | Col F: Course | Col G: Year | Col H: Section
 * 3. Click Extensions -> Apps Script.
 * 4. Paste this complete script into Code.gs.
 * 5. Click Deploy -> New deployment -> Select type: Web app.
 * 6. Set Description: "3D PHYX Registration API".
 * 7. Set Execute as: "Me".
 * 8. Set Who has access: "Anyone" (Critical for API webhook access).
 * 9. Copy the Web App URL and paste it into your server/.env file:
 *    GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
 * ============================================================================
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  // Acquire lock to ensure concurrency protection during duplicate check and row append
  try {
    lock.waitLock(10000); // Wait up to 10 seconds for concurrent requests
  } catch (err) {
    return createJsonResponse({
      success: false,
      message: 'Server busy. Please try again.'
    });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse({
        success: false,
        message: 'No POST body received.'
      });
    }

    var data = JSON.parse(e.postData.contents);

    var fullName = (data.fullName || '').toString().trim();
    var registerNumber = (data.registerNumber || '').toString().trim().toUpperCase();
    var phoneNumber = (data.phoneNumber || data.phone || '').toString().trim();
    var email = (data.email || '').toString().trim().toLowerCase();
    var course = (data.course || '').toString().trim();
    var year = (data.year || '').toString().trim();
    var section = (data.section || '').toString().trim();

    if (!registerNumber || !email) {
      return createJsonResponse({
        success: false,
        message: 'Missing required registration identifier (Register Number or Email).'
      });
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var lastRow = sheet.getLastRow();

    // Perform Duplicate Check across existing rows
    if (lastRow > 1) {
      // Column C = Register Number (index 3), Column E = Email (index 5)
      var existingData = sheet.getRange(2, 1, lastRow - 1, 8).getValues();

      for (var i = 0; i < existingData.length; i++) {
        var rowRegisterNum = (existingData[i][2] || '').toString().trim().toUpperCase();
        var rowEmail = (existingData[i][4] || '').toString().trim().toLowerCase();

        if (rowRegisterNum === registerNumber || rowEmail === email) {
          lock.releaseLock();
          return createJsonResponse({
            success: false,
            duplicate: true,
            message: 'You have already registered.'
          });
        }
      }
    }

    // Auto-generate ISO Timestamp
    var timestamp = new Date().toISOString();

    // Append new row with exact 8 columns:
    // [Timestamp, Full Name, Register Number, Phone Number, Email, Course, Year, Section]
    sheet.appendRow([
      timestamp,
      fullName,
      registerNumber,
      phoneNumber,
      email,
      course,
      year,
      section
    ]);

    lock.releaseLock();

    return createJsonResponse({
      success: true,
      message: 'Registration successful! Thank you for registering for 3D PHYX.'
    });

  } catch (error) {
    lock.releaseLock();
    return createJsonResponse({
      success: false,
      message: 'Google Apps Script execution error: ' + error.toString()
    });
  }
}

/**
 * Helper to construct JSON HTTP Response
 */
function createJsonResponse(responseObject) {
  return ContentService.createTextOutput(JSON.stringify(responseObject))
    .setMimeType(ContentService.MimeType.JSON);
}
