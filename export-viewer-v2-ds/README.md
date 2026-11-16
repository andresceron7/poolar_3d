# Poolarserver 3D-Viewer V2 · Interactive Prototype Package

This package contains the standalone interactive HTML/WebGL prototypes for the **Poolarserver 3D-Viewer V2**, including both the **Design System Edition** and the **Original Lovable V2** comparison view.

---

## 🚀 Quick Start (Zero Setup Required)

You do **NOT** need Node.js, npm, terminal commands, or a local server to view or test this prototype.

1. **Open in Browser**:
   - Double-click **`index.html`** or **`viewer-v2-ds.html`** (opens in Chrome, Safari, Firefox, or Edge).
   - The 3D BIM model, controls, and UI load immediately via `file://`.

2. **Side-by-Side Comparison Switcher**:
   - Click the floating pill at the bottom center:
     - **Poolar Web DS (Konform)** (`viewer-v2-ds.html`) — The new production-grade Design System edition with content-hugging panels, centered docks, and token compliance.
     - **Lovable V2 (Ist-Zustand)** (`viewer-v2.html`) — The initial baseline version for direct comparison.

3. **Test Toolbar Modes (in Design System edition)**:
   - Use the segmented switcher in the top navigation bar, or open with query parameters:
     - `index.html?toolbar=top` — Floating tool dock at the top (centered).
     - `index.html?toolbar=bottom` — Floating tool dock at the bottom (centered).
     - `index.html?toolbar=ios` — Native iOS-style tab bar at the bottom with labels.

---

## 📁 Package Contents

```
export-viewer-v2-ds/
├── index.html              # Standalone Design System Edition (default entry point)
├── viewer-v2-ds.html       # Standalone Design System Edition (mirror copy for relative links)
├── viewer-v2.html          # Standalone Lovable V2 baseline (linked via bottom comparison pill)
├── README.md               # This documentation guide
└── src/                    # Unminified human-readable source files for code editing
    ├── viewer-v2-ds.html   # DS semantic markup (Header, Tree, Inspector, Floating Docks)
    ├── viewer-v2-ds.css    # Poolar Web DS tokens, typography, and component styling
    ├── viewer-v2.html      # Original baseline HTML markup
    ├── viewer-v2.css       # Original baseline CSS
    └── viewer-v2.js        # Three.js BIM model procedural generation, camera, & interaction logic
```

---

## 🎨 Design System & UI Highlights (DS Edition)

### 1. Panel Auto-Layout & Content Hugging
Both the left column (**Struktur**) and right column (**Inspektor**) use dynamic auto-layout vertical content-hugging (`.ds-dock-panel.ds-panel-hug`):
- When sections are collapsed or contain few items, panels hug their content height rather than stretching to the bottom.
- When content exceeds the viewport, the panels gracefully expand and enable smooth internal vertical scrolling.
- Collapsing either panel leaves the toolbar locked in the visual center of the canvas without awkward horizontal shifts.

### 2. Toolbar & Floating HUDs
- **Centered Toolbar**: Positioned with `left: 50%; transform: translateX(-50%)` inside `#v2ToolbarContainer`.
- **Measurement Tool (`Messen`)**: Click 2 points on the 3D model to calculate real-world Euclidean distances with SVG coordinate projections. Includes a dedicated **"Messung löschen"** button and `✕` close button.
- **Section Tool (`Schnitt`)**: Interactive vertical cut plane slider with elevation readout and reset button.
- **Color Picker (`Einfärben`)**: Click the palette icon next to any building storey or project node to open the color swatch popover and dynamically tint 3D BIM meshes.
