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
- **Report issue** (brand-orange DS Button M, 40px high, always visible) sits next to Settings and opens the issue panel: search; Status and Priority; Assigned to and Reporter (person pickers that load the project users from a mock user database, `data/users.js`); Category, Phase and Label; Due date and Created ranges (each turned on with a checkbox); then the issue list, which scrolls with the panel. Every field narrows the list ("All" = no filter); clicking an issue opens it in Inspector › BCF.
- **Saved views and Help** popovers are solid (no glass), like the tool menus.
- **Saved views** (toolbar bookmark): a name field (up to 50 characters) with a save button saves the current camera view; it appears at once in the list below (camera icon, name, delete). Click a row to go back to that view.
- **Issue detail** (Inspector › BCF › an issue), as in the issue detail reference: toolbar Back · previous / next issue (list order) · Save · copy link · delete (second click confirms); brand-orange banner `#id · title`; editable title and description; "Created by …"; Priority (None, Low, Normal, High, Critical), Status (None, Open, In progress, Closed), Type (None, BAU, ARC, TGA, TWP); Labels (chips + "Add label"); Assigned to (person picker, "Not assigned"); Phase and Due date. Field edits are saved with Save. Below: **Viewpoints** (saved camera views, "Save current view"), **Comments** (Write a comment… + Send) and **Links** (the model element, which selects it; items in other modules such as a planner jour fixe; + links the element selected in the model). A copied link (`…#issue-000006`) opens that issue.
- **Object tab** without a selection shows only the "No element selected" placeholder.
- **BCF filters** (Inspector › BCF › Filter): Status, Priority and Labels as chips (several at once = any of them), Type, Assigned to and Phase as selects, Due date from / to. Groups combine (an issue must match each group that is set). The Filter button shows how many filters are set; Clear filters resets them. Filters and list scroll together.
- No app navigation sidebar (removed 2026-11-30, with its orange edge tab).
- Left column: the **project card** (Architecture, 48px) and, 16px below it, the **Structure** card. The Inspector (right) starts at the same height as Structure.
- Every floating surface keeps a **16px gap** to the stage edges (24px halved to 12 and rounded to the 8px grid): project card and Structure (left), toolbar (top centre), Report issue + Settings + Profile (top right), Inspector (right), view cube and HUDs (bottom).
- **Side panels** (Structure, Inspector) are 70% white glass in light theme (the rest of the glass stays 53%). Collapsed, each becomes a 40px bar on the same row: Structure shows its icon and Expand; the Inspector its tabs and Show. Search is only in the expanded Structure panel.
- **Minimize** (last toolbar button, DS `Minimize` icon): one click collapses both side panels to see the whole model; it shows as pressed while both are collapsed, and the next click expands them.
- **Select / Orbit / Pan** are one toolbar group: the arrow (Select) is the main button and its chevron opens the Navigation menu; a divider follows the group. One mode at a time; the arrow always returns to Select.
  - **Select:** click an element to inspect it; left-drag orbits the camera.
  - **Orbit:** left-drag or one-finger drag rotates the view. (A ring gizmo that turned the model was tried and removed: it made orbiting confusing.)
  - **Pan:** left-drag or one-finger drag moves the view (hand cursor).
  - Right- or middle-drag always pans; the wheel zooms.
- **X-ray** (eye, toolbar) works on the selected element and is unavailable (faded eye) without a selection. Each click moves the element one step: visible (eye) → translucent (eye in a frame, 24% opacity) → hidden (crossed-out eye) → visible. The state stays on the element after it is deselected; a hidden element can be selected again from Filter results or the Structure tree. The inspector's X-ray button does the same.
- **Measure and Section** have a chevron next to the tool that opens its options menu (solid, descriptions as tooltips on hover).
  - Measure (two rows: modes, then actions): **Vertex** draws a polyline: each click adds a point (snaps to corners) and every segment shows its length; clicking the first point closes the shape and shows its area; clicking another point of the path or pressing Esc ends it. **Edge** measures an element edge. **BBox** shows an element's box with its 4 top sides, height and area. Actions: Exit, Undo (last point or measurement), Clear all.
  - Section (icon buttons only, two rows; name and description in the tooltip): Resize box (face handles), Rotate box (ring gizmo), Section plane (click a surface, drag its handle); then Flip section side, Reset rotation, Exit.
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
│       ├── theme.js                # Light / dark theme (Settings › Appearance)
│       ├── icons.js                # Icon registry (DS icons; Lucide fallback for DS gaps)
│       └── data/
│           └── sample-project.js   # Mock project data (storeys, objects, BCF issues)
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
