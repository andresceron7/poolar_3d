# Poolar — Platform Redesign (UX/UI Prototype)

Interactive HTML prototype for the redesign of **Poolar**, the construction project platform by POOLARSERVER GmbH (Germany). The redesign is based on the **Poolar Web Design System**.

The first module is the **3D Viewer V2** (IFC/BIM viewer with structure tree, object inspector, filter builder and BCF issues). The other platform modules will follow.

- Design system (source of truth): Figma "Poolar Web Design System"
- Design system reference site: <https://ds.polari5.com>
- Language: code, documentation and UI copy are in **English**.

---

## Running the prototype

The prototype uses native ES modules, so it has to be served over HTTP (opening `index.html` with `file://` will not work). An internet connection is needed for the fonts and for three.js from the CDN.

```bash
# from the repository root
python3 -m http.server 8080
# then open http://localhost:8080
```

Any static server works, for example `npx serve .`.

### Prototype settings

The **Prototype** chip next to the header badge opens review-only settings. They are not part of the product UI.

| Setting | Values | URL parameter |
|---|---|---|
| Compare version | Redesign · Lovable original (link) | — |
| Toolbar position | Top (default) · Bottom · iOS tab bar | `?toolbar=bottom` |
| BCF role (demo) | Admin (default) · Planner · Viewer | `?role=viewer` |

Choices are remembered per browser (localStorage). Use **Reset to defaults** in the menu to clear them.

**Icons in yellow (`#BA8E23`)** have no equivalent in the DS icon library yet. They are flagged on purpose so they stand out in reviews (see `docs/design-system-notes.md`).

### Comparison version

`compare/lovable-v2.html` is the first prototype (Lovable V2, "Ist-Zustand") kept for side-by-side comparison. Open it from **Prototype › Compare version › Lovable original**. The Prototype menu is also shown there: "Redesign" takes you back, and the other settings are disabled.

The page is kept as received (German UI, bundled single file). The only changes are integration ones: the shared Prototype menu in its header, the removed old floating version switcher, and the removed third-party Lovable badge script. Do not apply redesign work (translation, tokens, refactors) to it.

---

## Project structure

```
.
├── index.html                      # 3D Viewer V2 page — Redesign (markup only)
├── compare/
│   └── lovable-v2.html             # First prototype (Lovable V2) for comparison
├── src/
│   ├── assets/
│   │   └── poolar-logo.svg         # Official Poolar wordmark (from the DS)
│   ├── styles/
│   │   ├── tokens.css              # DS design tokens only
│   │   ├── base.css                # Reset + Tailwind utilities still in use (purged) + shadcn channel mapping
│   │   ├── viewer.css              # Viewer components (DS-based)
│   │   └── prototype-controls.css  # Header chip + settings panel
│   └── scripts/
│       ├── main.js                 # Entry point (Redesign)
│       ├── compare.js              # Entry point (Lovable comparison page: Prototype menu only)
│       ├── viewer.js               # Three.js scene + viewer UI logic
│       ├── icons.js                # Icon registry (DS icons; Lucide fallback for DS gaps)
│       ├── prototype-controls.js   # Prototype menu, shared by both pages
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
