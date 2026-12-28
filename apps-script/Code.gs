/**
 * Map tools for the New York City ecosystem sheet.
 *
 * Adds a "Map" menu that fills in the lat and lng columns from the address column,
 * using Google's geocoder (built into Apps Script, no API key needed).
 *
 * Setup: Extensions > Apps Script, paste this file, save, then reload the sheet.
 * The first run asks you to authorize the script.
 */

const SHEET_NAME = 'places';                       // the tab the map reads
const BOUNDS = [40.1, -75.0, 41.25, -73.3];        // south, west, north, east: New York City, nearby CT and NJ

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Map')
    .addItem('Fill in missing and approximate pins', 'fillPins')
    .addItem('Re-check pin for selected rows', 'recheckSelected')
    .addToUi();
}

function fillPins() {
  const sheet = getSheet_();
  const last = sheet.getLastRow();
  if (last < 2) return;
  geocodeRows_(sheet, 2, last, false);
}

function recheckSelected() {
  const sheet = getSheet_();
  const range = sheet.getActiveRange();
  if (!range || range.getSheet().getName() !== sheet.getName()) {
    SpreadsheetApp.getUi().alert('Select one or more rows in the "' + SHEET_NAME + '" tab first.');
    return;
  }
  geocodeRows_(sheet, Math.max(2, range.getRow()), range.getLastRow(), true);
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.getActiveSheet();
}

function geocodeRows_(sheet, first, last, force) {
  const ui = SpreadsheetApp.getUi();
  const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h).trim().toLowerCase(); });
  const col = function (name) { return head.indexOf(name); };
  const A = col('address'), LAT = col('lat'), LNG = col('lng'), PREC = col('precision');
  if (A < 0 || LAT < 0 || LNG < 0) {
    ui.alert('The first row needs columns named address, lat and lng.');
    return;
  }
  if (last < first) return;

  const rows = sheet.getRange(first, 1, last - first + 1, head.length).getValues();
  const geocoder = Maps.newGeocoder().setRegion('us').setBounds(BOUNDS[0], BOUNDS[1], BOUNDS[2], BOUNDS[3]);
  let filled = 0;
  const failed = [];

  rows.forEach(function (row, i) {
    const r = first + i;
    const address = String(row[A] || '').trim();
    if (!address) return;
    const precision = PREC >= 0 ? String(row[PREC] || '').trim().toLowerCase() : '';
    const missing = row[LAT] === '' || row[LNG] === '';
    if (!force && !missing && precision !== 'approx') return;

    // Floors and suites confuse the geocoder, so they are dropped from the query only
    const query = address
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\b\d+(st|nd|rd|th)\s+floor\b/gi, ' ')
      .replace(/\b(suite|ste|floor|fl|unit)\b\.?\s*[\w-]+/gi, ' ')
      .replace(/#\s*[\w-]+/g, ' ')
      .replace(/\s*,[\s,]*/g, ', ').replace(/\s{2,}/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '');

    let response;
    try {
      response = geocoder.geocode(query);
    } catch (e) {
      failed.push(r + ' (' + e.message + ')');
      return;
    }
    const hit = response && response.status === 'OK' && response.results[0];
    if (!hit) { failed.push(String(r)); return; }
    const loc = hit.geometry.location;
    sheet.getRange(r, LAT + 1).setValue(Math.round(loc.lat * 1e6) / 1e6);
    sheet.getRange(r, LNG + 1).setValue(Math.round(loc.lng * 1e6) / 1e6);
    if (PREC >= 0) sheet.getRange(r, PREC + 1).setValue(hit.geometry.location_type === 'ROOFTOP' ? 'exact' : 'approx');
    filled++;
    Utilities.sleep(150);
  });

  ui.alert('Pins updated: ' + filled + (failed.length ? '\nNo match for rows: ' + failed.join(', ') + '. Check those addresses.' : ''));
}
