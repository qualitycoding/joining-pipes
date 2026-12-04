import { computeAll, coping, envelope } from './src/geometry.js';
const res = computeAll({ thetaDeg: 60, Dm: 200, tm: 10, Db: 200, tb: 10, e: 0, seating: 'set-on' });
const ro = res.radii.ro;
for (const corner of [Math.PI/2, 3*Math.PI/2]) {
  const xc = ro*corner; const i = res.template.od.findIndex(([x]) => Math.abs(x-xc) <= 1e-9*ro);
  console.log('corner', corner.toFixed(4), 'i', i, res.template.od.slice(i-2, i+3).map(p=>p.map(v=>v.toFixed(6)).join(',')).join(' | '));
}
// r* closed form vs ternary search on random cases
const rstarF = (R, e, th, p) => { const sp=Math.sin(p), cp=Math.cos(p); return (1/sp)*(-Math.sign(sp)*R*cp*Math.cos(th)/Math.sqrt(sp*sp+cp*cp*Math.cos(th)**2) - e); };
let worst = 0, n = 0, s = 1;
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let k = 0; k < 200000; k++) {
  const R = 20+rnd()*480, ro2 = rnd()*R*0.95, ri2 = ro2*(0.3+rnd()*0.69), e = (rnd()-0.5)*2*(R-ro2)*0.99, th=(5+rnd()*85)*Math.PI/180, p = rnd()*2*Math.PI;
  if (Math.abs(Math.sin(p)) < 1e-12) continue;
  const rs = Math.min(ro2, Math.max(ri2, rstarF(R, e, th, p)));
  const Lc = Math.max(coping(R, ri2, e, th, p), coping(R, ro2, e, th, p), Number.isFinite(rs) ? coping(R, rs, e, th, p) : -Infinity);
  const Lt = envelope(R, ri2, ro2, e, th, p).L;
  worst = Math.max(worst, Math.abs(Lc - Lt)/R); n++;
}
console.log('closed-form vs ternary: worst relative diff', worst.toExponential(3), 'over', n);
