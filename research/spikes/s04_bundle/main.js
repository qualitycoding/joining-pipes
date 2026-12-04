import { Scene, PerspectiveCamera, WebGLRenderer, BufferGeometry, Float32BufferAttribute, Line, LineBasicMaterial } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const host = document.getElementById('view');
const out = { webgl: false, error: null };
try {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setSize(400, 300); host.appendChild(renderer.domElement);
  const scene = new Scene(); const cam = new PerspectiveCamera(45, 4 / 3, 1, 5000); cam.position.set(300, 200, 300);
  const g = new BufferGeometry(); const pts = [];
  for (let i = 0; i <= 64; i++) { const a = (2 * Math.PI * i) / 64; pts.push(100 * Math.cos(a), 50 * Math.sin(a), 0); }
  g.setAttribute('position', new Float32BufferAttribute(pts, 3));
  scene.add(new Line(g, new LineBasicMaterial({ color: 0xff0000 })));
  new OrbitControls(cam, renderer.domElement); renderer.render(scene, cam); out.webgl = true;
} catch (err) { out.error = String(err); }
window.__spike = out; document.body.dataset.ready = '1';
