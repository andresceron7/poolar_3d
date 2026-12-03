# Poolar — Platform Redesign (UX/UI Prototype)

Interactive HTML prototype for the redesign of **Poolar**, the construction project platform by POOLARSERVER GmbH (Germany). The redesign is based on the **Poolar Web Design System**.

The first module is the **3D Viewer V2** (IFC/BIM viewer with structure tree, object inspector, filter builder and BCF issues). The other platform modules will follow.

- Design system (source of truth): Figma "Poolar Web Design System"
- Design system reference site: <https://ds.polari5.com>
- Language: code, documentation and UI copy are in **English**.

---

## Running the prototype

Just open `index.html` in the browser (double-click, `file://` works). An internet connection is only needed for the fonts.

The page loads `dist/main.bundle.js`, a classic-script bundle of `src/scripts/` with three.js included. Browsers block ES modules over `file://`, which is why the sources are bundled. `dist/` is committed, so no build is needed just to view the prototype.

After editing anything in `src/scripts/`, rebuild the bundle:

```bash
npm install      # first time only (esbuild + three)
npm run build    # writes dist/main.bundle.js
```

Serving over HTTP also works (`python3 -m http.server 8080`, then open http://localhost:8080).

### Layout

- No app header: the 3D stage fills the viewport. Top right: **Settings** (gear) and **Profile** (initials), two 40px square glass buttons. Settings opens Appearance › Light / Dark, View cube › Show / Hide and Grid › Show / Hide, each with its icon; Profile opens the user, the company and the account actions (demo only).
- **BCF panel** (Inspector › BCF), as in the portal's BCF flow: **Issues in model** (DS Switch, on by default) shows a pin over the model for each listed issue that has a viewpoint, coloured by priority (Critical red, High amber, Normal blue, Low / none grey; legend dots next to the switch). A note counts the issues without a viewpoint ("1 of 7 issues without viewpoint – not visible in the model."). Then search, **New issue** and **Filter**, and the issue list. Pins follow the list (search and filters); while an issue is open only its pin shows. Clicking a pin opens its issue.
- **Reporting an issue** happens only in the BCF panel (the top-right Report issue button and its panel were removed 2026-12-01; the meeting of 2026-12-01 placed the function there). **New issue** opens an issue form (Normal, Open, BAU, due today, created by the signed-in account) whose title starts as the next issue number (e.g. `#000007`, editable); nothing is added to the list until **Save issue** (brand orange, at the bottom of the form), which needs a title and an assignee. Back drops it, and so does the BCF tab. Titles are unique (another issue's title or number is taken): leaving the title field marks it red with "*Issue name already exists" (11px) below, which clears once the title is free, and Save issue / Save stay disabled while it shows. Pressing Save issue / Save while the field still holds a taken title refuses it and shows the DS error alert above the title ("Error, issue name already exists" / "Enter a different title to save", one line each); Save then stays disabled until any field of the form changes. The same check runs when an existing issue is renamed and saved. Object › BCF issue opens the same form linked to the selected element. The first saved viewpoint places the new issue's pin (on the linked element, if any).
- **Opening an issue** flies the camera to its first viewpoint; Back returns to the view from before. The **BCF tab** always leads back to the issue list, like Back (unsaved edits are dropped).
- **Saved views and Help** popovers are solid (no glass), like the tool menus.
- **Saved views** (toolbar bookmark): a name field (up to 50 characters) with a save button saves the current camera view; it appears at once in the list below (camera icon, name, delete). Click a row to go back to that view.
- **Issue detail** (Inspector › BCF › an issue), as in the issue detail reference: toolbar Back · previous / next issue (list order) · Save · copy link · delete (second click confirms); light grey banner `#id · title` (dark text; was brand orange until 2026-12-01); editable title and description; "Created by …"; Priority (None, Low, Normal, High, Critical), Status (None, Open, In progress, Closed), Type (None, BAU, ARC, TGA, TWP); Labels (chips + "Add label"); Assigned to (person picker, "Not assigned"); Phase and Due date. Field edits are saved with Save. Below: **Viewpoints** (saved camera views, "Save current view"), **Comments** (Write a comment… + Send) and **Links** (the model element, which selects it; items in other modules such as a planner jour fixe; + links the element selected in the model). A copied link (`…#issue-000006`) opens that issue.
- **Linked selection** (model ↔ Structure tree ↔ BCF issues): selecting an element in the model (or in the Filter results) marks its storey in the Structure tree; selecting a storey in the tree selects all its elements in the model (camera stays; the row's target button also flies there). Then the right panel shows the selection's issues: one issue opens at once (no camera move), several show as the BCF list filtered to them ("Selected storey / element" chip, × shows all issues; only their pins show). Without issues: an element shows its properties in Object, a storey a summary in Object (elevation, elements, discipline model, "No issues"). With an element selected, BCF › New issue links it. The other way round, opening an issue (list, pin, previous / next) selects its element in the model and its storey in the tree. Clicking empty space clears the selection everywhere. Sample issue pins sit on their linked elements.
- **Isolate** (target button on every Structure tree row; replaced Focus on 2026-12-03): a click shows only that layer — a storey, the Architecture model (other loaded discipline models hide) or the project — and turns the centre of the icon brand orange; it also flies there and selects it, as Focus did. A second click shows the whole model again (camera and selection stay). One layer at a time: another target moves the isolation. Eyes and isolation work together: a layer shows when no eye above it is closed and it is inside the isolated layer; isolating a layer shows it again if its own eye or one above it hid it (translucent layers stay translucent). Issue pins of hidden elements (eye or isolation) hide too.
- **Dropdowns** of the side panels (Filter field and comparison, BCF filters, issue Priority / Status / Type / Phase) and their suggestion lists (Filter value, Add label) all open the same list as Assigned to, instead of the browser's own menu (`src/scripts/dropdowns.js`; the `<select>` stays underneath as the data source).
- **Object tab** without a selection shows only the "No element selected" placeholder.
- **BCF filters** (Inspector › BCF › Filter), exactly the portal's fields: Status, Priority and Labels as chips (several at once = any of them), Type, Assigned to and Phase as selects, Due date from / to. Groups combine (an issue must match each group that is set). The Filter button stays brand-tinted while the filters are open or any is set. Filters and list scroll together.
- No app navigation sidebar (removed 2026-11-30, with its orange edge tab).
- Left column: the **project card** (Architecture, 48px) and, 16px below it, the **Structure** card. The Inspector (right) starts at the same height as Structure.
- Every floating surface keeps a **16px gap** to the stage edges (24px halved to 12 and rounded to the 8px grid): project card and Structure (left), toolbar (top centre), Settings + Profile (top right), Inspector (right), view cube and HUDs (bottom).
- **Side panels** (Structure, Inspector) are 70% white glass in light theme (the rest of the glass stays 53%). Collapsed, each becomes a 40px bar on the same row: Structure shows its icon and Expand; the Inspector its tabs and Show. Search is only in the expanded Structure panel.
- **Hide panels** (last toolbar button, DS `Minimize` icon): hides the project card, Structure, the Inspector (also their collapsed bars) and Settings + Profile, so only the toolbar, the view cube (moved to the stage edge) and the model remain; issue pins and the tool HUDs (Measure, Section, zoom level) stay. Pressed while active; the next click shows everything as it was (expanded or collapsed).
- **Select / Zoom / Pan** are one toolbar group: the arrow (Select) is the main button and its chevron opens the Navigation menu; a divider follows the group. One mode at a time; the arrow always returns to Select.
  - **Select:** click an element to inspect it; left-drag orbits the camera.
  - **Zoom** (magnifier, replaced Orbit on 2026-12-02): the cursor becomes a zoom-in magnifier; a click zooms in 25 points towards the clicked point and a double-click 100 points (not 25 + 25 + 100: the second click replaces the first); with Space held the cursor turns into zoom-out and a click / double-click zooms out 25 / 100 points; a held click dragged up zooms in, down zooms out. The **zoom level** shows at the bottom right while the tool is on (beside the Inspector when the Inspector reaches down there): − / + go to the previous / next multiple of 50 points. 100% is the home view; the camera stays between 50% and 600% (also with the wheel).
  - **Pan:** left-drag or one-finger drag moves the view (hand cursor); the grabbed point stays under the pointer.
  - In every mode: right-drag pans, middle-drag zooms (up: in, down: out; towards the point where the drag started), the wheel zooms. All listed in Keyboard & mouse controls (toolbar ?).
- **X-ray lives in the Structure tree** (moved from the toolbar and the Object inspector on 2026-12-03): each row's eye cycles its layer — project, Architecture model or storey: visible (grey eye) → translucent (eye in a frame, brand orange; 24% opacity) → hidden (crossed-out eye, row faded) → visible. A layer takes the strongest state of the eyes above and on it (project › model › storey). **Home view** (toolbar): a click only brings the camera back (layers keep their transparency, hiding, isolation, Colorize colours and the section cut); a **double-click resets the whole model**: every eye back to visible and opaque, isolation off, Colorize colours removed and the section cut removed (the selection stays).
- **Measure and Section** have a chevron next to the tool that opens its options menu (solid, descriptions as tooltips on hover).
  - Measure (two rows: modes, then actions): **Vertex** draws a polyline: each click adds a point (snaps to corners) and every segment shows its length; clicking the first point closes the shape and shows its area; clicking another point of the path or pressing Esc ends it. **Edge** measures an element edge. **BBox** shows an element's box with its 4 top sides, height and area. Actions: Exit, Undo (last point or measurement), Clear all.
  - Section (icon buttons only, two rows; name and description in the tooltip): Resize box (face handles), Rotate box (ring gizmo), Section plane (click a surface, drag its handle); then Flip section side, Reset rotation, Exit. Turning Section off with its toolbar button keeps the cut and hides the box / plane outline and handles; turning it on again edits the same cut. **Exit (×)** in the Section menu removes the cut (resize box, rotate box or section plane) and nothing else; a **double-click on Home view** removes it too and also resets the camera, the layers and their colours (a single click keeps everything as it is).
  - A hint at the bottom explains the active mode.
- **Typography:** Geist only. Geist Mono is for internal documents and is not used in the product; numbers use tabular figures.
- **Light / dark theme:** `<html data-theme="dark">`, values in `tokens.css`. The choice is remembered per browser.
- **8px grid:** component sizes are multiples of 8 (4 for small inline elements), spacing is a multiple of 4. 1px borders and hairlines are not counted.

**Some icons have no equivalent in the DS icon library yet.** They use a Lucide glyph in the normal icon colour and carry a `data-ds-gap` attribute. Open the page with `?ds-gaps` (e.g. `index.html?ds-gaps`) to outline all of them; the list is in `docs/design-system-notes.md`.

---

## Project structure

```
.
├── index.html                      # 3D Viewer V2 page (markup only)
├── package.json                    # Build script (esbuild) for the dist/ bundle
├── dist/                           # Built classic-script bundle (committed; do not edit)
├── src/
│   ├── styles/
│   │   ├── tokens.css              # DS design tokens only
│   │   ├── base.css                # Reset + Tailwind utilities still in use (purged) + shadcn channel mapping
│   │   ├── viewer.css              # Viewer components (DS-based)
│   │   └── glass.css               # Floating layout + glass surfaces over the 3D model
│   └── scripts/
│       ├── main.js                 # Entry point
│       ├── viewer.js               # Three.js scene + viewer UI logic
│       ├── viewer-tools.js         # Measure + section tools (3D logic and overlay)
│       ├── top-actions.js          # Settings + Profile buttons and menus (top right)
│       ├── issue-detail.js         # Issue detail and New issue form (Inspector › BCF)
│       ├── person-picker.js        # Person picker (Assigned to)
│       ├── dropdowns.js            # Side-panel dropdowns and suggestion lists (Assigned to list design)
│       ├── tooltip.js              # Tooltips ([data-tooltip])
│       ├── format.js               # HTML escaping, dates
│       ├── theme.js                # Light / dark theme (Settings › Appearance)
│       ├── icons.js                # Icon registry (DS icons; Lucide fallback for DS gaps)
│       └── data/
│           ├── sample-project.js   # Mock project data (storeys, objects, BCF issues)
│           └── users.js            # Mock project users + the signed-in account
└── docs/
    └── design-system-notes.md      # DS usage, gaps and pending decisions
```

### Conventions

- **Colors:** only through tokens in `tokens.css` (`var(--color-…)`). No hex values in components.
- **Icons:** placeholders in markup, `<svg data-icon="search" width="16" height="16"></svg>`, filled by `icons.js`. In template strings use `iconMarkup('search')`.
- **JS hooks:** use `id` / `data-*` attributes, never visible text or titles.
- **New components or DS deviations** need design approval first. Record them in `docs/design-system-notes.md`.

---

## History

- The original prototype was exported from Lovable as a single bundled HTML file (German UI). It is preserved in the first git commit ("Baseline").
- 2026-11-16: restructured into readable source files, UI translated to English, official DS tokens and icons applied, prototype controls grouped into a header menu.
- 2026-11-16: official DS palette and icons confirmed; legacy toggles removed. DS-gap icons flagged in yellow.
- 2026-11-16: Lovable V2 original added as `compare/lovable-v2.html` with the shared Prototype menu; unused exports and duplicates removed.
- 2026-11-17: glass surfaces over the 3D model (floating header, translucent toolbar, panels and popovers; selected tool in black and white). Redesign only.
- 2026-11-17: more transparent glass, project tab on top of Structure, app navigation opened from an orange edge tab (pushes the interface), no menu button in the header. Redesign only.
- 2026-11-17: standard views as a vertical menu of cube icons; view cube with translucent faces, edge and corner views, hover preview and current view in orange. Redesign only.
- 2026-11-17: collapsed Structure as a vertical icon rail with a floating search (experimental); search icon aligned inside fields. Redesign only.
- 2026-11-30: pages also open from `file://` (scripts bundled into `dist/`).
- 2026-11-30: Lovable comparison page and Prototype menu removed (toolbar fixed at the top, BCF demo role fixed to Admin). App header removed; profile avatar with account menu in the top-right corner. 24px gap to the stage edges and 8px-grid pass (half-step spacings, 30/34px rows, 22/26/28px elements, 28px buttons).
- 2026-11-30: icons on the 8px grid: 16px everywhere (were 13/14px), 12px for the small chevron and the color-reset icon.
- 2026-11-30: camera inertia: orbit and pan keep gliding after release and slow down smoothly; wheel zoom is smoothed. Off with the OS setting "Reduce motion".
- 2026-11-30: project card (Architecture) separated from Structure again, as its own white glass card. Profile button square and white, with a Settings button (DS gear icon) next to it; Settings › Appearance switches between light and dark theme (dark palette is a proposal built from the DS primitives).
- 2026-11-30: Measure and Section option menus (vertical, from a chevron next to each tool). Measure: vertex, edge and bounding-box modes with undo / clear. Section: a real section box (the old Z slider only clipped edges) with face handles, rotation gizmo, plane from a surface, flip side and reset rotation.
- 2026-11-30: Vertex measure as a polyline with area, BBox with side lengths, height and area (labels avoid overlapping); measure menu in two rows; tool menus solid, descriptions as tooltips. Geist Mono removed from the product (Geist with tabular figures).
- 2026-11-30: Section menu as icon buttons only (two rows, tooltips with name and description). App navigation sidebar and its orange edge tab removed. DS-gap icons use the normal icon colour (no longer yellow).
- 2026-11-30: Orbit and Pan navigation modes in the toolbar (hand icon; mutually exclusive). Camera navigation uses pointer events, so one-finger touch drags orbit or pan too. The non-functional fly-mode toggle became the Orbit button.
- 2026-11-30: Select, Orbit and Pan grouped in one split button (arrow as the main button, Navigation menu from the chevron, divider after it).
- 2026-11-30: X-ray per selected element (visible → translucent → hidden), DS Eye / vision / Hide icons; unavailable without a selection. View cube toggle moved from the toolbar to Settings.
- 2026-11-30: Report issue always visible, with its issue panel (search, filters, person pickers from a mock user database, issue list). Issue fields unified for both issue panels: priority High / Medium / Low (or empty), category, Phase 1–4, Label 1–4, assignee and reporter as users, created date. Grid moved to Settings; Settings items got icons (moon for Appearance, a DS gap). Saved views and Help made solid. `?ds-gaps` outlines non-DS icons.
- 2026-11-30: fix: the view cube showed only its front face on load (and lagged one frame behind the camera).
- 2026-11-30: side panels 70% white (light theme); stage edge gap 24px → 16px; collapsed Structure as a horizontal 40px bar (icon, Expand; floating search removed) aligned with the collapsed Inspector; Minimize toolbar button collapses / expands both side panels.
- 2026-11-30: issue detail rebuilt from the reference (toolbar, banner, editable fields with Save, viewpoints, comments, links, copy link, delete). Field values follow the reference: priority None / Low / Normal / High / Critical, type BAU / ARC / TGA / TWP (also in the filters). Object tab empty state reduced to its placeholder (quick-select list removed).
- 2026-11-30: BCF filters as in the reference (status, priority, type, assignee, phase, due date, labels); sample issues got type, phase, labels and an ISO due date; status "Resolved" renamed "Closed", priority "Medium" renamed "Normal". Report an issue button (shown with a selection). Saved views popover as in the reference (50-character name, camera / trash rows).
- 2026-12-01: BCF panel follows the portal's BCF flow (video): Issues in model switch with priority-coloured pins and the "issues without viewpoint" note; New issue + Filter buttons; New issue opens an issue form saved only with Save issue (title and assignee required). Report issue button and panel (top right) removed, with their extra filters (reporter, category, created date) and the category field; BCF filters lost the count badge and Clear filters, as in the portal. Opening an issue flies to its viewpoint and Back returns to the previous view.
- 2026-12-01: every dropdown and suggestion list in the side panels uses the Assigned to list design (custom list instead of the browser menu; keyboard support, type-ahead).
- 2026-12-01: New issue: the title starts as the next issue number (#000007, editable). The BCF tab always returns to the issue list (drops a new issue that is not saved).
- 2026-12-01: unique issue titles: a title or number that another issue has blocks Save issue / Save with a DS error alert and a field error.
- 2026-12-01: title check on leaving the field (field error only); the alert shows only on a refused Save, in one-line 12px text; Save stays off after a refusal until a field changes.
- 2026-12-01: Save issue / Save stay disabled while the title shows its error.
- 2026-12-01: issue name banner light grey with dark text instead of brand orange.
- 2026-12-02: Hide panels (was Minimize) hides every panel and card except the toolbar and the view cube; Orbit replaced by the Zoom tool (magnifier: click 25 points in, double-click 100, Space + click / double-click out, drag up / down) with the zoom level at the bottom right (− / + in 50-point steps, 50–600% of the home view); middle-drag zooms and right-drag pans in every mode; Keyboard & mouse controls updated.
- 2026-12-03: linked selection between the model, the Structure tree and the BCF issues (storey selection, issue filter chip, storey summary, issue → element). Sample data: `wall-301` only on the Level 3 wall, column `col-204` on Level 1, storey element counts in `STOREY_DEFS`, issue pins on their linked elements.
- 2026-12-03: Structure tree Focus became Isolate (custom target icon, orange centre while on): shows only that layer, a second click shows everything; eyes and isolation combined; pins of hidden elements hide.
- 2026-12-03: X-ray removed from the toolbar and the Object inspector; the Structure tree eyes now cycle visible → translucent → hidden per layer (grey eye, orange framed eye, crossed-out eye). Home view also makes every layer visible and opaque and ends the isolation.
- 2026-12-03: Section off (button, Exit) keeps the cut (outline and handles hide); a double-click on Home view removes it. Pan moves 1:1 with the pointer (was 1.5× faster). Toolbar checked end to end in Chrome.
- 2026-12-03: Section menu › Exit removes the cut again (only the cut); the toolbar button still keeps it; Home view's double-click resets the whole model.
- 2026-12-03: Home view click is camera only again; the double-click resets the whole model (layers, transparency, isolation, Colorize colours, section cut). Keyboard & mouse controls end with a "Home view & reset" section.
