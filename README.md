# Menu Studio · Business Bay (DXBAI · DXBPI)

A browser tool the F&B team uses to edit outlet menus and buffet tags, and export print-ready PDFs. No server, no installs: it is plain HTML hosted on GitHub Pages.

| Hotel | Outlet | Menus |
|---|---|---|
| **DXBAI** Embassy Suites by Hilton Dubai Business Bay | The Gourmet Yard | Food, Beverages, Kids, Buffet tags |
| | Rio Restaurant & Lounge | Food, Beverages, Buffet tags |
| | The Drip Cafe | Food, Beverages |
| | In-Room Dining | Food, Beverages |
| **DXBPI** Hilton Garden Inn Dubai Business Bay | Together & Co. | Food, Beverages, Kids, Buffet tags |
| | In-Room Dining | Food, Beverages |

> **The menus in this first version are samples** (“Sample dish name”, price 00). Load the real menus before printing — see “Loading the real menus” below. The studio warns you if a menu still contains sample dishes when you click Export PDF.

## For the F&B team

1. Open the site link (see “Publish” below), choose the hotel, the outlet, then the menu.
2. Edit dishes, prices and sections on the left. The preview on the right updates as you type. Click a dish in the preview to jump to it.
3. Click **Export PDF**, then choose **Save as PDF** in the print window. Use Chrome or Edge, with **Margins: None** and **Background graphics** turned on.

### What it can do

- **Menus** (A4, A5 or DL; 1 or 2 columns; left-aligned or centered; compact / regular / airy spacing). Pages are created automatically as sections fill up. Optional cover page and page border.
- **Dietary markers and allergens** on every dish: V, VG, GF, DF, Spicy, Contains pork, Contains alcohol, Chef’s signature, and the 14 major allergens. The legend at the bottom of the page only lists the markers that are used.
- **Bilingual (English + Arabic)** with one switch under Page settings.
- **Buffet tags**: 85 × 55 mm, 99 × 68 mm or 100 × 140 mm tent cards, printed as many per A4 sheet as fit with cut marks, or one per page for a card printer. Each card shows the dish name (long names shrink to fit), dietary markers and allergens. “Copies” prints a dish more than once.
- **Import from Excel / CSV**: copy the cells from Excel and paste, or load a CSV (⋯ › Import from Excel / CSV). **Download as CSV** exports a menu back.
- **Undo / redo**, drag to reorder, duplicate.
- **Changes are kept.** Every edit saves automatically in the browser. Once shared saving is set up, edits also go to the team’s Google Sheet, so the next person continues from the latest version on any computer, and **⋯ › Version history** can restore any earlier version.
- **⋯ › Download backup** saves all menus as a file. **⋯ › Reset this menu** brings a menu back to the starter version.

## Publish with GitHub Pages

1. Upload the contents of this folder to the repository root, including `index.html`, `build.py`, `src/`, `config.json`, `links.json` and `.nojekyll`.
2. Open **Settings › Pages**. Set **Source** to “Deploy from a branch”, **Branch** to `main`, and the folder to `/ (root)`. Save.
3. After a minute the site is live. The page names are private, listed in **`links.json`**:
   - **Main studio** (all hotels, outlets and menus): `https://<your-account>.github.io/<repo>/<studio name>.html`. Share it only with the people who should edit every menu.
   - **Buffet tags per outlet** (`buffet-gy-…`, `buffet-rio-…`, `buffet-tc-…`): each opens straight into that outlet’s buffet tags with no way to reach the other menus. In the studio, the buffet tags’ **Card settings › Share with the team** has *Open in new window* and *Copy link*. Give the kitchen team only this link.
   - The plain site address only shows a neutral page.
   - To stop an old link working: `python3 build.py --new-link studio` (or `--new-link gy-buffet`), commit, and share the new link.
   - **Keep the repository private.** In a public repository anyone can see the page names. GitHub Pages from a private repository needs a paid GitHub plan.
4. Set up shared saving (once): follow **`shared-saving/SETUP.md`**, then paste the web app link into **`config.json`**. Until then, edits save only in each person’s own browser.

## Loading the real menus

Pick one (or mix them):

- **In the studio**: open a menu, ⋯ › *Import from Excel / CSV*. Columns: `Section, Name, Description, Price, Arabic name, Arabic description, Allergens, Dietary` (buffet tags: `Section, English, Arabic, Allergens, Dietary, Qty`). Dietary and allergen cells accept names or codes, e.g. `vegan, GF` and `milk; nuts`.
- **In the repository (for everyone, from the first open)**: put the real sections and items in `src/data/studio.json`, run `python3 build.py`, and commit the changed `.html` pages. A menu that has a `"contentVersion"` replaces anything already saved on a computer when the version is newer, so use it only when you want to re-issue a menu for everyone.

## Changing the tool

The `.html` pages are **generated**. Don’t edit them directly. Edit the files in `src/`, then rebuild:

```bash
python3 build.py          # rewrites all pages (Python 3, no extra packages)
```

Commit the `src/` change and the rebuilt `.html` pages together.

| File | What it holds |
|---|---|
| `src/data/studio.json` | Hotels (name, code, print color), outlets and their menus with starter content. **Add an outlet or a menu here.** |
| `src/seed.js` | Page-setting defaults for each kind of menu (`food`, `drinks`, `buffet`), the dietary markers and allergen list, and the footer text. |
| `src/engine.js` | The menu layout engine (pagination, columns, header, footer, markers). |
| `src/buffet_engine.js` | Buffet tags (card sizes, sheet layout, cut marks) and the Excel / CSV import and export. |
| `src/app.js`, `src/app_head.html` | The app screens, editor, settings, export, and all the CSS. |
| `src/sync.js`, `shared-saving/` | Shared saving and version history (Google Sheet). |
| `src/assets/logos/` | Optional logos: `dxbai.png`, `dxbpi.png`, or an outlet id such as `gy.png`. See the README in that folder. |
| `src/fonts/` | Free fonts (SIL Open Font License) built into the page: Readex Pro and Spectral. |

### Common changes

- **Add an outlet or menu**: in `studio.json`, add an object to `outlets` (or to an outlet’s `menus`). Each menu needs a `key`, `name` and a `preset` of `food`, `drinks` or `buffet`. Give a buffet menu `"share": true` (buffet presets share by default) to get its own private page.
- **Hotel print color**: change `color` for the hotel in `studio.json`. The colors in this version are placeholders; replace them with the brand colors from the brand guidelines. A single menu can also use its own color under Page settings.
- **Brand fonts**: the studio uses free fonts. To print with the hotel’s licensed typefaces, use ⋯ › *Brand fonts* and upload the font files. They are stored in that browser only, and are never put in this repository.
- **Footer / allergen note**: edit the text per menu under Page settings, or change the default `FOOT_EN` in `src/seed.js`.

## Rio Restaurant & Lounge (real content)

Rio's food and beverage menus are loaded from the PDFs you supplied, with Rio's own look: Carot fonts, the Rio logo,
navy text, gold banners and a gold footer band. The look is switched on per menu in `src/data/studio.json`
(`"theme": "rio"`, `"accent"`, `"band"`, `"logoOnly"` in the menu's `settings`).

- Logo: `src/assets/logos/rio.svg`. Fonts: `src/fonts/carot/` (CarotDisplay-Light, CarotSans Light / Regular / Medium / Bold).
  These are licensed brand assets, so keep this repository **private**.
- Food prints on one A3 page, beverages on three A4 pages (the same sizes as the source PDFs, shown as PDF export).
- New section options in the editor: *Full-width banner*, *Start next column* and *Price column headings*
  (for example `Country | Glass | Bottle` or `30 ml | Bottle`). New dish options: *Country* and *Variants*
  (one `name | price` per line, used for the tacos and nachos).
- Dietary codes (V, VG, D, G, N, E, S, R) print in brackets after the dish name, as on Rio's menu.
- The Rio buffet tags are still sample content until you send the tag list.

### Pixel-matching notes (Rio)
Rio menus are calibrated against the supplied PDFs (A3 food, A4 beverages; typically within 0.5-1 pt). Extra per-section/item options used for that: `textW` (description wrap width), `gapTop` (space above a section), `priceTop`, `after`, item `pre` (small gray line above a name), item `lgt` (light-weight name), and `\n` for manual line breaks. The beverage footer uses slight letter-spacing because the original PDF footer is set in a different typeface than the supplied Carot files.

### Publishing (GitHub Pages)
`python3 build.py` now writes a single `index.html` (the studio itself), so the site root (e.g. https://strivedi6.github.io/FB/) opens the studio directly. The old separate private-link pages are still available with `python3 build.py --private-links`.

## The Gourmet Yard (TGY) — pixel matching notes
- Outlet `gy` under DXBAI uses theme `tgy` (Space Grotesk + IvyPresto Display, ink `#1E1E1E`, pink rule `#EFC4CB`). Fonts live in `src/fonts/tgy/`, the logo in `src/assets/logos/gy.png` (extracted from the supplied beverage PDF).
- Food = 1 A4 page (`top0:170`), Beverage = 4 A4 pages with the logo on every page (`logoEvery`, `top0`). Section spacing in the beverage menu is set per section with `gapTop`.
- Section option `hideLabels` hides column labels (used by Grill, where the weight column has no heading).
- Measured against the supplied PDFs: food within about 1 pt; beverage pages 1–3 within about 1 pt, page 4 about 2 pt lower. The flat gray top band on the food PDF and the exact footer glyph shapes are not replicated.

## Together & Co. (theme `tco`)

The three Together & Co. food menus (Breakfast, Food 2-column, Food 3-column) use their own layout engine (`src/tco_engine.js`) that positions every line in points on a 287 × 400 mm page, matching the supplied PDFs. Each menu's `settings.tco` holds the column x-positions, default gaps, logo, legend, footer lines and sticker position; per-item `b` / `adj` and per-section `hb` / `gap` store small deviations from the defaults. Descriptions accept `**bold**` and `{code}` inline diet icons. Icons, stickers and the "welcome" script art are vector assets in `src/assets/tco/`; fonts (Butler Bold, Montserrat, Bewise) are embedded from `src/fonts/tco/`.
