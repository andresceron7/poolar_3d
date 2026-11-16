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
| Segmented Switcher | Prototype settings panel | 44px pill track, 4px padding, 36px segments, active segment brand orange |
| Badges & Tags (Small) | "Prototype" chip in the header | 22px high, 12px SemiBold, pill shape |
| Icons & Logos | Every icon in the viewer; Poolar wordmark in the header | DS SVG library, `currentColor` |
| Typography | Global | Geist / Geist Mono |

## Gaps (decision needed)

### 1. Status colors "warning" and "info"
The DS defines only **error** and **success**. The viewer also needs:
- **info**, for the BCF status "In progress";
- **warning**, kept for upcoming modules.

Decision (2026-11-16): keep the previous prototype's blue for "info" for now. Both are marked `TODO(design-system)` in `tokens.css`.

### 2. Icons with no DS equivalent
These fall back to a Lucide glyph and are shown in **yellow `#BA8E23`** (token `--color-prototype-ds-gap`) so they are easy to spot in the prototype:

| Icon key | Used for |
|---|---|
| `pointer` | Select tool |
| `fly` | Fly mode |
| `section` | Section tool |
| `grid` | Grid toggle |
| `camera-cube` | Standard views |
| `palette` | Colorize (structure tree) |
| `save` | Saved filters / save buttons |
| `panel-left-open`, `panel-left-close`, `panel-right-open`, `panel-right-close` | Collapse / expand side panels |

Approximate matches were chosen for:

| Viewer use | DS icon |
|---|---|
| Measure | `ruler-combined` |
| View cube | `3D-Viewer` |
| Focus / zoom to element | `ArrowsExpand` |
| X-ray | `vision` |
| Load model | `Download` |
| Expand all | `ArrowUpDown` |

### 3. Radius 12px and elevation (shadows)
Floating panels use a 12px radius and shadows. Neither appears in the DS reference yet (the DS lists 4px, 8px and full radius only). Decision (2026-11-16): keep them as they are for now; components will be reviewed later.

### 4. Segmented Switcher size
The DS shows a single 44px size. A compact size would suit dense panels (toolbar, inspector).

## Pending design decisions

- [x] Palette: official DS (decided 2026-11-16).
- [x] Icons: DS icon set (decided 2026-11-16).
- [ ] DS icons for the gaps listed above (remove the yellow marker once available).
- [ ] Final toolbar position (top / bottom / iOS tab bar).
- [ ] Whether the BCF role demo should change permissions in the UI. Today it only changes the comment author label.
