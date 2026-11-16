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

### Comparison version (read-only)

`export-viewer-v2-ds/` holds the previous prototype exactly as it was received (Lovable export). Open it from **Prototype › Compare version › Lovable original**, or directly at `/export-viewer-v2-ds/index.html`. Inside it, its own bottom bar switches between "Lovable V2 (Ist-Zustand)" and "Poolar Web DS (Konform)".

> **Do not modify anything in `export-viewer-v2-ds/`.** It is a frozen baseline for comparison. All new work goes in `index.html` and `src/`.

---

## Project structure

```
.
├── index.html                      # 3D Viewer V2 page (markup only)
├── export-viewer-v2-ds/            # FROZEN previous prototype for comparison — never edit
├── src/
│   ├── assets/
│   │   └── poolar-logo.svg         # Official Poolar wordmark (from the DS)
│   ├── styles/
│   │   ├── tokens.css              # DS design tokens
│   │   ├── base.css                # Reset + Tailwind utilities still in use (purged)
│   │   ├── viewer.css              # Viewer components (DS-based)
│   │   └── prototype-controls.css  # Header chip + settings panel
│   └── scripts/
│       ├── main.js                 # Entry point
│       ├── viewer.js               # Three.js scene + viewer UI logic
│       ├── icons.js                # Icon registry (DS icons; Lucide fallback for DS gaps)
│       ├── prototype-controls.js   # Prototype settings (compare link, toolbar, role)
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
- 2026-11-16: official DS palette and icons confirmed; legacy toggles removed. DS-gap icons flagged in yellow. Frozen comparison copy added under `export-viewer-v2-ds/`.
