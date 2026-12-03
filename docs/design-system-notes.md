# Design System Notes

How the prototype uses the **Poolar Web Design System**, and the gaps found so far.

- **Source of truth:** Figma "Poolar Web Design System" (`NaDVtdIG9Xj4ZiwMDbT1IA`). Access is pending, so values were taken from the reference site.
- **Reference site:** <https://ds.polari5.com>, read on 2026-11-16.

Re-check everything below against Figma once access is granted.

---

## Tokens applied

All colors come from `src/styles/tokens.css`.

Decision (2026-11-16): the official DS palette is adopted. The previous values are listed below for reference only.

| Group | Official DS value | Previous prototype |
|---|---|---|
| Text primary | `#1C1C1B` | `#121726` |
| Text secondary | `#4E4E4E` | `#475569` |
| Text muted | `#767676` | `#64748B` |
| Background canvas | `#F8F9FA` | `#F1F5F9` |
| Background subtle | `#F4F4F5` | `#F8FAFC` |
| Border subtle / default | `#EBEBEB` / `#D8D8D8` | `#E2E8F0` / `#CBD5E1` |
| Brand / brand hover | `#FE4D02` / `#DC3700` | `#FE4D02` / `#E04300` |
| Error solid | `#D32F2F` | `#EF4444` |
| Success solid | `#107C4A` | `#10B981` |

## Components used (from ds.polari5.com)

| DS component | Where it is used | Spec applied |
|---|---|---|
| Badges & Tags | BCF status, IFC class, counts | 24px high (was 22px; 8px grid, 2026-11-30), 12px SemiBold, pill shape |
| Buttons (Medium, Brand CTA) | Issue detail › Save issue (new issue, bottom of the form, full width) | 40px, 14px SemiBold, 8px radius, 8px gap; icon kept at 16px (project icon rule; DS shows 20px). Disabled (no title or assignee yet): light brand |
| Buttons (Small) | BCF › New issue (primary) and Filter (secondary) | 32px, 12px SemiBold |
| Alerts & Banners (Error, Standard) | Issue detail › Save refused, title already used by another issue | Error tint, 1px error border, 12px radius, 12px 16px padding, 12px gap; DS status icon at 16px (project icon rule; DS 20px); 28px close button. `role="alert"`. Compact variant (deviation, asked by the user 2026-12-01): title 12px SemiBold and message 12px secondary, one line each (DS: 14px) |
| TextFields (Error) | Issue detail › Title | Error border (`--color-status-error-solid`); helper message 11px / 14px in error red, 4px below: "*Issue name already exists" |
| Switch (Medium) | BCF › Issues in model | 40 × 24 pill track (off `#E4E4E7`, token `--color-bg-switch-off`; on brand), 16px white thumb inset 4px, slides 16px; label 14px SemiBold, 12px gap. `role="switch"` button |
| Selects & DatePicker | Side panels: Filter (field, comparison), BCF filters (Type, Assigned to, Phase), issue detail (Priority, Status, Type, Phase); Due date | DS select as the Small field (32px): value + 12px chevron (turns while open); the options open in the dropdown list below. Dates use the native date input in the same field style (the DS calendar popup is not built) |
| Dropdown list (prototype) | Every dropdown and suggestion list of the side panels (`dropdowns.js`), and the person picker | The Assigned to list for all: surface, 1px subtle border, 8px radius, large shadow, 4px inset, max 240px with scroll; rows 32px (people 40px), 12px SemiBold, 8px radius, hover subtle grey, chosen row light brand. Suggestions (Filter value, Add label) narrow as you type; extra info such as an element count is muted on the right. Keyboard: arrows, Enter / Space, Esc, type-ahead |
| Filter chip (prototype) | BCF filters (Status, Priority, Labels) | No DS chip yet: Badges & Tags shape (24px pill, 12px SemiBold), outlined; selected = brand tint (brand-subtle fill, brand border and text) |
| Selection chip (prototype) | BCF › list narrowed to the selected element or storey | "Selected storey / element" (12px secondary) + the filter chip in its selected style (brand tint) with the label, "· N issues" (never cut) and a 12px × that shows all issues |
| Storey summary (prototype, approved 2026-12-03) | Object tab, storey selected in the Structure tree without issues (also kept when it has issues) | Same layout as the element inspector: IfcBuildingStorey tag, Clear selection, name, one card with Elevation, Elements, Discipline model and Issues ("No issues" or "N · Show in BCF") |
| Isolate toggle (prototype) | Structure tree rows (project, model, storeys) | `target` icon in the tree icon colour; on (`aria-pressed`): the centre ring becomes a brand-orange dot, the rest keeps its colour. Label "Isolate Level 3" / "Show the whole model" |
| Tree selection | Structure tree row of the selected element / storey | Existing light brand row (`bg-primary/10`), `aria-current`, scrolled into view |
| Person picker (prototype) | Issue detail › Assigned to | DS select field (value, clear ×, chevron) that you can type in; list of users with a 24px initials avatar, name, role · company; "Loading users…" while the mock user API answers |
| Issue detail (prototype) | Inspector › BCF › an issue | Reference layout with DS parts: Button S (Back, Save), 32px outlined icon buttons (previous / next, copy link, delete: red while asking for the second click), light grey name banner (muted background, primary text, 14px SemiBold), DS fields (title 40px, description textarea), three compact DS selects in a row, label chips in a DS field, person picker, section heads 14px SemiBold + neutral count badge + outlined + button, dashed empty state, link cards (brand source line, 14px title, 12px text) |
| Issue pin (prototype) | 3D model, BCF tab open and Issues in model on | 12px dot in the priority colour, 2px white ring, soft halo; open issue and hover 1.25×; 28px hit area; tooltip `#id · title` |
| Segmented Switcher | Settings › Appearance (Light / Dark) | 44px pill track, 4px inset, 36px segments, active segment brand orange |
| Menu (prototype) | Navigation / Measure / Section tool options | Solid popover (no glass); header with icon + title in brand text; 1px dividers; two rows (modes, then actions; Navigation has modes only). Measure (272px): modes as DS Button S (secondary, selected = primary orange), actions as 32px icon buttons. Navigation and Section (144px): 32px icon buttons only, selected mode in brand orange. Descriptions only in tooltips (icon menus: name + description) |
| Tooltip | Tool menu options | Dark ink surface, 12px text, 4px × 8px padding, shown on hover / keyboard focus |
| Measurement labels | 3D overlay | White tag with a default border, 12px Geist (tabular figures), 24px high |
| Icons & Logos | Every icon in the viewer | DS SVG library, `currentColor` |
| Typography | Global | Geist only. Geist Mono is reserved for internal documents (decided 2026-11-30); numbers use tabular figures |

## Gaps (decision needed)

### 0. Priority colours (BCF pins and legend)
The DS has no priority palette. Decision (2026-12-01): status tokens — Critical = error solid, High = warning solid, Normal = info solid, Low and no priority = muted text grey.

### 1. Status colors "warning" and "info"
The DS defines only **error** and **success**. The viewer also needs:
- **info**, for the BCF status "In progress";
- **warning**, kept for upcoming modules.

Decision (2026-11-16): keep the previous prototype's blue for "info" for now. Both are marked `TODO(design-system)` in `tokens.css`.

### 2. Icons with no DS equivalent
These fall back to a Lucide glyph in the normal icon colour. They carry a `data-ds-gap` attribute; open the prototype with `?ds-gaps` in the URL to outline them all in `#BA8E23` (they were always yellow until 2026-11-30).

| Icon key | Used for |
|---|---|
| `pointer` | Select tool (main button of the Select / Zoom / Pan group) |
| `hand` | Pan mode (Navigation menu; DS `Drag` is a grip handle, not a hand) |
| `section` | Section tool |
| `grid` | Settings › Grid |
| `moon` | Settings › Appearance |
| `camera-cube` | Standard views |
| `palette` | Colorize (structure tree) |
| `save` | Saved filters / save buttons, Save view (floppy disk; the DS has no save icon) |
| `panel-left-open`, `panel-left-close`, `panel-right-open`, `panel-right-close` | Collapse / expand side panels |
| `rotate-3d` | Section › Rotate box |
| `undo` | Measure › Undo last measurement |
| `target` | Structure tree › Isolate. Drawn for the prototype on 2026-12-03 from the user's reference (24px, 1.5px strokes like the DS outline icons, round caps): circle, four ticks, centre ring. Rendered like a DS icon (`custom` in `icons.js`) but flagged as a gap |

Approximate matches were chosen for:

| Viewer use | DS icon |
|---|---|
| Measure | `ruler-combined` |
| Settings › View cube | `3D-Viewer` |
| Navigation › Zoom tool | `SearchBig` (magnifier; the DS has no zoom icon) |
| Zoom level − / + | `minus` / `plus` |
| Structure tree eye › translucent (X-ray) | `vision` (brand orange) |
| Structure tree eye › visible / hidden | `Eye` / `Hide` (the filled 20px family, used as a pair so only the slash changes; grey) |
| Saved view row | `photography` (camera) |
| Delete saved view, delete issue | `trash` |
| Issue detail › previous issue | `chevron-up` |
| Copy issue link, links to other modules | `Link` |
| Load model | `Download` |
| Section › Resize box | `Scale` (same glyph as the reference) |
| Section › Section plane | `EditUnderlined` |
| Section › Flip section side | `movement-arrows-left-right` (its full-frame mask is omitted: no visual effect) |
| Section › Reset rotation, Measure › Clear all | `Reset` |
| Measure › Vertex | `DragAlternative` (four corner points) |
| Measure › Edge | `ArrowLeftRight` |
| Measure › Bounding box | `package` (same as the model icon) |
| Expand all | `ArrowUpDown` |

### 3. Radius 12px and elevation (shadows)
Floating panels use a 12px radius and shadows. Neither appears in the DS reference yet (the DS lists 4px, 8px and full radius only). Decision (2026-11-16): keep them as they are for now; components will be reviewed later.

### 4. Glass surfaces over the 3D model
Approved for the prototype on 2026-11-17; not in the DS yet. Styles live in `src/styles/glass.css`, colors in the `--color-glass-*` tokens.

- The 3D stage fills the viewport and the model stays visible behind every floating surface.
- No app navigation sidebar (removed 2026-11-30 together with its orange edge tab; it is not part of this design).
- Project card (2026-11-30, replaces the orange project tab): the project (name, number, element count) is its own white glass card, 48px high, with the model icon in a 32px brand-orange square. Structure sits 16px below it; the card stays when Structure is collapsed (the collapsed bar then sits below it).
- No app header (removed 2026-11-30). Top right: Settings (DS `Settings` gear icon) and Profile (initials), 40px square white glass buttons, same height as the toolbar. Settings opens a dialog with Appearance › Light / Dark, View cube › Show / Hide and Grid › Show / Hide (both moved from the toolbar 2026-11-30), all DS Segmented Switchers with a 16px icon before the label; Profile opens the account menu (user, company, Account settings, Log out). Both menus are new prototype components, approved 2026-11-30.
- Layout (2026-11-30): every floating surface keeps 16px to the stage edges (was 24px; the user asked for half, 12px, rounded to the 8px grid). Structure and the Inspector both start below the project card row (16 + 48 + 16 = 80px); the collapsed bars of both sit on that row, 40px high.
- Glass material: 24px blur + 180% saturation, white at 53% (toolbar, project card, top-right buttons, HUDs), 70% for the side panels and their collapsed bars (light theme, 2026-11-30; dark stays 56%), 64% for the top-right menus. Saved views, Help and the tool menus are solid. Raised transparency by 20% on 2026-11-17.
- Legibility inside glass: secondary text uses grey-10 and muted text grey-09 (one step darker than on solid surfaces). Brand text (e.g. "Measuring:") uses orange-11, and inactive tabs use grey-10 instead of the legacy slate grey (WCAG review, 2026-11-18).
- Pending (WCAG review 2026-11-18): over dark or busy parts of a model, glass at 53% drops secondary text to ~4.0:1, muted text to ~3.2:1 and orange icons to ~1.3:1. White on orange-09 (active tab, primary buttons) is 3.35:1, a DS-level issue. Both need a design decision.
- The selected toolbar tool is black (84%) with a white icon. Other active states (inspector tabs, segmented switchers, primary buttons) keep the brand orange.
- While the section or measure HUD is open, the view cube moves 16px above it.
- Collapsed Structure (2026-11-30): a horizontal 40px bar under the project card: Structure (identity), divider, Expand on its right; same height and row as the collapsed Inspector bar. Search lives only in the expanded panel (the experimental floating search was removed).
- Toolbar › Hide panels (DS `Minimize`, 2026-12-02; was a shortcut that collapsed both side panels): hides the project card, Structure, the Inspector (with their collapsed bars) and Settings + Profile; the toolbar, the view cube (moved to the stage edge), the model with its pins and the tool HUDs stay. Pressed (black) while active.
- Zoom level HUD (prototype, 2026-12-02; Navigation › Zoom): glass pill like the other HUDs, 48px high, 12px radius, 8px side padding: 32px icon buttons − / + around the level (14px SemiBold, tabular figures). Bottom right, 16px from the edges; beside the Inspector when the Inspector reaches down to it. Cursors: the browser's zoom-in / zoom-out magnifiers.
- Standard views: the toolbar trigger shows a small chevron. It opens a vertical glass menu of cube icons with the target face in orange (hidden faces lighter, hidden edges dashed); the view name is in the tooltip.
- View cube: translucent faces. Besides the 6 faces, the 12 edges and 8 corners are clickable. Hover previews the target in light translucent orange (on every face where that edge or corner appears) and the current view is marked in stronger translucent orange.
- Fallbacks: browsers without `backdrop-filter` and the OS setting "Reduce transparency" get near-opaque white surfaces.

### 5. Dark theme
The DS reference mentions "light and dark contexts" but publishes no dark values. The prototype's dark theme (2026-11-30, Settings › Appearance) is a proposal built from the DS primitive scales: canvas grey-12, surfaces grey-11, text grey-01 / grey-03 / grey-05, brand text orange-07, borders as white alpha overlays; status colors and glass have dark variants. The selected toolbar tool becomes a light chip with a dark icon. Values live in `tokens.css` under `:root[data-theme="dark"]` (marked `TODO(design-system)`); the 3D scene background and grid follow the theme, the model colors do not.

## Pending design decisions

- [x] Palette: official DS (decided 2026-11-16).
- [x] Icons: DS icon set (decided 2026-11-16).
- [ ] DS icons for the gaps listed above (remove the yellow marker once available).
- [x] Toolbar position: top (decided 2026-11-30; bottom and iOS tab bar removed).
- [x] Prototype menu and Lovable comparison page removed (2026-11-30).
- [ ] Official dark-theme tokens (replace the prototype proposal).
- [x] Icon sizes on the 8px grid (approved 2026-11-30): all UI icons 16px (were 13px in tree actions and 14px in buttons, tabs and fields); small chevron and color-reset icon 12px (were 10px).
