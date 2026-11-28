/**
 * Aletheia's data endpoint: a Google Apps Script web app that appends rows to Nilesh's
 * own Google Sheet. No server, no cost, nothing between the phone and the Sheet.
 *
 * Deploy and configure it with docs/SETUP-SHEET.md.
 *
 * What this is and is not. The shared token is checked on every request, but the app that
 * holds it is a web page served to anyone with its link, so the token is a filter against
 * stray traffic, not an authentication. The defences that matter are the ones below: a
 * strict shape for every row, hard caps on size and count, and a sheet that only ever
 * grows. Nothing here reads the Sheet back or returns its contents.
 */

/** The token the app sends. Set it in Script Properties, never in this file. */
function sharedToken_() {
  return PropertiesService.getScriptProperties().getProperty('ALETHEIA_TOKEN') || '';
}

var MAX_BODY_BYTES = 256 * 1024;
var MAX_ROWS_PER_REQUEST = 200;
var MAX_FIELD_CHARS = 500;

var TABS = {
  installs: {
    name: 'Installs',
    header: ['Server time', 'Install ID', 'Name', 'Device', 'App version', 'First seen'],
    fields: ['installId', 'name', 'device', 'appVersion', 'firstSeen'],
  },
  charts: {
    name: 'Charts',
    header: [
      'Server time', 'Install ID', 'Chart label', 'Birth date as entered', 'Birth time as entered',
      'Clock interpretation', 'UTC instant', 'Place', 'Latitude', 'Longitude', 'Time quality',
    ],
    fields: ['installId', 'label', 'birthDate', 'birthTime', 'clock', 'utc', 'place', 'latitude', 'longitude', 'quality'],
  },
  events: {
    name: 'Events',
    header: ['Server time', 'Install ID', 'Timestamp', 'Event type', 'Details'],
    fields: ['installId', 'timestamp', 'type', 'details'],
  },
};

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) return reply_(400, 'empty request');
    if (e.postData.contents.length > MAX_BODY_BYTES) return reply_(413, 'payload too large');

    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (err) {
      return reply_(400, 'not JSON');
    }

    var expected = sharedToken_();
    if (!expected) return reply_(500, 'endpoint not configured');
    if (!body || typeof body.token !== 'string' || !constantTimeEquals_(body.token, expected)) return reply_(403, 'bad token');

    var rows = body.rows;
    if (!Array.isArray(rows)) return reply_(400, 'rows must be an array');
    if (rows.length > MAX_ROWS_PER_REQUEST) return reply_(413, 'too many rows');
    if (rows.length === 0) return reply_(200, 'nothing to write', { written: 0 });

    var grouped = { installs: [], charts: [], events: [] };
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row || typeof row.tab !== 'string' || !TABS[row.tab]) return reply_(400, 'row ' + i + ': unknown tab');
      grouped[row.tab].push(flatten_(TABS[row.tab], row));
    }

    var lock = LockService.getScriptLock();
    // Concurrent writes from several phones would otherwise interleave mid-append.
    if (!lock.tryLock(30000)) return reply_(503, 'busy, try again');
    var written = 0;
    try {
      var book = SpreadsheetApp.getActiveSpreadsheet();
      for (var tab in grouped) {
        if (grouped[tab].length) written += append_(book, TABS[tab], grouped[tab]);
      }
    } finally {
      lock.releaseLock();
    }

    return reply_(200, 'ok', { written: written });
  } catch (err) {
    return reply_(500, String(err && err.message ? err.message : err));
  }
}

/** A GET is only ever used to check the deployment is reachable. It writes nothing. */
function doGet() {
  return reply_(200, 'Aletheia endpoint is deployed. It accepts POST only.');
}

/** One row as the tab's columns, with the server's own timestamp first. */
function flatten_(tab, row) {
  var out = [new Date()];
  for (var i = 0; i < tab.fields.length; i++) {
    out.push(clean_(row[tab.fields[i]]));
  }
  return out;
}

/**
 * Every value becomes a short, plain string. A leading =, +, - or @ is prefixed with an
 * apostrophe so a value can never be read as a formula by the Sheet.
 */
function clean_(value) {
  if (value === null || value === undefined) return '';
  var s = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (s.length > MAX_FIELD_CHARS) s = s.slice(0, MAX_FIELD_CHARS) + '…';
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function append_(book, tab, rows) {
  var sheet = book.getSheetByName(tab.name);
  if (!sheet) {
    sheet = book.insertSheet(tab.name);
    sheet.appendRow(tab.header);
    sheet.setFrozenRows(1);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(tab.header);
    sheet.setFrozenRows(1);
  }
  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, tab.header.length).setValues(rows);
  return rows.length;
}

/** Compares without returning early, so the time taken says nothing about the token. */
function constantTimeEquals_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * The app posts as text/plain and does not read the response, so this is for people
 * checking the endpoint by hand. The status travels in the body: Apps Script web apps
 * cannot set an HTTP status code.
 */
function reply_(status, message, extra) {
  var payload = { status: status, message: message };
  if (extra) for (var k in extra) payload[k] = extra[k];
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
