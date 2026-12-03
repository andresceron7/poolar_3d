/**
 * Measure and section tools for the 3D viewer (toolbar › Measure / Section).
 *
 * Measure modes
 *   vertex  Polyline: every click adds a point (snaps to the corners of the
 *           element under the cursor) and each segment shows its length.
 *           Clicking the first point closes the shape and shows its area;
 *           clicking another point of the path, or Esc, ends it.
 *   edge    Length of an element edge: hover highlights the nearest edge,
 *           a click measures it.
 *   bbox    Size of an element: bounding box, the 4 sides and the area of
 *           its top face, and its height.
 *   Undo removes the last point (while drawing) or the last measurement;
 *   Clear removes all of them.
 *
 * Section modes
 *   resize  Section box around the model; drag the orange face handles to
 *           move each side in or out.
 *   rotate  Rotate the section box with the ring gizmo (X / Y / Z).
 *   plane   Click a surface to cut along it; drag the handle to move the
 *           plane along its normal.
 *   Flip shows the other side of the cut (outside the box / in front of the
 *   plane). Reset rotation aligns the box with the model axes again.
 *   Turning the tool off (setEditing(false)) keeps the cut; setEnabled(false)
 *   removes it (viewer.js: Section menu › Exit, double-click on Home view).
 *
 * Both tools get their context from viewer.js (scene, camera, picking,
 * screen projection), so they stay independent of the viewer's UI code.
 */
import * as THREE from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

const BRAND = 0xfe4d02;
const SNAP_PX = 16; // vertex snap radius
const EDGE_PX = 12; // edge hover radius
const HANDLE_PX = 12; // on-screen size of the section handles
const MIN_BOX_SIZE = 0.5;
const PLANE_OFFSET = 0.02; // m in front of the clicked surface

const fmt = (n) => n.toFixed(2);

/** World size of one screen pixel at `point` for the given camera. */
function worldPerPixel(camera, point, viewportHeight) {
  if (camera.isOrthographicCamera) return (camera.top - camera.bottom) / camera.zoom / viewportHeight;
  const dist = camera.position.distanceTo(point);
  return (2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / viewportHeight;
}

function distanceToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

const BOX_EDGES = [
  [0, 1], [1, 3], [3, 2], [2, 0], // bottom (y = min)
  [4, 5], [5, 7], [7, 6], [6, 4], // top (y = max)
  [0, 4], [1, 5], [2, 6], [3, 7], // verticals
];

/** 8 corners of a Box3: index bit 0 = x, bit 1 = z, bit 2 = y. */
function boxCorners(box) {
  const { min, max } = box;
  return [0, 1, 2, 3, 4, 5, 6, 7].map(
    (i) => new THREE.Vector3(i & 1 ? max.x : min.x, i & 4 ? max.y : min.y, i & 2 ? max.z : min.z)
  );
}

// ===========================================================================
// Measure
// ===========================================================================
/** Area of a (planar) 3D polygon: half the length of the Newell normal. */
function polygonArea(points) {
  const n = new THREE.Vector3();
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    n.x += (a.y - b.y) * (a.z + b.z);
    n.y += (a.z - b.z) * (a.x + b.x);
    n.z += (a.x - b.x) * (a.y + b.y);
  });
  return n.length() / 2;
}

function centroid(points) {
  return points.reduce((c, p) => c.add(p), new THREE.Vector3()).multiplyScalar(1 / points.length);
}

/**
 * @param {object} ctx
 * @param {HTMLCanvasElement} ctx.canvas
 * @param {(x:number, y:number) => ?{mesh, point, normal}} ctx.pick  first visible, unclipped hit
 * @param {(v:THREE.Vector3) => {x:number, y:number, visible:boolean}} ctx.toScreen
 * @param {() => void} ctx.onChange  measurements, mode or pending path changed
 */
export function createMeasureTool(ctx) {
  const tool = {
    active: false,
    mode: 'vertex',
    // { type: 'path', points, closed } | { type: 'edge', a, b } | { type: 'box', box }
    items: [],
    pending: null, // path being drawn: { points }
    hover: null,
  };
  const vertexCache = new WeakMap();
  const edgeCache = new WeakMap();

  function meshVertices(mesh) {
    if (!vertexCache.has(mesh)) {
      const pos = mesh.geometry.attributes.position;
      const seen = new Set();
      const list = [];
      for (let i = 0; i < pos.count; i++) {
        const key = `${pos.getX(i)},${pos.getY(i)},${pos.getZ(i)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        list.push(new THREE.Vector3().fromBufferAttribute(pos, i));
      }
      vertexCache.set(mesh, list);
    }
    mesh.updateMatrixWorld();
    return vertexCache.get(mesh).map((v) => v.clone().applyMatrix4(mesh.matrixWorld));
  }

  function meshEdges(mesh) {
    if (!edgeCache.has(mesh)) {
      const edgesGeom = new THREE.EdgesGeometry(mesh.geometry);
      const pos = edgesGeom.attributes.position;
      const list = [];
      for (let i = 0; i < pos.count; i += 2) {
        list.push([new THREE.Vector3().fromBufferAttribute(pos, i), new THREE.Vector3().fromBufferAttribute(pos, i + 1)]);
      }
      edgesGeom.dispose();
      edgeCache.set(mesh, list);
    }
    mesh.updateMatrixWorld();
    return edgeCache.get(mesh).map(([a, b]) => [a.clone().applyMatrix4(mesh.matrixWorld), b.clone().applyMatrix4(mesh.matrixWorld)]);
  }

  function stagePoint(e) {
    const r = ctx.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  /** Nearest of `points` within `radius` px of the pointer, or null. */
  function nearestOnScreen(points, sp, radius) {
    let best = null;
    let bestD = radius;
    points.forEach((v, index) => {
      const p = ctx.toScreen(v);
      const d = Math.hypot(p.x - sp.x, p.y - sp.y);
      if (p.visible && d < bestD) {
        bestD = d;
        best = { point: v, index };
      }
    });
    return best;
  }

  function computeHover(e) {
    const sp = stagePoint(e);

    if (tool.mode === 'vertex') {
      // Points of the path being drawn come first: they close or end it.
      const own = tool.pending && nearestOnScreen(tool.pending.points, sp, SNAP_PX);
      if (own) return { kind: 'point', point: own.point.clone(), snapped: true, pathIndex: own.index };
      const hit = ctx.pick(e.clientX, e.clientY);
      if (!hit) return null;
      const corner = nearestOnScreen(meshVertices(hit.mesh), sp, SNAP_PX);
      return { kind: 'point', point: (corner ? corner.point : hit.point).clone(), snapped: !!corner };
    }

    const hit = ctx.pick(e.clientX, e.clientY);
    if (!hit) return null;

    if (tool.mode === 'edge') {
      let best = null;
      let bestD = EDGE_PX;
      meshEdges(hit.mesh).forEach(([a, b]) => {
        const pa = ctx.toScreen(a);
        const pb = ctx.toScreen(b);
        if (!pa.visible || !pb.visible) return;
        const d = distanceToSegment(sp, pa, pb);
        if (d < bestD) {
          bestD = d;
          best = [a, b];
        }
      });
      return best ? { kind: 'edge', a: best[0], b: best[1] } : null;
    }

    return { kind: 'box', box: new THREE.Box3().setFromObject(hit.mesh) };
  }

  // ---- SVG overlay ------------------------------------------------------
  function svgLine(a, b, cls) {
    const pa = ctx.toScreen(a);
    const pb = ctx.toScreen(b);
    if (!pa.visible || !pb.visible) return '';
    return `<line class="${cls}" x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}" />`;
  }

  function svgPoint(v, cls = 'v2-measure-point', r = 4) {
    const p = ctx.toScreen(v);
    return p.visible ? `<circle class="${cls}" cx="${p.x}" cy="${p.y}" r="${r}" />` : '';
  }

  function svgPolygon(points, cls) {
    const ps = points.map((v) => ctx.toScreen(v));
    if (ps.some((p) => !p.visible)) return '';
    return `<polygon class="${cls}" points="${ps.map((p) => `${p.x},${p.y}`).join(' ')}" />`;
  }

  /** Label spec: white tag with a border (12px, 24px high), centred on `v`. */
  function label(v, text, priority = 1) {
    const p = ctx.toScreen(v);
    if (!p.visible) return null;
    return { x: p.x, y: p.y, w: Math.round(text.length * 6.8 + 16), h: 24, text, priority };
  }

  const lengthLabel = (a, b, priority = 1) => label(a.clone().add(b).multiplyScalar(0.5), `${fmt(a.distanceTo(b))} m`, priority);

  /**
   * Draws the labels of one measurement by priority. A label that would cover
   * one already placed tries its alternative positions (`alts`), otherwise it
   * is skipped (small elements, short segments).
   */
  function svgLabels(specs) {
    const placed = [];
    const overlaps = (l) => placed.some((o) => Math.abs(o.x - l.x) < (o.w + l.w) / 2 + 4 && Math.abs(o.y - l.y) < (o.h + l.h) / 2 + 2);
    specs
      .filter(Boolean)
      .sort((a, b) => a.priority - b.priority)
      .forEach((l) => {
        const spot = [l, ...(l.alts || []).map((a) => ({ ...l, ...a }))].find((c) => !overlaps(c));
        if (spot) placed.push(spot);
      });
    return placed
      .map((l) => `<g class="v2-measure-tag"><rect class="v2-measure-label-bg" x="${l.x - l.w / 2}" y="${l.y - l.h / 2}" width="${l.w}" height="${l.h}" rx="4" /><text class="v2-measure-label" x="${l.x}" y="${l.y}" text-anchor="middle" dominant-baseline="central">${l.text}</text></g>`)
      .join('');
  }

  /** Polyline: a length per segment; closed paths get a fill and their area. */
  function svgPath(points, closed, preview = false) {
    const lineCls = `v2-measure-line${preview ? ' is-preview' : ''}`;
    const segments = points.map((a, i) => [a, points[i + 1] || (closed ? points[0] : null)]).filter(([, b]) => b);
    let out = closed && points.length >= 3 ? svgPolygon(points, 'v2-measure-area') : '';
    out += segments.map(([a, b]) => svgLine(a, b, lineCls)).join('');
    out += points.map((v) => svgPoint(v)).join('');
    const labels = segments.map(([a, b]) => lengthLabel(a, b, 0));
    if (closed && points.length >= 3) {
      const area = label(centroid(points), `Area: ${fmt(polygonArea(points))} m²`, 1);
      const highest = Math.min(...points.map((v) => ctx.toScreen(v).y));
      if (area) area.alts = [{ y: highest - 24 }, { y: highest - 52 }]; // above the shape
      labels.push(area);
    }
    return out + svgLabels(labels);
  }

  function svgEdge(a, b, preview = false) {
    return svgLine(a, b, `v2-measure-edge${preview ? ' is-preview' : ''}`) + svgPoint(a) + svgPoint(b) + svgLabels([lengthLabel(a, b)]);
  }

  /**
   * Bounding box: wireframe, top face filled with its 4 side lengths and area,
   * and the height on a vertical edge.
   */
  function svgBox(box, preview = false) {
    const c = boxCorners(box);
    const size = box.getSize(new THREE.Vector3());
    const top = [c[4], c[5], c[7], c[6]]; // y = max, in order around the face
    let out = svgPolygon(top, `v2-measure-area${preview ? ' is-preview' : ''}`);
    out += BOX_EDGES.map(([i, j]) => svgLine(c[i], c[j], `v2-measure-box${preview ? ' is-preview' : ''}`)).join('');
    out += top.map((v) => svgPoint(v)).join('');
    // Order: the two front sides (lower on screen), height, area, back sides.
    const sides = top
      .map((a, i) => lengthLabel(a, top[(i + 1) % 4]))
      .filter(Boolean)
      .sort((a, b) => b.y - a.y)
      .map((l, i) => ({ ...l, priority: i < 2 ? 0 : 3 }));
    const area = label(centroid(top), `Area: ${fmt(size.x * size.z)} m²`, 2);
    const highest = Math.min(...c.map((v) => ctx.toScreen(v).y));
    if (area) area.alts = [{ y: highest - 24 }, { y: highest - 52 }]; // above the box
    const height = label(c[2].clone().add(c[6]).multiplyScalar(0.5), `H: ${fmt(size.y)} m`, 1);
    if (height) height.alts = [{ x: height.x - height.w / 2 - 12 }, { x: height.x - height.w - 16 }, { y: height.y + 28 }];
    return out + svgLabels([...sides, height, area]);
  }

  /** Overlay markup for the current frame (called from the render loop). */
  function render() {
    let out = '';
    tool.items.forEach((m) => {
      if (m.type === 'path') out += svgPath(m.points, m.closed);
      else if (m.type === 'edge') out += svgEdge(m.a, m.b);
      else out += svgBox(m.box);
    });
    if (!tool.active) return out;

    const h = tool.hover;
    if (tool.mode === 'vertex') {
      if (tool.pending) {
        const pts = tool.pending.points;
        const closing = h?.pathIndex === 0 && pts.length >= 3;
        if (closing) {
          out += svgPath(pts, true, true);
        } else {
          out += svgPath(pts, false);
          if (h) out += svgLine(pts[pts.length - 1], h.point, 'v2-measure-line is-preview') + svgLabels([lengthLabel(pts[pts.length - 1], h.point)]);
        }
        // The first point shows that clicking it closes the area.
        if (pts.length >= 3) out += svgPoint(pts[0], 'v2-measure-snap', closing ? 8 : 6);
      }
      if (h) out += svgPoint(h.point, h.snapped ? 'v2-measure-snap' : 'v2-measure-cursor', h.snapped ? 6 : 4);
    } else if (h?.kind === 'edge') {
      out += svgEdge(h.a, h.b, true);
    } else if (h?.kind === 'box') {
      out += svgBox(h.box, true);
    }
    return out;
  }

  // ---- Interaction ------------------------------------------------------
  function pointerMove(e) {
    if (tool.active) tool.hover = computeHover(e);
  }

  function pointerLeave() {
    tool.hover = null;
  }

  /** Ends the path being drawn (kept if it has at least one segment). */
  function finishPath(closed = false) {
    const pts = tool.pending?.points || [];
    if (pts.length >= 2) tool.items.push({ type: 'path', points: pts, closed: closed && pts.length >= 3 });
    tool.pending = null;
  }

  function clickVertex(h) {
    if (!tool.pending) {
      tool.pending = { points: [h.point] };
      return;
    }
    const pts = tool.pending.points;
    if (h.pathIndex === undefined) {
      pts.push(h.point);
    } else if (h.pathIndex === 0 && pts.length >= 3) {
      finishPath(true); // back on the first point: closed area
    } else {
      // Another point of the path: draw the last segment to it and stop.
      if (h.pathIndex !== pts.length - 1) pts.push(h.point);
      finishPath(false);
    }
  }

  function click(e) {
    const h = computeHover(e);
    if (!h) return;
    if (h.kind === 'point') clickVertex(h);
    else if (h.kind === 'edge') tool.items.push({ type: 'edge', a: h.a, b: h.b });
    else tool.items.push({ type: 'box', box: h.box });
    tool.hover = computeHover(e);
    ctx.onChange();
  }

  function setActive(active) {
    tool.active = active;
    if (!active) {
      tool.items = [];
      tool.pending = null;
      tool.hover = null;
    }
    ctx.onChange();
  }

  function setMode(mode) {
    finishPath(false);
    tool.mode = mode;
    tool.hover = null;
    ctx.onChange();
  }

  /** Removes the last point of the path being drawn, otherwise the last measurement. */
  function undo() {
    if (tool.pending) {
      tool.pending.points.pop();
      if (!tool.pending.points.length) tool.pending = null;
    } else {
      tool.items.pop();
    }
    ctx.onChange();
  }

  function clear() {
    tool.items = [];
    tool.pending = null;
    ctx.onChange();
  }

  /** Esc: ends the path being drawn. Returns true if there was one. */
  function finishPending() {
    if (!tool.pending) return false;
    finishPath(false);
    ctx.onChange();
    return true;
  }

  function status() {
    if (tool.mode === 'vertex') {
      const n = tool.pending?.points.length || 0;
      if (!n) return 'Click points on the model. Points snap to corners.';
      if (n < 3) return 'Click the next point. Esc finishes.';
      return 'Click the first point to close the area, or press Esc to finish.';
    }
    if (tool.mode === 'edge') return 'Hover an edge and click to measure its length.';
    return 'Click an element to show its size and area.';
  }

  return {
    get active() { return tool.active; },
    get mode() { return tool.mode; },
    canUndo: () => !!tool.pending || tool.items.length > 0,
    setActive,
    setMode,
    undo,
    clear,
    finishPending,
    pointerMove,
    pointerLeave,
    click,
    render,
    status,
  };
}

// ===========================================================================
// Section
// ===========================================================================
/**
 * @param {object} ctx
 * @param {THREE.Scene} ctx.scene
 * @param {HTMLCanvasElement} ctx.canvas
 * @param {THREE.Object3D} ctx.modelRoot
 * @param {THREE.Plane[]} ctx.clipPlanes  shared array used by every model material
 * @param {() => THREE.Material[]} ctx.materials  model materials (clipIntersection)
 * @param {() => THREE.Camera} ctx.getCamera
 * @param {(x:number, y:number) => ?{mesh, point, normal}} ctx.pick
 * @param {() => void} ctx.onChange
 */
export function createSectionTool(ctx) {
  const tool = {
    enabled: false,
    editing: false,
    mode: 'resize',
    flipped: false,
    size: new THREE.Vector3(),
    plane: null, // { point, normal } (normal = clicked face, towards the viewer)
  };

  const handleMat = new THREE.MeshBasicMaterial({ color: BRAND, depthTest: false });
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  // Box: group transform = centre + rotation; size lives on the children.
  const box = new THREE.Group();
  box.visible = false;
  const boxWire = new THREE.LineSegments(new THREE.EdgesGeometry(unitBox), new THREE.LineBasicMaterial({ color: BRAND }));
  const boxFill = new THREE.Mesh(
    unitBox,
    new THREE.MeshBasicMaterial({ color: BRAND, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide })
  );
  box.add(boxWire, boxFill);
  const handles = [];
  ['x', 'y', 'z'].forEach((axis) => {
    [1, -1].forEach((sign) => {
      const h = new THREE.Mesh(unitBox, handleMat);
      h.renderOrder = 10;
      h.userData = { axis, sign };
      handles.push(h);
      box.add(h);
    });
  });

  // Plane: group at the clicked point, +Z along the face normal.
  const plane = new THREE.Group();
  plane.visible = false;
  const planeQuad = new THREE.PlaneGeometry(1, 1);
  const planeFill = new THREE.Mesh(
    planeQuad,
    new THREE.MeshBasicMaterial({ color: BRAND, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })
  );
  const planeWire = new THREE.LineSegments(new THREE.EdgesGeometry(planeQuad), new THREE.LineBasicMaterial({ color: BRAND }));
  const planeHandle = new THREE.Mesh(unitBox, handleMat);
  planeHandle.renderOrder = 10;
  plane.add(planeFill, planeWire, planeHandle);

  ctx.scene.add(box, plane);

  // Rotation gizmo (red / green / blue rings), only in "rotate" mode.
  const gizmo = new TransformControls(ctx.getCamera(), ctx.canvas);
  gizmo.setMode('rotate');
  gizmo.setSpace('local');
  gizmo.setSize(0.9);
  gizmo.addEventListener('objectChange', () => {
    applyClipping();
    ctx.onChange();
  });
  ctx.scene.add(gizmo.getHelper());

  const raycaster = new THREE.Raycaster();
  let drag = null;

  // ---- Geometry ---------------------------------------------------------
  function modelBounds() {
    return new THREE.Box3().setFromObject(ctx.modelRoot);
  }

  function fitBox() {
    const b = modelBounds().expandByScalar(1.5);
    b.getCenter(box.position);
    b.getSize(tool.size);
    box.quaternion.identity();
    layoutBox();
  }

  function layoutBox() {
    boxWire.scale.copy(tool.size);
    boxFill.scale.copy(tool.size);
    handles.forEach((h) => {
      h.position.set(0, 0, 0);
      h.position[h.userData.axis] = (h.userData.sign * tool.size[h.userData.axis]) / 2;
    });
  }

  /** Outward normal (world) of a box face. */
  function faceNormal(axis, sign) {
    const n = new THREE.Vector3();
    n[axis] = sign;
    return n.applyQuaternion(box.quaternion);
  }

  function applyClipping() {
    const planes = ctx.clipPlanes;
    planes.length = 0;
    let intersect = false;
    if (tool.enabled && tool.mode !== 'plane') {
      ['x', 'y', 'z'].forEach((axis) => {
        [1, -1].forEach((sign) => {
          const n = faceNormal(axis, sign);
          const p = box.position.clone().addScaledVector(n, tool.size[axis] / 2);
          // Kept side has positive distance: inside the box, or outside when flipped.
          planes.push(new THREE.Plane().setFromNormalAndCoplanarPoint(tool.flipped ? n : n.clone().negate(), p));
        });
      });
      intersect = tool.flipped; // flipped: cut away only what is inside all six planes
    } else if (tool.enabled && tool.plane) {
      const n = tool.flipped ? tool.plane.normal.clone() : tool.plane.normal.clone().negate();
      planes.push(new THREE.Plane().setFromNormalAndCoplanarPoint(n, tool.plane.point));
    }
    ctx.materials().forEach((m) => {
      m.clipIntersection = intersect;
    });
  }

  function placePlane(point, normal) {
    tool.plane = { point: point.clone(), normal: normal.clone().normalize() };
    const b = modelBounds();
    const span = b.getSize(new THREE.Vector3()).length() * 1.1;
    planeFill.scale.set(span, span, 1);
    planeWire.scale.set(span, span, 1);
    syncPlane();
  }

  function syncPlane() {
    if (!tool.plane) return;
    plane.position.copy(tool.plane.point);
    plane.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tool.plane.normal);
  }

  /** Box / plane outline and handles show only while editing; the cut stays while the tool is off. */
  function syncVisibility() {
    const boxMode = tool.mode !== 'plane';
    box.visible = tool.editing && boxMode;
    handles.forEach((h) => {
      h.visible = tool.editing && tool.mode === 'resize';
    });
    plane.visible = tool.editing && !boxMode && !!tool.plane;
    planeHandle.visible = tool.editing;
    if (tool.enabled && tool.editing && tool.mode === 'rotate') gizmo.attach(box);
    else gizmo.detach();
  }

  // ---- Interaction ------------------------------------------------------
  function rayFrom(e) {
    const r = ctx.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, ctx.getCamera());
    return raycaster.ray;
  }

  /** Plane that contains `axis` through `origin` and faces the camera as much as possible. */
  function dragPlaneFor(origin, axis) {
    const view = new THREE.Vector3();
    ctx.getCamera().getWorldDirection(view);
    let normal = axis.clone().cross(view).cross(axis);
    if (normal.lengthSq() < 1e-6) normal = view.clone().negate();
    return new THREE.Plane().setFromNormalAndCoplanarPoint(normal.normalize(), origin);
  }

  /** Starts a handle drag. Returns true when the section tool owns the pointer. */
  function pointerDown(e) {
    if (!tool.enabled || !tool.editing || e.button !== 0) return false;
    if (gizmo.dragging || gizmo.axis !== null) return true; // the ring gizmo handles it
    const ray = rayFrom(e);
    const targets = tool.mode === 'resize' ? handles.filter((h) => h.visible) : tool.mode === 'plane' && plane.visible ? [planeHandle] : [];
    const hit = raycaster.intersectObjects(targets, false)[0];
    if (!hit) return false;

    const origin = hit.object.getWorldPosition(new THREE.Vector3());
    let axis;
    if (hit.object === planeHandle) {
      axis = tool.plane.normal.clone();
      drag = { kind: 'plane', axis, startPoint: tool.plane.point.clone() };
    } else {
      const { axis: ax, sign } = hit.object.userData;
      axis = faceNormal(ax, sign);
      drag = { kind: 'face', ax, axis, startSize: tool.size[ax], startCenter: box.position.clone() };
    }
    drag.plane = dragPlaneFor(origin, axis);
    drag.start = ray.intersectPlane(drag.plane, new THREE.Vector3()) || origin;
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd);
    window.addEventListener('pointercancel', onDragEnd);
    return true;
  }

  function onDragMove(e) {
    if (!drag) return;
    const p = rayFrom(e).intersectPlane(drag.plane, new THREE.Vector3());
    if (!p) return;
    const t = p.sub(drag.start).dot(drag.axis);
    if (drag.kind === 'face') {
      const newSize = Math.max(MIN_BOX_SIZE, drag.startSize + t);
      tool.size[drag.ax] = newSize;
      box.position.copy(drag.startCenter).addScaledVector(drag.axis, (newSize - drag.startSize) / 2);
      layoutBox();
    } else {
      tool.plane.point.copy(drag.startPoint).addScaledVector(drag.axis, t);
      syncPlane();
    }
    applyClipping();
  }

  function onDragEnd() {
    drag = null;
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', onDragEnd);
    window.removeEventListener('pointercancel', onDragEnd);
    ctx.onChange();
  }

  /** True while a handle or the gizmo is being dragged (the camera must not move). */
  function isBusy() {
    return !!drag || gizmo.dragging;
  }

  /** Plane mode: a click on a surface places the section plane there. */
  function wantsClick() {
    return tool.enabled && tool.editing && tool.mode === 'plane';
  }

  function click(e) {
    const hit = ctx.pick(e.clientX, e.clientY);
    if (!hit) return;
    // A hair in front of the surface: a coplanar cut flickers (z-fighting).
    placePlane(hit.point.clone().addScaledVector(hit.normal, PLANE_OFFSET), hit.normal);
    applyClipping();
    syncVisibility();
    ctx.onChange();
  }

  /** Keeps handles a constant size on screen and the gizmo on the active camera. */
  function update() {
    if (!tool.enabled) return;
    const camera = ctx.getCamera();
    gizmo.camera = camera;
    const vh = ctx.canvas.clientHeight || 800;
    [...handles, planeHandle].forEach((h) => {
      if (!h.visible) return;
      const wp = h.getWorldPosition(new THREE.Vector3());
      h.scale.setScalar(HANDLE_PX * worldPerPixel(camera, wp, vh));
    });
  }

  // ---- Public state changes ---------------------------------------------
  function setEnabled(enabled) {
    tool.enabled = enabled;
    tool.editing = enabled;
    if (enabled) {
      tool.flipped = false;
      tool.plane = null;
      tool.mode = tool.mode === 'plane' ? 'resize' : tool.mode;
      fitBox();
    }
    applyClipping();
    syncVisibility();
    ctx.onChange();
  }

  function setEditing(editing) {
    tool.editing = tool.enabled && editing;
    syncVisibility();
    ctx.onChange();
  }

  function setMode(mode) {
    tool.mode = mode;
    applyClipping();
    syncVisibility();
    ctx.onChange();
  }

  function flip() {
    tool.flipped = !tool.flipped;
    applyClipping();
    ctx.onChange();
  }

  function resetRotation() {
    box.quaternion.identity();
    applyClipping();
    ctx.onChange();
  }

  /** True when `point` is cut away (used to ignore hidden surfaces when picking). */
  function isClipped(point) {
    const planes = ctx.clipPlanes;
    if (!planes.length) return false;
    const outside = planes.map((p) => p.distanceToPoint(point) < 0);
    return tool.mode !== 'plane' && tool.flipped ? outside.every(Boolean) : outside.some(Boolean);
  }

  function status() {
    if (tool.mode === 'resize') return 'Drag the orange handles to resize the section box.';
    if (tool.mode === 'rotate') return 'Drag the rings to rotate the section box.';
    return tool.plane
      ? 'Drag the handle to move the plane, or click another surface.'
      : 'Click a surface to place a section plane.';
  }

  return {
    get enabled() { return tool.enabled; },
    get editing() { return tool.editing; },
    get mode() { return tool.mode; },
    canResetRotation: () => tool.enabled && tool.mode !== 'plane' && !box.quaternion.equals(new THREE.Quaternion()),
    canFlip: () => tool.enabled && (tool.mode !== 'plane' || !!tool.plane),
    setEnabled,
    setEditing,
    setMode,
    flip,
    resetRotation,
    pointerDown,
    isBusy,
    wantsClick,
    click,
    update,
    isClipped,
    status,
  };
}
