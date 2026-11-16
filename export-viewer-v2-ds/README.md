# Poolarserver 3D-Viewer V2 · Design System Edition (Export Package)

This package contains the standalone interactive HTML/WebGL prototype of the **Poolarserver 3D-Viewer V2 (Design System Edition)**, built in accordance with the official **Poolar Web Design System**.

---

## 🚀 Quick Start (Zero Setup Required)

You do **NOT** need Node.js, npm, terminal commands, or a local server to view or test this prototype.

1. **Open in Browser**:
   - Double-click **`index.html`** (or open it with Chrome, Safari, Firefox, or Edge).
   - The 3D BIM model, controls, and UI will load immediately via `file://`.

2. **Test Toolbar Modes**:
   - Use the segmented switcher in the top navigation bar, or open with query parameters:
     - `index.html?toolbar=top` — Floating tool dock at the top (centered).
     - `index.html?toolbar=bottom` — Floating tool dock at the bottom (centered).
     - `index.html?toolbar=ios` — Native iOS-style tab bar at the bottom with labels.

---

## 📁 Package Contents

```
export-viewer-v2-ds/
├── index.html              # Standalone single-file interactive prototype (bundled CSS + JS + 3D engine)
├── viewer-v2-ds.html       # Standalone mirror copy (for direct relative link compatibility)
├── README.md               # This documentation guide
└── src/                    # Unminified human-readable source files for code editing
    ├── viewer-v2-ds.html   # Semantic HTML markup (Header, Tree, Inspector, Floating Docks)
    ├── viewer-v2-ds.css    # Poolar Design System tokens, typography, and component styling
    └── viewer-v2.js        # Three.js BIM model procedural generation, camera, & interaction logic
```

---

## 🎨 Design System & UI Architecture

### 1. Panel Auto-Layout & Content Hugging
Both the left column (**Struktur**) and right column (**Inspektor**) use dynamic auto-layout vertical content-hugging (`.ds-dock-panel.ds-panel-hug`):
- When panels contain few items or collapsed sections, they hug their content height rather than stretching to the bottom.
- When content exceeds the viewport, the panels gracefully expand and enable smooth internal vertical scrolling.
- Collapsing either panel leaves the toolbar locked in the visual center of the canvas without awkward horizontal shifts.

### 2. Toolbar & Floating HUDs
- **Centered Toolbar**: Positioned with `left: 50%; transform: translateX(-50%)` inside `#v2ToolbarContainer`.
- **Measurement Tool (`Messen`)**: Click 2 points on the 3D model to calculate real-world Euclidean distances with SVG coordinate projections. Includes a dedicated **"Messung löschen"** button and `✕` close button.
- **Section Tool (`Schnitt`)**: Interactive vertical cut plane slider with elevation readout and reset button.
- **Color Picker (`Einfärben`)**: Click the palette icon next to any building storey or project node to open the color swatch popover and dynamically tint 3D BIM meshes.

---

## 🛠️ Editing & Customization (for Designers & Developers)

If you want to modify styles or behavior:
- **Design Tokens & Colors**: Check `src/viewer-v2-ds.css`. All colors use CSS variables (`--primary`, `--primary-subtle`, `--surface`, `--border`, `--text-primary`, etc.) mapped to Poolar Design System specifications.
- **Markup**: Edit `src/viewer-v2-ds.html` to adjust UI components, cards, tabs, or badges.
- **3D Geometry & Logic**: Edit `src/viewer-v2.js` to modify Three.js materials, camera orbits, or IFC tree hierarchy.
