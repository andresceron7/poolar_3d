// Poolarserver — 3D-Viewer V2 (Three.js Interactive 3D BIM Prototype)
import * as THREE from 'three';

const IFC_CLASS_COUNTS = {
  IfcBuildingElementProxy: 1392,
  IfcColumn: 349,
  IfcCovering: 602,
  IfcDoor: 440,
  IfcFlowTerminal: 378,
  IfcFurnishingElement: 201,
  IfcMember: 7122,
  IfcPlate: 2211,
  IfcRailing: 89,
  IfcSlab: 24,
  IfcStair: 30,
  IfcWall: 158,
  IfcWallStandardCase: 1282,
  IfcWindow: 131,
};

const STOREY_DEFS = [
  { key: 'Level 1', label: 'IfcBuildingStorey/Level 1', elev: '+0,00 m', y: 0, h: 3.4 },
  { key: 'Level 2', label: 'IfcBuildingStorey/Level 2', elev: '+6,00 m', y: 3.4, h: 3.2 },
  { key: 'Level 3', label: 'IfcBuildingStorey/Level 3', elev: '+11,00 m', y: 6.6, h: 3.0 },
  { key: 'Level 4', label: 'IfcBuildingStorey/Level 4', elev: '+16,00 m', y: 9.6, h: 3.0 },
  { key: 'Level 5', label: 'IfcBuildingStorey/Level 5', elev: '+21,00 m', y: 12.6, h: 3.0 },
  { key: 'Level 6', label: 'IfcBuildingStorey/Level 6', elev: '+26,00 m', y: 15.6, h: 3.0 },
  { key: 'Level 7A', label: 'IfcBuildingStorey/Level 7A', elev: '+31,00 m', y: 18.6, h: 2.6 },
  { key: 'Level 7', label: 'IfcBuildingStorey/Level 7', elev: '+34,00 m', y: 21.2, h: 2.2 },
];

const SAMPLE_OBJECTS = {
  'wall-301': {
    id: 'wall-301',
    ifcClass: 'IfcWallStandardCase',
    name: 'Außenwand STB 240 mm · Nordfassade',
    globalId: '2O2Fr$t4X7Zf8NOew3FLOH',
    tag: 'AW-STB-301',
    model: 'Architektur',
    storey: 'IfcBuildingStorey/Level 3',
    elevation: '+11,00 m',
    material: 'Stahlbeton C30/37 · WDVS 160 mm',
    psetName: 'Pset_WallCommon',
    pset: {
      Reference: 'AW-240-WDVS',
      LoadBearing: 'Ja (Tragend)',
      IsExternal: 'Ja (Außenbauteil)',
      FireRating: 'REI 90',
      AcousticRating: '54 dB',
      ThermalTransmittance: '0,18 W/(m²·K)',
    },
    quantities: {
      Length: '18,40 m',
      Height: '3,00 m',
      Width: '0,40 m',
      NetSideArea: '48,20 m²',
      NetVolume: '19,28 m³',
    },
  },
  'stair-601': {
    id: 'stair-601',
    ifcClass: 'IfcStair',
    name: 'Haupttreppe Treppenhaus Kern B',
    globalId: '3K9Lm$p2A1Qx7VRst9BMN2',
    tag: 'TR-KERN-B-04',
    model: 'Architektur',
    storey: 'IfcBuildingStorey/Level 4',
    elevation: '+16,00 m',
    material: 'Stahlbetonfertigteil C35/45',
    psetName: 'Pset_StairCommon',
    pset: {
      Reference: 'TR-2L-18STG',
      NumberOfRiser: '18',
      NumberOfTreads: '17',
      RiserHeight: '176 mm',
      TreadLength: '280 mm',
      FireRating: 'R 90',
      BCF_Issue: '#000006 · Treppe nicht im Treppenhaus',
    },
    quantities: {
      Width: '1,35 m',
      GrossVolume: '3,45 m³',
      NetWeight: '8,62 t',
    },
  },
  'col-204': {
    id: 'col-204',
    ifcClass: 'IfcColumn',
    name: 'Stahlbetonstütze C40/50 · Achse D-04',
    globalId: '1H7Jk$w9Z4Pl2MNop8QRS5',
    tag: 'ST-D04-L2',
    model: 'Architektur',
    storey: 'IfcBuildingStorey/Level 2',
    elevation: '+6,00 m',
    material: 'Stahlbeton C40/50 (BSt 500 S)',
    psetName: 'Pset_ColumnCommon',
    pset: {
      Reference: 'ST-450x450',
      LoadBearing: 'Ja (Tragend)',
      IsExternal: 'Nein',
      FireRating: 'R 120',
      Slope: '0,00°',
    },
    quantities: {
      CrossSection: '450 × 450 mm',
      Length: '3,40 m',
      NetVolume: '0,97 m³',
      OuterSurfaceArea: '8,64 m²',
    },
  },
  'win-512': {
    id: 'win-512',
    ifcClass: 'IfcWindow',
    name: 'Pfosten-Riegel-Fassade PR-320 · West',
    globalId: '0F4Gh$r6Y8Tk5BCde3VWX9',
    tag: 'FE-PR-512',
    model: 'Architektur',
    storey: 'IfcBuildingStorey/Level 5',
    elevation: '+21,00 m',
    material: 'Aluminium thermisch getrennt · 3-fach Isolierglas',
    psetName: 'Pset_WindowCommon',
    pset: {
      Reference: 'PR-320-3SG',
      IsExternal: 'Ja (Außenbauteil)',
      ThermalTransmittance: '0,72 W/(m²·K)',
      AcousticRating: '42 dB',
      GlazingAreaFraction: '0,84',
    },
    quantities: {
      Width: '12,00 m',
      Height: '3,00 m',
      Area: '36,00 m²',
    },
  },
};

const BCF_ISSUES = [
  {
    id: '000006',
    status: 'offen',
    title: 'Treppe nicht im Treppenhaus',
    subtitle: 'Frist 28.08.2026',
    company: 'Architekt GmbH',
    discipline: '733 Objektplanung / Architektur / GP',
    dueDate: '28.08.2026',
    priority: 'Hoch',
    author: 'intern-selfservice-demo',
    createdAt: '14.10.2025',
    elementId: 'stair-601',
    pos3D: new THREE.Vector3(-4, 12.5, -2),
    camSpherical: { theta: -0.65, phi: 1.05, radius: 52 },
    description:
      'Im Geschoss Level 4 (+16,00 m) liegt der Treppenlauf Kern B um 1,45 m außerhalb der Treppenhauswand-Öffnung. Bitte Lage im Architekturmodell mit der Deckenaussparung abstimmen.',
    comments: [
      {
        author: 'Poolarserver GmbH',
        date: '15.10.2025 · 09:42',
        text: 'Kollision mit Deckenplatte IfcSlab Level 4 bestätigt. Bitte bis zum nächsten Planer Jour fixe korrigieren.',
      },
    ],
  },
  {
    id: '000005',
    status: 'offen',
    title: 'Geschossebene nicht dargestellt',
    subtitle: 'Invalid | Architekt GmbH | 733 Objektplanung / Architektur / GP · Frist 18.10.2025',
    company: 'Architekt GmbH',
    discipline: '733 Objektplanung / Architektur / GP',
    dueDate: '18.10.2025',
    priority: 'Mittel',
    author: 'BIM-Koordination',
    createdAt: '02.10.2025',
    elementId: 'wall-301',
    pos3D: new THREE.Vector3(-12, 9.5, 6),
    description:
      'Die Geschossreferenzhöhe bei Level 3 weicht in den Fassadenbauteilen um +12 cm von der Rohbauoberkante ab.',
    comments: [
      {
        author: 'Architekt GmbH',
        date: '05.10.2025 · 14:15',
        text: 'Wird im nächsten IFC-Export bereinigt (Bezugshöhe OKFF statt OKRD).',
      },
    ],
  },
  {
    id: '000004',
    status: 'offen',
    title: 'Stützenanschluss Geschossübergang',
    subtitle: 'Invalid | Architekt GmbH | 733 Objektplanung / Architektur / GP · Frist 15.10.2025',
    company: 'Architekt GmbH',
    discipline: '733 Objektplanung / Architektur / GP',
    dueDate: '15.10.2025',
    priority: 'Hoch',
    author: 'Tragwerksplaner GmbH',
    createdAt: '29.09.2025',
    elementId: 'col-204',
    pos3D: new THREE.Vector3(-5, 3.2, 13),
    description:
      'Stahlbetonstütze Achse D-04 (Level 2) durchdringt die Unterdecke ohne ausgewiesenen Stützenkopf / Brandschutzbekleidung.',
    comments: [],
  },
  {
    id: '000003',
    status: 'offen',
    title: 'Abstände Luftschächte zu Tragwerk – Brandschutz prüfen',
    subtitle: 'Tragwerksplaner GmbH | 741 Tragwerksplanung · Frist 15.10.2025',
    company: 'Tragwerksplaner GmbH',
    discipline: '741 Tragwerksplanung',
    dueDate: '15.10.2025',
    priority: 'Hoch',
    author: 'HKLS Planungsbüro GmbH',
    createdAt: '28.09.2025',
    elementId: 'wall-301',
    pos3D: new THREE.Vector3(10, 14.0, -3),
    description:
      'Mindestabstand zwischen Hauptlüftungskanal und Unterzug Achse B-06 beträgt aktuell nur 35 mm (erforderlich: 90 mm für Brandschutzklappe).',
    comments: [],
  },
  {
    id: '000002',
    status: 'offen',
    title: 'Lüftungsführung mit Sprinklerierung abgleichen',
    subtitle: 'HKLS Planungsbüro GmbH | 742.1 HKLS Planung · Frist 22.10.2025',
    company: 'HKLS Planungsbüro GmbH',
    discipline: '742.1 HKLS Planung',
    dueDate: '22.10.2025',
    priority: 'Mittel',
    author: 'BIM-Koordination',
    createdAt: '24.09.2025',
    elementId: 'win-512',
    pos3D: new THREE.Vector3(6, 16.5, 8),
    description:
      'Im Flurbereich Level 5 kreuzen die Sprinkler-Hauptleitungen die geplanten Zu- und Ablufttrassen.',
    comments: [],
  },
  {
    id: '000001',
    status: 'in Arbeit',
    title: 'Abstimmung Luftauslässe Flachdach mit Solarplanung',
    subtitle: 'HKLS Planungsbüro GmbH | 742.1 HKLS Planung · Frist 04.10.2025',
    company: 'HKLS Planungsbüro GmbH',
    discipline: '742.1 HKLS Planung',
    dueDate: '04.10.2025',
    priority: 'Niedrig',
    author: 'Elektroplanung',
    createdAt: '19.09.2025',
    elementId: 'win-512',
    pos3D: new THREE.Vector3(-2, 22.0, -5),
    description:
      'Fortluft-Dachhauben auf Level 7 (+34,00 m) verschatten zwei Modulreihen der PV-Aufständerung. Position um 1,80 m nach Norden verschieben.',
    comments: [
      {
        author: 'HKLS Planungsbüro GmbH',
        date: '26.09.2025 · 11:20',
        text: 'Trassenverschiebung ist in Arbeit, revidiertes Fachmodell Lüftung folgt.',
      },
    ],
  },
];

const DISCIPLINE_COUNTS = {
  Architektur: 14409,
  Lüftung: 1840,
  Elektro: 920,
  Sanitär: 2410,
  Tragwerk: 1150,
  Sprinkler: 1310,
  Brandmelder: 640,
};

function initViewerV2() {
  // ---------------------------------------------------------------------------
  // 1. Application State
  // ---------------------------------------------------------------------------
  const state = {
    activeTab: 'filter',
    selectedMesh: null,
    selectedBcfId: null,
    bcfStatusFilter: 'all',
    bcfSearchQuery: '',
    xray: false,
    gridVisible: true,
    viewCubeVisible: true,
    orthoMode: false,
    flyMode: false,
    measureMode: false,
    measurePoints3D: [],
    sectionMode: false,
    sectionHeight: 38,
    savedViews: [
      { name: 'Gesamtmodell Süd-Ost', theta: 0.58, phi: 1.12, radius: 105, target: [1, 8, 0] },
      { name: 'Fassade Süd-West', theta: -0.62, phi: 1.12, radius: 95, target: [1, 8, 0] },
    ],
    savedFilters: [],
    loadedModels: new Set(['Architektur']),
    role: 'BCF: Admin',
  };

  // ---------------------------------------------------------------------------
  // 2. Three.js 3D BIM Scene Setup
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('v2ThreeCanvas');
  const modelStage = document.getElementById('v2ModelStage');
  const bcfPinsLayer = document.getElementById('v2BcfPinsLayer');
  const measureSvg = document.getElementById('v2MeasureSvg');
  const viewCubeNav = document.querySelector('[aria-label="Ansichtswürfel-Navigation"]');
  const viewCubeInner = viewCubeNav ? viewCubeNav.querySelector('[style*="matrix3d"]') : null;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f6f9);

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

  // Clipping plane for Schnittbox (Z-height in BIM = Y-axis in Three.js)
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 40);

  // Cameras (Perspective & Orthographic)
  const perspCam = new THREE.PerspectiveCamera(38, 1, 0.5, 600);
  const orthoCam = new THREE.OrthographicCamera(-40, 40, 25, -25, -200, 600);
  let activeCamera = perspCam;

  // Camera spherical orbit state
  const camTarget = new THREE.Vector3(1, 8.0, 0);
  const spherical = new THREE.Spherical(105, 1.12, 0.58);

  function syncCameraFromSpherical() {
    spherical.phi = Math.max(0.08, Math.min(Math.PI - 0.08, spherical.phi));
    spherical.radius = Math.max(16, Math.min(190, spherical.radius));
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
  const gridHelper = new THREE.GridHelper(160, 40, 0xcbd5e1, 0xe2e8f0);
  gridHelper.position.y = -0.02;
  scene.add(gridHelper);

  const groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.ShadowMaterial({ opacity: 0.08 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.03;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);

  // Section Box Wireframe Helper
  const sectionPlaneMesh = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(44, 0.05, 36)),
    new THREE.LineBasicMaterial({ color: 0xfe4d02 })
  );
  sectionPlaneMesh.visible = false;
  scene.add(sectionPlaneMesh);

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
    clippingPlanes: [clipPlane],
  });

  function makeBimMat(hex, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: opts.roughness ?? 0.65,
      metalness: opts.metalness ?? 0.08,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1.0,
      clippingPlanes: [clipPlane],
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
    elektro: makeBimMat(0xd97706, { roughness: 0.4 }),
    sanitaer: makeBimMat(0x10b981, { roughness: 0.4 }),
  };

  let elementSeq = 100;
  function addBimBox(parent, w, h, d, x, y, z, baseMat, meta) {
    elementSeq += 1;
    const geom = new THREE.BoxGeometry(w, h, d);
    const mat = baseMat.clone();
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = !mat.transparent;
    mesh.receiveShadow = true;

    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geom), edgeMat);
    mesh.add(edges);

    mesh.userData = {
      id: meta.id || `ifc-${elementSeq}`,
      ifcClass: meta.ifcClass || 'IfcWallStandardCase',
      name: meta.name || `${meta.ifcClass || 'Bauteil'} #${elementSeq}`,
      globalId: meta.globalId || `2O2Fr$t4X7Zf8NOew3${elementSeq}`,
      tag: meta.tag || `BT-${elementSeq}`,
      model: meta.model || 'Architektur',
      storey: meta.storey || 'IfcBuildingStorey/Level 1',
      elevation: meta.elevation || '+0,00 m',
      material: meta.material || 'Stahlbeton C30/37 · DIN EN 206',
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
        name: `Geschossdecke STB 280 mm · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Stahlbeton C30/37 · 280 mm',
      });

      // West & South Terracotta Brick Facade Walls
      addBimBox(grp, 1.2, wallH, 25.6, -16.4, y + slabH, 0, MATS.brickWall, {
        id: idx === 1 ? 'wall-301' : undefined,
        ifcClass: 'IfcWallStandardCase',
        name: `Klinkerfassade Westflügel · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Klinkermauerwerk rot · WDVS 160 mm',
      });
      addBimBox(grp, 33.6, wallH, 1.2, 0, y + slabH, 12.4, MATS.brickWall, {
        ifcClass: 'IfcWallStandardCase',
        name: `Klinkerfassade Südflügel · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Klinkermauerwerk rot · WDVS 160 mm',
      });
      addBimBox(grp, 33.6, wallH, 1.2, 0, y + slabH, -12.4, MATS.brickWall, {
        ifcClass: 'IfcWallStandardCase',
        name: `Klinkerfassade Nordflügel · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Klinkermauerwerk rot · WDVS 160 mm',
      });
      addBimBox(grp, 1.2, wallH, 25.6, 16.4, y + slabH, 0, MATS.brickWall, {
        ifcClass: 'IfcWallStandardCase',
        name: `Klinkerfassade Ostflügel · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Klinkermauerwerk rot · WDVS 160 mm',
      });

      // Punched Window Bays along South & West Podium
      for (let wx = -12; wx <= 12; wx += 4) {
        addBimBox(grp, 2.2, wallH * 0.62, 1.35, wx, y + slabH + 0.65, 12.4, MATS.glass, {
          ifcClass: 'IfcWindow',
          name: `Lochfenster Alu 3-fach · ${st.key}`,
          storey: st.label,
          elevation: st.elev,
          material: 'Aluminium-Fensterelement 3-fach Verglasung',
        });
      }
      for (let wz = -9; wz <= 9; wz += 3.6) {
        addBimBox(grp, 1.35, wallH * 0.62, 2.0, -16.4, y + slabH + 0.65, wz, MATS.glass, {
          ifcClass: 'IfcWindow',
          name: `Lochfenster West · ${st.key}`,
          storey: st.label,
          elevation: st.elev,
          material: 'Aluminium-Fensterelement 3-fach Verglasung',
        });
      }

      // Entrance Canopy & Columns at South-West Corner
      if (idx === 0) {
        addBimBox(grp, 8.5, 0.35, 4.5, -5.5, y + h - 0.2, 14.5, MATS.upperWall, {
          ifcClass: 'IfcSlab',
          name: 'Vordach Haupteingang Süd',
          storey: st.label,
          elevation: st.elev,
        });
        [-9, -5.5, -2].forEach((cx, ci) => {
          addBimBox(grp, 0.55, h, 0.55, cx, y, 16.2, MATS.column, {
            id: ci === 1 ? 'col-204' : undefined,
            ifcClass: 'IfcColumn',
            name: `Stahlbetonstütze C40/50 · Achse D-0${ci + 3}`,
            storey: st.label,
            elevation: st.elev,
            material: 'Stahlbeton C40/50 (BSt 500 S)',
          });
        });
      }
    }

    // 2. Green Roof Terrace on Level 3 (+11,00 m) over West Podium
    if (idx === 2) {
      addBimBox(grp, 10.5, 0.32, 18.0, -11.2, y, -2.0, MATS.greenRoof, {
        ifcClass: 'IfcCovering',
        name: 'Dachbegrünung Intensiv · Terrasse Level 3',
        storey: st.label,
        elevation: st.elev,
        material: 'Extensiv-/Intensivsubstrat · Begrünung',
      });
      // Parapet Railing around Green Terrace
      addBimBox(grp, 0.25, 1.1, 18.0, -16.3, y + 0.32, -2.0, MATS.railing, {
        ifcClass: 'IfcRailing',
        name: 'Brüstungsgeländer Dachterrasse West',
        storey: st.label,
        elevation: st.elev,
      });
    }

    // 3. Main North-South Spine Building + 3 East Wings (Levels 3 through 6)
    if (idx >= 2 && idx <= 5) {
      // Main Spine Slab & Glazed Atrium Facade
      addBimBox(grp, 10.0, slabH, 24.0, -3.5, y, 0, MATS.slab, {
        ifcClass: 'IfcSlab',
        name: `Geschossdecke Hauptriegel · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
      });

      // Spine West Curtain Wall (Glazed Atrium) & Cladding
      addBimBox(grp, 0.45, wallH, 10.0, -8.3, y + slabH, 6.5, MATS.glass, {
        id: idx === 4 ? 'win-512' : undefined,
        ifcClass: 'IfcWindow',
        name: `Pfosten-Riegel-Fassade Atrium · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Aluminium Pfosten-Riegel · 3-fach Sonnenschutzglas',
      });
      addBimBox(grp, 0.6, wallH, 13.5, -8.3, y + slabH, -5.2, MATS.upperWall, {
        id: idx === 2 ? 'wall-301' : undefined,
        ifcClass: 'IfcWallStandardCase',
        name: `Außenwand STB 240 mm · Westriegel ${st.key}`,
        storey: st.label,
        elevation: st.elev,
      });

      // Central Staircase Core B (IfcStair)
      addBimBox(grp, 3.2, wallH, 4.4, -3.5, y + slabH, -1.5, MATS.stair, {
        id: idx === 3 ? 'stair-601' : undefined,
        ifcClass: 'IfcStair',
        name: `Haupttreppe Treppenhaus Kern B · ${st.key}`,
        storey: st.label,
        elevation: st.elev,
        material: 'Stahlbetonfertigteil C35/45',
      });

      // Three Parallel East Fingers / Wings (South Wing z=8.5, Mid Wing z=0, North Wing z=-8.5)
      const wingZs = [8.2, 0.0, -8.2];
      wingZs.forEach((wz, wi) => {
        if (idx === 5 && wi === 0) return; // Stepped terrace on South wing at Level 6
        addBimBox(grp, 16.5, slabH, 5.6, 8.0, y, wz, MATS.slab, {
          ifcClass: 'IfcSlab',
          name: `Deckenplatte Ostflügel ${wi + 1} · ${st.key}`,
          storey: st.label,
          elevation: st.elev,
        });
        // Spandrel wall + continuous ribbon window
        addBimBox(grp, 16.4, wallH * 0.42, 5.5, 8.0, y + slabH, wz, MATS.wingWall, {
          ifcClass: 'IfcWallStandardCase',
          name: `Brüstungsband Ostflügel ${wi + 1} · ${st.key}`,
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
            name: `Fensterband Ostflügel ${wi + 1} · ${st.key}`,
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
        name: 'Technikgeschoss Decke · Level 7A',
        storey: st.label,
        elevation: st.elev,
      });
      addBimBox(grp, 9.2, wallH, 21.6, -3.5, y + slabH, -1.0, MATS.upperWall, {
        ifcClass: 'IfcWallStandardCase',
        name: 'Fassade Technikzentrale · Level 7A',
        storey: st.label,
        elevation: st.elev,
      });
    }

    if (idx === 7) {
      // Main Roof Slab & Helipad Deck
      addBimBox(grp, 9.5, 0.35, 22.0, -3.5, y, -1.0, MATS.slab, {
        ifcClass: 'IfcSlab',
        name: 'Flachdach Hauptriegel · Level 7',
        storey: st.label,
        elevation: st.elev,
      });
      addBimBox(grp, 7.2, 0.25, 7.2, -3.5, y + 0.35, -3.0, MATS.helipad, {
        ifcClass: 'IfcSlab',
        name: 'Hubschrauberlandeplatz · Helipad H1',
        storey: st.label,
        elevation: st.elev,
      });
      // Helicopter Proxy on Helipad (matches snapshot!)
      addBimBox(grp, 2.2, 0.85, 1.1, -3.5, y + 0.6, -3.0, MATS.heliBlue, {
        ifcClass: 'IfcBuildingElementProxy',
        name: 'Rettungshubschrauber (Proxy-Referenzmodell)',
        storey: st.label,
        elevation: st.elev,
      });
      addBimBox(grp, 4.4, 0.08, 0.25, -3.5, y + 1.5, -3.0, MATS.heliYellow, {
        ifcClass: 'IfcBuildingElementProxy',
        name: 'Hauptrotor Rettungshubschrauber',
        storey: st.label,
        elevation: st.elev,
      });
    }
  });

  // Create MEP Discipline Groups (Initially hidden until loaded in Struktur tree)
  const mepSpecs = [
    { name: 'Lüftung', mat: MATS.hvac, zOff: -1.5, yOff: 14.5 },
    { name: 'Elektro', mat: MATS.elektro, zOff: 2.0, yOff: 11.5 },
    { name: 'Sanitär', mat: MATS.sanitaer, zOff: -4.5, yOff: 8.5 },
    { name: 'Tragwerk', mat: MATS.column, zOff: 0, yOff: 5.5 },
    { name: 'Sprinkler', mat: MATS.sprinkler, zOff: 4.5, yOff: 17.5 },
    { name: 'Brandmelder', mat: MATS.sprinkler, zOff: -6.5, yOff: 20.0 },
  ];

  mepSpecs.forEach((sp) => {
    const dGrp = new THREE.Group();
    dGrp.visible = false;
    disciplineGroups[sp.name] = dGrp;
    bimRoot.add(dGrp);

    for (let i = -10; i <= 10; i += 5) {
      addBimBox(dGrp, 22, 0.45, 0.65, 2, sp.yOff, i * 0.8 + sp.zOff * 0.3, sp.mat, {
        ifcClass: 'IfcFlowTerminal',
        name: `${sp.name} Haupttrasse Strang ${i + 15}`,
        model: sp.name,
        storey: 'IfcBuildingStorey/Level 4',
        elevation: '+16,00 m',
        material: `${sp.name} Systemleitung verzinkt`,
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 4. Selection & Filter Highlighting in 3D
  // ---------------------------------------------------------------------------
  const highlightEmissive = new THREE.Color(0xfe4d02);
  const filterEmissive = new THREE.Color(0x0284c7);

  function updateMaterialsForState(filteredClass = null) {
    selectableMeshes.forEach((m) => {
      const isSelected = state.selectedMesh === m;
      const isFiltered = filteredClass && m.userData.ifcClass === filteredClass;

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
        if (state.xray) {
          m.material.transparent = true;
          m.material.opacity = 0.24;
        } else {
          m.material.transparent = m.userData.baseTransparent;
          m.material.opacity = m.userData.baseOpacity;
        }
      }
      m.material.needsUpdate = true;
    });
  }

  // ---------------------------------------------------------------------------
  // 5. 3D Measurement Lines & Projected BCF Pins
  // ---------------------------------------------------------------------------
  const measureGroup = new THREE.Group();
  scene.add(measureGroup);

  // Create DOM pins for the 6 BCF issues inside #v2BcfPinsLayer
  const bcfPinEls = {};
  if (bcfPinsLayer) {
    BCF_ISSUES.forEach((iss, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `v2-bcf-pin ${iss.status === 'in Arbeit' ? 'in-progress' : ''}`;
      btn.dataset.bcfId = iss.id;
      btn.title = `BCF #${iss.id} · ${iss.title}`;
      btn.textContent = String(6 - idx);
      bcfPinsLayer.appendChild(btn);
      bcfPinEls[iss.id] = btn;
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
    // Update BCF pin screen positions
    if (state.activeTab === 'bcf') {
      BCF_ISSUES.forEach((iss) => {
        const el = bcfPinEls[iss.id];
        if (!el) return;
        const p = projectTo2D(iss.pos3D);
        el.style.left = `${p.x}px`;
        el.style.top = `${p.y}px`;
      });
    }

    // Update Measurement 2D SVG overlay
    if (measureSvg) {
      if (state.measurePoints3D.length === 0) {
        measureSvg.innerHTML = '';
      } else if (state.measurePoints3D.length === 1) {
        const p1 = projectTo2D(state.measurePoints3D[0]);
        measureSvg.innerHTML = `<circle cx="${p1.x}" cy="${p1.y}" r="5" fill="#FE4D02" stroke="#FFFFFF" stroke-width="2" />`;
      } else {
        const [v1, v2] = state.measurePoints3D;
        const p1 = projectTo2D(v1);
        const p2 = projectTo2D(v2);
        const dist = v1.distanceTo(v2).toFixed(2).replace('.', ',');
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        measureSvg.innerHTML = `
          <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#FE4D02" stroke-width="2.2" stroke-dasharray="5,3" />
          <circle cx="${p1.x}" cy="${p1.y}" r="5" fill="#FE4D02" stroke="#FFFFFF" stroke-width="2" />
          <circle cx="${p2.x}" cy="${p2.y}" r="5" fill="#FE4D02" stroke="#FFFFFF" stroke-width="2" />
          <g transform="translate(0, -12)">
            <rect x="${mx - 34}" y="${my - 11}" width="68" height="22" rx="4" fill="#121726" />
            <text x="${mx}" y="${my + 1}" fill="#FFFFFF" font-size="11" font-weight="600" text-anchor="middle" dominant-baseline="middle">${dist} m</text>
          </g>
        `;
      }
    }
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

  let isDragging = false;
  let isPanning = false;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    isPanning = e.button === 2 || e.button === 1 || e.ctrlKey || e.shiftKey;
    downX = e.clientX;
    downY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    if (isPanning) {
      const panSpeed = spherical.radius * 0.0012;
      const right = new THREE.Vector3().setFromMatrixColumn(activeCamera.matrix, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(activeCamera.matrix, 1);
      camTarget.addScaledVector(right, -dx * panSpeed);
      camTarget.addScaledVector(up, dy * panSpeed);
    } else {
      spherical.theta -= dx * 0.0065;
      spherical.phi -= dy * 0.0055;
    }
    syncCameraFromSpherical();
  });

  window.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const moveDist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moveDist < 5 && e.button === 0) {
      handleCanvasClick(e);
    }
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      spherical.radius *= e.deltaY > 0 ? 1.08 : 0.92;
      syncCameraFromSpherical();
    },
    { passive: false }
  );

  function handleCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, activeCamera);

    const visibleMeshes = selectableMeshes.filter((m) => {
      let p = m;
      while (p) {
        if (!p.visible) return false;
        p = p.parent;
      }
      return true;
    });

    const hits = raycaster.intersectObjects(visibleMeshes, false);

    if (state.measureMode) {
      if (hits.length > 0) {
        const pt = hits[0].point.clone();
        if (state.measurePoints3D.length >= 2) {
          state.measurePoints3D = [pt];
        } else {
          state.measurePoints3D.push(pt);
        }
        const measureStatus = document.getElementById('v2MeasureStatus');
        if (measureStatus) {
          if (state.measurePoints3D.length === 1) {
            measureStatus.textContent = '1. Punkt gesetzt – klicke 2. Punkt am Modell an';
          } else {
            const d = state.measurePoints3D[0]
              .distanceTo(state.measurePoints3D[1])
              .toFixed(2)
              .replace('.', ',');
            measureStatus.textContent = `Distanz: ${d} m`;
          }
        }
        updateOverlay2D();
      }
      return;
    }

    if (hits.length > 0) {
      const hitMesh = hits[0].object;
      selectMeshInInspector(hitMesh);
    } else {
      state.selectedMesh = null;
      updateMaterialsForState();
      clearObjectInspector();
    }
  }

  // Smooth Camera Animation Helper
  let animFrame = null;
  function animateCameraTo(targetTheta, targetPhi, targetRadius = spherical.radius, newTarget = null) {
    if (animFrame) cancelAnimationFrame(animFrame);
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
  function renderLoop() {
    requestAnimationFrame(renderLoop);
    if (renderer) renderer.render(scene, activeCamera);
    updateOverlay2D();
  }
  renderLoop();

  // ---------------------------------------------------------------------------
  // 7. Popovers: Gespeicherte Ansichten & Tastatur- und Maussteuerung (Hilfe)
  // ---------------------------------------------------------------------------
  const popperWrappers = Array.from(
    document.querySelectorAll('[data-radix-popper-content-wrapper]')
  );
  const savedViewsPopper = popperWrappers[0] || null;
  const helpPopper = popperWrappers[1] || null;

  const btnSavedViews = document.querySelector('button[title="Gespeicherte Ansichten"]');
  const btnHelp = document.querySelector('button[aria-label="Hilfe"]');
  const btnStandardViews = document.querySelector('button[title="Standardansichten"]');

  function positionPopper(wrapper, triggerBtn, alignRight = true) {
    if (!wrapper || !triggerBtn) return;
    const rect = triggerBtn.getBoundingClientRect();
    const popWidth = wrapper === helpPopper ? 350 : 256;
    const left = alignRight ? Math.max(12, rect.right - popWidth) : Math.max(12, rect.left);
    const top = rect.bottom + 8;
    wrapper.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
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

  function renderSavedViewsList() {
    if (!savedViewsPopper) return;
    const listContainer = savedViewsPopper.querySelector('.mt-2');
    const input = savedViewsPopper.querySelector('input[placeholder*="Aktuelle Ansicht"]');
    const saveBtn = savedViewsPopper.querySelector('button[title="Speichern"]');

    if (input && saveBtn && !input.dataset.bound) {
      input.dataset.bound = '1';
      input.addEventListener('input', () => {
        saveBtn.disabled = !input.value.trim();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && input.value.trim()) saveBtn.click();
      });
      saveBtn.addEventListener('click', () => {
        const name = input.value.trim();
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
      });
    }

    if (!listContainer) return;
    listContainer.innerHTML = state.savedViews
      .map(
        (v, idx) => `
      <div class="group flex items-center justify-between rounded-md px-2 py-1.5 text-[11px] hover:bg-muted cursor-pointer" data-view-idx="${idx}">
        <span class="truncate font-medium text-foreground">${v.name}</span>
        <button type="button" data-del-view="${idx}" title="Ansicht löschen" class="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground px-1">×</button>
      </div>`
      )
      .join('');

    listContainer.querySelectorAll('[data-view-idx]').forEach((row) => {
      row.addEventListener('click', (e) => {
        const delIdx = e.target.getAttribute('data-del-view');
        if (delIdx !== null) {
          e.stopPropagation();
          state.savedViews.splice(Number(delIdx), 1);
          renderSavedViewsList();
          return;
        }
        const v = state.savedViews[Number(row.dataset.viewIdx)];
        if (v) {
          animateCameraTo(v.theta, v.phi, v.radius, v.target);
        }
      });
    });
  }

  // Standardansichten inline expansion
  const STANDARD_ANGLES = {
    Vorne: { theta: 0, phi: Math.PI / 2 },
    Hinten: { theta: Math.PI, phi: Math.PI / 2 },
    Rechts: { theta: Math.PI / 2, phi: Math.PI / 2 },
    Links: { theta: -Math.PI / 2, phi: Math.PI / 2 },
    Oben: { theta: 0, phi: 0.08 },
    Unten: { theta: 0, phi: Math.PI - 0.08 },
  };

  if (btnStandardViews) {
    const stdContainer = document.createElement('div');
    stdContainer.className = 'hidden items-center gap-0.5 px-1';
    stdContainer.innerHTML = Object.keys(STANDARD_ANGLES)
      .map(
        (label) =>
          `<button type="button" data-std-view="${label}" class="h-7 rounded px-2 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">${label}</button>`
      )
      .join('');
    btnStandardViews.insertAdjacentElement('afterend', stdContainer);

    btnStandardViews.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = stdContainer.classList.contains('hidden');
      stdContainer.classList.toggle('hidden', !isHidden);
      stdContainer.classList.toggle('flex', isHidden);
      const chev = btnStandardViews.querySelector('.lucide-chevron-right');
      if (chev) chev.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
    });

    stdContainer.querySelectorAll('[data-std-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cfg = STANDARD_ANGLES[btn.dataset.stdView];
        if (cfg) animateCameraTo(cfg.theta, cfg.phi, 68, [1, 7.5, 0]);
      });
    });
  }

  // ViewCube Clicks
  if (viewCubeNav) {
    viewCubeNav.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const title = btn.getAttribute('title') || btn.textContent.trim();
        if (STANDARD_ANGLES[title]) {
          animateCameraTo(STANDARD_ANGLES[title].theta, STANDARD_ANGLES[title].phi);
        } else if (title === 'Ecke') {
          animateCameraTo(spherical.theta + Math.PI / 4, 1.05);
        } else {
          animateCameraTo(spherical.theta + Math.PI / 6, 1.15);
        }
      });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setPopperOpen(savedViewsPopper, btnSavedViews, false);
      setPopperOpen(helpPopper, btnHelp, false);
    }
  });

  // ---------------------------------------------------------------------------
  // 8. Top 3D Toolbar Buttons
  // ---------------------------------------------------------------------------
  const btnHome = document.querySelector('button[title="Startansicht"]');
  const btnSelect = document.querySelector('button[title="Auswählen"]');
  const btnXray = document.querySelector('button[title="Transparent machen"]');
  const btnFly = document.querySelector('button[title="Zu Flugmodus wechseln"]');
  const btnMeasure = document.querySelector('button[title="Messen"]');
  const btnSection = document.querySelector('button[title="Schnitt"]');
  const btnGrid = document.querySelector('button[title="Raster"]');
  const btnViewCube = document.querySelector('button[title="Ansichtswürfel"]');
  const btnOrtho = document.querySelector('button[title*="Perspektivisch"]');

  const sectionHud = document.getElementById('v2SectionHud');
  const sectionSlider = document.getElementById('v2SectionSlider');
  const sectionLabel = document.getElementById('v2SectionLabel');
  const sectionReset = document.getElementById('v2SectionReset');
  const measureHud = document.getElementById('v2MeasureHud');
  const measureClear = document.getElementById('v2MeasureClear');

  if (btnXray) btnXray.removeAttribute('disabled');

  function setToolbarBtnActive(btn, active) {
    if (!btn) return;
    btn.classList.toggle('bg-primary', active);
    btn.classList.toggle('text-primary-foreground', active);
    btn.classList.toggle('text-muted-foreground', !active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  }

  const measureClose = document.getElementById('v2MeasureClose');
  const sectionClose = document.getElementById('v2SectionClose');

  function closeMeasureTool() {
    state.measureMode = false;
    state.measurePoints3D = [];
    if (measureSvg) measureSvg.innerHTML = '';
    const measureStatus = document.getElementById('v2MeasureStatus');
    if (measureStatus) measureStatus.textContent = 'Klicke 2 Punkte am 3D-Modell an';
    setToolbarBtnActive(btnMeasure, false);
    setToolbarBtnActive(btnSelect, true);
    if (measureHud) measureHud.classList.add('hidden');
    if (modelStage) modelStage.classList.remove('mode-measure');
    updateOverlay2D();
  }

  function openMeasureTool() {
    state.measureMode = true;
    setToolbarBtnActive(btnMeasure, true);
    setToolbarBtnActive(btnSelect, false);
    if (measureHud) measureHud.classList.remove('hidden');
    if (modelStage) modelStage.classList.add('mode-measure');
  }

  if (btnHome) {
    btnHome.addEventListener('click', () => {
      animateCameraTo(0.58, 1.12, 105, [1, 8.0, 0]);
    });
  }

  if (btnSelect) {
    btnSelect.addEventListener('click', () => {
      closeMeasureTool();
    });
  }

  if (btnXray) {
    btnXray.addEventListener('click', () => {
      state.xray = !state.xray;
      setToolbarBtnActive(btnXray, state.xray);
      updateMaterialsForState();
    });
  }

  if (btnFly) {
    btnFly.addEventListener('click', () => {
      state.flyMode = !state.flyMode;
      setToolbarBtnActive(btnFly, state.flyMode);
    });
  }

  if (btnMeasure) {
    btnMeasure.addEventListener('click', () => {
      if (state.measureMode) {
        closeMeasureTool();
      } else {
        openMeasureTool();
      }
    });
  }

  if (measureClear) {
    measureClear.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      closeMeasureTool();
    });
  }

  if (measureClose) {
    measureClose.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      closeMeasureTool();
    });
  }

  function closeSectionTool() {
    state.sectionMode = false;
    setToolbarBtnActive(btnSection, false);
    if (sectionHud) sectionHud.classList.add('hidden');
    if (sectionPlaneMesh) sectionPlaneMesh.visible = false;
    if (clipPlane) clipPlane.constant = 40;
    if (sectionSlider) sectionSlider.value = '38';
    if (sectionLabel) sectionLabel.textContent = '+38,00 m';
  }

  function openSectionTool() {
    state.sectionMode = true;
    setToolbarBtnActive(btnSection, true);
    if (sectionHud) sectionHud.classList.remove('hidden');
    if (sectionPlaneMesh) sectionPlaneMesh.visible = true;
    if (sectionSlider) {
      const val = Number(sectionSlider.value);
      clipPlane.constant = val * 0.65;
      sectionPlaneMesh.position.y = val * 0.65;
    }
  }

  if (btnSection) {
    btnSection.addEventListener('click', () => {
      if (state.sectionMode) {
        closeSectionTool();
      } else {
        openSectionTool();
      }
    });
  }

  if (sectionClose) {
    sectionClose.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      closeSectionTool();
    });
  }

  if (sectionSlider) {
    sectionSlider.addEventListener('input', () => {
      const meters = Number(sectionSlider.value);
      const yCut = meters * 0.65;
      clipPlane.constant = yCut;
      sectionPlaneMesh.visible = true;
      sectionPlaneMesh.position.y = yCut;
      if (sectionLabel) {
        sectionLabel.textContent = `+${meters.toFixed(2).replace('.', ',')} m`;
      }
    });
  }

  if (sectionReset && sectionSlider) {
    sectionReset.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      sectionSlider.value = '38';
      clipPlane.constant = 40;
      if (sectionPlaneMesh) sectionPlaneMesh.position.y = 24.7;
      if (sectionLabel) sectionLabel.textContent = '+38,00 m';
    });
  }

  if (btnGrid) {
    btnGrid.addEventListener('click', () => {
      state.gridVisible = !state.gridVisible;
      gridHelper.visible = state.gridVisible;
      setToolbarBtnActive(btnGrid, state.gridVisible);
    });
  }

  if (btnViewCube) {
    btnViewCube.addEventListener('click', () => {
      state.viewCubeVisible = !state.viewCubeVisible;
      if (viewCubeNav) viewCubeNav.style.display = state.viewCubeVisible ? 'block' : 'none';
      setToolbarBtnActive(btnViewCube, state.viewCubeVisible);
    });
  }

  if (btnOrtho) {
    btnOrtho.addEventListener('click', () => {
      state.orthoMode = !state.orthoMode;
      activeCamera = state.orthoMode ? orthoCam : perspCam;
      syncCameraFromSpherical();
      setToolbarBtnActive(btnOrtho, state.orthoMode);
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Right Panel Tabs (Objekt, Filter, BCF) & Objekt Inspector
  // ---------------------------------------------------------------------------
  const rightAside = document.querySelector('aside.right-0');
  const tabObjektPanel = document.getElementById('v2TabObjekt');
  const tabFilterPanel = document.getElementById('v2TabFilter');
  const tabBcfPanel = document.getElementById('v2TabBcf');

  const rightHeaderBar = rightAside?.querySelector('.ds-tabs-bar') ||
    rightAside?.querySelector('.border-b.p-1\\.5');
  const rightHeaderBtns = rightHeaderBar
    ? Array.from(rightHeaderBar.querySelectorAll('button'))
    : [];

  const btnCollapseRight = document.getElementById('v2CollapseRightPanelBtn') ||
    rightAside?.querySelector('button[title="Seitenleiste einklappen"]') ||
    rightHeaderBtns[0];

  const isFirstCollapse = rightHeaderBtns[0] === btnCollapseRight ||
    rightHeaderBtns[0]?.title?.includes('einklappen') ||
    rightHeaderBtns[0]?.id === 'v2CollapseRightPanelBtn';
  const tabOffset = isFirstCollapse ? 1 : 0;

  const btnTabObjekt = rightHeaderBtns[tabOffset];
  const btnTabFilter = rightHeaderBtns[tabOffset + 1];
  const btnTabBcf = rightHeaderBtns[tabOffset + 2];
  const btnOpenRight = document.getElementById('v2OpenRightPanelBtn');

  function switchRightTab(tabName) {
    state.activeTab = tabName;
    document.body.dataset.activeTab = tabName;
    const tabs = [
      { key: 'objekt', btn: btnTabObjekt, panel: tabObjektPanel },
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
        panel.classList.toggle('flex', active && key !== 'objekt');
      }
    });
  }

  if (btnTabObjekt) btnTabObjekt.addEventListener('click', () => switchRightTab('objekt'));
  if (btnTabFilter) btnTabFilter.addEventListener('click', () => switchRightTab('filter'));
  if (btnTabBcf) btnTabBcf.addEventListener('click', () => switchRightTab('bcf'));

  function updateRightPanelState(isCollapsed) {
    state.rightCollapsed = isCollapsed;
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

  const objektEmpty = document.getElementById('v2ObjektEmpty');
  const objektDetail = document.getElementById('v2ObjektDetail');

  function clearObjectInspector() {
    if (objektDetail && objektEmpty) {
      objektDetail.classList.add('hidden');
      objektEmpty.classList.remove('hidden');
    }
  }

  function selectMeshInInspector(mesh) {
    state.selectedMesh = mesh;
    updateMaterialsForState();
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
        LoadBearing: ud.ifcClass.includes('Slab') || ud.ifcClass.includes('Column') ? 'Ja' : 'Nein',
        IsExternal: 'Ja',
        FireRating: 'REI 90',
      },
      quantities: {
        Length: `${ud.dims?.w || '6.00'} m`,
        Height: `${ud.dims?.h || '3.00'} m`,
        Depth: `${ud.dims?.d || '0.30'} m`,
      },
    };

    if (objektEmpty && objektDetail) {
      objektEmpty.classList.add('hidden');
      objektDetail.classList.remove('hidden');

      const psetRows = Object.entries(info.pset)
        .map(
          ([k, v]) => `
        <div class="flex items-center justify-between border-b border-border/60 py-1.5 last:border-0">
          <span class="text-muted-foreground">${k}</span>
          <span class="font-medium text-foreground text-right">${v}</span>
        </div>`
        )
        .join('');

      const qtyRows = Object.entries(info.quantities)
        .map(
          ([k, v]) => `
        <div class="flex items-center justify-between border-b border-border/60 py-1.5 last:border-0">
          <span class="text-muted-foreground">${k}</span>
          <span class="font-mono font-medium text-foreground">${v}</span>
        </div>`
        )
        .join('');

      objektDetail.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="rounded bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">${info.ifcClass}</span>
          <button type="button" id="v2ObjektClearBtn" class="text-[10px] text-muted-foreground hover:text-foreground">Auswahl aufheben ×</button>
        </div>
        <div>
          <div class="text-[13px] font-semibold text-heading leading-snug">${info.name}</div>
          <div class="mt-0.5 font-mono text-[10px] text-muted-foreground">GlobalId: ${info.globalId}</div>
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          <button type="button" id="v2ObjFocusBtn" class="flex h-7 items-center justify-center rounded-md border border-border bg-background text-[10px] font-medium hover:border-primary hover:text-primary">Fokussieren</button>
          <button type="button" id="v2ObjXrayBtn" class="flex h-7 items-center justify-center rounded-md border border-border bg-background text-[10px] font-medium hover:border-primary hover:text-primary">Transparent</button>
          <button type="button" id="v2ObjBcfBtn" class="flex h-7 items-center justify-center rounded-md bg-primary text-[10px] font-semibold text-primary-foreground hover:bg-primary/90">BCF-Issue</button>
        </div>
        <section class="rounded-md border border-border bg-background p-2.5 space-y-1">
          <div class="text-[10px] font-semibold text-primary mb-1">Basisdaten &amp; Verortung</div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Bauteil-Nr. (Tag)</span><span class="font-mono font-medium">${info.tag}</span></div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Fachmodell</span><span class="font-medium">${info.model}</span></div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Geschoss</span><span class="font-medium">${info.storey}</span></div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Kote</span><span class="font-mono">${info.elevation}</span></div>
          <div class="flex items-center justify-between py-1"><span class="text-muted-foreground">Material</span><span class="font-medium text-right max-w-[11rem]">${info.material}</span></div>
        </section>
        <section class="rounded-md border border-border bg-background p-2.5 space-y-0.5">
          <div class="text-[10px] font-semibold text-primary mb-1">${info.psetName}</div>
          ${psetRows}
        </section>
        <section class="rounded-md border border-border bg-background p-2.5 space-y-0.5">
          <div class="text-[10px] font-semibold text-primary mb-1">BaseQuantities (Mengen)</div>
          ${qtyRows}
        </section>
      `;

      document.getElementById('v2ObjektClearBtn')?.addEventListener('click', () => {
        state.selectedMesh = null;
        updateMaterialsForState();
        clearObjectInspector();
      });

      document.getElementById('v2ObjFocusBtn')?.addEventListener('click', () => {
        const worldPos = new THREE.Vector3();
        mesh.getWorldPosition(worldPos);
        animateCameraTo(spherical.theta, spherical.phi, 36, [worldPos.x, worldPos.y, worldPos.z]);
      });

      document.getElementById('v2ObjXrayBtn')?.addEventListener('click', () => {
        state.xray = !state.xray;
        setToolbarBtnActive(btnXray, state.xray);
        updateMaterialsForState();
      });

      document.getElementById('v2ObjBcfBtn')?.addEventListener('click', () => {
        switchRightTab('bcf');
      });
    }

    switchRightTab('objekt');
  }

  function selectObjectById(objId) {
    const found =
      selectableMeshes.find((m) => m.userData.id === objId) || selectableMeshes[0];
    if (found) selectMeshInInspector(found);
  }

  document.querySelectorAll('[data-obj-id]').forEach((el) => {
    el.addEventListener('click', () => selectObjectById(el.dataset.objId));
  });

  // ---------------------------------------------------------------------------
  // 10. Filter Tab Logic (Highlights Matching 3D Meshes!)
  // ---------------------------------------------------------------------------
  if (tabFilterPanel) {
    const valInput = tabFilterPanel.querySelector('input[list]');
    const searchSelectBtn = Array.from(tabFilterPanel.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Suchen & auswählen')
    );
    const countBadge = searchSelectBtn ? searchSelectBtn.querySelector('span.rounded-full') : null;
    const addSelectBtn = tabFilterPanel.querySelector('button[title="Zur Auswahl hinzufügen"]');
    const remSelectBtn = tabFilterPanel.querySelector('button[title="Aus Auswahl entfernen"]');
    const addFilterRowBtn = Array.from(tabFilterPanel.querySelectorAll('button')).find(
      (b) => b.textContent.trim() === 'Filter'
    );
    const addGroupBtn = Array.from(tabFilterPanel.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Suchgruppe hinzufügen')
    );
    const saveNameInput = tabFilterPanel.querySelector('input[placeholder*="Suche benennen"]');
    const saveFilterBtn = Array.from(tabFilterPanel.querySelectorAll('button')).find((b) =>
      b.textContent.trim() === 'Speichern'
    );
    const savedFiltersBox = tabFilterPanel.querySelector('.bg-muted\\/60');
    const selectionSection = tabFilterPanel.querySelectorAll('section')[1];

    function getCurrentMatchCount() {
      const rawVal = valInput ? valInput.value.trim() : '';
      if (!rawVal) return 0;
      if (IFC_CLASS_COUNTS[rawVal] !== undefined) return IFC_CLASS_COUNTS[rawVal];
      const matchKey = Object.keys(IFC_CLASS_COUNTS).find((k) =>
        k.toLowerCase().includes(rawVal.toLowerCase())
      );
      return matchKey ? IFC_CLASS_COUNTS[matchKey] : 42;
    }

    function updateFilterMatchBadge() {
      if (countBadge) countBadge.textContent = String(getCurrentMatchCount());
    }

    if (valInput) {
      valInput.addEventListener('input', updateFilterMatchBadge);
      valInput.addEventListener('change', updateFilterMatchBadge);
    }

    function renderSelectionResults(count, label) {
      if (!selectionSection) return;
      const counterSpan = selectionSection.querySelector('.tabular-nums');
      const resultBox = selectionSection.lastElementChild;
      if (counterSpan) counterSpan.textContent = `${count} ausgewählt`;
      if (!resultBox) return;

      if (count === 0) {
        updateMaterialsForState(null);
        resultBox.className =
          'rounded-md border border-dashed border-border px-3 py-5 text-center text-[11px] italic text-muted-foreground';
        resultBox.innerHTML = 'Noch keine Elemente ausgewählt. Starte eine Suche.';
        return;
      }

      const clsName = label || 'IfcWallStandardCase';
      updateMaterialsForState(clsName);

      const matchingMeshes = selectableMeshes
        .filter((m) => m.userData.ifcClass === clsName)
        .slice(0, 5);

      resultBox.className = 'space-y-1.5';
      resultBox.innerHTML = `
        <div class="rounded-md border border-border bg-background p-2 space-y-1">
          <div class="flex items-center justify-between text-[11px] font-semibold text-foreground">
            <span>${clsName}</span>
            <span class="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary">${count} Bauteile</span>
          </div>
          <div class="space-y-1 pt-1" id="v2MatchedList"></div>
        </div>
      `;

      const listEl = resultBox.querySelector('#v2MatchedList');
      (matchingMeshes.length ? matchingMeshes : selectableMeshes.slice(0, 3)).forEach((m) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className =
          'flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] hover:bg-muted';
        b.innerHTML = `<span class="truncate">${m.userData.name}</span><span class="text-[10px] text-primary shrink-0 ml-1">3D Fokus ›</span>`;
        b.addEventListener('click', () => selectMeshInInspector(m));
        listEl.appendChild(b);
      });
    }

    if (searchSelectBtn) {
      searchSelectBtn.addEventListener('click', () => {
        let count = getCurrentMatchCount();
        let label = valInput ? valInput.value.trim() : '';
        if (count === 0) {
          label = 'IfcWindow';
          if (valInput) valInput.value = label;
          count = IFC_CLASS_COUNTS[label];
          updateFilterMatchBadge();
        }
        renderSelectionResults(count, label);
      });
    }

    if (addSelectBtn) addSelectBtn.addEventListener('click', () => searchSelectBtn?.click());
    if (remSelectBtn) remSelectBtn.addEventListener('click', () => renderSelectionResults(0, ''));

    if (addFilterRowBtn) {
      const groupCard = addFilterRowBtn.closest('.rounded-md.border.bg-background');
      const rowsList = groupCard ? groupCard.querySelector('.space-y-1') : null;
      if (rowsList) {
        addFilterRowBtn.addEventListener('click', () => {
          const clone = rowsList.firstElementChild.cloneNode(true);
          const inp = clone.querySelector('input[list]');
          if (inp) inp.value = '';
          clone.querySelector('button[title="Filter entfernen"]')?.addEventListener('click', () =>
            clone.remove()
          );
          rowsList.appendChild(clone);
        });
      }
    }

    if (addGroupBtn) {
      let groupCounter = 1;
      addGroupBtn.addEventListener('click', () => {
        groupCounter += 1;
        const firstGroup = tabFilterPanel.querySelector('.rounded-md.border.bg-background.p-2');
        if (!firstGroup) return;
        const clone = firstGroup.cloneNode(true);
        const titleInput = clone.querySelector('input[title="Gruppe benennen"]');
        if (titleInput) titleInput.placeholder = `Gruppe ${groupCounter}`;
        clone.querySelector('button[title="Gruppe entfernen"]')?.addEventListener('click', () =>
          clone.remove()
        );
        addGroupBtn.parentElement.insertBefore(clone, addGroupBtn);
      });
    }

    if (saveNameInput && saveFilterBtn && savedFiltersBox) {
      saveNameInput.addEventListener('input', () => {
        saveFilterBtn.disabled = !saveNameInput.value.trim();
      });
      saveFilterBtn.addEventListener('click', () => {
        const name = saveNameInput.value.trim();
        if (!name) return;
        const cls = (valInput && valInput.value.trim()) || 'IfcWindow';
        state.savedFilters.push({ name, cls });
        saveNameInput.value = '';
        saveFilterBtn.disabled = true;

        const body = savedFiltersBox.lastElementChild;
        if (body) {
          body.className = 'flex flex-wrap gap-1 pt-1';
          body.innerHTML = state.savedFilters
            .map(
              (sf, i) => `
              <button type="button" data-sf-idx="${i}" class="inline-flex items-center gap-1 rounded bg-card border border-border px-2 py-0.5 text-[10px] font-medium text-foreground hover:border-primary hover:text-primary">
                <span>${sf.name}</span>
                <span class="text-muted-foreground">(${sf.cls})</span>
              </button>`
            )
            .join('');
          body.querySelectorAll('[data-sf-idx]').forEach((chip) => {
            chip.addEventListener('click', () => {
              const sf = state.savedFilters[Number(chip.dataset.sfIdx)];
              if (sf && valInput) {
                valInput.value = sf.cls;
                updateFilterMatchBadge();
                searchSelectBtn?.click();
              }
            });
          });
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 11. BCF Tab Interactive Logic
  // ---------------------------------------------------------------------------
  if (tabBcfPanel) {
    const bcfHeader = tabBcfPanel.firstElementChild;
    const bcfListContainer = tabBcfPanel.children[1];
    const bcfSearchInput = tabBcfPanel.querySelector('input[placeholder="Issues durchsuchen"]');
    const bcfFilterBtn = bcfHeader ? bcfHeader.querySelector('button') : null;
    const bcfCountBadge = bcfHeader ? bcfHeader.querySelector('.tabular-nums') : null;

    const filterPillsBar = document.createElement('div');
    filterPillsBar.className = 'hidden flex-wrap gap-1 pt-2';
    filterPillsBar.innerHTML = [
      { key: 'all', label: 'Alle (6)' },
      { key: 'offen', label: 'Offen (5)' },
      { key: 'in Arbeit', label: 'In Arbeit (1)' },
    ]
      .map(
        (f) =>
          `<button type="button" data-bcf-filter="${f.key}" class="rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors ${
            f.key === 'all'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-background text-muted-foreground hover:text-foreground'
          }">${f.label}</button>`
      )
      .join('');
    if (bcfHeader) bcfHeader.appendChild(filterPillsBar);

    const bcfDetailView = document.createElement('div');
    bcfDetailView.className =
      'hidden min-h-0 flex-1 flex-col overflow-y-auto p-3 text-[11px] space-y-3';
    tabBcfPanel.appendChild(bcfDetailView);

    bcfFilterBtn?.addEventListener('click', () => {
      const isHidden = filterPillsBar.classList.contains('hidden');
      filterPillsBar.classList.toggle('hidden', !isHidden);
      filterPillsBar.classList.toggle('flex', isHidden);
    });

    filterPillsBar.querySelectorAll('[data-bcf-filter]').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.bcfStatusFilter = pill.dataset.bcfFilter;
        filterPillsBar.querySelectorAll('[data-bcf-filter]').forEach((p) => {
          const active = p.dataset.bcfFilter === state.bcfStatusFilter;
          p.className = `rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors ${
            active
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-background text-muted-foreground hover:text-foreground'
          }`;
        });
        renderBcfIssuesList();
      });
    });

    bcfSearchInput?.addEventListener('input', () => {
      state.bcfSearchQuery = bcfSearchInput.value.trim().toLowerCase();
      renderBcfIssuesList();
    });

    function renderBcfIssuesList() {
      if (!bcfListContainer) return;
      const filtered = BCF_ISSUES.filter((iss) => {
        const matchStatus =
          state.bcfStatusFilter === 'all' || iss.status === state.bcfStatusFilter;
        const matchQuery =
          !state.bcfSearchQuery ||
          iss.id.toLowerCase().includes(state.bcfSearchQuery) ||
          iss.title.toLowerCase().includes(state.bcfSearchQuery) ||
          iss.subtitle.toLowerCase().includes(state.bcfSearchQuery);
        return matchStatus && matchQuery;
      });

      if (bcfCountBadge) bcfCountBadge.textContent = String(filtered.length);

      const isDS = document.body.classList.contains('poolar-ds');
      bcfListContainer.innerHTML = filtered
        .map((iss) => {
          const statusLabel = isDS
            ? iss.status === 'offen'
              ? 'Offen'
              : iss.status === 'in Arbeit'
                ? 'In Arbeit'
                : 'Gelöst'
            : iss.status;
          const badgeCls = isDS
            ? iss.status === 'offen'
              ? 'ds-badge ds-badge-open'
              : iss.status === 'in Arbeit'
                ? 'ds-badge ds-badge-progress'
                : 'ds-badge ds-badge-resolved'
            : iss.status === 'offen'
              ? 'bg-primary/10 text-primary'
              : iss.status === 'in Arbeit'
                ? 'bg-info/10 text-info'
                : 'bg-muted text-foreground';
          return `
          <button type="button" data-issue-id="${iss.id}" class="w-full rounded-md border px-3 py-2.5 text-left transition-all border-border bg-background hover:border-primary/60 hover:bg-muted/50">
            <div class="flex items-center gap-2">
              <span class="font-mono text-[10px] text-muted-foreground">${isDS ? '#' : ''}${iss.id}</span>
              <span class="rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeCls}">${statusLabel}</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right ml-auto h-3.5 w-3.5 text-muted-foreground transition-transform"><path d="m9 18 6-6-6-6"></path></svg>
            </div>
            <div class="mt-1 truncate text-[12px] font-medium text-foreground">${iss.title}</div>
            <div class="mt-0.5 truncate text-[11px] text-muted-foreground">${iss.subtitle}</div>
          </button>`;
        })
        .join('');

      bcfListContainer.querySelectorAll('[data-issue-id]').forEach((card) => {
        card.addEventListener('click', () => openBcfIssueDetail(card.dataset.issueId));
      });
    }

    function openBcfIssueDetail(issueId) {
      const iss = BCF_ISSUES.find((x) => x.id === issueId);
      if (!iss) return;
      state.selectedBcfId = issueId;

      Object.entries(bcfPinEls).forEach(([id, el]) => {
        el.classList.toggle('active', id === issueId);
      });

      animateCameraTo(spherical.theta, 1.1, 42, [iss.pos3D.x, iss.pos3D.y, iss.pos3D.z]);

      if (bcfHeader) bcfHeader.classList.add('hidden');
      if (bcfListContainer) bcfListContainer.classList.add('hidden');
      bcfDetailView.classList.remove('hidden');
      bcfDetailView.classList.add('flex');

      const isDS = document.body.classList.contains('poolar-ds');
      const badgeCls = isDS
        ? iss.status === 'offen'
          ? 'ds-badge-open'
          : iss.status === 'in Arbeit'
            ? 'ds-badge-progress'
            : 'ds-badge-resolved'
        : iss.status === 'offen'
          ? 'bg-primary/10 text-primary'
          : iss.status === 'in Arbeit'
            ? 'bg-info/10 text-info'
            : 'bg-muted text-foreground';

      const commentsHtml =
        iss.comments.length === 0
          ? '<div class="text-[11px] italic text-muted-foreground">Noch keine Kommentare vorhanden.</div>'
          : iss.comments
              .map(
                (c) => `
              <div class="rounded-md border border-border bg-muted/40 p-2 space-y-1">
                <div class="flex items-center justify-between text-[10px]">
                  <span class="font-semibold text-foreground">${c.author}</span>
                  <span class="text-muted-foreground">${c.date}</span>
                </div>
                <p class="text-[11px] text-foreground leading-snug">${c.text}</p>
              </div>`
              )
              .join('');

      bcfDetailView.innerHTML = `
        <div class="flex items-center justify-between border-b border-border pb-2">
          <button type="button" id="v2BcfBackBtn" class="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground">
            <span>← Alle BCF-Issues</span>
          </button>
          <span class="font-mono text-[10px] text-muted-foreground">#${iss.id}</span>
        </div>
        <div class="space-y-1.5">
          <div class="flex items-center gap-2">
            <select id="v2BcfStatusSelect" class="h-6 rounded-full px-2.5 text-[10px] font-semibold outline-none border border-border ${badgeCls}">
              <option value="offen" ${iss.status === 'offen' ? 'selected' : ''}>${isDS ? 'Offen' : 'offen'}</option>
              <option value="in Arbeit" ${iss.status === 'in Arbeit' ? 'selected' : ''}>${isDS ? 'In Arbeit' : 'in Arbeit'}</option>
              <option value="gelöst" ${iss.status === 'gelöst' ? 'selected' : ''}>${isDS ? 'Gelöst' : 'gelöst'}</option>
            </select>
            <span class="ml-auto text-[10px] text-muted-foreground">Priorität: <strong class="text-foreground">${iss.priority}</strong></span>
          </div>
          <h4 class="text-[13px] font-semibold text-heading leading-snug">${iss.title}</h4>
          <p class="text-[11px] text-muted-foreground leading-relaxed">${iss.description}</p>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button type="button" id="v2BcfJumpCamBtn" class="flex h-7 items-center justify-center rounded-md bg-primary text-[10px] font-semibold text-primary-foreground hover:bg-primary/90">3D-Kameraansicht</button>
          <button type="button" id="v2BcfInspectElemBtn" class="flex h-7 items-center justify-center rounded-md border border-border bg-background text-[10px] font-medium hover:border-primary hover:text-primary">Verknüpftes Bauteil</button>
        </div>
        <section class="rounded-md border border-border bg-background p-2.5 space-y-1">
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Zuständig</span><span class="font-medium text-right">${iss.company}</span></div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Gewerk</span><span class="font-medium text-right max-w-[11rem] truncate">${iss.discipline}</span></div>
          <div class="flex items-center justify-between border-b border-border/60 py-1"><span class="text-muted-foreground">Frist</span><span class="font-mono font-medium">${iss.dueDate}</span></div>
          <div class="flex items-center justify-between py-1"><span class="text-muted-foreground">Erstellt am</span><span class="font-mono">${iss.createdAt}</span></div>
        </section>
        <section class="space-y-2 pt-1">
          <div class="text-[10px] font-semibold text-primary">Kommentare (${iss.comments.length})</div>
          <div class="space-y-1.5">${commentsHtml}</div>
          <div class="flex gap-1 pt-1">
            <input id="v2BcfCommentInput" placeholder="Kommentar hinzufügen…" class="h-7 flex-1 rounded-md border border-border bg-background px-2 text-[11px] outline-none focus:border-primary" />
            <button type="button" id="v2BcfCommentSend" class="h-7 rounded-md bg-primary px-2.5 text-[10px] font-semibold text-primary-foreground hover:bg-primary/90">Senden</button>
          </div>
        </section>
      `;

      document.getElementById('v2BcfBackBtn')?.addEventListener('click', () => {
        bcfDetailView.classList.add('hidden');
        bcfDetailView.classList.remove('flex');
        bcfHeader?.classList.remove('hidden');
        bcfListContainer?.classList.remove('hidden');
        Object.values(bcfPinEls).forEach((el) => el.classList.remove('active'));
        renderBcfIssuesList();
      });

      document.getElementById('v2BcfStatusSelect')?.addEventListener('change', (e) => {
        iss.status = e.target.value;
        openBcfIssueDetail(issueId);
      });

      document.getElementById('v2BcfJumpCamBtn')?.addEventListener('click', () => {
        animateCameraTo(spherical.theta + 0.4, 1.05, 38, [iss.pos3D.x, iss.pos3D.y, iss.pos3D.z]);
      });

      document.getElementById('v2BcfInspectElemBtn')?.addEventListener('click', () => {
        selectObjectById(iss.elementId || 'wall-301');
      });

      const commentInput = document.getElementById('v2BcfCommentInput');
      document.getElementById('v2BcfCommentSend')?.addEventListener('click', () => {
        const txt = commentInput?.value.trim();
        if (!txt) return;
        iss.comments.push({
          author: `Poolarserver GmbH (${state.role})`,
          date: 'Heute · Jetzt',
          text: txt,
        });
        openBcfIssueDetail(issueId);
      });

      switchRightTab('bcf');
    }

    bcfListContainer?.querySelectorAll('button').forEach((card, i) => {
      const iss = BCF_ISSUES[i];
      if (iss) {
        card.dataset.issueId = iss.id;
        card.addEventListener('click', () => openBcfIssueDetail(iss.id));
      }
    });

    Object.entries(bcfPinEls).forEach(([id, btn]) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openBcfIssueDetail(id);
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 12. Left Struktur Sidebar (Visibility EyesToggle Real 3D Storeys & Models!)
  // ---------------------------------------------------------------------------
  const leftStrukturWrapper = document.querySelector('.absolute.inset-y-0.left-0.z-30');
  const btnCollapseLeft = document.getElementById('v2CollapseLeftPanelBtn') ||
    leftStrukturWrapper?.querySelector('button[title="Seitenleiste einklappen"]');
  const btnOpenLeft = document.getElementById('v2OpenLeftPanelBtn');
  const strukturSearchInput = leftStrukturWrapper?.querySelector(
    'input[placeholder*="Struktur durchsuchen"]'
  );
  const loadedSubtitle = leftStrukturWrapper
    ? Array.from(leftStrukturWrapper.querySelectorAll('div')).find((d) =>
        d.textContent.trim().endsWith('Modellen geladen')
      )
    : null;
  const topProjectPartsCounter = Array.from(document.querySelectorAll('div')).find((d) =>
    d.textContent.trim().startsWith('Project Number ·')
  );

  function updateLeftPanelState(isCollapsed) {
    state.leftCollapsed = isCollapsed;
    if (leftStrukturWrapper) {
      if (isCollapsed) {
        leftStrukturWrapper.classList.add('hidden');
        leftStrukturWrapper.style.display = 'none';
      } else {
        leftStrukturWrapper.classList.remove('hidden');
        leftStrukturWrapper.style.display = '';
      }
    }
    if (btnOpenLeft) {
      if (isCollapsed) {
        btnOpenLeft.classList.remove('hidden');
        btnOpenLeft.style.display = 'inline-flex';
      } else {
        btnOpenLeft.classList.add('hidden');
        btnOpenLeft.style.display = 'none';
      }
    }
    if (viewCubeNav) {
      if (isCollapsed) {
        viewCubeNav.classList.remove('left-[23.5rem]');
        viewCubeNav.classList.add('left-4');
      } else {
        viewCubeNav.classList.add('left-[23.5rem]');
        viewCubeNav.classList.remove('left-4');
      }
    }
  }

  if (btnCollapseLeft && leftStrukturWrapper && btnOpenLeft) {
    btnCollapseLeft.addEventListener('click', () => updateLeftPanelState(true));
    btnOpenLeft.addEventListener('click', () => updateLeftPanelState(false));
  }
  updateLeftPanelState(false);

  if (strukturSearchInput && leftStrukturWrapper) {
    const rows = Array.from(leftStrukturWrapper.querySelectorAll('.group.flex.h-6'));
    strukturSearchInput.addEventListener('input', () => {
      const q = strukturSearchInput.value.trim().toLowerCase();
      rows.forEach((r) => {
        r.style.display = !q || r.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }

  if (leftStrukturWrapper) {
    leftStrukturWrapper.querySelectorAll('button[title="Ausblenden"]').forEach((eyeBtn) => {
      eyeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const svg = eyeBtn.querySelector('svg');
        const row = eyeBtn.closest('.group.flex.h-6');
        const titleSpan = row ? row.querySelector('span[title]') : null;
        const label = titleSpan ? titleSpan.getAttribute('title') : '';

        const hiddenNow = !eyeBtn.dataset.hidden;
        eyeBtn.dataset.hidden = hiddenNow ? '1' : '';
        if (svg) {
          svg.classList.toggle('text-primary', !hiddenNow);
          svg.classList.toggle('text-muted-foreground/40', hiddenNow);
        }
        if (row) row.classList.toggle('opacity-50', hiddenNow);

        // Toggle 3D visibility of the corresponding Storey or Whole Project
        if (label.includes('IfcProject') || label === 'Architektur') {
          Object.values(storeyGroups).forEach((g) => {
            g.visible = !hiddenNow;
          });
        } else if (label.startsWith('IfcBuildingStorey/')) {
          const stKey = label.replace('IfcBuildingStorey/', '');
          if (storeyGroups[stKey]) {
            storeyGroups[stKey].visible = !hiddenNow;
          }
        }
      });
    });

    // 1. Focus / Zoom-to-fit Button on Tree Row
    leftStrukturWrapper.querySelectorAll('.ds-tree-focus-btn').forEach((focusBtn) => {
      focusBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const row = focusBtn.closest('.group.flex.h-6');
        const titleSpan = row ? row.querySelector('span[title]') : null;
        const label = titleSpan ? titleSpan.getAttribute('title') : '';

        leftStrukturWrapper
          .querySelectorAll('.group.flex.h-6')
          .forEach((r) => r.classList.remove('bg-primary/10'));
        if (row) row.classList.add('bg-primary/10');

        if (label.startsWith('IfcBuildingStorey/')) {
          const stKey = label.replace('IfcBuildingStorey/', '');
          const sDef = STOREY_DEFS.find((d) => d.key === stKey);
          if (sDef) {
            const centerY = sDef.y + sDef.h / 2;
            animateCameraTo(spherical.theta, 1.22, 48, [1, centerY, 0]);
          }
          const meshOnStorey = selectableMeshes.find((m) => m.userData.storey === label);
          if (meshOnStorey) selectMeshInInspector(meshOnStorey);
        } else if (label.includes('IfcProject') || label === 'Architektur') {
          animateCameraTo(0.58, 1.12, 105, [1, 8.0, 0]);
        }
      });
    });

    // 2. "Einfärben" Color Picker & Tinting Interaction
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
      leftStrukturWrapper.querySelectorAll('.ds-tree-color-btn').forEach((colorBtn) => {
        colorBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const row = colorBtn.closest('.group.flex.h-6');
          const titleSpan = row ? row.querySelector('span[title]') : null;
          const label = titleSpan ? titleSpan.getAttribute('title') : '';

          if (label.startsWith('IfcBuildingStorey/')) {
            activeColorTargetKey = label.replace('IfcBuildingStorey/', '');
          } else if (label.includes('IfcProject') || label === 'Architektur') {
            activeColorTargetKey = 'all';
          } else {
            activeColorTargetKey = null;
          }

          activeColorBtn = colorBtn;

          // Position Popover nicely adjacent to clicked palette button
          const rect = colorBtn.getBoundingClientRect();
          colorPopover.style.display = 'flex';
          const popoverWidth = 280;
          let left = rect.right - popoverWidth;
          if (left < 10) left = rect.left;
          colorPopover.style.left = `${Math.max(12, left)}px`;
          colorPopover.style.top = `${rect.bottom + 6}px`;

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

    // Clicking a Storey row focuses & selects a 3D mesh on that storey
    leftStrukturWrapper.querySelectorAll('.group.flex.h-6').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        leftStrukturWrapper
          .querySelectorAll('.group.flex.h-6')
          .forEach((r) => r.classList.remove('bg-primary/10'));
        row.classList.add('bg-primary/10');
        const titleSpan = row.querySelector('span[title]');
        const label = titleSpan ? titleSpan.getAttribute('title') : '';
        if (label.startsWith('IfcBuildingStorey/')) {
          const meshOnStorey = selectableMeshes.find((m) => m.userData.storey === label);
          if (meshOnStorey) selectMeshInInspector(meshOnStorey);
        }
      });
    });

    // Load Discipline Models in 3D when clicking Cloud-Download
    leftStrukturWrapper.querySelectorAll('button[title^="Modell laden"]').forEach((loadBtn) => {
      loadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const row = loadBtn.closest('.group.flex.h-6');
        if (!row) return;
        const nameSpan = row.querySelector('span[title]');
        const statusSpan = row.lastElementChild;
        const modelName = nameSpan ? nameSpan.getAttribute('title') : 'Fachmodell';
        const count = DISCIPLINE_COUNTS[modelName] || 850;

        if (state.loadedModels.has(modelName)) return;
        state.loadedModels.add(modelName);

        if (disciplineGroups[modelName]) {
          disciplineGroups[modelName].visible = true;
        }

        if (nameSpan) {
          nameSpan.classList.remove('text-muted-foreground');
          nameSpan.classList.add('text-foreground');
        }
        if (statusSpan) {
          statusSpan.className = 'shrink-0 text-[10px] tabular-nums text-muted-foreground';
          statusSpan.textContent = String(count);
        }
        loadBtn.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="lucide lucide-check h-3.5 w-3.5 text-primary"><path d="M20 6 9 17l-5-5"/></svg>';
        loadBtn.title = `${modelName} geladen`;

        const totalLoaded = state.loadedModels.size;
        if (loadedSubtitle) {
          loadedSubtitle.textContent = `${totalLoaded} von 7 Modellen geladen`;
        }
        const totalParts = Array.from(state.loadedModels).reduce(
          (acc, m) => acc + (DISCIPLINE_COUNTS[m] || 0),
          0
        );
        if (topProjectPartsCounter) {
          topProjectPartsCounter.textContent = `Project Number · ${totalParts.toLocaleString('de-DE')} Bauteile`;
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 13. Left Poolarserver Main Navigation & Bottom-Left Rollen-Demo Switcher
  // ---------------------------------------------------------------------------
  const btnMainMenu = document.querySelector('button[aria-label="Hauptmenü ein-/ausblenden"]');
  const mainNavAside = document.querySelector('header + div > aside');
  if (btnMainMenu && mainNavAside) {
    btnMainMenu.addEventListener('click', () => {
      mainNavAside.classList.toggle('lg:block');
      mainNavAside.classList.toggle('hidden');
      setTimeout(resizeRenderer, 50);
    });
  }

  if (mainNavAside) {
    mainNavAside.querySelectorAll('nav > div > button').forEach((grpBtn) => {
      grpBtn.addEventListener('click', () => {
        const ul = grpBtn.parentElement.querySelector('ul');
        const svg = grpBtn.querySelector('svg');
        if (ul) {
          const isHidden = ul.classList.toggle('hidden');
          if (svg) svg.style.transform = isHidden ? 'rotate(-90deg)' : 'rotate(0deg)';
        }
      });
    });
  }

  const roleBox = document.querySelector('.fixed.bottom-3.left-3 button') || document.getElementById('v2RoleDemoBtn');
  if (roleBox) {
    const roles = ['BCF: Admin', 'BCF: Planer / Autor', 'BCF: Betrachter'];
    let roleIdx = 0;
    roleBox.addEventListener('click', () => {
      roleIdx = (roleIdx + 1) % roles.length;
      state.role = roles[roleIdx];
      const roleSpan = roleBox.querySelector('.ml-auto');
      if (roleSpan) roleSpan.textContent = state.role;
    });
  }

  // Toolbar Position & Style Variations (Top | Bottom | iOS Tab Bar)
  const toolbarSwitcher = document.getElementById('v2ToolbarPositionSwitcher');
  const toolbarContainer = document.getElementById('v2ToolbarContainer');

  function setToolbarMode(mode) {
    const validModes = ['top', 'bottom', 'ios'];
    if (!validModes.includes(mode)) mode = 'top';

    document.body.setAttribute('data-toolbar-mode', mode);
    try {
      localStorage.setItem('poolar_v2_toolbar_mode', mode);
    } catch (e) {}

    if (toolbarContainer) {
      toolbarContainer.className = `toolbar-pos-${mode} pointer-events-auto`;
    }

    if (toolbarSwitcher) {
      toolbarSwitcher.querySelectorAll('.v2-toolbar-pos-btn').forEach((btn) => {
        const isActive = btn.dataset.mode === mode;
        btn.classList.toggle('ds-pos-btn-active', isActive);
        btn.classList.toggle('text-[#475569]', !isActive);
      });
    }
  }

  if (toolbarSwitcher) {
    toolbarSwitcher.querySelectorAll('.v2-toolbar-pos-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setToolbarMode(btn.dataset.mode);
      });
    });
  }

  // Initial toolbar mode: check URL query params ?toolbar=... or localStorage
  let initialMode = 'top';
  try {
    const urlParams = new URLSearchParams(window.location.search);
    initialMode = urlParams.get('toolbar') || localStorage.getItem('poolar_v2_toolbar_mode') || 'top';
  } catch (e) {}
  setToolbarMode(initialMode);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initViewerV2);
} else {
  initViewerV2();
}

