/**
 * Sample project data for the 3D Viewer V2 prototype.
 *
 * Everything here is mock content (no backend yet). Company names are kept
 * as proper nouns; descriptions and labels are in English.
 */

/** Element counts per IFC class, used by the filter builder. */
export const IFC_CLASS_COUNTS = {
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

/** Building storeys. `y`/`h` are scene units (metres) for the procedural model. */
export const STOREY_DEFS = [
  { key: 'Level 1', label: 'IfcBuildingStorey/Level 1', elev: '+0.00 m', y: 0, h: 3.4 },
  { key: 'Level 2', label: 'IfcBuildingStorey/Level 2', elev: '+6.00 m', y: 3.4, h: 3.2 },
  { key: 'Level 3', label: 'IfcBuildingStorey/Level 3', elev: '+11.00 m', y: 6.6, h: 3.0 },
  { key: 'Level 4', label: 'IfcBuildingStorey/Level 4', elev: '+16.00 m', y: 9.6, h: 3.0 },
  { key: 'Level 5', label: 'IfcBuildingStorey/Level 5', elev: '+21.00 m', y: 12.6, h: 3.0 },
  { key: 'Level 6', label: 'IfcBuildingStorey/Level 6', elev: '+26.00 m', y: 15.6, h: 3.0 },
  { key: 'Level 7A', label: 'IfcBuildingStorey/Level 7A', elev: '+31.00 m', y: 18.6, h: 2.6 },
  { key: 'Level 7', label: 'IfcBuildingStorey/Level 7', elev: '+34.00 m', y: 21.2, h: 2.2 },
];

/** Hand-written property sets for the "quick select" demo elements. */
export const SAMPLE_OBJECTS = {
  'wall-301': {
    id: 'wall-301',
    ifcClass: 'IfcWallStandardCase',
    name: 'Exterior wall RC 240 mm · North facade',
    globalId: '2O2Fr$t4X7Zf8NOew3FLOH',
    tag: 'AW-STB-301',
    model: 'Architecture',
    storey: 'IfcBuildingStorey/Level 3',
    elevation: '+11.00 m',
    material: 'Reinforced concrete C30/37 · ETICS 160 mm',
    psetName: 'Pset_WallCommon',
    pset: {
      Reference: 'AW-240-WDVS',
      LoadBearing: 'Yes (load-bearing)',
      IsExternal: 'Yes (exterior)',
      FireRating: 'REI 90',
      AcousticRating: '54 dB',
      ThermalTransmittance: '0.18 W/(m²·K)',
    },
    quantities: {
      Length: '18.40 m',
      Height: '3.00 m',
      Width: '0.40 m',
      NetSideArea: '48.20 m²',
      NetVolume: '19.28 m³',
    },
  },
  'stair-601': {
    id: 'stair-601',
    ifcClass: 'IfcStair',
    name: 'Main stair, stairwell core B',
    globalId: '3K9Lm$p2A1Qx7VRst9BMN2',
    tag: 'TR-KERN-B-04',
    model: 'Architecture',
    storey: 'IfcBuildingStorey/Level 4',
    elevation: '+16.00 m',
    material: 'Precast reinforced concrete C35/45',
    psetName: 'Pset_StairCommon',
    pset: {
      Reference: 'TR-2L-18STG',
      NumberOfRiser: '18',
      NumberOfTreads: '17',
      RiserHeight: '176 mm',
      TreadLength: '280 mm',
      FireRating: 'R 90',
      BCF_Issue: '#000006 · Stair not inside stairwell',
    },
    quantities: {
      Width: '1.35 m',
      GrossVolume: '3.45 m³',
      NetWeight: '8.62 t',
    },
  },
  'col-204': {
    id: 'col-204',
    ifcClass: 'IfcColumn',
    name: 'RC column C40/50 · Axis D-04',
    globalId: '1H7Jk$w9Z4Pl2MNop8QRS5',
    tag: 'ST-D04-L2',
    model: 'Architecture',
    storey: 'IfcBuildingStorey/Level 2',
    elevation: '+6.00 m',
    material: 'Reinforced concrete C40/50 (BSt 500 S)',
    psetName: 'Pset_ColumnCommon',
    pset: {
      Reference: 'ST-450x450',
      LoadBearing: 'Yes (load-bearing)',
      IsExternal: 'No',
      FireRating: 'R 120',
      Slope: '0.00°',
    },
    quantities: {
      CrossSection: '450 × 450 mm',
      Length: '3.40 m',
      NetVolume: '0.97 m³',
      OuterSurfaceArea: '8.64 m²',
    },
  },
  'win-512': {
    id: 'win-512',
    ifcClass: 'IfcWindow',
    name: 'Curtain wall PR-320 · West',
    globalId: '0F4Gh$r6Y8Tk5BCde3VWX9',
    tag: 'FE-PR-512',
    model: 'Architecture',
    storey: 'IfcBuildingStorey/Level 5',
    elevation: '+21.00 m',
    material: 'Thermally broken aluminium · triple insulated glazing',
    psetName: 'Pset_WindowCommon',
    pset: {
      Reference: 'PR-320-3SG',
      IsExternal: 'Yes (exterior)',
      ThermalTransmittance: '0.72 W/(m²·K)',
      AcousticRating: '42 dB',
      GlazingAreaFraction: '0.84',
    },
    quantities: {
      Width: '12.00 m',
      Height: '3.00 m',
      Area: '36.00 m²',
    },
  },
};

/** BCF issue statuses (value → label). */
export const BCF_STATUSES = {
  open: 'Open',
  'in-progress': 'In progress',
  closed: 'Closed',
};

/**
 * Values of the issue fields (issue detail, BCF filters, Report issue panel),
 * as in the issue detail reference. Priority, status, type and phase may also
 * be empty (''). Priorities go from lowest to highest.
 * Types: BAU construction, ARC architecture, TGA building services (MEP),
 * TWP structural design.
 */
export const BCF_PRIORITIES = ['Low', 'Normal', 'High', 'Critical'];
export const BCF_TYPES = ['BAU', 'ARC', 'TGA', 'TWP'];
export const BCF_CATEGORIES = ['Construction', 'Organization', 'LFT'];
export const BCF_PHASES = ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'];
export const BCF_LABELS = ['Label 1', 'Label 2', 'Label 3', 'Label 4'];

/**
 * BCF issues. `pos3D` is the pin position in scene coordinates [x, y, z].
 * `assignee` and `reporter` are user ids (./users.js); `company` is the
 * assignee's company. `due` and `created` are YYYY-MM-DD. `links` point to
 * items in other modules (e.g. a meeting protocol); the linked model element
 * is `elementId`.
 */
export const BCF_ISSUES = [
  {
    id: '000006',
    status: 'open',
    title: 'Stair not inside stairwell',
    company: 'Architekt GmbH',
    discipline: '733 Building design / Architecture / GP',
    priority: 'Normal',
    type: 'BAU',
    category: 'Construction',
    phase: 'Phase 3',
    labels: ['Label 1', 'Label 2'],
    due: '2026-08-28',
    assignee: 'u03',
    reporter: 'u01',
    created: '2025-10-14',
    links: [
      {
        source: 'Planner jour fixe',
        ref: '02.00001',
        title: 'Feedback on the design',
        text: 'Design feedback is still open after the meeting between building design and fire protection.',
      },
    ],
    elementId: 'stair-601',
    pos3D: [-4, 12.5, -2],
    description:
      'On Level 4 (+16.00 m) the flight of stair core B sits 1.45 m outside the stairwell wall opening. Please align its position in the architectural model with the slab cut-out.',
    comments: [
      {
        author: 'Poolarserver GmbH',
        date: '15 Oct 2025 · 09:42',
        text: 'Clash with slab IfcSlab Level 4 confirmed. Please fix before the next planner jour fixe.',
      },
    ],
  },
  {
    id: '000005',
    status: 'open',
    title: 'Storey level not displayed',
    company: 'Architekt GmbH',
    discipline: '733 Building design / Architecture / GP',
    priority: 'Normal',
    type: 'ARC',
    category: 'Organization',
    phase: 'Phase 2',
    labels: ['Label 2'],
    due: '2025-10-18',
    assignee: 'u04',
    reporter: 'u02',
    created: '2025-10-02',
    elementId: 'wall-301',
    pos3D: [-12, 9.5, 6],
    description:
      'The storey reference height on Level 3 deviates by +12 cm from the top of the structural slab in the facade elements.',
    comments: [
      {
        author: 'Architekt GmbH',
        date: '5 Oct 2025 · 14:15',
        text: 'Will be fixed in the next IFC export (reference: finished floor level instead of structural slab level).',
      },
    ],
  },
  {
    id: '000004',
    status: 'open',
    title: 'Column connection at storey transition',
    company: 'Architekt GmbH',
    discipline: '733 Building design / Architecture / GP',
    priority: 'High',
    type: 'TWP',
    category: 'Construction',
    phase: 'Phase 3',
    labels: ['Label 3', 'Label 1'],
    due: '2025-10-15',
    assignee: 'u03',
    reporter: 'u05',
    created: '2025-09-29',
    elementId: 'col-204',
    pos3D: [-5, 3.2, 13],
    description:
      'RC column axis D-04 (Level 2) penetrates the suspended ceiling without a specified column head / fire protection cladding.',
    comments: [],
  },
  {
    id: '000003',
    status: 'open',
    title: 'Check air shaft clearances to structure – fire safety',
    company: 'Tragwerksplaner GmbH',
    discipline: '741 Structural design',
    priority: 'Critical',
    type: 'TGA',
    category: 'LFT',
    phase: 'Phase 4',
    labels: ['Label 1', 'Label 4'],
    due: '2025-10-15',
    assignee: 'u05',
    reporter: 'u07',
    created: '2025-09-28',
    elementId: 'wall-301',
    pos3D: [10, 14.0, -3],
    description:
      'The minimum clearance between the main ventilation duct and the downstand beam at axis B-06 is currently only 35 mm (required: 90 mm for the fire damper).',
    comments: [],
  },
  {
    id: '000002',
    status: 'open',
    title: 'Coordinate ventilation routing with sprinklers',
    company: 'HKLS Planungsbüro GmbH',
    discipline: '742.1 MEP design',
    priority: '',
    type: 'TGA',
    category: 'LFT',
    phase: 'Phase 2',
    labels: ['Label 4'],
    due: '2025-10-22',
    assignee: 'u07',
    reporter: 'u01',
    created: '2025-09-24',
    elementId: 'win-512',
    pos3D: [6, 16.5, 8],
    description:
      'In the corridor on Level 5 the main sprinkler lines cross the planned supply and exhaust air routes.',
    comments: [],
  },
  {
    id: '000001',
    status: 'in-progress',
    title: 'Coordinate flat-roof air outlets with solar layout',
    company: 'HKLS Planungsbüro GmbH',
    discipline: '742.1 MEP design',
    priority: 'Low',
    type: 'TGA',
    category: 'Organization',
    phase: 'Phase 1',
    labels: ['Label 3'],
    due: '2025-10-04',
    assignee: 'u08',
    reporter: 'u09',
    created: '2025-09-19',
    elementId: 'win-512',
    pos3D: [-2, 22.0, -5],
    description:
      'Exhaust air roof cowls on Level 7 (+34.00 m) shade two module rows of the PV mounting. Move them 1.80 m to the north.',
    comments: [
      {
        author: 'HKLS Planungsbüro GmbH',
        date: '26 Sep 2025 · 11:20',
        text: 'Route change is in progress; revised ventilation model to follow.',
      },
    ],
  },
];

/** Element counts per discipline model (shown when a model is loaded). */
export const DISCIPLINE_COUNTS = {
  Architecture: 14409,
  Ventilation: 1840,
  Electrical: 920,
  Plumbing: 2410,
  Structural: 1150,
  Sprinkler: 1310,
  'Fire alarm': 640,
};

/** Camera presets available in "Saved views" on first load. */
export const DEFAULT_SAVED_VIEWS = [
  { name: 'Full model south-east', theta: 0.58, phi: 1.12, radius: 105, target: [1, 8, 0] },
  { name: 'Facade south-west', theta: -0.62, phi: 1.12, radius: 95, target: [1, 8, 0] },
];
