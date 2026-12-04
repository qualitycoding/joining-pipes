// Spike S09 prototype (throwaway; NOT the deliverable): only the intersection curve, to check the
// lazy-load, fallback and bundle-split behaviour the frozen tests expect (D-007, D-017).
import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute, Line, LineBasicMaterial } from 'three';
import { curve3d } from './geometry.js';

export function mountScene(container, result) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
  if (!context) throw new Error('WebGL unavailable');
  const renderer = new WebGLRenderer({ canvas, context, antialias: true });
  renderer.setSize(container.clientWidth || 400, 300);
  container.append(renderer.domElement);
  const scene = new Scene();
  const cam = new PerspectiveCamera(45, 4 / 3, 1, 10000);
  cam.position.set(600, 400, 600); cam.lookAt(0, 0, 0);
  let line = null;
  const build = (res) => {
    if (line) { scene.remove(line); line.geometry.dispose(); }
    const pts = [];
    for (let i = 0; i <= 360; i++) pts.push(...curve3d(res.radii.Rseat, res.radii.ro, res.e, res.thetaRad, (i * Math.PI) / 180));
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts, 3));
    line = new Line(g, new LineBasicMaterial({ color: 0xcc0000 })); scene.add(line); renderer.render(scene, cam);
  };
  build(result);
  return { update: build, dispose: () => { renderer.forceContextLoss(); renderer.dispose(); renderer.domElement.remove(); } };
}
