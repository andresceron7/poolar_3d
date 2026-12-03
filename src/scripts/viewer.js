/**
 * 3D Viewer V2 — interactive Three.js BIM prototype.
 *
 * Builds a procedural multi-storey building, and wires the viewer UI:
 * toolbar tools (select / zoom / pan, measure, section, ortho, hide panels),
 * saved/standard views, the structure tree (left) and the inspector (object, filter, BCF) on the
 * right. New issues are reported from Inspector › BCF › New issue.
 * Selection is linked: an element or storey picked in the model, the tree or
 * an issue is marked in all three (§9 "Linked selection").
 *
 * All data is mock data from ./data/sample-project.js.
 */
import * as THREE from 'three';
import {
  IFC_CLASS_COUNTS,
  STOREY_DEFS,
  SAMPLE_OBJECTS,
  BCF_ISSUES as BCF_ISSUE_DATA,
  BCF_STATUSES,
  BCF_PRIORITIES,
  BCF_TYPES,
  BCF_PHASES,
  BCF_LABELS,
  DISCIPLINE_COUNTS,
  DEFAULT_SAVED_VIEWS,
} from './data/sample-project.js';
import { CURRENT_USER, userById } from './data/users.js';
import { escapeHtml, formatDate } from './format.js';
import { iconMarkup } from './icons.js';
import { renderIssueDetail } from './issue-detail.js';
import { createMeasureTool, createSectionTool } from './viewer-tools.js';

/** Author label for new BCF comments (demo user, BCF role Admin). */
const COMMENT_AUTHOR = 'Poolarserver GmbH (BCF: Admin)';

/**
 * Working copy of the BCF issues (the demo edits, comments and deletes them).
 * Each issue starts with one viewpoint (the view of its pin) and links to its
 * model element; more can be added in the issue detail.
 */
const BCF_ISSUES = BCF_ISSUE_DATA.map((iss) => ({
  ...iss,
  labels: [...iss.labels],
  comments: [...iss.comments],
  pos3D: new THREE.Vector3(...iss.pos3D),
  viewpoints: [{ name: 'Issue view', theta: 0.98, phi: 1.05, radius: 38, target: [...iss.pos3D] }],
  links: [...(iss.elementId ? [{ elementId: iss.elementId }] : []), ...(iss.links || []).map((link) => ({ ...link }))],
}));

/** Read a design token (CSS custom property) from :root. */
function cssVar(name, fallback) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export function initViewer() {
  // ---------------------------------------------------------------------------
  // 1. Application State
  // ---------------------------------------------------------------------------
  const state = {
    activeTab: 'filter',
    selectedMesh: null,
    storeySelection: null, // Structure tree › a storey: its meshes (Set), shown as selected
    bcfOpenIssue: null, // issue shown in BCF › issue detail (the new issue while it is being reported)
    bcfPinsVisible: true, // BCF › Issues in model
    bcfSearchQuery: '',
    // BCF filters: chips are multi-select (any of), the other fields one value ('' = all).
    bcfFilters: { status: new Set(), priority: new Set(), labels: new Set(), type: '', assignee: '', phase: '', from: '', to: '' },
    gridVisible: true,
    orthoMode: false,
    navMode: 'select', // toolbar › Select menu: 'select' | 'zoom' | 'pan' (left-drag zooms / pans)
    uiHidden: false, // toolbar › Hide panels: only the toolbar, the view cube and the model show
    savedViews: DEFAULT_SAVED_VIEWS.map((v) => ({ ...v })),
    savedFilters: [],
    loadedModels: new Set(['Architecture']),
  };

  // ---------------------------------------------------------------------------
  // 2. Three.js 3D BIM Scene Setup
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('v2ThreeCanvas');
  const modelStage = document.getElementById('v2ModelStage');
  const bcfPinsLayer = document.getElementById('v2BcfPinsLayer');
  const measureSvg = document.getElementById('v2MeasureSvg');
  const viewCubeNav = document.getElementById('v2ViewCube');
  const viewCubeInner = viewCubeNav ? viewCubeNav.querySelector('[style*="matrix3d"]') : null;

  // ViewCube: 6 faces × 9 cells. Each cell maps to one of the 26 view
  // directions (6 faces, 12 edges, 8 corners), in Three.js world space.
  // n / u / v = face normal, local column axis and local row axis in CSS
  // cube space (Y down); Three.js space is the same with Y flipped.
  const CUBE_FACES = [
    { label: 'Front', transform: 'translateZ(32px)', n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
    { label: 'Back', transform: 'rotateY(180deg) translateZ(32px)', n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
    { label: 'Right', transform: 'rotateY(90deg) translateZ(32px)', n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
    { label: 'Left', transform: 'rotateY(-90deg) translateZ(32px)', n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
    { label: 'Top', transform: 'rotateX(90deg) translateZ(32px)', n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    { label: 'Bottom', transform: 'rotateX(-90deg) translateZ(32px)', n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
  ];
  const cubeCellsByKey = new Map(); // "x,y,z" -> cells on every face showing that direction
  let cubeActiveKey = null;
  const CUBE_ACTIVE_COS = Math.cos(THREE.MathUtils.degToRad(10));

  function cubeDirName([x, y, z]) {
    const parts = [];
    if (y) parts.push(y > 0 ? 'top' : 'bottom');
    if (z) parts.push(z > 0 ? 'front' : 'back');
    if (x) parts.push(x > 0 ? 'right' : 'left');
    const name = parts.join(' ');
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  function buildViewCube() {
    if (!viewCubeInner) return;
    const frag = document.createDocumentFragment();
    CUBE_FACES.forEach((face) => {
      const faceEl = document.createElement('div');
      faceEl.className = 'v2-cube-face';
      faceEl.style.transform = face.transform;
      for (let row = -1; row <= 1; row++) {
        for (let col = -1; col <= 1; col++) {
          const css = [0, 1, 2].map((i) => face.n[i] + col * face.u[i] + row * face.v[i]);
          const dir = [css[0], -css[1], css[2]]; // CSS (Y down) -> Three.js (Y up)
          const key = dir.join(',');
          const isFace = row === 0 && col === 0;
          const name = cubeDirName(dir);
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = `v2-cube-cell${isFace ? ' is-face' : ''}`;
          cell.dataset.dir = key;
          cell.title = `${name} view`;
          cell.setAttribute('aria-label', `${name} view`);
          if (isFace) cell.textContent = face.label;
          if (!cubeCellsByKey.has(key)) cubeCellsByKey.set(key, []);
          cubeCellsByKey.get(key).push(cell);
          faceEl.appendChild(cell);
        }
      }
      frag.appendChild(faceEl);
    });
    viewCubeInner.replaceChildren(frag);
  }
  buildViewCube();

  /** Marks the cube cells matching the current camera direction (if any). */
  function updateViewCubeActive() {
    if (!cubeCellsByKey.size) return;
    const cam = new THREE.Vector3().setFromSpherical(new THREE.Spherical(1, spherical.phi, spherical.theta));
    let bestKey = null;
    let bestDot = CUBE_ACTIVE_COS;
    cubeCellsByKey.forEach((_, key) => {
      const d = new THREE.Vector3(...key.split(',').map(Number)).normalize();
      const dot = d.dot(cam);
      if (dot > bestDot) {
        bestDot = dot;
        bestKey = key;
      }
    });
    if (bestKey === cubeActiveKey) return;
    cubeCellsByKey.get(cubeActiveKey)?.forEach((c) => c.classList.remove('is-active'));
    cubeCellsByKey.get(bestKey)?.forEach((c) => c.classList.add('is-active'));
    cubeActiveKey = bestKey;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(cssVar('--scene-background', '#f4f5f6'));

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
  } catch (err) {
    console.warn('WebGLRenderer unavailable, running in fallback mode:', err);
  }

  // Section clipping planes, shared by every model material (filled by the
  // section tool: 6 planes for the box, 1 for a plane, none when off).
  const clipPlanes = [];
  // Measure and section tools (viewer-tools.js), created with the toolbar.
  let measureTool = null;
  let sectionTool = null;

  // Cameras (Perspective & Orthographic)
  const perspCam = new THREE.PerspectiveCamera(38, 1, 0.5, 600);
  const orthoCam = new THREE.OrthographicCamera(-40, 40, 25, -25, -200, 600);
  let activeCamera = perspCam;

  // Camera spherical orbit state
  const camTarget = new THREE.Vector3(1, 8.0, 0);
  // Zoom level: 100% is the home view (whole model); the camera stays between 50% and 600%.
  const HOME_RADIUS = 105;
  const ZOOM_MIN_PCT = 50;
  const ZOOM_MAX_PCT = 600;
  const spherical = new THREE.Spherical(HOME_RADIUS, 1.12, 0.58);
  const RADIUS_MIN = HOME_RADIUS / (ZOOM_MAX_PCT / 100);
  const RADIUS_MAX = HOME_RADIUS / (ZOOM_MIN_PCT / 100);

  function syncCameraFromSpherical() {
    spherical.phi = Math.max(0.08, Math.min(Math.PI - 0.08, spherical.phi));
    spherical.radius = Math.max(RADIUS_MIN, Math.min(RADIUS_MAX, spherical.radius));
    const offset = new THREE.Vector3().setFromSpherical(spherical);

    perspCam.position.copy(camTarget).add(offset);
    perspCam.lookAt(camTarget);

    orthoCam.position.copy(perspCam.position);
    orthoCam.lookAt(camTarget);
    const aspect = (modelStage?.clientWidth || 1200) / (modelStage?.clientHeight || 800);
    const halfH = spherical.radius * 0.36;
    orthoCam.left = -halfH * aspect;
    orthoCam.right = halfH * aspect;
    orthoCam.top = halfH;
    orthoCam.bottom = -halfH;
    orthoCam.updateProjectionMatrix();

    // Sync CSS 3D ViewCube rotation matrix from camera orientation
    if (viewCubeInner) {
      // lookAt() above does not refresh matrixWorldInverse (render does): update it
      // now, or the cube starts flat on load and lags one frame behind the camera.
      activeCamera.updateMatrixWorld();
      const m = new THREE.Matrix4().extractRotation(activeCamera.matrixWorldInverse);
      // Convert Three.js Y-up right-handed to CSS 3D Y-down
      const e = m.elements;
      const cssMat = [
        e[0], -e[1], e[2], 0,
        -e[4], e[5], -e[6], 0,
        e[8], -e[9], e[10], 0,
        0, 0, 0, 1,
      ];
      viewCubeInner.style.transform = `matrix3d(${cssMat.map((v) => v.toFixed(5)).join(',')})`;
      updateViewCubeActive();
    }
  }

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xdbe2ec, 0.92);
  hemiLight.position.set(0, 60, 0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfffaf2, 1.15);
  dirLight.position.set(42, 68, 48);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 10;
  dirLight.shadow.camera.far = 180;
  const d = 42;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  const fillLight = new THREE.DirectionalLight(0xc7d8f0, 0.45);
  fillLight.position.set(-45, 30, -35);
  scene.add(fillLight);

  // Ground Grid & Shadow Receiver
  let gridHelper = createGrid();
  scene.add(gridHelper);

  /** Light / dark theme (Settings › Appearance): re-read the scene tokens. */
  function applySceneTheme() {
    scene.background.set(cssVar('--scene-background', '#f4f5f6'));
    const visible = gridHelper.visible;
    scene.remove(gridHelper);
    gridHelper.geometry.dispose();
    gridHelper.material.dispose();
    gridHelper = createGrid();
    gridHelper.visible = visible;
    scene.add(gridHelper);
  }
  new MutationObserver(applySceneTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  function createGrid() {
    const grid = new THREE.GridHelper(
      160,
      40,
      cssVar('--scene-grid-major', '#d8d8d8'),
      cssVar('--scene-grid-minor', '#ebebeb')
    );
    grid.position.y = -0.02;
    return grid;
  }


  const groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.ShadowMaterial({ opacity: 0.08 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.03;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);


  // ---------------------------------------------------------------------------
  // 3. Construct Procedural Multi-Storey BIM Campus Model
  // ---------------------------------------------------------------------------
  const bimRoot = new THREE.Group();
  scene.add(bimRoot);

  const storeyGroups = {};
  const disciplineGroups = {};
  const selectableMeshes = [];
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x475569,
    transparent: true,
    opacity: 0.28,
    clippingPlanes: clipPlanes,
  });

  function makeBimMat(hex, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: opts.roughness ?? 0.65,
      metalness: opts.metalness ?? 0.08,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1.0,
      clipShadows: true,
      side: THREE.DoubleSide,
    });
  }

  const MATS = {
    slab: makeBimMat(0xdbe1e8, { roughness: 0.75 }),
    brickWall: makeBimMat(0xc46d65, { roughness: 0.7 }),
    upperWall: makeBimMat(0x959fa9, { roughness: 0.55, metalness: 0.15 }),
    wingWall: makeBimMat(0xcfd6df, { roughness: 0.6 }),
    coreWall: makeBimMat(0xe2e8f0, { roughness: 0.8 }),
    column: makeBimMat(0x88929e, { roughness: 0.6 }),
    glass: makeBimMat(0x9bc5e6, { roughness: 0.15, metalness: 0.25, transparent: true, opacity: 0.62 }),
    stair: makeBimMat(0xb8c2cc, { roughness: 0.65 }),
    greenRoof: makeBimMat(0x68b984, { roughness: 0.85 }),
    helipad: makeBimMat(0x475569, { roughness: 0.5 }),
    heliYellow: makeBimMat(0xfacc15, { roughness: 0.3 }),
    heliBlue: makeBimMat(0x1d4ed8, { roughness: 0.3 }),
    railing: makeBimMat(0x64748b, { roughness: 0.4, metalness: 0.4 }),
    hvac: makeBimMat(0x0284c7, { roughness: 0.35, metalness: 0.3 }),
    sprinkler: makeBimMat(0xe11d48, { roughness: 0.4 }),
    electrical: makeBimMat(0xd97706, { roughness: 0.4 }),
    plumbing: makeBimMat(0x10b981, { roughness: 0.4 }),
  };

  let elementSeq = 100;
  function addBimBox(parent, w, h, d, x, y, z, baseMat, meta) {
    elementSeq += 1;
    const geom = new THREE.BoxGeometry(w, h, d);
    const mat = baseMat.clone();
    // Shared array (Material.clone() would copy the planes instead).
    mat.clippingPlanes = clipPlanes;
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = !mat.transparent;
    mesh.receiveShadow = true;

    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geom), edgeMat);
    mesh.add(edges);

    mesh.userData = {
      id: meta.id || `ifc-${elementSeq}`,
      ifcClass: meta.ifcClass || 'IfcWallStandardCase',
      name: meta.name || `${meta.ifcClass || 'Element'} #${elementSeq}`,
      globalId: meta.globalId || `2O2Fr$t4X7Zf8NOew3${elementSeq}`,
      tag: meta.tag || `BT-${elementSeq}`,
      model: meta.model || 'Architecture',
      storey: meta.storey || 'IfcBuildingStorey/Level 1',
      elevation: meta.elevation || '+0.00 m',
      material: meta.material || 'Reinforced concrete C30/37 · DIN EN 206',
      dims: { w: w.toFixed(2), h: h.toFixed(2), d: d.toFixed(2) },
      baseColor: mat.color.getHex(),
      baseOpacity: mat.opacity,
      baseTransparent: mat.transparent,
    };

    parent.add(mesh);
    selectableMeshes.push(mesh);
    return mesh;
  }

  // Create Storey Groups and Populate Building matching the Poolar Campus Model
  STOREY_DEFS.forEach((st, idx) => {
    const grp = new THREE.Group();
    grp.name = st.label;
    storeyGroups[st.key] = grp;
    bimRoot.add(grp);

    const y = st.y;
    const h = st.h;
    const slabH = 0.28;
    const wallH = h - slabH;

    // 1. Podium Base (Levels 1 & 2: terracotta brick base + courtyard wings)
    if (idx <= 1) {
      // Main podium floor slab
      addBimBox(grp, 34, slabH, 26, 0, y, 0, MATS.slab, {
        ifcClass: 'IfcSlab',
        name: `Floor slab RC 280 mm · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Reinforced concrete C30/37 · 280 mm',
      });

      // West & South Terracotta Brick Facade Walls
      addBimBox(grp, 1.2, wallH, 25.6, -16.4, y + slabH, 0, MATS.brickWall, {
        ifcClass: 'IfcWallStandardCase',
        name: `Clinker facade west wing · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Klinkermauerwerk rot · WDVS 160 mm',
      });
      addBimBox(grp, 33.6, wallH, 1.2, 0, y + slabH, 12.4, MATS.brickWall, {
        ifcClass: 'IfcWallStandardCase',
        name: `Clinker facade south wing · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Klinkermauerwerk rot · WDVS 160 mm',
      });
      addBimBox(grp, 33.6, wallH, 1.2, 0, y + slabH, -12.4, MATS.brickWall, {
        ifcClass: 'IfcWallStandardCase',
        name: `Clinker facade north wing · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Klinkermauerwerk rot · WDVS 160 mm',
      });
      addBimBox(grp, 1.2, wallH, 25.6, 16.4, y + slabH, 0, MATS.brickWall, {
        ifcClass: 'IfcWallStandardCase',
        name: `Clinker facade east wing · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Klinkermauerwerk rot · WDVS 160 mm',
      });

      // Punched Window Bays along South & West Podium
      for (let wx = -12; wx <= 12; wx += 4) {
        addBimBox(grp, 2.2, wallH * 0.62, 1.35, wx, y + slabH + 0.65, 12.4, MATS.glass, {
          ifcClass: 'IfcWindow',
          name: `Punched window, aluminium triple-glazed · ${st.key}`,
          storey: st.label,
          elevation: st.elev,
          material: 'Aluminium-Fensterelement 3-fach Verglasung',
        });
      }
      for (let wz = -9; wz <= 9; wz += 3.6) {
        addBimBox(grp, 1.35, wallH * 0.62, 2.0, -16.4, y + slabH + 0.65, wz, MATS.glass, {
          ifcClass: 'IfcWindow',
          name: `Punched window west · ${st.key}`,
          storey: st.label,
          elevation: st.elev,
          material: 'Aluminium-Fensterelement 3-fach Verglasung',
        });
      }

      // Entrance Canopy & Columns at South-West Corner
      if (idx === 0) {
        addBimBox(grp, 8.5, 0.35, 4.5, -5.5, y + h - 0.2, 14.5, MATS.upperWall, {
          ifcClass: 'IfcSlab',
          name: 'Canopy, main entrance south',
          storey: st.label,
          elevation: st.elev,
        });
        [-9, -5.5, -2].forEach((cx, ci) => {
          addBimBox(grp, 0.55, h, 0.55, cx, y, 16.2, MATS.column, {
            id: ci === 1 ? 'col-204' : undefined,
            ifcClass: 'IfcColumn',
            name: `RC column C40/50 · Axis D-0${ci + 3}`,
            storey: st.label,
            elevation: st.elev,
            material: 'Reinforced concrete C40/50 (BSt 500 S)',
          });
        });
      }
    }

    // 2. Green Roof Terrace on Level 3 (+11.00 m) over West Podium
    if (idx === 2) {
      addBimBox(grp, 10.5, 0.32, 18.0, -11.2, y, -2.0, MATS.greenRoof, {
        ifcClass: 'IfcCovering',
        name: 'Intensive green roof · Terrace Level 3',
        storey: st.label,
        elevation: st.elev,
        material: 'Extensive/intensive substrate · planting',
      });
      // Parapet Railing around Green Terrace
      addBimBox(grp, 0.25, 1.1, 18.0, -16.3, y + 0.32, -2.0, MATS.railing, {
        ifcClass: 'IfcRailing',
        name: 'Parapet railing, roof terrace west',
        storey: st.label,
        elevation: st.elev,
      });
    }

    // 3. Main North-South Spine Building + 3 East Wings (Levels 3 through 6)
    if (idx >= 2 && idx <= 5) {
      // Main Spine Slab & Glazed Atrium Facade
      addBimBox(grp, 10.0, slabH, 24.0, -3.5, y, 0, MATS.slab, {
        ifcClass: 'IfcSlab',
        name: `Floor slab main wing · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
      });

      // Spine West Curtain Wall (Glazed Atrium) & Cladding
      addBimBox(grp, 0.45, wallH, 10.0, -8.3, y + slabH, 6.5, MATS.glass, {
        id: idx === 4 ? 'win-512' : undefined,
        ifcClass: 'IfcWindow',
        name: `Curtain wall atrium · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Aluminium curtain wall · triple solar-control glazing',
      });
      addBimBox(grp, 0.6, wallH, 13.5, -8.3, y + slabH, -5.2, MATS.upperWall, {
        id: idx === 2 ? 'wall-301' : undefined,
        ifcClass: 'IfcWallStandardCase',
        name: `Exterior wall RC 240 mm · West wing ${st.key}`,
        storey: st.label,
        elevation: st.elev,
      });

      // Central Staircase Core B (IfcStair)
      addBimBox(grp, 3.2, wallH, 4.4, -3.5, y + slabH, -1.5, MATS.stair, {
        id: idx === 3 ? 'stair-601' : undefined,
        ifcClass: 'IfcStair',
        name: `Main stair, stairwell core B · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Precast reinforced concrete C35/45',
      });

      // Three Parallel East Fingers / Wings (South Wing z=8.5, Mid Wing z=0, North Wing z=-8.5)
      const wingZs = [8.2, 0.0, -8.2];
      wingZs.forEach((wz, wi) => {
        if (idx === 5 && wi === 0) return; // Stepped terrace on South wing at Level 6
        addBimBox(grp, 16.5, slabH, 5.6, 8.0, y, wz, MATS.slab, {
          ifcClass: 'IfcSlab',
          name: `Floor slab east wing ${wi + 1} · ${st.key}`,
          storey: st.label,
          elevation: st.elev,
        });
        // Spandrel wall + continuous ribbon window
        addBimBox(grp, 16.4, wallH * 0.42, 5.5, 8.0, y + slabH, wz, MATS.wingWall, {
          ifcClass: 'IfcWallStandardCase',
          name: `Spandrel band east wing ${wi + 1} · ${st.key}`,
          storey: st.label,
          elevation: st.elev,
        });
        addBimBox(
          grp,
          16.45,
          wallH * 0.56,
          5.55,
          8.0,
          y + slabH + wallH * 0.42,
          wz,
          MATS.glass,
          {
            ifcClass: 'IfcWindow',
            name: `Ribbon window east wing ${wi + 1} · ${st.key}`,
            storey: st.label,
            elevation: st.elev,
          }
        );
      });
    }

    // 4. Upper Penthouse & Helipad (Level 7A & Level 7)
    if (idx === 6) {
      addBimBox(grp, 9.5, slabH, 22.0, -3.5, y, -1.0, MATS.slab, {
        ifcClass: 'IfcSlab',
        name: 'Plant floor slab · Level 7A',
        storey: st.label,
        elevation: st.elev,
      });
      addBimBox(grp, 9.2, wallH, 21.6, -3.5, y + slabH, -1.0, MATS.upperWall, {
        ifcClass: 'IfcWallStandardCase',
        name: 'Plant room facade · Level 7A',
        storey: st.label,
        elevation: st.elev,
      });
    }

    if (idx === 7) {
      // Main Roof Slab & Helipad Deck
      addBimBox(grp, 9.5, 0.35, 22.0, -3.5, y, -1.0, MATS.slab, {
        ifcClass: 'IfcSlab',
        name: 'Flat roof main wing · Level 7',
        storey: st.label,
        elevation: st.elev,
      });
      addBimBox(grp, 7.2, 0.25, 7.2, -3.5, y + 0.35, -3.0, MATS.helipad, {
        ifcClass: 'IfcSlab',
        name: 'Helipad H1',
        storey: st.label,
        elevation: st.elev,
      });
      // Helicopter Proxy on Helipad (matches snapshot!)
      addBimBox(grp, 2.2, 0.85, 1.1, -3.5, y + 0.6, -3.0, MATS.heliBlue, {
        ifcClass: 'IfcBuildingElementProxy',
        name: 'Rescue helicopter (proxy reference model)',
        storey: st.label,
        elevation: st.elev,
      });
      addBimBox(grp, 4.4, 0.08, 0.25, -3.5, y + 1.5, -3.0, MATS.heliYellow, {
        ifcClass: 'IfcBuildingElementProxy',
        name: 'Rescue helicopter main rotor',
        storey: st.label,
        elevation: st.elev,
      });
    }
  });

  // Create MEP discipline groups (hidden until loaded from the structure tree)
  const mepSpecs = [
    { name: 'Ventilation', mat: MATS.hvac, zOff: -1.5, yOff: 14.5 },
    { name: 'Electrical', mat: MATS.electrical, zOff: 2.0, yOff: 11.5 },
    { name: 'Plumbing', mat: MATS.plumbing, zOff: -4.5, yOff: 8.5 },
    { name: 'Structural', mat: MATS.column, zOff: 0, yOff: 5.5 },
    { name: 'Sprinkler', mat: MATS.sprinkler, zOff: 4.5, yOff: 17.5 },
    { name: 'Fire alarm', mat: MATS.sprinkler, zOff: -6.5, yOff: 20.0 },
  ];

  mepSpecs.forEach((sp) => {
    const dGrp = new THREE.Group();
    dGrp.visible = false;
    disciplineGroups[sp.name] = dGrp;
    bimRoot.add(dGrp);

    for (let i = -10; i <= 10; i += 5) {
      addBimBox(dGrp, 22, 0.45, 0.65, 2, sp.yOff, i * 0.8 + sp.zOff * 0.3, sp.mat, {
        ifcClass: 'IfcFlowTerminal',
        name: `${sp.name} main run, line ${i + 15}`,
        model: sp.name,
        storey: 'IfcBuildingStorey/Level 4',
        elevation: '+16.00 m',
        material: `${sp.name} galvanized system line`,
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 4. Selection & Filter Highlighting in 3D
  // ---------------------------------------------------------------------------
  const highlightEmissive = new THREE.Color(0xfe4d02);
  const filterEmissive = new THREE.Color(0x0284c7);

  // ---- X-ray (Structure tree eyes, §12) ---------------------------------------
  // Each tree row's eye cycles its layer: visible → translucent → hidden.
  // Hidden layers are hidden as groups (§12); translucent ones are drawn here.
  const XRAY_OPACITY = 0.24;
  let layerXray = () => 'visible'; // set by the Structure tree (§12): a mesh's layer state

  /** @param {((ifcClass: string) => boolean) | null} classFilter highlights matching meshes */
  function updateMaterialsForState(classFilter = null) {
    selectableMeshes.forEach((m) => {
      const isSelected = state.selectedMesh === m || Boolean(state.storeySelection?.has(m));
      const isFiltered = Boolean(classFilter && classFilter(m.userData.ifcClass));

      if (isSelected) {
        m.material.color.setHex(0xfe4d02);
        m.material.emissive.copy(highlightEmissive);
        m.material.emissiveIntensity = 0.28;
        m.material.transparent = false;
        m.material.opacity = 1.0;
      } else if (isFiltered) {
        m.material.color.setHex(0x0284c7);
        m.material.emissive.copy(filterEmissive);
        m.material.emissiveIntensity = 0.22;
        m.material.transparent = false;
        m.material.opacity = 1.0;
      } else {
        m.material.color.setHex(m.userData.customTint !== undefined ? m.userData.customTint : m.userData.baseColor);
        m.material.emissive.setHex(0x000000);
        m.material.emissiveIntensity = 0;
        m.material.transparent = m.userData.baseTransparent;
        m.material.opacity = m.userData.baseOpacity;
      }
      // Translucent layer (tree eye), also while selected.
      const translucent = layerXray(m) === 'translucent';
      if (translucent) {
        m.material.transparent = true;
        m.material.opacity = XRAY_OPACITY;
      }
      m.castShadow = !m.userData.baseTransparent && !translucent;
      m.material.needsUpdate = true;
    });
  }

  // ---------------------------------------------------------------------------
  // 5. 3D Measurement Lines & Projected BCF Pins
  // ---------------------------------------------------------------------------
  const measureGroup = new THREE.Group();
  scene.add(measureGroup);

  // BCF issue pins: DOM buttons in #v2BcfPinsLayer, placed over the model.
  // An issue has a pin once it has a viewpoint; the pin colour is its
  // priority (legend next to BCF › Issues in model). Pins show while
  // Inspector › BCF is open and "Issues in model" is on: the issues the list
  // shows, or only the issue that is open.
  const PIN_PRIORITY_CLASS = { Critical: 'is-critical', High: 'is-high', Normal: 'is-normal' }; // Low / none: grey
  const bcfPinEls = new Map(); // issue object → pin (a new issue has no id until it is saved)
  let bcfListedIssues = () => BCF_ISSUES; // the BCF tab (§11) narrows this to the issues of its list
  let onBcfPinClick = () => {};
  let startNewBcfIssue = () => {}; // set by the BCF tab (§11); also used by Object › BCF issue
  let syncZoomHud = () => {}; // set by the toolbar (§8): zoom level shown while the Zoom tool is on
  // Set by the BCF tab (§11): shows the issues of a selection (returns how
  // many; -1 while a new issue is being written) / drops that filter.
  let showSelectionIssues = () => 0;
  let clearSelectionIssues = () => {};

  function bcfPinFor(iss) {
    let pin = bcfPinEls.get(iss);
    if (!pin) {
      pin = document.createElement('button');
      pin.type = 'button';
      pin.hidden = true;
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        onBcfPinClick(iss);
      });
      bcfPinsLayer.appendChild(pin);
      bcfPinEls.set(iss, pin);
    }
    return pin;
  }

  let meshesById = null; // element id → mesh, built on first use (the model is complete by then)
  /** False when the issue's linked element is hidden; true without a linked element. */
  function linkedElementVisible(iss) {
    const linked = iss.links.find((link) => link.elementId);
    if (!linked) return true;
    meshesById ||= new Map(selectableMeshes.map((m) => [m.userData.id, m]));
    const mesh = meshesById.get(linked.elementId);
    return !mesh || isMeshVisible(mesh);
  }

  function removeBcfPin(iss) {
    bcfPinEls.get(iss)?.remove();
    bcfPinEls.delete(iss);
  }

  /** Runs every frame: which pins show, where, and how they look. */
  function updateBcfPins() {
    if (!bcfPinsLayer) return;
    const open = state.bcfOpenIssue;
    const panelOpen = state.activeTab === 'bcf' && !state.rightCollapsed && state.bcfPinsVisible;
    const shown = new Set(panelOpen ? (open ? [open] : bcfListedIssues()) : []);
    bcfPinEls.forEach((pin, iss) => {
      if (!shown.has(iss)) pin.hidden = true;
    });
    shown.forEach((iss) => {
      // No pin without a viewpoint, nor while its element is hidden (tree eye or isolation).
      if (!iss.pos3D || !iss.viewpoints.length || !linkedElementVisible(iss)) {
        if (bcfPinEls.has(iss)) bcfPinEls.get(iss).hidden = true;
        return;
      }
      const pin = bcfPinFor(iss);
      const label = iss.id ? `#${iss.id} · ${iss.title}` : 'New issue (not saved yet)';
      const look = `${PIN_PRIORITY_CLASS[iss.priority] || 'is-low'}${iss === open ? ' active' : ''}|${label}`;
      if (pin.dataset.look !== look) {
        pin.dataset.look = look;
        pin.className = `v2-bcf-pin ${look.split('|')[0]}`;
        pin.dataset.tooltip = label;
        pin.setAttribute('aria-label', iss.id ? `Open issue ${label}` : label);
      }
      const p = projectTo2D(iss.pos3D);
      pin.hidden = !p.visible;
      pin.style.left = `${p.x}px`;
      pin.style.top = `${p.y}px`;
    });
  }

  function projectTo2D(vec3) {
    const v = vec3.clone().project(activeCamera);
    const w = modelStage.clientWidth;
    const h = modelStage.clientHeight;
    return {
      x: (v.x * 0.5 + 0.5) * w,
      y: (-v.y * 0.5 + 0.5) * h,
      visible: v.z >= -1 && v.z <= 1,
    };
  }

  function updateOverlay2D() {
    if (!modelStage) return;
    updateBcfPins();
    syncZoomHud();

    // Measurements (lines, points, labels) drawn by the measure tool
    if (measureSvg) measureSvg.innerHTML = measureTool ? measureTool.render() : '';
  }

  // ---------------------------------------------------------------------------
  // 6. Resize, Orbit / Pan / Zoom & Raycast Selection
  // ---------------------------------------------------------------------------
  function resizeRenderer() {
    if (!modelStage) return;
    const w = modelStage.clientWidth || window.innerWidth;
    const h = modelStage.clientHeight || window.innerHeight;
    if (renderer) renderer.setSize(w, h, false);
    perspCam.aspect = w / h;
    perspCam.updateProjectionMatrix();
    syncCameraFromSpherical();
  }

  window.addEventListener('resize', resizeRenderer);
  resizeRenderer();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  // ---------------------------------------------------------------------------
  // Camera navigation with inertia
  // ---------------------------------------------------------------------------
  // Dragging moves the camera 1:1. On release, the camera keeps the drag
  // velocity and slows down smoothly (exponential damping), so the model
  // never stops abruptly. The wheel zooms towards a target radius with the
  // same damping. "Reduce motion" (OS setting) turns both effects off.
  const ORBIT_SPEED_X = 0.0065; // rad per px
  const ORBIT_SPEED_Y = 0.0055; // rad per px
  const INERTIA_DECAY_MS = 220; // time constant: higher = longer glide
  const INERTIA_SAMPLE_MS = 100; // drag samples used to measure the release speed
  const INERTIA_RELEASE_MS = 60; // no glide if the pointer rested this long before release
  const INERTIA_MAX_SPEED = 3; // px per ms
  const INERTIA_MIN_SPEED = 0.005; // px per ms: below this the glide stops
  const ZOOM_DECAY_MS = 90;
  const ZOOM_PER_WHEEL_PX = 0.0008; // log-radius per wheel pixel (~8% per mouse notch)
  const ZOOM_PER_DRAG_PX = 0.006; // log-radius per px of vertical drag (middle button, Zoom tool)
  const ZOOM_CLICK_STEP = 25; // Zoom tool: points per click
  const ZOOM_DOUBLE_CLICK_STEP = 100; // Zoom tool: points per double-click
  const DOUBLE_CLICK_MS = 350;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let isDragging = false;
  let dragKind = 'orbit'; // 'orbit' | 'pan' | 'zoom'
  let zoomAnchor = null; // world point a zoom drag closes in on (under the pointer when it went down)
  let activePointerId = null; // one pointer drives the camera (extra touch points are ignored)
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let dragSamples = []; // { t, dx, dy }
  const inertia = { mode: null, vx: 0, vy: 0 }; // velocity in px per ms
  let zoomTargetRadius = null;
  let lastMotionTime = performance.now();

  function orbitBy(dx, dy) {
    spherical.theta -= dx * ORBIT_SPEED_X;
    spherical.phi -= dy * ORBIT_SPEED_Y;
  }

  /** World size of one screen pixel at the camera target: the panned point stays under the pointer. */
  function worldPerPixel() {
    const h = canvas.clientHeight || 800;
    if (activeCamera.isOrthographicCamera) return (activeCamera.top - activeCamera.bottom) / h;
    return (2 * spherical.radius * Math.tan(THREE.MathUtils.degToRad(activeCamera.fov / 2))) / h;
  }

  function panBy(dx, dy) {
    const panSpeed = worldPerPixel();
    const right = new THREE.Vector3().setFromMatrixColumn(activeCamera.matrix, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(activeCamera.matrix, 1);
    camTarget.addScaledVector(right, -dx * panSpeed);
    camTarget.addScaledVector(up, dy * panSpeed);
  }

  /** Stops any glide or smooth zoom (new drag, camera animation, view change). */
  function stopCameraMotion() {
    inertia.mode = null;
    inertia.vx = 0;
    inertia.vy = 0;
    zoomTargetRadius = null;
  }

  // Pointer events: mouse, touch and pen share the same navigation.
  canvas.addEventListener('pointerdown', (e) => {
    if (isDragging || !e.isPrimary) return;
    stopCameraMotion(); // also when a section handle takes the pointer: the view holds still
    // Section handles and the rotation gizmo take the pointer before the camera.
    if (sectionTool?.isBusy() || sectionTool?.pointerDown(e)) return;
    isDragging = true;
    activePointerId = e.pointerId;
    // Pan: right button, Ctrl or Shift, or the Pan tool. Zoom: middle button
    // (drag up / down), or the Zoom tool. Otherwise the drag rotates the view.
    if (e.button === 2 || e.ctrlKey || e.shiftKey || (e.button === 0 && state.navMode === 'pan')) dragKind = 'pan';
    else if (e.button === 1 || (e.button === 0 && zoomToolOn())) dragKind = 'zoom';
    else dragKind = 'orbit';
    if (e.button === 1) e.preventDefault(); // no auto-scroll
    zoomAnchor = dragKind === 'zoom' ? pointerWorldPoint(e.clientX, e.clientY) : null;
    downX = e.clientX;
    downY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    dragSamples = [];
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    // Touch has no hover: the gizmo may only claim the pointer after it went down.
    if (sectionTool?.isBusy()) {
      isDragging = false;
      return;
    }
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const now = performance.now();
    dragSamples.push({ t: now, dx, dy });
    while (dragSamples.length && now - dragSamples[0].t > INERTIA_SAMPLE_MS) dragSamples.shift();

    if (dragKind === 'pan') panBy(dx, dy);
    else if (dragKind === 'zoom') zoomTowards(spherical.radius * Math.exp(dy * ZOOM_PER_DRAG_PX), zoomAnchor); // up: closer
    else orbitBy(dx, dy);
    syncCameraFromSpherical();
  });

  /** Release speed from the last drag samples (0 if the pointer had stopped). */
  function releaseVelocity(now) {
    const last = dragSamples[dragSamples.length - 1];
    if (!last || now - last.t > INERTIA_RELEASE_MS) return null;
    const span = Math.max(16, now - dragSamples[0].t);
    let sx = 0;
    let sy = 0;
    dragSamples.forEach((sample) => {
      sx += sample.dx;
      sy += sample.dy;
    });
    const clamp = (v) => Math.max(-INERTIA_MAX_SPEED, Math.min(INERTIA_MAX_SPEED, v));
    return { vx: clamp(sx / span), vy: clamp(sy / span) };
  }

  window.addEventListener('pointerup', (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    isDragging = false;
    const moveDist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moveDist < 5 && e.button === 0) {
      // Zoom tool: a click zooms in 25 points towards that point, a double-click
      // 100 (Space held: out).
      if (zoomToolOn()) zoomToolClick(e.clientX, e.clientY);
      else handleCanvasClick(e);
      return;
    }
    // A zoom drag stops where it is released (no glide).
    const v = reducedMotion.matches || dragKind === 'zoom' ? null : releaseVelocity(performance.now());
    if (v && Math.hypot(v.vx, v.vy) > INERTIA_MIN_SPEED) {
      inertia.mode = dragKind;
      inertia.vx = v.vx;
      inertia.vy = v.vy;
      lastMotionTime = performance.now();
    }
    dragSamples = [];
  });

  window.addEventListener('pointercancel', (e) => {
    if (e.pointerId !== activePointerId) return;
    isDragging = false;
    dragSamples = [];
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  // Middle button: no auto-scroll / paste (it zooms).
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 1) e.preventDefault();
  });
  canvas.addEventListener('auxclick', (e) => e.preventDefault());

  // ---- Zoom (Zoom tool, middle button, zoom level) ---------------------------
  /** Zoom level in % of the home view. */
  const zoomPercent = () => (HOME_RADIUS / spherical.radius) * 100;
  const radiusForPercent = (pct) => HOME_RADIUS / (Math.max(ZOOM_MIN_PCT, Math.min(ZOOM_MAX_PCT, pct)) / 100);
  /** Toolbar › Navigation › Zoom is the tool in use (not measuring or editing the section). */
  const zoomToolOn = () => state.navMode === 'zoom' && !measureTool?.active && !sectionTool?.editing;

  /** Model point under the pointer, or the point at the camera target's depth. */
  function pointerWorldPoint(clientX, clientY) {
    const hit = pickModel(clientX, clientY);
    if (hit) return hit.point;
    const viewDir = new THREE.Vector3();
    activeCamera.getWorldDirection(viewDir);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(viewDir, camTarget);
    return raycaster.ray.intersectPlane(plane, new THREE.Vector3()); // ray set by pickModel
  }

  /** Target that keeps `anchor` in place on screen when the radius changes (null: no anchor). */
  function targetTowards(radius, anchor, fromRadius = spherical.radius, fromTarget = camTarget) {
    if (!anchor) return fromTarget.clone();
    return anchor.clone().add(fromTarget.clone().sub(anchor).multiplyScalar(radius / fromRadius));
  }

  /** Zooms at once to `radius` (clamped), closing in on `anchor`. */
  function zoomTowards(radius, anchor) {
    const r = Math.max(RADIUS_MIN, Math.min(RADIUS_MAX, radius));
    camTarget.copy(targetTowards(r, anchor));
    spherical.radius = r;
  }

  /**
   * Next zoom level on a grid of `step` points (100 → 125 / 75 for 25; a level
   * between two steps goes to the nearer one in that direction).
   */
  function nextZoomLevel(step, pct = zoomPercent()) {
    const size = Math.abs(step);
    const next = step > 0 ? Math.floor(pct / size + 0.01) * size + size : Math.ceil(pct / size - 0.01) * size - size;
    return Math.max(ZOOM_MIN_PCT, Math.min(ZOOM_MAX_PCT, next));
  }

  /**
   * Zoom tool click: 25 points towards the clicked point (Space held: out).
   * A second click on the same spot within 350 ms makes it a double-click:
   * 100 points from where the first click started (it replaces the first
   * click's 25, so the steps do not add up).
   */
  let lastZoomClick = null; // { t, x, y, out, pct, radius, target, anchor }
  function zoomToolClick(clientX, clientY) {
    const out = zoomOutHeld;
    const sign = out ? -1 : 1;
    const now = performance.now();
    const prev = lastZoomClick;
    if (prev && prev.out === out && now - prev.t < DOUBLE_CLICK_MS && Math.hypot(clientX - prev.x, clientY - prev.y) < 6) {
      lastZoomClick = null;
      const level = nextZoomLevel(sign * ZOOM_CLICK_STEP, prev.pct) + sign * (ZOOM_DOUBLE_CLICK_STEP - ZOOM_CLICK_STEP);
      const radius = radiusForPercent(level);
      animateCameraTo(spherical.theta, spherical.phi, radius, targetTowards(radius, prev.anchor, prev.radius, prev.target).toArray());
      return;
    }
    const anchor = pointerWorldPoint(clientX, clientY);
    lastZoomClick = { t: now, x: clientX, y: clientY, out, pct: zoomPercent(), radius: spherical.radius, target: camTarget.clone(), anchor };
    const radius = radiusForPercent(nextZoomLevel(sign * ZOOM_CLICK_STEP));
    animateCameraTo(spherical.theta, spherical.phi, radius, targetTowards(radius, anchor).toArray());
  }

  // Space held while the Zoom tool is on: the magnifier zooms out.
  let zoomOutHeld = false;
  let pointerOverCanvas = false;
  canvas.addEventListener('pointerenter', () => (pointerOverCanvas = true));
  canvas.addEventListener('pointerleave', () => (pointerOverCanvas = false));
  const isTyping = (el) => !!el?.closest?.('input, textarea, select, [contenteditable="true"]');
  function setZoomOutHeld(held) {
    if (zoomOutHeld === held) return;
    zoomOutHeld = held;
    modelStage?.classList.toggle('is-zoom-out', held);
  }
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || !zoomToolOn() || isTyping(document.activeElement)) return;
    // Over the model (or with nothing focused) Space belongs to the magnifier, not to the page.
    if (!pointerOverCanvas && document.activeElement !== document.body) return;
    e.preventDefault();
    setZoomOutHeld(true);
  });
  window.addEventListener('keyup', (e) => {
    if (e.code !== 'Space' || !zoomOutHeld) return;
    e.preventDefault(); // a focused button would take the Space as a click
    setZoomOutHeld(false);
  });
  window.addEventListener('blur', () => setZoomOutHeld(false));

  // Zoom level (bottom right, while the Zoom tool is on): − / + go to the
  // previous / next multiple of 50 points, between 50% and 600%.
  const zoomHud = document.getElementById('v2ZoomHud');
  const zoomValue = document.getElementById('v2ZoomValue');
  const zoomOutBtn = document.getElementById('v2ZoomOutBtn');
  const zoomInBtn = document.getElementById('v2ZoomInBtn');
  const ZOOM_HUD_STEP = 50;
  const inspectorCard = document.querySelector('#v2InspectorPanel .ds-dock-panel');
  let shownZoom = null;
  syncZoomHud = () => {
    if (!zoomHud || zoomHud.classList.contains('hidden')) return;
    // The Inspector hugs its content: move aside only when it reaches the corner.
    const card = !state.rightCollapsed && !state.uiHidden ? inspectorCard?.getBoundingClientRect() : null;
    zoomHud.classList.toggle('is-beside-inspector', !!card && card.height > 0 && card.bottom > zoomHud.getBoundingClientRect().top - 8);
    const pct = Math.round(zoomPercent());
    if (pct === shownZoom) return;
    shownZoom = pct;
    zoomValue.textContent = `${pct}%`;
    const down = nextZoomLevel(-ZOOM_HUD_STEP);
    const up = nextZoomLevel(ZOOM_HUD_STEP);
    zoomOutBtn.disabled = pct <= ZOOM_MIN_PCT;
    zoomInBtn.disabled = pct >= ZOOM_MAX_PCT;
    zoomOutBtn.setAttribute('aria-label', `Zoom out to ${down}%`);
    zoomOutBtn.dataset.tooltip = `Zoom out to ${down}%`;
    zoomInBtn.setAttribute('aria-label', `Zoom in to ${up}%`);
    zoomInBtn.dataset.tooltip = `Zoom in to ${up}%`;
  };
  const stepZoomLevel = (step) => animateCameraTo(spherical.theta, spherical.phi, radiusForPercent(nextZoomLevel(step)));
  zoomOutBtn?.addEventListener('click', () => stepZoomLevel(-ZOOM_HUD_STEP));
  zoomInBtn?.addEventListener('click', () => stepZoomLevel(ZOOM_HUD_STEP));

  // Measure tool: live snap / edge / element preview under the pointer.
  canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) measureTool?.pointerMove(e);
  });
  canvas.addEventListener('mouseleave', () => measureTool?.pointerLeave());

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      // Normalise line / page deltas to pixels; cap single big jumps.
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      const delta = Math.max(-120, Math.min(120, e.deltaY * unit));
      const base = zoomTargetRadius ?? spherical.radius;
      const next = Math.max(RADIUS_MIN, Math.min(RADIUS_MAX, base * Math.exp(delta * ZOOM_PER_WHEEL_PX)));
      inertia.mode = null; // zooming stops a running glide
      if (reducedMotion.matches) {
        spherical.radius = next;
        syncCameraFromSpherical();
        return;
      }
      if (zoomTargetRadius === null) lastMotionTime = performance.now();
      zoomTargetRadius = next;
    },
    { passive: false }
  );

  /** One frame of glide / smooth zoom. Called from the render loop. */
  function updateCameraMotion(now) {
    const dt = Math.min(50, now - lastMotionTime); // cap after a hidden tab
    lastMotionTime = now;
    if (isDragging || (!inertia.mode && zoomTargetRadius === null)) return;

    if (inertia.mode) {
      const dx = inertia.vx * dt;
      const dy = inertia.vy * dt;
      if (inertia.mode === 'pan') panBy(dx, dy);
      else orbitBy(dx, dy);
      const decay = Math.exp(-dt / INERTIA_DECAY_MS);
      inertia.vx *= decay;
      inertia.vy *= decay;
      if (Math.hypot(inertia.vx, inertia.vy) < INERTIA_MIN_SPEED) inertia.mode = null;
    }

    if (zoomTargetRadius !== null) {
      const k = 1 - Math.exp(-dt / ZOOM_DECAY_MS);
      spherical.radius += (zoomTargetRadius - spherical.radius) * k;
      if (Math.abs(zoomTargetRadius - spherical.radius) < 0.01) {
        spherical.radius = zoomTargetRadius;
        zoomTargetRadius = null;
      }
    }
    syncCameraFromSpherical();
  }

  function isMeshVisible(m) {
    for (let p = m; p; p = p.parent) if (!p.visible) return false;
    return true;
  }

  /**
   * First model element under the pointer that is visible and not cut away by
   * the section. Returns the mesh, the point and the face normal (world).
   */
  function pickModel(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, activeCamera);
    const hits = raycaster.intersectObjects(selectableMeshes.filter(isMeshVisible), false);
    const hit = hits.find((h) => !sectionTool?.isClipped(h.point));
    if (!hit) return null;
    const normal = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
    return { mesh: hit.object, point: hit.point.clone(), normal };
  }

  function handleCanvasClick(e) {
    if (measureTool?.active) {
      measureTool.click(e);
      return;
    }
    if (sectionTool?.wantsClick()) {
      sectionTool.click(e);
      return;
    }
    const hit = pickModel(e.clientX, e.clientY);
    const hits = hit ? [{ object: hit.mesh }] : [];

    if (hits.length > 0) {
      const hitMesh = hits[0].object;
      selectMeshInInspector(hitMesh);
    } else {
      clearSelection();
    }
  }

  // Smooth Camera Animation Helper
  let animFrame = null;
  function animateCameraTo(targetTheta, targetPhi, targetRadius = spherical.radius, newTarget = null) {
    if (animFrame) cancelAnimationFrame(animFrame);
    stopCameraMotion();
    const startTheta = spherical.theta;
    const startPhi = spherical.phi;
    const startRadius = spherical.radius;
    const startTarget = camTarget.clone();
    const endTarget = newTarget ? new THREE.Vector3(...newTarget) : camTarget.clone();
    const t0 = performance.now();
    const dur = 360;

    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      spherical.theta = startTheta + (targetTheta - startTheta) * ease;
      spherical.phi = startPhi + (targetPhi - startPhi) * ease;
      spherical.radius = startRadius + (targetRadius - startRadius) * ease;
      camTarget.lerpVectors(startTarget, endTarget, ease);
      syncCameraFromSpherical();
      if (p < 1) {
        animFrame = requestAnimationFrame(step);
      }
    }
    animFrame = requestAnimationFrame(step);
  }

  // Main Render Loop
  function renderLoop(now = performance.now()) {
    requestAnimationFrame(renderLoop);
    updateCameraMotion(now);
    sectionTool?.update();
    if (renderer) renderer.render(scene, activeCamera);
    updateOverlay2D();
  }
  renderLoop();

  // ---------------------------------------------------------------------------  // 7. Popovers: saved views & keyboard/mouse controls (help)
  // ---------------------------------------------------------------------------
  const savedViewsPopper = document.getElementById('v2SavedViewsPopover');
  const helpPopper = document.getElementById('v2HelpPopover');

  const btnSavedViews = document.querySelector('[data-tool="saved-views"]');
  const btnHelp = document.querySelector('[data-tool="help"]');
  const btnStandardViews = document.querySelector('[data-tool="standard-views"]');
  const stdViewsPopper = document.getElementById('v2StdViewsPopover');

  // Tool option menus (Select, Measure, Section): open from the chevron next to the tool.
  const toolMenus = Object.fromEntries(
    ['select', 'measure', 'section'].map((name) => [
      name,
      {
        popper: document.getElementById(`v2${name[0].toUpperCase()}${name.slice(1)}Popover`),
        chevron: document.querySelector(`[data-tool-menu="${name}"]`),
        anchor: document.querySelector(`[data-tool="${name}"]`),
      },
    ])
  );

  function isToolMenuOpen(name) {
    return toolMenus[name].popper?.style.display === 'block';
  }

  function setToolMenuOpen(name, open) {
    const menu = toolMenus[name];
    if (!menu.popper) return;
    if (open) Object.keys(toolMenus).forEach((other) => other !== name && setToolMenuOpen(other, false));
    menu.popper.style.display = open ? 'block' : 'none';
    menu.chevron?.setAttribute('aria-expanded', String(open));
    if (open) positionPopper(menu.popper, menu.anchor, false);
  }

  const POPPER_GAP = 8;
  const VIEWPORT_MARGIN = 16; // = --layout-gap (glass.css)

  /**
   * Places the popover next to its trigger: below it when there is room,
   * otherwise above it. Always kept inside the viewport.
   */
  function positionPopper(wrapper, triggerBtn, alignRight = true) {
    if (!wrapper || !triggerBtn) return;
    const rect = triggerBtn.getBoundingClientRect();
    const popWidth = wrapper.offsetWidth;
    const popHeight = wrapper.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = alignRight ? rect.right - popWidth : rect.left;
    left = Math.min(Math.max(VIEWPORT_MARGIN, left), Math.max(VIEWPORT_MARGIN, vw - popWidth - VIEWPORT_MARGIN));

    const spaceBelow = vh - rect.bottom - POPPER_GAP - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - POPPER_GAP - VIEWPORT_MARGIN;
    const placeAbove = popHeight > spaceBelow && spaceAbove > spaceBelow;
    // When opening upwards, also clear any floating HUD sitting between the
    // trigger and the popover (section box / measure HUD above a bottom toolbar).
    let anchorTop = rect.top;
    if (placeAbove) {
      for (const hud of getVisibleHuds()) {
        const h = hud.getBoundingClientRect();
        const overlapsX = h.left < left + popWidth && h.right > left;
        if (overlapsX && h.bottom <= rect.top + 1) anchorTop = Math.min(anchorTop, h.top);
      }
    }
    let top = placeAbove ? anchorTop - POPPER_GAP - popHeight : rect.bottom + POPPER_GAP;
    top = Math.max(VIEWPORT_MARGIN, top);

    wrapper.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }

  const floatingHuds = ['v2SectionHud', 'v2MeasureHud']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function getVisibleHuds() {
    return floatingHuds.filter((hud) => !hud.classList.contains('hidden') && hud.offsetParent !== null);
  }

  /** Re-anchors open popovers (e.g. after the toolbar changed width or position). */
  function repositionOpenPoppers() {
    if (savedViewsPopper?.style.display === 'block') positionPopper(savedViewsPopper, btnSavedViews);
    if (helpPopper?.style.display === 'block') positionPopper(helpPopper, btnHelp);
    if (stdViewsPopper?.style.display === 'block') positionPopper(stdViewsPopper, btnStandardViews, false);
    Object.entries(toolMenus).forEach(([name, menu]) => {
      if (isToolMenuOpen(name)) positionPopper(menu.popper, menu.anchor, false);
    });
  }

  function closeAllPoppers() {
    setPopperOpen(savedViewsPopper, btnSavedViews, false);
    setPopperOpen(helpPopper, btnHelp, false);
    setPopperOpen(stdViewsPopper, btnStandardViews, false);
    Object.keys(toolMenus).forEach((name) => setToolMenuOpen(name, false));
  }

  function setPopperOpen(wrapper, triggerBtn, isOpen) {
    if (!wrapper) return;
    wrapper.style.display = isOpen ? 'block' : 'none';
    if (triggerBtn) {
      triggerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      triggerBtn.classList.toggle('bg-muted', isOpen);
      triggerBtn.classList.toggle('text-foreground', isOpen);
    }
    if (isOpen && triggerBtn) {
      positionPopper(wrapper, triggerBtn, true);
    }
  }

  setPopperOpen(savedViewsPopper, btnSavedViews, false);
  setPopperOpen(helpPopper, btnHelp, false);

  if (btnSavedViews && savedViewsPopper) {
    btnSavedViews.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = savedViewsPopper.style.display === 'none';
      setPopperOpen(helpPopper, btnHelp, false);
      setPopperOpen(savedViewsPopper, btnSavedViews, willOpen);
      renderSavedViewsList();
      // The list height changed after rendering: re-anchor (matters when placed above).
      repositionOpenPoppers();
      // Ready to type the name of the current view.
      if (willOpen) document.getElementById('v2SavedViewInput')?.focus();
    });
  }

  if (btnHelp && helpPopper) {
    btnHelp.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = helpPopper.style.display === 'none';
      setPopperOpen(savedViewsPopper, btnSavedViews, false);
      setPopperOpen(helpPopper, btnHelp, willOpen);
    });
  }

  const SAVED_VIEW_NAME_MAX = 50;

  function renderSavedViewsList() {
    if (!savedViewsPopper) return;
    const listContainer = document.getElementById('v2SavedViewsList');
    const input = document.getElementById('v2SavedViewInput');
    const saveBtn = document.getElementById('v2SavedViewSaveBtn');

    if (input && saveBtn && !input.dataset.bound) {
      input.dataset.bound = '1';
      input.addEventListener('input', () => {
        saveBtn.disabled = !input.value.trim();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && input.value.trim()) saveBtn.click();
      });
      saveBtn.addEventListener('click', () => {
        const name = input.value.trim().slice(0, SAVED_VIEW_NAME_MAX);
        if (!name) return;
        state.savedViews.unshift({
          name,
          theta: spherical.theta,
          phi: spherical.phi,
          radius: spherical.radius,
          target: [camTarget.x, camTarget.y, camTarget.z],
        });
        input.value = '';
        saveBtn.disabled = true;
        renderSavedViewsList();
        repositionOpenPoppers();
      });
    }

    if (!listContainer) return;
    listContainer.innerHTML = state.savedViews
      .map(
        (v, idx) => `
      <div class="v2-saved-view" data-view-idx="${idx}" role="button" tabindex="0" title="Go to view: ${escapeHtml(v.name)}">
        ${iconMarkup('camera', { className: 'ds-text-secondary' })}
        <span class="v2-saved-view-name">${escapeHtml(v.name)}</span>
        <button type="button" data-del-view="${idx}" title="Delete view" aria-label="Delete view ${escapeHtml(v.name)}" class="ds-icon-btn-s v2-saved-view-delete">
          ${iconMarkup('trash')}
        </button>
      </div>`
      )
      .join('');

    listContainer.querySelectorAll('[data-view-idx]').forEach((row) => {
      row.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === row) {
          e.preventDefault();
          row.click();
        }
      });
      row.addEventListener('click', (e) => {
        const delIdx = e.target.closest('[data-del-view]')?.getAttribute('data-del-view') ?? null;
        if (delIdx !== null) {
          e.stopPropagation();
          state.savedViews.splice(Number(delIdx), 1);
          renderSavedViewsList();
          repositionOpenPoppers();
          return;
        }
        const v = state.savedViews[Number(row.dataset.viewIdx)];
        if (v) {
          animateCameraTo(v.theta, v.phi, v.radius, v.target);
        }
      });
    });
  }

  // Standard views: vertical menu of cube icons (selected face in orange)
  const STANDARD_ANGLES = {
    front: { label: 'Front', theta: 0, phi: Math.PI / 2 },
    back: { label: 'Back', theta: Math.PI, phi: Math.PI / 2 },
    right: { label: 'Right', theta: Math.PI / 2, phi: Math.PI / 2 },
    left: { label: 'Left', theta: -Math.PI / 2, phi: Math.PI / 2 },
    top: { label: 'Top', theta: 0, phi: 0.08 },
    bottom: { label: 'Bottom', theta: 0, phi: Math.PI - 0.08 },
  };

  /** Shortest-way equivalent of an angle, so the camera never spins the long way round. */
  function nearestAngle(current, target) {
    const TAU = Math.PI * 2;
    const delta = ((((target - current) % TAU) + TAU * 1.5) % TAU) - Math.PI;
    return current + delta;
  }

  function goToView(theta, phi, radius, target) {
    animateCameraTo(nearestAngle(spherical.theta, theta), phi, radius, target);
  }

  /** 24px cube (front, right and top visible; hidden edges dashed) with one face in orange. */
  function cubeFaceIcon(face) {
    const FACE_POINTS = {
      front: '4,20 17,20 17,7 4,7',
      back: '9,15 22,15 22,2 9,2',
      right: '17,20 22,15 22,2 17,7',
      left: '4,20 9,15 9,2 4,7',
      top: '4,7 17,7 22,2 9,2',
      bottom: '4,20 17,20 22,15 9,15',
    };
    const hidden = face === 'back' || face === 'left' || face === 'bottom';
    return `<svg class="v2-std-view-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <polygon class="v2-std-view-face${hidden ? ' is-hidden' : ''}" points="${FACE_POINTS[face]}" stroke="none"/>
      <path d="M9 15H22M9 15V2M9 15L4 20" stroke-dasharray="1.5 2" opacity="0.55"/>
      <path d="M4 20H17V7H4Z M17 20L22 15V2L17 7 M4 7L9 2H22"/>
    </svg>`;
  }

  const stdViewsMenu = document.getElementById('v2StdViewsMenu');
  if (btnStandardViews && stdViewsPopper && stdViewsMenu) {
    stdViewsMenu.innerHTML = Object.entries(STANDARD_ANGLES)
      .map(
        ([key, cfg]) =>
          `<button type="button" role="menuitem" data-std-view="${key}" class="v2-std-view-btn" title="${cfg.label} view" aria-label="${cfg.label} view">${cubeFaceIcon(key)}</button>`
      )
      .join('');

    btnStandardViews.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = stdViewsPopper.style.display === 'none';
      setPopperOpen(savedViewsPopper, btnSavedViews, false);
      setPopperOpen(helpPopper, btnHelp, false);
      setPopperOpen(stdViewsPopper, btnStandardViews, willOpen);
      if (willOpen) positionPopper(stdViewsPopper, btnStandardViews, false);
    });

    stdViewsMenu.querySelectorAll('[data-std-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cfg = STANDARD_ANGLES[btn.dataset.stdView];
        if (cfg) goToView(cfg.theta, cfg.phi, 68, [1, 7.5, 0]);
        setPopperOpen(stdViewsPopper, btnStandardViews, false);
        btnStandardViews.focus();
      });
    });

    // Arrow keys move between the menu items.
    stdViewsMenu.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const items = [...stdViewsMenu.querySelectorAll('[role="menuitem"]')];
      const i = items.indexOf(document.activeElement);
      const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[next].focus();
    });
  }

  // ViewCube: click a face, edge or corner to look from that direction.
  if (viewCubeNav) {
    cubeCellsByKey.forEach((cells, key) => {
      const dir = new THREE.Vector3(...key.split(',').map(Number)).normalize();
      const isVertical = Math.abs(dir.y) > 0.999;
      const theta = isVertical ? 0 : Math.atan2(dir.x, dir.z);
      const phi = Math.acos(dir.y);
      cells.forEach((cell) => {
        cell.addEventListener('click', (e) => {
          e.stopPropagation();
          goToView(theta, phi);
        });
        // Highlight the same edge / corner on every face where it appears.
        cell.addEventListener('pointerenter', () => cells.forEach((c) => c.classList.add('is-hover')));
        cell.addEventListener('pointerleave', () => cells.forEach((c) => c.classList.remove('is-hover')));
      });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllPoppers();
  });

  // Close on click outside the popover and its trigger.
  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    [
      [savedViewsPopper, btnSavedViews],
      [helpPopper, btnHelp],
      [stdViewsPopper, btnStandardViews],
    ].forEach(([popper, trigger]) => {
      if (!popper || popper.style.display !== 'block') return;
      if (popper.contains(target) || trigger?.contains(target)) return;
      setPopperOpen(popper, trigger, false);
    });
    Object.entries(toolMenus).forEach(([name, menu]) => {
      if (!isToolMenuOpen(name)) return;
      if (menu.popper.contains(target) || menu.anchor?.parentElement?.contains(target)) return;
      setToolMenuOpen(name, false);
    });
  });

  window.addEventListener('resize', repositionOpenPoppers);
  // Showing or hiding a floating HUD changes where upward popovers must sit.
  const hudObserver = new MutationObserver(repositionOpenPoppers);
  floatingHuds.forEach((hud) => hudObserver.observe(hud, { attributes: true, attributeFilter: ['class'] }));

  // ---------------------------------------------------------------------------
  // 8. Top 3D Toolbar Buttons
  // ---------------------------------------------------------------------------
  const toolBtn = (name) => document.querySelector(`[data-tool="${name}"]`);
  const btnHome = toolBtn('home');
  const btnSelect = toolBtn('select');
  const btnMeasure = toolBtn('measure');
  const btnSection = toolBtn('section');
  const btnOrtho = toolBtn('ortho');

  const measureHud = document.getElementById('v2MeasureHud');
  const measureStatus = document.getElementById('v2MeasureStatus');
  const sectionHud = document.getElementById('v2SectionHud');
  const sectionStatus = document.getElementById('v2SectionStatus');

  function setToolbarBtnActive(btn, active) {
    if (!btn) return;
    btn.classList.toggle('bg-primary', active);
    btn.classList.toggle('text-primary-foreground', active);
    btn.classList.toggle('text-muted-foreground', !active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  }

  // ---- Measure & section tools (viewer-tools.js) ---------------------------
  measureTool = createMeasureTool({
    canvas,
    pick: pickModel,
    toScreen: projectTo2D,
    onChange: syncToolUi,
  });

  sectionTool = createSectionTool({
    scene,
    canvas,
    modelRoot: bimRoot,
    clipPlanes,
    materials: () => [edgeMat, ...selectableMeshes.map((m) => m.material)],
    getCamera: () => activeCamera,
    pick: pickModel,
    onChange: syncToolUi,
  });

  /** Toolbar states, menu selections, disabled actions and HUD hints. */
  function syncToolUi() {
    if (!measureTool || !sectionTool) return;
    // Select group (Select / Orbit / Pan) is the tool when not measuring or editing the section.
    const selectGroupActive = !measureTool.active && !sectionTool.editing;
    setToolbarBtnActive(btnSelect, selectGroupActive);
    setToolbarBtnActive(btnMeasure, measureTool.active);
    setToolbarBtnActive(btnSection, sectionTool.editing); // pressed while editing; the cut itself may stay
    modelStage?.classList.toggle('mode-measure', measureTool.active || sectionTool.wantsClick());
    modelStage?.classList.toggle('mode-pan', state.navMode === 'pan');
    modelStage?.classList.toggle('mode-zoom', zoomToolOn());
    if (!zoomToolOn()) setZoomOutHeld(false);
    zoomHud?.classList.toggle('hidden', !zoomToolOn());

    document.querySelectorAll('[data-nav-mode]').forEach((item) => {
      item.setAttribute('aria-checked', String(item.dataset.navMode === state.navMode));
    });

    document.querySelectorAll('[data-measure-mode]').forEach((item) => {
      item.setAttribute('aria-checked', String(item.dataset.measureMode === measureTool.mode));
    });
    document.querySelectorAll('[data-section-mode]').forEach((item) => {
      item.setAttribute('aria-checked', String(item.dataset.sectionMode === sectionTool.mode));
    });
    const setDisabled = (selector, disabled) => {
      const el = document.querySelector(selector);
      if (el) el.disabled = disabled;
    };
    setDisabled('[data-measure-action="undo"]', !measureTool.canUndo());
    setDisabled('[data-measure-action="clear"]', !measureTool.canUndo());
    setDisabled('[data-section-action="flip"]', !sectionTool.canFlip());
    setDisabled('[data-section-action="reset-rotation"]', !sectionTool.canResetRotation());

    measureHud?.classList.toggle('hidden', !measureTool.active);
    if (measureStatus) measureStatus.textContent = measureTool.status();
    sectionHud?.classList.toggle('hidden', !sectionTool.editing);
    if (sectionStatus) sectionStatus.textContent = sectionTool.status();
  }

  function openMeasureTool() {
    sectionTool.setEditing(false); // the section stays, only its handles hide
    measureTool.setActive(true);
  }

  function closeMeasureTool() {
    measureTool.setActive(false);
    setToolMenuOpen('measure', false);
  }

  /** Section on (or back to editing it): the measure tool hands over. */
  function editSectionTool() {
    if (measureTool.active) closeMeasureTool();
    if (sectionTool.enabled) sectionTool.setEditing(true);
    else sectionTool.setEnabled(true);
  }

  /**
   * Section button off: the handles hide but the cut stays as it is; turning
   * Section on again edits the same cut.
   */
  function closeSectionTool() {
    sectionTool.setEditing(false);
    setToolMenuOpen('section', false);
  }

  /**
   * Section menu › Exit (×): removes the cut, whatever made it (resize box,
   * rotate box or section plane). Home view's double-click does the same and
   * also resets the camera and the layers.
   */
  function removeSectionCut() {
    if (sectionTool.enabled) sectionTool.setEnabled(false);
    setToolMenuOpen('section', false);
  }

  if (btnHome) {
    // Home view: a click only brings the camera back (layers keep their
    // transparency, hiding, isolation, colours and the section cut). A
    // double-click resets the whole model: every layer visible and opaque,
    // no isolation, no Colorize colours, no section cut.
    btnHome.addEventListener('click', () => {
      animateCameraTo(0.58, 1.12, HOME_RADIUS, [1, 8.0, 0]);
    });
    btnHome.addEventListener('dblclick', () => {
      resetModelDisplay();
      removeSectionCut();
    });
  }

  /**
   * Select group: Select (click to inspect, drag to orbit the camera),
   * Zoom (click zooms in, Space + click out, drag up / down zooms; shows the
   * zoom level) or Pan (drag moves the view).
   * Choosing one makes the group the active tool: measuring ends and the
   * section handles hide (the section itself stays).
   */
  function setNavMode(mode) {
    if (measureTool.active) closeMeasureTool();
    sectionTool.setEditing(false);
    state.navMode = mode;
    syncToolUi();
  }

  // The arrow is the main button: it always goes back to Select.
  btnSelect?.addEventListener('click', () => {
    setNavMode('select');
    closeAllPoppers();
  });


  // Measure: the button toggles the tool; turning it on also opens its options.
  btnMeasure?.addEventListener('click', () => {
    if (measureTool.active) {
      closeMeasureTool();
    } else {
      openMeasureTool();
      setToolMenuOpen('measure', true);
    }
  });

  // Section: on → edit; on but not editing (measuring) → edit again; editing → off.
  btnSection?.addEventListener('click', () => {
    if (sectionTool.enabled && sectionTool.editing) {
      closeSectionTool();
    } else {
      editSectionTool();
      setToolMenuOpen('section', true);
    }
  });

  // Chevrons: open the options (and switch to that tool).
  toolMenus.select.chevron?.addEventListener('click', () => {
    if (isToolMenuOpen('select')) return setToolMenuOpen('select', false);
    setNavMode(state.navMode);
    setToolMenuOpen('select', true);
  });
  toolMenus.measure.chevron?.addEventListener('click', () => {
    if (isToolMenuOpen('measure')) return setToolMenuOpen('measure', false);
    if (!measureTool.active) openMeasureTool();
    setToolMenuOpen('measure', true);
  });
  toolMenus.section.chevron?.addEventListener('click', () => {
    if (isToolMenuOpen('section')) return setToolMenuOpen('section', false);
    if (!sectionTool.editing) editSectionTool();
    setToolMenuOpen('section', true);
  });

  toolMenus.select.popper?.addEventListener('click', (e) => {
    const item = e.target.closest('button');
    if (!item || item.disabled) return;
    if (item.dataset.navMode) setNavMode(item.dataset.navMode);
  });

  toolMenus.measure.popper?.addEventListener('click', (e) => {
    const item = e.target.closest('button');
    if (!item || item.disabled) return;
    if (item.dataset.measureMode) measureTool.setMode(item.dataset.measureMode);
    const action = item.dataset.measureAction;
    if (action === 'undo') measureTool.undo();
    if (action === 'clear') measureTool.clear();
    if (action === 'exit') closeMeasureTool();
  });

  toolMenus.section.popper?.addEventListener('click', (e) => {
    const item = e.target.closest('button');
    if (!item || item.disabled) return;
    if (item.dataset.sectionMode) sectionTool.setMode(item.dataset.sectionMode);
    const action = item.dataset.sectionAction;
    if (action === 'flip') sectionTool.flip();
    if (action === 'reset-rotation') sectionTool.resetRotation();
    if (action === 'exit') removeSectionCut();
  });

  // Menus: arrow keys move between enabled items (rows and lists alike).
  Object.values(toolMenus).forEach(({ popper }) => {
    popper?.addEventListener('keydown', (e) => {
      const forward = e.key === 'ArrowDown' || e.key === 'ArrowRight';
      if (!forward && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const items = [...popper.querySelectorAll('[role^="menuitem"]:not(:disabled)')];
      const i = items.indexOf(document.activeElement);
      const next = forward ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[next]?.focus();
    });
  });

  // Esc ends a polyline that is being drawn (menus close in the handler above).
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') measureTool.finishPending();
  });

  syncToolUi();

  if (btnOrtho) {
    btnOrtho.addEventListener('click', () => {
      state.orthoMode = !state.orthoMode;
      activeCamera = state.orthoMode ? orthoCam : perspCam;
      syncCameraFromSpherical();
      setToolbarBtnActive(btnOrtho, state.orthoMode);
      btnOrtho.title = state.orthoMode
        ? 'Orthographic – switch to perspective'
        : 'Perspective – switch to orthographic';
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Right panel tabs (Object, Filter, BCF) & object inspector
  // ---------------------------------------------------------------------------
  const rightAside = document.getElementById('v2InspectorPanel');
  const tabObjectPanel = document.getElementById('v2TabObject');
  const tabFilterPanel = document.getElementById('v2TabFilter');
  const tabBcfPanel = document.getElementById('v2TabBcf');
  const btnTabObject = document.getElementById('v2TabBtnObject');
  const btnTabFilter = document.getElementById('v2TabBtnFilter');
  const btnTabBcf = document.getElementById('v2TabBtnBcf');
  const btnCollapseRight = document.getElementById('v2CollapseRightPanelBtn');
  const btnOpenRight = document.getElementById('v2OpenRightPanelBtn');

  function switchRightTab(tabName) {
    state.activeTab = tabName;
    document.body.dataset.activeTab = tabName;
    const tabs = [
      { key: 'object', btn: btnTabObject, panel: tabObjectPanel },
      { key: 'filter', btn: btnTabFilter, panel: tabFilterPanel },
      { key: 'bcf', btn: btnTabBcf, panel: tabBcfPanel },
    ];
    tabs.forEach(({ key, btn, panel }) => {
      const active = key === tabName;
      if (btn) {
        btn.classList.toggle('bg-primary', active);
        btn.classList.toggle('text-primary-foreground', active);
        btn.classList.toggle('text-muted-foreground', !active);
        btn.classList.toggle('hover:bg-muted', !active);
        btn.classList.toggle('hover:text-foreground', !active);
      }
      if (panel) {
        panel.classList.toggle('hidden', !active);
        panel.classList.toggle('flex', active && key !== 'object');
      }
    });
  }

  if (btnTabObject) btnTabObject.addEventListener('click', () => switchRightTab('object'));
  if (btnTabFilter) btnTabFilter.addEventListener('click', () => switchRightTab('filter'));
  if (btnTabBcf) btnTabBcf.addEventListener('click', () => switchRightTab('bcf'));

  /** Toolbar › Hide panels shows as pressed while the panels are hidden. */
  function syncPanelsButton() {
    const btn = document.querySelector('[data-tool="panels"]');
    if (!btn) return;
    const hidden = state.uiHidden;
    btn.classList.toggle('bg-primary', hidden);
    btn.classList.toggle('text-primary-foreground', hidden);
    btn.setAttribute('aria-pressed', String(hidden));
    const label = hidden ? 'Show panels' : 'Hide panels';
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }

  function updateRightPanelState(isCollapsed) {
    state.rightCollapsed = isCollapsed;
    syncPanelsButton();
    if (rightAside) {
      if (isCollapsed) {
        rightAside.classList.add('hidden');
        rightAside.style.display = 'none';
      } else {
        rightAside.classList.remove('hidden');
        rightAside.style.display = '';
      }
    }
    if (btnOpenRight) {
      if (isCollapsed) {
        btnOpenRight.classList.remove('hidden');
        btnOpenRight.style.display = 'inline-flex';
      } else {
        btnOpenRight.classList.add('hidden');
        btnOpenRight.style.display = 'none';
      }
    }
  }

  if (btnCollapseRight && rightAside && btnOpenRight) {
    btnCollapseRight.addEventListener('click', () => updateRightPanelState(true));
    btnOpenRight.addEventListener('click', () => updateRightPanelState(false));
  }
  updateRightPanelState(false);

  const objectEmpty = document.getElementById('v2ObjectEmpty');
  const objectDetail = document.getElementById('v2ObjectDetail');

  function clearObjectInspector() {
    if (objectDetail && objectEmpty) {
      objectDetail.classList.add('hidden');
      objectEmpty.classList.remove('hidden');
    }
  }

  /**
   * Selects an element: model, Object tab and its storey in the tree.
   * `reveal`: 'auto' shows its issues (one opens, several as a BCF list) or,
   * without issues, the Object tab; 'object' the Object tab; 'none' leaves
   * the right panel as it is (an issue that is being opened).
   */
  function selectMeshInInspector(mesh, { reveal = 'auto' } = {}) {
    state.selectedMesh = mesh;
    state.storeySelection = null;
    updateMaterialsForState();
    markStructureRow(mesh.userData.storey);
    const ud = mesh.userData;
    const preset = SAMPLE_OBJECTS[ud.id];

    const info = preset || {
      ifcClass: ud.ifcClass,
      name: ud.name,
      globalId: ud.globalId,
      tag: ud.tag,
      model: ud.model,
      storey: ud.storey,
      elevation: ud.elevation,
      material: ud.material,
      psetName: `Pset_${ud.ifcClass.replace('Ifc', '').replace('StandardCase', '')}Common`,
      pset: {
        Reference: ud.tag,
        LoadBearing: ud.ifcClass.includes('Slab') || ud.ifcClass.includes('Column') ? 'Yes' : 'No',
        IsExternal: 'Yes',
        FireRating: 'REI 90',
      },
      quantities: {
        Length: `${ud.dims?.w || '6.00'} m`,
        Height: `${ud.dims?.h || '3.00'} m`,
        Depth: `${ud.dims?.d || '0.30'} m`,
      },
    };

    if (objectEmpty && objectDetail) {
      objectEmpty.classList.add('hidden');
      objectDetail.classList.remove('hidden');

      const psetRows = Object.entries(info.pset)
        .map(
          ([k, v]) => `
        <div class="flex items-center justify-between border-b border-border/60 py-2 last:border-0">
          <span class="text-muted-foreground">${k}</span>
          <span class="font-medium text-foreground text-right">${v}</span>
        </div>`
        )
        .join('');

      const qtyRows = Object.entries(info.quantities)
        .map(
          ([k, v]) => `
        <div class="flex items-center justify-between border-b border-border/60 py-2 last:border-0">
          <span class="text-muted-foreground">${k}</span>
          <span class="tabular-nums font-medium text-foreground">${v}</span>
        </div>`
        )
        .join('');

      objectDetail.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="rounded bg-primary/10 px-2 py-1 tabular-nums text-[10px] font-semibold text-primary">${info.ifcClass}</span>
          <button type="button" id="v2ObjectClearBtn" class="text-[10px] text-muted-foreground hover:text-foreground">Clear selection ×</button>
        </div>
        <div>
          <div class="text-[13px] font-semibold text-heading leading-snug">${info.name}</div>
          <div class="mt-1 tabular-nums text-[10px] text-muted-foreground">GlobalId: ${info.globalId}</div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" id="v2ObjFocusBtn" class="flex h-8 items-center justify-center rounded-md border border-border bg-background text-[10px] font-medium hover:border-primary hover:text-primary">Focus</button>
          <button type="button" id="v2ObjBcfBtn" class="flex h-8 items-center justify-center rounded-md bg-primary text-[10px] font-semibold text-primary-foreground hover:bg-primary/90">BCF issue</button>
        </div>
        <section class="rounded-md border border-border bg-background p-3 space-y-1">
          <div class="text-[10px] font-semibold text-primary mb-1">Base data &amp; location</div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Element no. (tag)</span><span class="tabular-nums font-medium">${info.tag}</span></div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Discipline model</span><span class="font-medium">${info.model}</span></div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Storey</span><span class="font-medium">${info.storey}</span></div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Elevation</span><span class="tabular-nums">${info.elevation}</span></div>
          <div class="flex items-center justify-between py-1"><span class="text-muted-foreground">Material</span><span class="font-medium text-right max-w-[11rem]">${info.material}</span></div>
        </section>
        <section class="rounded-md border border-border bg-background p-3 space-y-1">
          <div class="text-[10px] font-semibold text-primary mb-1">${info.psetName}</div>
          ${psetRows}
        </section>
        <section class="rounded-md border border-border bg-background p-3 space-y-1">
          <div class="text-[10px] font-semibold text-primary mb-1">BaseQuantities</div>
          ${qtyRows}
        </section>
      `;

      document.getElementById('v2ObjectClearBtn')?.addEventListener('click', clearSelection);

      document.getElementById('v2ObjFocusBtn')?.addEventListener('click', () => {
        const worldPos = new THREE.Vector3();
        mesh.getWorldPosition(worldPos);
        animateCameraTo(spherical.theta, spherical.phi, 36, [worldPos.x, worldPos.y, worldPos.z]);
      });

      // Reports a new issue linked to this element.
      document.getElementById('v2ObjBcfBtn')?.addEventListener('click', () => {
        startNewBcfIssue({ elementId: mesh.userData.id });
      });
    }

    if (reveal === 'object') switchRightTab('object');
    if (reveal !== 'auto') return;
    const issueCount = showSelectionIssues({
      kind: 'element',
      label: preset?.name || ud.name,
      elementId: ud.id,
      match: (iss) => iss.links.some((link) => link.elementId === ud.id),
    });
    if (issueCount === 0) switchRightTab('object');
  }

  function selectObjectById(objId, opts) {
    const found = selectableMeshes.find((m) => m.userData.id === objId);
    if (found) selectMeshInInspector(found, opts);
  }

  // ---- Linked selection: model ↔ Structure tree ↔ BCF issues -----------------
  // An element (model, Filter results) or a storey (Structure tree) is marked
  // in the model and in the tree, and its issues show on the right: one opens,
  // several show as the BCF list filtered to them; without issues the Object
  // tab shows the element, or a summary of the storey. Opening an issue (list,
  // pin) selects its element and storey too (§11).
  const structureTreeRows = [...document.querySelectorAll('#v2StructurePanel .ds-tree-row')];
  const treeRowLabel = (row) => row.querySelector('span[title]')?.getAttribute('title') || '';

  /** Marks the tree row with this label ('' or null: none) and scrolls it into view. */
  function markStructureRow(label) {
    structureTreeRows.forEach((row) => {
      const on = !!label && treeRowLabel(row) === label;
      row.classList.toggle('bg-primary/10', on);
      if (on) {
        row.setAttribute('aria-current', 'true');
        row.scrollIntoView({ block: 'nearest' });
      } else {
        row.removeAttribute('aria-current');
      }
    });
  }

  /** Storeys an issue belongs to: those of its linked elements. */
  function issueStoreys(iss) {
    const ids = new Set(iss.links.map((link) => link.elementId).filter(Boolean));
    return new Set(selectableMeshes.filter((m) => ids.has(m.userData.id)).map((m) => m.userData.storey));
  }

  /** Structure tree › a storey: all its elements are selected; its issues or a summary show on the right. */
  function selectStorey(label) {
    const def = STOREY_DEFS.find((d) => d.label === label);
    state.selectedMesh = null;
    state.storeySelection = new Set(selectableMeshes.filter((m) => m.userData.storey === label));
    updateMaterialsForState();
    markStructureRow(label);
    const name = def?.key || label.replace('IfcBuildingStorey/', '');
    const selection = { kind: 'storey', label: name, match: (iss) => issueStoreys(iss).has(label) };
    const issueCount = showSelectionIssues(selection);
    renderStoreySummary(def, name, BCF_ISSUES.filter(selection.match).length, selection);
    if (issueCount === 0) switchRightTab('object');
  }

  /** Object tab for a selected storey: name, elevation, elements, issues. */
  function renderStoreySummary(def, name, issueCount, selection) {
    if (!objectDetail || !objectEmpty) return;
    objectEmpty.classList.add('hidden');
    objectDetail.classList.remove('hidden');
    const row = (label, value) => `
        <div class="flex items-center justify-between border-b border-border/60 py-2 last:border-0">
          <span class="text-muted-foreground">${label}</span>
          <span class="font-medium text-foreground text-right">${value}</span>
        </div>`;
    objectDetail.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="rounded bg-primary/10 px-2 py-1 tabular-nums text-[10px] font-semibold text-primary">IfcBuildingStorey</span>
        <button type="button" data-role="clear-selection" class="text-[10px] text-muted-foreground hover:text-foreground">Clear selection ×</button>
      </div>
      <div>
        <div class="text-[13px] font-semibold text-heading leading-snug">${escapeHtml(name)}</div>
        <div class="mt-1 text-[10px] text-muted-foreground">Architecture · storey selected in the Structure tree</div>
      </div>
      <section class="rounded-md border border-border bg-background p-3 space-y-1">
        <div class="text-[10px] font-semibold text-primary mb-1">Storey</div>
        ${row('Elevation', `<span class="tabular-nums">${escapeHtml(def?.elev || '—')}</span>`)}
        ${row('Elements', `<span class="tabular-nums">${def?.elements?.toLocaleString('en-US') ?? '—'}</span>`)}
        ${row('Discipline model', 'Architecture')}
        ${row(
          'Issues',
          issueCount
            ? `<button type="button" data-role="show-issues" class="font-semibold text-primary hover:underline tabular-nums">${issueCount} · Show in BCF</button>`
            : 'No issues'
        )}
      </section>`;
    objectDetail.querySelector('[data-role="clear-selection"]').addEventListener('click', clearSelection);
    objectDetail.querySelector('[data-role="show-issues"]')?.addEventListener('click', () => showSelectionIssues(selection));
  }

  /** Nothing selected: model, tree, Object tab and the BCF selection filter are cleared. */
  function clearSelection() {
    state.selectedMesh = null;
    state.storeySelection = null;
    updateMaterialsForState();
    clearObjectInspector();
    markStructureRow(null);
    clearSelectionIssues();
  }


  // ---------------------------------------------------------------------------  // ---------------------------------------------------------------------------
  // 10. Filter tab (search groups highlight matching meshes in 3D)
  // ---------------------------------------------------------------------------
  if (tabFilterPanel) {
    const searchSelectBtn = document.getElementById('v2FilterSearchBtn');
    const countBadge = document.getElementById('v2FilterMatchCount');
    const addSelectBtn = document.getElementById('v2FilterAddSelectionBtn');
    const remSelectBtn = document.getElementById('v2FilterRemoveSelectionBtn');
    const addGroupBtn = document.getElementById('v2FilterAddGroupBtn');
    const saveNameInput = document.getElementById('v2FilterSaveName');
    const saveFilterBtn = document.getElementById('v2FilterSaveBtn');
    const savedFiltersBox = document.getElementById('v2SavedFiltersBox');
    const selectionCount = document.getElementById('v2SelectionCount');
    const selectionResults = document.getElementById('v2SelectionResults');

    /** The first filter row (operator + value) drives the demo search. */
    const getValueInput = () => tabFilterPanel.querySelector('[data-role="filter-value"]');
    const getOperatorSelect = () => tabFilterPanel.querySelector('[data-role="filter-operator"]');

    /**
     * Builds the IFC class predicate for the current operator and value.
     * Returns null when no value is entered.
     */
    function getClassFilter() {
      const value = (getValueInput()?.value || '').trim().toLowerCase();
      if (!value) return null;
      const operator = getOperatorSelect()?.value || 'contains';
      return (ifcClass) => {
        const cls = String(ifcClass || '').toLowerCase();
        if (operator === 'equals') return cls === value;
        if (operator === 'notEquals') return cls !== value;
        return cls.includes(value);
      };
    }

    /** Mock project-wide count: sum of all IFC classes that match the filter. */
    function getCurrentMatchCount() {
      const classFilter = getClassFilter();
      if (!classFilter) return 0;
      return Object.entries(IFC_CLASS_COUNTS)
        .filter(([cls]) => classFilter(cls))
        .reduce((sum, [, n]) => sum + n, 0);
    }

    function updateFilterMatchBadge() {
      if (countBadge) countBadge.textContent = String(getCurrentMatchCount());
    }

    tabFilterPanel.addEventListener('input', (e) => {
      if (e.target.matches('[data-role="filter-value"]')) updateFilterMatchBadge();
    });
    tabFilterPanel.addEventListener('change', (e) => {
      if (e.target.matches('[data-role="filter-operator"]')) updateFilterMatchBadge();
    });

    function renderSelectionResults(count, label, classFilter = null) {
      if (selectionCount) selectionCount.textContent = `${count} selected`;
      if (!selectionResults) return;

      if (count === 0) {
        updateMaterialsForState(null);
        selectionResults.className =
          'rounded-lg border border-dashed ds-border-default ds-bg-subtle p-4 text-center text-[12px] ds-text-secondary';
        selectionResults.textContent = label
          ? 'No elements match this filter.'
          : 'No elements selected yet. Start a search.';
        return;
      }

      const clsName = label;
      updateMaterialsForState(classFilter);

      const matchingMeshes = classFilter
        ? selectableMeshes.filter((m) => classFilter(m.userData.ifcClass)).slice(0, 5)
        : [];

      selectionResults.className = 'space-y-2';
      selectionResults.innerHTML = `
        <div class="rounded-md border border-border bg-background p-2 space-y-1">
          <div class="flex items-center justify-between text-[11px] font-semibold text-foreground">
            <span>${clsName}</span>
            <span class="rounded-full bg-primary/10 px-2 py-1 tabular-nums text-[10px] text-primary">${count} elements</span>
          </div>
          <div class="space-y-1 pt-1" data-role="matched-list"></div>
        </div>
      `;

      const listEl = selectionResults.querySelector('[data-role="matched-list"]');
      if (!matchingMeshes.length) {
        const note = document.createElement('p');
        note.className = 'px-2 py-1 text-[11px] text-muted-foreground';
        note.textContent = 'No matching elements in the loaded demo model.';
        listEl.appendChild(note);
      }
      matchingMeshes.forEach((m) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className =
          'flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] hover:bg-muted';
        b.innerHTML = `<span class="truncate">${m.userData.name}</span><span class="text-[10px] text-primary shrink-0 ml-1">Focus in 3D ›</span>`;
        b.addEventListener('click', () => selectMeshInInspector(m));
        listEl.appendChild(b);
      });
    }

    searchSelectBtn?.addEventListener('click', () => {
      const valInput = getValueInput();
      // Demo shortcut: an empty search runs a sample query for windows.
      if (valInput && !valInput.value.trim()) {
        valInput.value = 'IfcWindow';
        updateFilterMatchBadge();
      }
      const operator = getOperatorSelect()?.value || 'contains';
      const opLabel = { contains: 'contains', equals: 'equals', notEquals: 'is not' }[operator] || operator;
      const label = `Class ${opLabel} "${valInput ? valInput.value.trim() : ''}"`;
      renderSelectionResults(getCurrentMatchCount(), label, getClassFilter());
    });

    addSelectBtn?.addEventListener('click', () => searchSelectBtn?.click());
    remSelectBtn?.addEventListener('click', () => renderSelectionResults(0, ''));

    // Filter rows & groups (event delegation so cloned groups keep working)
    let groupCounter = tabFilterPanel.querySelectorAll('.v2-filter-group').length;

    tabFilterPanel.addEventListener('click', (e) => {
      const action = e.target.closest('[data-role]')?.dataset.role;
      const group = e.target.closest('.v2-filter-group');

      if (action === 'add-filter-row' && group) {
        const rows = group.querySelector('.v2-filter-rows');
        const clone = rows.firstElementChild.cloneNode(true);
        clone.querySelector('[data-role="filter-value"]').value = '';
        rows.appendChild(clone);
      }

      if (action === 'remove-filter' && group) {
        const rows = group.querySelector('.v2-filter-rows');
        if (rows.children.length > 1) e.target.closest('.v2-filter-row').remove();
        updateFilterMatchBadge();
      }

      if (action === 'remove-group' && group) {
        if (tabFilterPanel.querySelectorAll('.v2-filter-group').length > 1) group.remove();
        updateFilterMatchBadge();
      }
    });

    addGroupBtn?.addEventListener('click', () => {
      const firstGroup = tabFilterPanel.querySelector('.v2-filter-group');
      if (!firstGroup) return;
      groupCounter += 1;
      const clone = firstGroup.cloneNode(true);
      const rows = clone.querySelector('.v2-filter-rows');
      while (rows.children.length > 1) rows.lastElementChild.remove();
      clone.querySelector('[data-role="filter-value"]').value = '';
      const nameInput = clone.querySelector('[data-role="group-name"]');
      nameInput.value = '';
      nameInput.placeholder = `Group ${groupCounter}`;
      addGroupBtn.parentElement.insertBefore(clone, addGroupBtn);
    });

    // Saved filters
    if (saveNameInput && saveFilterBtn && savedFiltersBox) {
      saveNameInput.addEventListener('input', () => {
        saveFilterBtn.disabled = !saveNameInput.value.trim();
      });
      saveFilterBtn.addEventListener('click', () => {
        const name = saveNameInput.value.trim();
        if (!name) return;
        const cls = getValueInput()?.value.trim() || 'IfcWindow';
        const op = getOperatorSelect()?.value || 'contains';
        state.savedFilters.push({ name, cls, op });
        saveNameInput.value = '';
        saveFilterBtn.disabled = true;

        const body = savedFiltersBox.lastElementChild;
        body.className = 'flex flex-wrap gap-1 pt-1';
        body.innerHTML = state.savedFilters
          .map(
            (sf, i) => `
            <button type="button" data-sf-idx="${i}" class="inline-flex items-center gap-1 rounded bg-card border border-border px-2 py-1 text-[10px] font-medium text-foreground hover:border-primary hover:text-primary">
              <span>${sf.name}</span>
              <span class="text-muted-foreground">(${sf.cls})</span>
            </button>`
          )
          .join('');
        body.querySelectorAll('[data-sf-idx]').forEach((chip) => {
          chip.addEventListener('click', () => {
            const sf = state.savedFilters[Number(chip.dataset.sfIdx)];
            const valInput = getValueInput();
            if (sf && valInput) {
              valInput.value = sf.cls;
              const opSelect = getOperatorSelect();
              if (opSelect && sf.op) opSelect.value = sf.op;
              updateFilterMatchBadge();
              searchSelectBtn?.click();
            }
          });
        });
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 11. BCF tab: Issues in model (pins), search, New issue, filters, issue list
  //     and issue detail
  // ---------------------------------------------------------------------------
  if (tabBcfPanel) {
    const bcfHeader = document.getElementById('v2BcfHeader');
    const bcfListContainer = document.getElementById('v2BcfList');
    const bcfSearchInput = document.getElementById('v2BcfSearch');
    const bcfFilterBtn = document.getElementById('v2BcfFilterBtn');
    const bcfNewIssueBtn = document.getElementById('v2BcfNewIssueBtn');
    const bcfCountBadge = document.getElementById('v2BcfCount');
    const bcfPinsSwitch = document.getElementById('v2BcfPinsSwitch');
    const bcfPinsNote = document.getElementById('v2BcfPinsNote');

    const bcfBody = document.getElementById('v2BcfBody');
    const bcfFilters = document.getElementById('v2BcfFilters');

    const STATUS_BADGE_CLASS = {
      open: 'ds-badge-open',
      'in-progress': 'ds-badge-progress',
      closed: 'ds-badge-closed',
    };
    const statusLabel = (status) => BCF_STATUSES[status] || 'No status';
    const statusBadgeClass = (status) => STATUS_BADGE_CLASS[status] || 'ds-badge-neutral';

    const bcfDetailView = document.createElement('div');
    bcfDetailView.className = 'v2-issue-detail hidden';
    tabBcfPanel.appendChild(bcfDetailView);

    // ---- Issues in model: pins on / off, issues without a viewpoint ----------
    function renderPinsNote() {
      const withoutView = BCF_ISSUES.filter((iss) => !iss.viewpoints.length).length;
      bcfPinsNote.hidden = !state.bcfPinsVisible || !withoutView;
      bcfPinsNote.textContent = `${withoutView} of ${BCF_ISSUES.length} issues without viewpoint – not visible in the model.`;
    }
    bcfPinsSwitch.addEventListener('click', () => {
      state.bcfPinsVisible = !state.bcfPinsVisible;
      bcfPinsSwitch.setAttribute('aria-checked', String(state.bcfPinsVisible));
      renderPinsNote();
    });

    // ---- Filters (Filter button) -------------------------------------------
    // Status, Priority and Labels are chips (several at once = any of them);
    // Type, Assigned to and Phase are selects; Due date is a from / to range.
    // Groups combine: an issue must match every group that is set.
    const f = state.bcfFilters;
    const CHIP_OPTIONS = {
      status: Object.entries(BCF_STATUSES).map(([value, label]) => ({ value, label })),
      priority: [...BCF_PRIORITIES].reverse().map((v) => ({ value: v, label: v })), // highest first
      labels: BCF_LABELS.map((v) => ({ value: v, label: v })),
    };
    const SELECT_OPTIONS = { type: BCF_TYPES, phase: BCF_PHASES };
    const assigneeSelect = bcfFilters.querySelector('[data-bcf-select="assignee"]');

    bcfFilters.querySelectorAll('[data-bcf-chips]').forEach((row) => {
      const group = row.dataset.bcfChips;
      row.innerHTML = CHIP_OPTIONS[group]
        .map((o) => `<button type="button" class="v2-chip" data-value="${escapeHtml(o.value)}" aria-pressed="false">${escapeHtml(o.label)}</button>`)
        .join('');
      row.addEventListener('click', (e) => {
        const chip = e.target.closest('.v2-chip');
        if (!chip) return;
        const set = f[group];
        if (set.has(chip.dataset.value)) set.delete(chip.dataset.value);
        else set.add(chip.dataset.value);
        applyBcfFilters();
      });
    });
    bcfFilters.querySelectorAll('[data-bcf-select]').forEach((select) => {
      const key = select.dataset.bcfSelect;
      if (SELECT_OPTIONS[key]) {
        select.insertAdjacentHTML('beforeend', SELECT_OPTIONS[key].map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join(''));
      }
      select.addEventListener('change', () => {
        f[key] = select.value;
        applyBcfFilters();
      });
    });
    bcfFilters.querySelectorAll('[data-bcf-date]').forEach((input) => {
      input.addEventListener('change', () => {
        f[input.dataset.bcfDate] = input.value;
        applyBcfFilters();
      });
    });

    /** Assigned to lists the people the issues are assigned to (it changes as issues are saved or deleted). */
    function fillAssigneeOptions() {
      const people = [...new Set(BCF_ISSUES.map((iss) => iss.assignee).filter(Boolean))]
        .map((id) => ({ value: id, label: userById(id)?.name || id }))
        .sort((a, b) => a.label.localeCompare(b.label));
      if (!people.some((p) => p.value === f.assignee)) f.assignee = '';
      assigneeSelect.innerHTML = `<option value="">All</option>${people
        .map((p) => `<option value="${escapeHtml(p.value)}">${escapeHtml(p.label)}</option>`)
        .join('')}`;
    }

    function matchesBcfFilters(iss) {
      const anyOf = (set, value) => !set.size || set.has(value);
      return (
        anyOf(f.status, iss.status) &&
        anyOf(f.priority, iss.priority) &&
        (!f.labels.size || iss.labels.some((label) => f.labels.has(label))) &&
        (!f.type || iss.type === f.type) &&
        (!f.assignee || iss.assignee === f.assignee) &&
        (!f.phase || iss.phase === f.phase) &&
        (!f.from || iss.due >= f.from) && // YYYY-MM-DD compares as text
        (!f.to || iss.due <= f.to)
      );
    }

    /** Chips and fields show the filter state, the Filter button whether any is set; the list is filtered again. */
    function applyBcfFilters() {
      bcfFilters.querySelectorAll('[data-bcf-chips]').forEach((row) => {
        const set = f[row.dataset.bcfChips];
        row.querySelectorAll('.v2-chip').forEach((chip) => chip.setAttribute('aria-pressed', String(set.has(chip.dataset.value))));
      });
      bcfFilters.querySelectorAll('[data-bcf-select]').forEach((select) => {
        select.value = f[select.dataset.bcfSelect];
      });
      bcfFilters.querySelectorAll('[data-bcf-date]').forEach((input) => {
        input.value = f[input.dataset.bcfDate];
      });
      const filtering = f.status.size + f.priority.size + f.labels.size > 0 || [f.type, f.assignee, f.phase, f.from, f.to].some(Boolean);
      bcfFilterBtn.classList.toggle('is-filtering', filtering);
      renderBcfIssuesList();
    }

    bcfFilterBtn.addEventListener('click', () => {
      const open = bcfFilters.hidden;
      bcfFilters.hidden = !open;
      bcfFilterBtn.setAttribute('aria-expanded', String(open));
    });

    bcfSearchInput.addEventListener('input', () => {
      state.bcfSearchQuery = bcfSearchInput.value.trim().toLowerCase();
      renderBcfIssuesList();
    });

    // ---- Issue list ----------------------------------------------------------
    /** Issues shown by the list (search + filters); previous / next and the pins follow it. */
    function filteredBcfIssues() {
      const q = state.bcfSearchQuery;
      return BCF_ISSUES.filter((iss) => {
        const matchQuery =
          !q ||
          [iss.id, iss.title, iss.discipline, iss.company, userById(iss.assignee)?.name || '', ...iss.labels].some((text) =>
            text.toLowerCase().includes(q)
          );
        return matchQuery && matchesBcfFilters(iss) && (!bcfSelection || bcfSelection.match(iss));
      });
    }
    bcfListedIssues = filteredBcfIssues;

    // ---- Selection filter (linked selection, §9) ---------------------------
    // The element or storey selected in the model or the tree narrows the list
    // (chip above it, × shows all issues again): one issue opens at once,
    // several show as the list. The camera stays where it is.
    const bcfSelectionBar = document.getElementById('v2BcfSelection');
    let bcfSelection = null; // { kind: 'element' | 'storey', label, elementId?, match(issue) }

    function renderSelectionBar() {
      bcfSelectionBar.hidden = !bcfSelection;
      if (!bcfSelection) return (bcfSelectionBar.innerHTML = '');
      const count = BCF_ISSUES.filter(bcfSelection.match).length;
      const countText = `${count} issue${count === 1 ? '' : 's'}`;
      // A long element name is shortened; the issue count always shows.
      bcfSelectionBar.innerHTML = `
        <span class="v2-bcf-selection-label">${bcfSelection.kind === 'storey' ? 'Selected storey' : 'Selected element'}</span>
        <button type="button" class="v2-chip v2-chip-removable" aria-pressed="true" data-role="clear-bcf-selection" aria-label="${escapeHtml(bcfSelection.label)}, ${countText}. Show all issues" title="${escapeHtml(bcfSelection.label)} · Show all issues">
          <span class="v2-chip-text">${escapeHtml(bcfSelection.label)}</span><span class="v2-chip-count tabular-nums">· ${countText}</span>${iconMarkup('close', { size: 12 })}
        </button>`;
    }
    bcfSelectionBar.addEventListener('click', (e) => {
      if (e.target.closest('[data-role="clear-bcf-selection"]')) clearSelectionIssues();
    });

    showSelectionIssues = (selection) => {
      // A new issue that is being written keeps the panel (the click may be for its links).
      if (state.bcfOpenIssue?.isNew) return -1;
      bcfSelection = selection;
      renderSelectionBar();
      const matches = BCF_ISSUES.filter(selection.match);
      if (matches.length === 1) {
        openBcfIssueDetail(matches[0].id, { fly: false, select: false });
        updateRightPanelState(false);
      } else if (matches.length > 1) {
        if (state.bcfOpenIssue) closeBcfIssueDetail({ restoreView: false });
        else renderBcfIssuesList();
        switchRightTab('bcf');
        updateRightPanelState(false);
      } else {
        renderBcfIssuesList();
      }
      return matches.length;
    };

    clearSelectionIssues = () => {
      if (!bcfSelection) return;
      bcfSelection = null;
      renderSelectionBar();
      renderBcfIssuesList();
    };

    function renderBcfIssuesList() {
      const filtered = filteredBcfIssues();
      bcfCountBadge.textContent = String(filtered.length);
      bcfListContainer.innerHTML = filtered.length
        ? filtered
            .map(
              (iss) => `
          <button type="button" data-issue-id="${iss.id}" class="w-full rounded-lg border ds-border-subtle ds-bg-surface p-3 text-left transition-all ds-hover-border-brand ds-hover-bg-subtle">
            <div class="flex items-center gap-2">
              <span class="tabular-nums text-[12px] ds-text-secondary">#${iss.id}</span>
              <span class="ds-badge ${statusBadgeClass(iss.status)}">${statusLabel(iss.status)}</span>
              ${iconMarkup('chevron-right', { className: 'ml-auto ds-text-muted' })}
            </div>
            <div class="mt-2 truncate text-[14px] font-semibold ds-text-primary">${escapeHtml(iss.title)}</div>
            <div class="mt-1 truncate text-[12px] ds-text-secondary">${escapeHtml(userById(iss.assignee)?.name || 'Not assigned')} · Due ${formatDate(iss.due) || '—'}</div>
          </button>`
            )
            .join('')
        : `<div class="rounded-lg border border-dashed ds-border-default ds-bg-subtle p-4 text-center text-[12px] ds-text-secondary">${
            bcfSelection && !BCF_ISSUES.some(bcfSelection.match)
              ? `No issues on ${bcfSelection.kind === 'storey' ? escapeHtml(bcfSelection.label) : 'this element'} yet.`
              : 'No issues match the current filters.'
          }</div>`;
    }
    bcfListContainer.addEventListener('click', (e) => {
      const card = e.target.closest('[data-issue-id]');
      if (card) openBcfIssueDetail(card.dataset.issueId);
    });

    // ---- Issue detail ----------------------------------------------------------
    // Opening an issue flies to its viewpoint; Back returns to the view from
    // before (previous / next keep that view to return to).
    let returnView = null;
    const captureView = () => ({ theta: spherical.theta, phi: spherical.phi, radius: spherical.radius, target: camTarget.toArray() });
    const goToView = (vp) => animateCameraTo(nearestAngle(spherical.theta, vp.theta), vp.phi, vp.radius, vp.target);

    function showIssueDetail(iss) {
      state.bcfOpenIssue = iss;
      bcfHeader.classList.add('hidden');
      bcfBody.classList.add('hidden');
      bcfDetailView.classList.remove('hidden');
      renderIssueDetail(bcfDetailView, iss, issueDetailCtx);
      switchRightTab('bcf');
    }

    /** Leaves the open issue; a new issue that was not saved is dropped. */
    function leaveOpenIssue() {
      const open = state.bcfOpenIssue;
      if (open?.isNew) removeBcfPin(open);
      state.bcfOpenIssue = null;
    }

    /**
     * Opens an issue. `fly`: to its first viewpoint. `select`: its element is
     * selected in the model and its storey in the tree (linked selection);
     * off when the selection itself opened the issue.
     */
    function openBcfIssueDetail(issueId, { fly = true, select = true } = {}) {
      const iss = BCF_ISSUES.find((x) => x.id === issueId);
      if (!iss) return;
      if (!state.bcfOpenIssue) returnView = captureView();
      leaveOpenIssue();
      if (fly && iss.viewpoints.length) goToView(iss.viewpoints[0]);
      const linked = select && iss.links.find((link) => link.elementId);
      if (linked) selectObjectById(linked.elementId, { reveal: 'none' });
      showIssueDetail(iss);
    }

    function closeBcfIssueDetail({ restoreView = true } = {}) {
      leaveOpenIssue();
      bcfDetailView.classList.add('hidden');
      bcfHeader.classList.remove('hidden');
      bcfBody.classList.remove('hidden');
      if (returnView && restoreView) goToView(returnView);
      returnView = null;
      renderBcfIssuesList();
      renderPinsNote();
    }

    /** Next free issue number (numbers of deleted issues are not reused). */
    let nextIssueNumber = Math.max(0, ...BCF_ISSUES.map((iss) => Number(iss.id) || 0)) + 1;
    const todayIso = () => {
      const d = new Date(); // local date (toISOString would be UTC)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    /**
     * New issue: an issue form with defaults as in the portal (Normal, Open,
     * BAU, due today) and the next issue number as its title (#000007),
     * which can be edited. Nothing is added to the list until "Save issue";
     * Back (or the BCF tab) drops it. `elementId` links the element it was
     * reported from.
     */
    function startNewIssue({ elementId = null } = {}) {
      leaveOpenIssue();
      returnView = null;
      const today = todayIso();
      showIssueDetail({
        id: '',
        isNew: true,
        title: `#${String(nextIssueNumber).padStart(6, '0')}`,
        description: '',
        priority: 'Normal',
        status: 'open',
        type: 'BAU',
        phase: '',
        labels: [],
        assignee: '',
        reporter: CURRENT_USER.id,
        company: '',
        discipline: '',
        created: today,
        due: today,
        pos3D: null,
        viewpoints: [],
        comments: [],
        links: elementId ? [{ elementId }] : [],
      });
      updateRightPanelState(false); // the Inspector may be collapsed
    }
    startNewBcfIssue = startNewIssue;
    // With an element selected (selection filter), the new issue links it.
    bcfNewIssueBtn.addEventListener('click', () => startNewIssue({ elementId: bcfSelection?.elementId || null }));

    // The BCF tab always leads to the issue list, like Back (an issue that is
    // being reported is dropped, unsaved edits too).
    btnTabBcf.addEventListener('click', () => {
      if (state.bcfOpenIssue) closeBcfIssueDetail();
    });

    /** Centre of a model element (pin of a new issue linked to it). */
    function elementCenter(elementId) {
      const mesh = selectableMeshes.find((m) => m.userData.id === elementId);
      return mesh ? new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3()) : null;
    }

    /** Issue detail context (issue-detail.js): navigation, saving and the 3D links. */
    const issueDetailCtx = {
      options: { priority: BCF_PRIORITIES, status: BCF_STATUSES, type: BCF_TYPES, phase: BCF_PHASES, labels: BCF_LABELS },
      neighbors: (id) => {
        const shown = filteredBcfIssues();
        const list = shown.some((iss) => iss.id === id) ? shown : BCF_ISSUES;
        const i = list.findIndex((iss) => iss.id === id);
        return { prev: list[i - 1]?.id || null, next: list[i + 1]?.id || null };
      },
      open: (id) => openBcfIssueDetail(id),
      back: closeBcfIssueDetail,
      save: (iss, draft) => {
        Object.assign(iss, draft, { labels: [...draft.labels] });
        iss.company = userById(iss.assignee)?.company || '';
        fillAssigneeOptions();
        showIssueDetail(iss);
      },
      // Save issue (new issue): it gets the next number and goes to the top of the list.
      create: (iss, draft) => {
        Object.assign(iss, draft, { labels: [...draft.labels] });
        iss.id = String(nextIssueNumber++).padStart(6, '0');
        iss.company = userById(iss.assignee)?.company || '';
        delete iss.isNew;
        BCF_ISSUES.unshift(iss);
        fillAssigneeOptions();
        renderBcfIssuesList();
        showIssueDetail(iss);
      },
      remove: (iss) => {
        const i = BCF_ISSUES.indexOf(iss);
        if (i >= 0) BCF_ISSUES.splice(i, 1);
        removeBcfPin(iss);
        fillAssigneeOptions();
        closeBcfIssueDetail();
      },
      // Titles are unique: another issue with the same title, or a title that is
      // another issue's number ("#000006", "000006", "6").
      findTitleConflict: (title, self) => {
        const t = title.trim().toLowerCase();
        const number = /^#?\d+$/.test(t) ? t.replace('#', '').padStart(6, '0') : null;
        for (const other of BCF_ISSUES) {
          if (other === self) continue;
          if (other.title.trim().toLowerCase() === t) return { issue: other, byNumber: false };
          if (number && other.id === number) return { issue: other, byNumber: true };
        }
        return null;
      },
      // The first viewpoint of a new issue places its pin (on the linked element, if any).
      viewpointsChanged: (iss) => {
        if (!iss.pos3D && iss.viewpoints.length) {
          const linked = iss.links.find((link) => link.elementId);
          iss.pos3D = (linked && elementCenter(linked.elementId)) || new THREE.Vector3(...iss.viewpoints[0].target);
        }
        renderPinsNote();
      },
      copyLink: (id) => {
        const url = `${window.location.href.split('#')[0]}#issue-${id}`;
        return navigator.clipboard ? navigator.clipboard.writeText(url).then(() => true, () => false) : Promise.resolve(false);
      },
      captureView,
      goToView,
      element: (id) => {
        const ud = selectableMeshes.find((m) => m.userData.id === id)?.userData || {};
        const preset = SAMPLE_OBJECTS[id] || {};
        return { ifcClass: preset.ifcClass || ud.ifcClass, name: preset.name || ud.name, storey: preset.storey || ud.storey };
      },
      selectElement: (id) => selectObjectById(id, { reveal: 'object' }),
      selectedElementId: () => state.selectedMesh?.userData.id || null,
      commentAuthor: COMMENT_AUTHOR,
    };

    onBcfPinClick = (iss) => {
      if (BCF_ISSUES.includes(iss)) openBcfIssueDetail(iss.id);
    };

    // Each sample issue's pin and first viewpoint sit on its linked element, so
    // the pin, the element and its storey in the tree match (linked selection).
    BCF_ISSUES.forEach((iss) => {
      const linked = iss.links.find((link) => link.elementId);
      const center = linked && elementCenter(linked.elementId);
      if (!center) return;
      iss.pos3D = center;
      if (iss.viewpoints[0]) iss.viewpoints[0].target = center.toArray();
    });

    fillAssigneeOptions();
    applyBcfFilters();
    renderPinsNote();

    // A copied issue link (…#issue-000006) opens that issue.
    const linkedIssue = /^#issue-(\w+)$/.exec(window.location.hash);
    if (linkedIssue && BCF_ISSUES.some((iss) => iss.id === linkedIssue[1])) {
      updateRightPanelState(false);
      openBcfIssueDetail(linkedIssue[1]);
    }
  }

  // ---------------------------------------------------------------------------
  // 12. Left structure panel (visibility, focus, colorize, load discipline models)
  // ---------------------------------------------------------------------------
  const leftStructurePanel = document.getElementById('v2StructurePanel');
  const btnCollapseLeft = document.getElementById('v2CollapseLeftPanelBtn');
  const btnOpenLeft = document.getElementById('v2OpenLeftPanelBtn');
  // The project card stays visible; collapsing hides only the Structure card.
  const structureCard = document.getElementById('v2StructureCard');
  const structureRail = document.getElementById('v2StructureRail');
  const railIdentity = document.getElementById('v2RailIdentity');
  const structureSearchInput = document.getElementById('v2StructureSearch');
  const loadedSubtitle = document.getElementById('v2ModelsLoadedLabel');
  const topProjectPartsCounter = document.getElementById('v2ProjectPartsLabel');

  function updateLeftPanelState(isCollapsed) {
    state.leftCollapsed = isCollapsed;
    if (structureCard) {
      structureCard.classList.toggle('hidden', isCollapsed);
      structureCard.style.display = isCollapsed ? 'none' : '';
    }
    leftStructurePanel?.classList.toggle('is-collapsed', isCollapsed);
    if (structureRail) structureRail.hidden = !isCollapsed;
    if (railIdentity && loadedSubtitle) railIdentity.title = `Structure · ${loadedSubtitle.textContent.trim()}`;
    // The view cube follows the panel edge (position in glass.css).
    viewCubeNav?.classList.toggle('is-structure-collapsed', isCollapsed);
    syncPanelsButton();
  }

  if (btnCollapseLeft && leftStructurePanel && btnOpenLeft) {
    btnCollapseLeft.addEventListener('click', () => updateLeftPanelState(true));
    btnOpenLeft.addEventListener('click', () => updateLeftPanelState(false));
  }
  updateLeftPanelState(false);

  // Toolbar › Hide panels: hides the project card, Structure, the Inspector
  // (also their collapsed bars) and Settings + Profile, leaving the toolbar,
  // the view cube and the model (pins and the tool HUDs stay). Click again to
  // show them as they were (expanded or collapsed).
  document.querySelector('[data-tool="panels"]')?.addEventListener('click', () => {
    state.uiHidden = !state.uiHidden;
    document.body.classList.toggle('is-ui-hidden', state.uiHidden);
    if (state.uiHidden) {
      const colorPopover = document.getElementById('v2ColorPickerPopover');
      if (colorPopover) colorPopover.style.display = 'none'; // it belongs to the Structure tree
    }
    syncPanelsButton();
  });

  const structureRows = leftStructurePanel ? Array.from(leftStructurePanel.querySelectorAll('.ds-tree-row')) : [];

  /** Filters the tree (search field of the expanded panel). */
  function applyStructureFilter(query) {
    const q = query.trim().toLowerCase();
    structureRows.forEach((r) => {
      r.style.display = !q || r.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  }

  structureSearchInput?.addEventListener('input', () => applyStructureFilter(structureSearchInput.value));

  // ---- What the model shows: eyes (X-ray) and the target (isolate) ----------
  // Project row: every model; Architecture row: its storeys; storey rows: one
  // storey. Each eye cycles its layer: visible (grey eye) → translucent
  // (framed eye, brand orange) → hidden (crossed-out eye, row faded). A layer
  // takes the strongest state of the eyes above and on it, and shows only
  // inside the isolated layer (if any). Discipline models also need to be loaded.
  const isProjectLabel = (label) => label.includes('IfcProject');
  const layerName = (label) => (isProjectLabel(label) ? 'the project' : label.replace('IfcBuildingStorey/', ''));
  const XRAY_NEXT = { visible: 'translucent', translucent: 'hidden', hidden: 'visible' };
  const XRAY_RANK = { visible: 0, translucent: 1, hidden: 2 };
  const EYE_UI = {
    visible: { icon: 'eye-open', label: (name) => `Make ${name} translucent` },
    translucent: { icon: 'xray', label: (name) => `Hide ${name}` },
    hidden: { icon: 'eye-off', label: (name) => `Show ${name}` },
  };
  const eyeStates = new Map(); // tree label → 'translucent' | 'hidden' (not listed: visible)
  let isolatedLabel = null; // tree label isolated with its target (one at a time)

  const eyeOf = (label) => eyeStates.get(label) || 'visible';
  const strongest = (...states) => states.reduce((a, b) => (XRAY_RANK[b] > XRAY_RANK[a] ? b : a), 'visible');
  const projectEye = () => strongest(...[...eyeStates].filter(([label]) => isProjectLabel(label)).map(([, st]) => st));
  /** Eye state that applies to a mesh: project, then (Architecture) model and storey. */
  layerXray = (m) =>
    m.userData.model === 'Architecture' ? strongest(projectEye(), eyeOf('Architecture'), eyeOf(m.userData.storey)) : projectEye();

  function applyModelVisibility() {
    const iso = isolatedLabel;
    const projectState = projectEye();
    STOREY_DEFS.forEach((def) => {
      const group = storeyGroups[def.key];
      if (!group) return;
      const insideIsolation = !iso || isProjectLabel(iso) || iso === 'Architecture' || iso === def.label;
      group.visible = strongest(projectState, eyeOf('Architecture'), eyeOf(def.label)) !== 'hidden' && insideIsolation;
    });
    Object.entries(disciplineGroups).forEach(([name, group]) => {
      group.visible = state.loadedModels.has(name) && projectState !== 'hidden' && (!iso || isProjectLabel(iso));
    });
    updateMaterialsForState(); // translucent layers
  }

  /** Eye of a tree row: icon, colour (data-state), label, faded row when hidden. */
  function setRowEye(row, eye) {
    const eyeBtn = row.querySelector('.ds-tree-visibility-btn');
    if (!eyeBtn) return;
    const label = treeRowLabel(row);
    if (eye === 'visible') eyeStates.delete(label);
    else eyeStates.set(label, eye);
    const ui = EYE_UI[eye];
    eyeBtn.dataset.state = eye;
    eyeBtn.innerHTML = iconMarkup(ui.icon);
    eyeBtn.title = ui.label(layerName(label));
    eyeBtn.setAttribute('aria-label', eyeBtn.title);
    row.classList.toggle('opacity-50', eye === 'hidden');
  }

  // Target buttons (isolate), see below.
  const targetButtons = structureTreeRows.map((row) => row.querySelector('.ds-tree-focus-btn')).filter(Boolean);
  function syncTargetButtons() {
    targetButtons.forEach((btn) => {
      const label = treeRowLabel(btn.closest('.ds-tree-row'));
      const on = label === isolatedLabel;
      const text = on ? 'Show the whole model' : `Isolate ${layerName(label)}`;
      btn.setAttribute('aria-pressed', String(on));
      btn.title = text;
      btn.setAttribute('aria-label', text);
    });
  }

  /** Toolbar › Home view, double-click: every layer visible and opaque, no isolation, no Colorize colours. */
  function resetModelDisplay() {
    structureTreeRows.forEach((row) => setRowEye(row, 'visible'));
    isolatedLabel = null;
    syncTargetButtons();
    // Colorize: model colours and the tree's colour buttons back to normal.
    selectableMeshes.forEach((m) => delete m.userData.customTint);
    structureTreeRows.forEach((row) => {
      const colorBtn = row.querySelector('.ds-tree-color-btn');
      if (!colorBtn) return;
      delete colorBtn.dataset.tintColor;
      colorBtn.classList.remove('is-active');
      colorBtn.querySelector('.ds-color-badge')?.classList.add('hidden');
    });
    const colorPopover = document.getElementById('v2ColorPickerPopover');
    if (colorPopover) colorPopover.style.display = 'none';
    applyModelVisibility(); // also redraws the materials
  }

  structureTreeRows.forEach((row) => setRowEye(row, 'visible')); // labels per layer

  if (leftStructurePanel) {
    leftStructurePanel.querySelectorAll('.ds-tree-visibility-btn').forEach((eyeBtn) => {
      eyeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const row = eyeBtn.closest('.ds-tree-row');
        if (!row) return;
        setRowEye(row, XRAY_NEXT[eyeOf(treeRowLabel(row))]);
        applyModelVisibility();
      });
    });

    // 1. Target (isolate): shows only that layer (project, model or storey)
    // and turns its centre ring orange; a second click shows the whole model
    // again. Isolating also does what the button did before (focus and
    // select); showing everything again leaves the camera and the selection.
    // One layer at a time: another target moves the isolation there.
    targetButtons.forEach((focusBtn) => {
      focusBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const row = focusBtn.closest('.ds-tree-row');
        const label = treeRowLabel(row);
        const isolate = isolatedLabel !== label;
        isolatedLabel = isolate ? label : null;
        // The isolated layer shows even if an eye above it (or its own) hid it;
        // translucent layers stay translucent.
        if (isolate) {
          structureTreeRows
            .filter((r) => {
              const l = treeRowLabel(r);
              return l === label || (!isProjectLabel(label) && (isProjectLabel(l) || (l === 'Architecture' && label !== 'Architecture')));
            })
            .filter((r) => eyeOf(treeRowLabel(r)) === 'hidden')
            .forEach((r) => setRowEye(r, 'visible'));
        }
        syncTargetButtons();
        applyModelVisibility();
        if (!isolate) return;

        if (label.startsWith('IfcBuildingStorey/')) {
          const stKey = label.replace('IfcBuildingStorey/', '');
          const sDef = STOREY_DEFS.find((d) => d.key === stKey);
          if (sDef) {
            const centerY = sDef.y + sDef.h / 2;
            animateCameraTo(spherical.theta, 1.22, 48, [1, centerY, 0]);
          }
          selectStorey(label);
        } else if (label.includes('IfcProject') || label === 'Architecture') {
          animateCameraTo(0.58, 1.12, HOME_RADIUS, [1, 8.0, 0]);
          clearSelection();
          markStructureRow(label);
        }
      });
    });
    syncTargetButtons();

    // 2. "Colorize" colour picker & tinting
    let activeColorTargetKey = null;
    let activeColorBtn = null;
    const colorPopover = document.getElementById('v2ColorPickerPopover');
    const colorResetBtn = document.getElementById('v2ColorResetBtn');

    function applyStoreyTint(stKey, colorHex) {
      const tintMeshes = (grp) => {
        grp.traverse((child) => {
          if (child.isMesh && child.material) {
            child.userData.customTint = colorHex;
            child.material.color.setHex(colorHex);
            child.material.needsUpdate = true;
          }
        });
      };

      if (stKey === 'all') {
        Object.values(storeyGroups).forEach(tintMeshes);
      } else if (storeyGroups[stKey]) {
        tintMeshes(storeyGroups[stKey]);
      }
    }

    function clearStoreyTint(stKey) {
      const resetMeshes = (grp) => {
        grp.traverse((child) => {
          if (child.isMesh && child.material) {
            delete child.userData.customTint;
            child.material.color.setHex(child.userData.baseColor);
            child.material.needsUpdate = true;
          }
        });
      };

      if (stKey === 'all') {
        Object.values(storeyGroups).forEach(resetMeshes);
      } else if (storeyGroups[stKey]) {
        resetMeshes(storeyGroups[stKey]);
      }
    }

    if (colorPopover) {
      leftStructurePanel.querySelectorAll('.ds-tree-color-btn').forEach((colorBtn) => {
        colorBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const row = colorBtn.closest('.ds-tree-row');
          const titleSpan = row ? row.querySelector('span[title]') : null;
          const label = titleSpan ? titleSpan.getAttribute('title') : '';

          if (label.startsWith('IfcBuildingStorey/')) {
            activeColorTargetKey = label.replace('IfcBuildingStorey/', '');
          } else if (label.includes('IfcProject') || label === 'Architecture') {
            activeColorTargetKey = 'all';
          } else {
            activeColorTargetKey = null;
          }

          activeColorBtn = colorBtn;

          // Position the popover next to the clicked palette button
          const rect = colorBtn.getBoundingClientRect();
          colorPopover.style.display = 'flex';
          const popoverWidth = 280;
          let left = rect.right - popoverWidth;
          if (left < VIEWPORT_MARGIN) left = rect.left;
          colorPopover.style.left = `${Math.max(VIEWPORT_MARGIN, left)}px`;
          colorPopover.style.top = `${rect.bottom + POPPER_GAP}px`;

          // Update active swatch indicator in popover
          const currentTint = colorBtn.dataset.tintColor;
          colorPopover.querySelectorAll('.ds-swatch-btn').forEach((s) => {
            s.classList.toggle('is-active', s.dataset.hex === currentTint);
          });
        });
      });

      // Swatch Click
      colorPopover.querySelectorAll('.ds-swatch-btn').forEach((swatch) => {
        swatch.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!activeColorTargetKey) return;
          const colorHex = Number(swatch.dataset.color);
          const hexStr = swatch.dataset.hex;

          applyStoreyTint(activeColorTargetKey, colorHex);

          if (activeColorBtn) {
            activeColorBtn.dataset.tintColor = hexStr;
            activeColorBtn.classList.add('is-active');
            const badge = activeColorBtn.querySelector('.ds-color-badge');
            if (badge) {
              badge.style.backgroundColor = hexStr;
              badge.classList.remove('hidden');
            }
          }

          colorPopover.querySelectorAll('.ds-swatch-btn').forEach((s) => {
            s.classList.toggle('is-active', s === swatch);
          });
        });
      });

      // Reset Button Click
      if (colorResetBtn) {
        colorResetBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          if (activeColorTargetKey) {
            clearStoreyTint(activeColorTargetKey);
          }

          if (activeColorBtn) {
            delete activeColorBtn.dataset.tintColor;
            activeColorBtn.classList.remove('is-active');
            const badge = activeColorBtn.querySelector('.ds-color-badge');
            if (badge) badge.classList.add('hidden');
          }

          colorPopover.querySelectorAll('.ds-swatch-btn').forEach((s) => s.classList.remove('is-active'));
          colorPopover.style.display = 'none';
          activeColorTargetKey = null;
          activeColorBtn = null;
        });
      }

      // Close popover when clicking outside
      document.addEventListener('click', (e) => {
        if (!colorPopover.contains(e.target) && !e.target.closest('.ds-tree-color-btn')) {
          colorPopover.style.display = 'none';
          activeColorTargetKey = null;
          activeColorBtn = null;
        }
      });
    }

    // Clicking a storey row selects the storey (model, tree, issues; linked
    // selection in §9); the project and model rows drop the selection.
    leftStructurePanel.querySelectorAll('.ds-tree-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const label = treeRowLabel(row);
        if (label.startsWith('IfcBuildingStorey/')) {
          selectStorey(label);
        } else if (label.includes('IfcProject') || label === 'Architecture') {
          clearSelection();
          markStructureRow(label);
        }
      });
    });

    // Load Discipline Models in 3D when clicking Cloud-Download
    leftStructurePanel.querySelectorAll('.ds-tree-load-btn').forEach((loadBtn) => {
      loadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const row = loadBtn.closest('.ds-tree-row');
        if (!row) return;
        const nameSpan = row.querySelector('span[title]');
        const statusSpan = row.lastElementChild;
        const modelName = nameSpan ? nameSpan.getAttribute('title') : 'Discipline model';
        const count = DISCIPLINE_COUNTS[modelName] || 850;

        if (state.loadedModels.has(modelName)) return;
        state.loadedModels.add(modelName);

        applyModelVisibility(); // shows it, unless a storey or Architecture is isolated

        if (nameSpan) {
          nameSpan.classList.remove('text-muted-foreground');
          nameSpan.classList.add('text-foreground');
        }
        if (statusSpan) {
          statusSpan.className = 'shrink-0 text-[10px] tabular-nums text-muted-foreground';
          statusSpan.textContent = String(count);
        }
        loadBtn.innerHTML = iconMarkup('check', { className: 'text-primary' });
        loadBtn.title = `${modelName} loaded`;
        loadBtn.setAttribute('aria-label', `${modelName} loaded`);

        const totalLoaded = state.loadedModels.size;
        if (loadedSubtitle) {
          loadedSubtitle.textContent = `${totalLoaded} of 7 models loaded`;
        }
        const totalParts = Array.from(state.loadedModels).reduce(
          (acc, m) => acc + (DISCIPLINE_COUNTS[m] || 0),
          0
        );
        if (topProjectPartsCounter) {
          topProjectPartsCounter.textContent = `Project Number · ${totalParts.toLocaleString('en-US')} elements`;
        }
      });
    });
  }

  // Settings that live in the top-right menu (top-actions.js).
  return {
    grid: {
      get: () => (state.gridVisible ? 'show' : 'hide'),
      set: (value) => {
        state.gridVisible = value !== 'hide';
        gridHelper.visible = state.gridVisible;
      },
    },
  };
}
