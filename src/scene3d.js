// 3D view of the two pipes and their intersection (plan/DECISIONS.md D-004, D-007). Loaded only through dynamic import().
// Frame: the main pipe's axis is Z; the branch axis passes through (0, e, 0) with direction w = (sin θ, 0, cos θ).
// A branch surface point is axis + t·w + r·(cos φ·u + sin φ·v) with u = (cos θ, 0, −sin θ) and v = (0, 1, 0),
// which is the intersection curve C(φ) of geometry.js when t = L(φ).
import {
  AmbientLight, Box3, BufferGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, Line,
  LineBasicMaterial, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { coping, curve3d, holeInterval, holePoint } from './geometry.js';

const BRANCH_STEPS = 180; // divides 360 so φ = 90° and 270° are grid columns (equal-diameter corners)
const HOLE_STEPS = 120;
const BACK_STEPS = 90;
const RING_STEPS = 180;
const CURVE_STEPS = 720;
const EXTRA_LENGTH = 1.5; // pipe lengths beyond the joint, in diameters (D-007)

// Orients every triangle so its geometric normal agrees (in total) with the supplied vertex normals.
function finish(positions, normals, index) {
  let agree = 0;
  for (let k = 0; k < index.length; k += 3) {
    const [a, b, c] = [index[k] * 3, index[k + 1] * 3, index[k + 2] * 3];
    const ux = positions[b] - positions[a];
    const uy = positions[b + 1] - positions[a + 1];
    const uz = positions[b + 2] - positions[a + 2];
    const vx = positions[c] - positions[a];
    const vy = positions[c + 1] - positions[a + 1];
    const vz = positions[c + 2] - positions[a + 2];
    const fx = uy * vz - uz * vy;
    const fy = uz * vx - ux * vz;
    const fz = ux * vy - uy * vx;
    agree += fx * normals[a] + fy * normals[a + 1] + fz * normals[a + 2];
  }
  if (agree < 0) {
    for (let k = 0; k < index.length; k += 3) [index[k + 1], index[k + 2]] = [index[k + 2], index[k + 1]];
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setIndex(index);
  return g;
}

// Columns of vertices joined into strips: `rows` is the vertex count per column, `pairs` the row pairs to join.
class Grid {
  constructor(rows, pairs) {
    this.rows = rows;
    this.pairs = pairs;
    this.positions = [];
    this.normals = [];
    this.index = [];
    this.columns = 0;
  }

  column(points, normal) {
    for (const p of points) {
      this.positions.push(p[0], p[1], p[2]);
      this.normals.push(normal[0], normal[1], normal[2]);
    }
    if (this.columns > 0) {
      const base0 = (this.columns - 1) * this.rows;
      const base1 = this.columns * this.rows;
      for (const [r0, r1] of this.pairs) {
        this.index.push(base0 + r0, base1 + r0, base1 + r1, base0 + r0, base1 + r1, base0 + r1);
      }
    }
    this.columns += 1;
  }

  geometry() {
    return finish(this.positions, this.normals, this.index);
  }
}

function branchSurface(result, r, t1, sign) {
  const { thetaRad: th, e } = result;
  const { Rseat } = result.radii;
  const w = [Math.sin(th), 0, Math.cos(th)];
  const u = [Math.cos(th), 0, -Math.sin(th)];
  const at = (phi, t) => {
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    return [t * w[0] + r * c * u[0], e + t * w[1] + r * s, t * w[2] + r * c * u[2]];
  };
  const grid = new Grid(2, [[0, 1]]);
  for (let k = 0; k <= BRANCH_STEPS; k++) {
    const phi = k === BRANCH_STEPS ? 2 * Math.PI : (k * 2 * Math.PI) / BRANCH_STEPS;
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    const n = [sign * (c * u[0]), sign * s, sign * (c * u[2])];
    grid.column([at(phi, coping(Rseat, r, e, th, phi)), at(phi, t1)], n);
  }
  return grid.geometry();
}

function ringAt(result, t, rIn, rOut, normalSign, along) {
  const { thetaRad: th, e } = result;
  const w = [Math.sin(th), 0, Math.cos(th)];
  const u = [Math.cos(th), 0, -Math.sin(th)];
  const grid = new Grid(2, [[0, 1]]);
  const pt = (phi, r) => [t * w[0] + r * Math.cos(phi) * u[0], e + r * Math.sin(phi), t * w[2] + r * Math.cos(phi) * u[2]];
  for (let k = 0; k <= RING_STEPS; k++) {
    const phi = (k * 2 * Math.PI) / RING_STEPS;
    grid.column([pt(phi, rIn), pt(phi, rOut)], [normalSign * along[0], normalSign * along[1], normalSign * along[2]]);
  }
  return grid.geometry();
}

// A main-pipe surface of radius R with the branch bore (radius rHole) cut out of it (C-003).
function mainSurface(result, R, zLo, zHi, sign) {
  const { thetaRad: th, e } = result;
  const rHole = result.radii.rHole;
  const left = holePoint(R, rHole, e, th, (3 * Math.PI) / 2);
  const right = holePoint(R, rHole, e, th, Math.PI / 2);
  const aLeft = left.s / R;
  const aRight = right.s / R;
  // [bottom, lowest hole z, highest hole z, top]; the two middle vertices coincide wherever there is no hole.
  const grid = new Grid(4, [[0, 1], [2, 3]]);
  const add = (alpha, zl, zh) => {
    const c = Math.cos(alpha);
    const s = Math.sin(alpha);
    const p = (z) => [R * c, R * s, z];
    grid.column([p(zLo), p(zl), p(zh), p(zHi)], [sign * c, sign * s, 0]);
  };
  for (let k = 0; k <= HOLE_STEPS; k++) {
    const alpha = aLeft + ((aRight - aLeft) * (1 - Math.cos((Math.PI * k) / HOLE_STEPS))) / 2;
    if (k === 0) add(alpha, left.z, left.z);
    else if (k === HOLE_STEPS) add(alpha, right.z, right.z);
    else {
      const iv = holeInterval(R, rHole, e, th, R * alpha);
      add(alpha, iv ? iv.zLow : right.z, iv ? iv.zHigh : right.z);
    }
  }
  // Round the back of the pipe from the right edge of the hole to the left edge; no hole there.
  const back = aLeft + 2 * Math.PI - aRight;
  for (let k = 1; k <= BACK_STEPS; k++) {
    const z = right.z + ((left.z - right.z) * k) / BACK_STEPS;
    add(aRight + (back * k) / BACK_STEPS, z, z);
  }
  return grid.geometry();
}

export function buildGeometry(result) {
  const { Ro, Ri, ro, ri } = result.radii;
  const { e, thetaRad: th } = result;
  const Lmax = result.template.Lref - 20;
  const tEnd = Lmax + EXTRA_LENGTH * 2 * ro;
  const zLo = result.hole.zMin - EXTRA_LENGTH * 2 * Ro;
  const zHi = result.hole.zMax + EXTRA_LENGTH * 2 * Ro;
  const w = [Math.sin(th), 0, Math.cos(th)];
  const parts = [
    ['branchOuter', branchSurface(result, ro, tEnd, 1)],
    ['branchInner', branchSurface(result, ri, tEnd, -1)],
    ['branchEnd', ringAt(result, tEnd, ri, ro, 1, w)],
    ['mainOuter', mainSurface(result, Ro, zLo, zHi, 1)],
    ['mainInner', mainSurface(result, Ri, zLo, zHi, -1)],
  ];
  const pts = [];
  for (let k = 0; k <= CURVE_STEPS; k++) {
    const phi = k === CURVE_STEPS ? 2 * Math.PI : (k * 2 * Math.PI) / CURVE_STEPS;
    pts.push(...curve3d(result.radii.Rseat, ro, e, th, phi));
  }
  const curve = new BufferGeometry();
  curve.setAttribute('position', new Float32BufferAttribute(pts, 3));
  return { parts, curve };
}

const COLOURS = { branchOuter: 0xd9893a, branchInner: 0x8f5b25, branchEnd: 0xe8b273, mainOuter: 0x7f93ad, mainInner: 0x4d5b70 };

export function mountScene(container, result) {
  // Probe for a context first: three.js logs console.error when it fails to make its own (D-007).
  const doc = container.ownerDocument;
  const canvas = doc.createElement('canvas');
  const context = canvas.getContext('webgl2', { antialias: true }) || canvas.getContext('webgl', { antialias: true });
  if (!context) throw new Error('WebGL unavailable');
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, context, antialias: true });
  } catch (error) {
    context.getExtension('WEBGL_lose_context')?.loseContext();
    throw error;
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 1, 1000);
  camera.up.set(0, 1, 0);
  scene.add(new AmbientLight(0xffffff, 1.1));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(1, 2, 1.5);
  scene.add(key);
  const fill = new DirectionalLight(0xffffff, 0.9);
  fill.position.set(-1.5, -1, -1);
  scene.add(fill);

  const group = new Group();
  scene.add(group);
  const materials = {};
  for (const [name, colour] of Object.entries(COLOURS)) {
    materials[name] = new MeshStandardMaterial({ color: colour, side: DoubleSide, roughness: 0.65, metalness: 0.15 });
  }
  const curveMaterial = new LineBasicMaterial({ color: 0xff2d55 });

  container.replaceChildren(canvas);
  const controls = new OrbitControls(camera, canvas);

  let disposed = false;
  let observer = null;
  let direction = new Vector3(1, 0.5, 0.6).normalize();

  const release = () => {
    disposed = true;
    if (observer) observer.disconnect();
    controls.dispose();
    clearGroup();
    for (const m of Object.values(materials)) m.dispose();
    curveMaterial.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };

  const render = () => {
    if (!disposed) renderer.render(scene, camera);
  };

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (disposed || w < 1 || h < 1) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  };

  const clearGroup = () => {
    for (const child of [...group.children]) {
      group.remove(child);
      child.geometry.dispose();
    }
  };

  const frame = () => {
    const box = new Box3().setFromObject(group);
    const centre = box.getCenter(new Vector3());
    const radius = box.getSize(new Vector3()).length() / 2;
    const distance = (radius / Math.sin((camera.fov * Math.PI) / 360)) * 0.7;
    if (controls.target.lengthSq() > 0 || camera.position.lengthSq() > 0) {
      const current = camera.position.clone().sub(controls.target);
      if (current.lengthSq() > 0) direction = current.normalize();
    }
    controls.target.copy(centre);
    camera.position.copy(centre).addScaledVector(direction, distance);
    camera.near = distance / 100;
    camera.far = distance * 10;
    camera.updateProjectionMatrix();
    controls.update();
  };

  const populate = (r) => {
    clearGroup();
    const { parts, curve } = buildGeometry(r);
    for (const [name, geometry] of parts) group.add(new Mesh(geometry, materials[name]));
    group.add(new Line(curve, curveMaterial));
    frame();
    render();
  };

  try {
    controls.addEventListener('change', render);
    observer = new ResizeObserver(resize);
    observer.observe(container);
    populate(result);
    resize();
  } catch (error) {
    release();
    throw error;
  }

  return {
    update(next) {
      if (disposed) return;
      populate(next);
    },
    dispose() {
      if (!disposed) release();
    },
  };
}
