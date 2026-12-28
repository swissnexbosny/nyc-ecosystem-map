# New York City startup ecosystem map

An interactive map of the New York City startup ecosystem, with nearby Connecticut and New Jersey, made for the startups Swissnex supports: venture capital and corporate venture firms, incubators and accelerators, university programs, and public and nonprofit support. Visitors can zoom, search, filter by type or focus area, and click a pin or a name to see a short description, stage, address and website link.

## Files

- `index.html`: the map page. It uses MapLibre GL JS for the map and OpenFreeMap for the street map (OpenStreetMap data, free, no API key).
- `places.csv`: the list of organizations, ready to import into Google Sheets. The page uses it when no Google Sheet is connected, or when the sheet cannot be read.
- `apps-script/Code.gs`: a small script for the Google Sheet that fills in map positions from addresses.

## Put it on GitHub Pages

1. Create a new repository (for example `swissnexbos/nyc-ecosystem-map`) and upload all the files above to the `main` branch, keeping the `apps-script` folder.
2. In the repository, open **Settings > Pages**. Under **Build and deployment**, set **Source** to "Deploy from a branch", pick `main` and `/ (root)`, and save.
3. After a minute or two the map is live at `https://<owner>.github.io/<repository>/`.

## Run the map from a Google Sheet

Once this is set up, anyone who can edit the sheet can update the map. There is no need to touch GitHub again.

Swissnex already has this sheet: "New York Ecosystem Map places - December 2026", with all the rows, pins placed and the Map menu installed. If you use it, go straight to step 4. Its Map script was copied from the Boston sheet, so it still searches around Boston first. The pins came out right because every address names its city, but you can paste `apps-script/Code.gs` over it (step 2) to switch the search area to New York.

1. **Create the sheet.** In Google Sheets, create a blank spreadsheet, then **File > Import > Upload** and choose `places.csv`. Pick "Replace spreadsheet". Rename the tab to `places`.
2. **Add the pin tool.** Open **Extensions > Apps Script**, delete what is there, paste the contents of `apps-script/Code.gs`, and save. Reload the sheet. A **Map** menu appears next to Help.
3. **Fix the approximate pins.** Click **Map > Fill in missing and approximate pins**. The first time, Google asks you to authorize the script. It fills in `lat` and `lng` for every row with an address and no position, or with `approx` in the `precision` column, using Google's geocoder.
4. **Share the sheet.** Click **Share**, set General access to "Anyone with the link" as Viewer, and copy the link. (A **File > Share > Publish to web** CSV link of the `places` tab also works.)
5. **Connect the map.** In `index.html` on GitHub, find the line `const SHEET_CSV_URL = '...';` near the top of the script and put the link between the quotes. The map turns a share link into the sheet's CSV download link by itself. Commit the change. This copy of `index.html` already points at the Swissnex New York sheet.

From then on, the map reads the sheet each time it loads, so edits show up on the next reload. GitHub Pages takes a minute or two to publish a commit, and your browser may keep the old page until you force a reload (Cmd+Shift+R or Ctrl+Shift+R). If the sheet cannot be read, for example because its sharing was restricted, the map falls back to `places.csv` and says so in the browser console.

If the sheet cannot be shared outside Swissnex, leave `SHEET_CSV_URL` empty. After editing the sheet, use **File > Download > Comma-separated values**, rename the file to `places.csv`, and upload it to the repository to replace the old one.

## Columns

| Column | What to put in it |
| --- | --- |
| `id` | Short, unique, no spaces. Leave empty and the map makes one. |
| `name` | Organization name. Required. |
| `type` | One of: Venture capital, Corporate venture capital, Growth equity, Incubator & accelerator, University program, Public & nonprofit support. Required. A new type works too and gets a grey pin. |
| `focus` | Tags separated by semicolons, from: AI; Deep tech; Life sciences & health; Climate; Software; Cybersecurity; Fintech; Robotics; Generalist. A new tag gets its own filter button. |
| `stage` | Short text, for example "Pre-seed and seed". |
| `description` | One or two sentences. |
| `website` | Full link starting with `https://`. |
| `address` | Street address. The pin tool uses it. |
| `where` | Only for rows without an address, for example "New York, NY (no public street address)". |
| `lat`, `lng` | Map position. Filled by the pin tool, or copy them from Google Maps (right-click the building, click the numbers). Leave both empty to list a row without a pin. |
| `precision` | `exact`, `building` or `approx`. Rows marked `approx` show "pin approximate" on the map until the pin tool fixes them. |

Organizations at the same address are spread on a small circle around it, so each pin can be clicked.

## Credits

Street map © OpenStreetMap contributors, served by OpenFreeMap. Map rendering by MapLibre GL JS.
