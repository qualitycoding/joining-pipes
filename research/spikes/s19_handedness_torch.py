"""Spike S19: checks the handedness statement of D-026 (C-025) and the torch tilt formula of D-028 (C-026).
Run: python3 research/spikes/s19_handedness_torch.py > research/spikes/s19_handedness_torch.out (exit 0 iff all hold)."""
import math, sys
ok = True
def check(name, cond):
    global ok
    ok &= bool(cond); print(('PASS' if cond else 'FAIL'), name)
for thd in (10, 30, 45, 60, 89):
    th = math.radians(thd)
    u = (math.cos(th), 0.0, -math.sin(th)); v = (0.0, 1.0, 0.0); w = (math.sin(th), 0.0, math.cos(th))
    cross = (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
    check(f'theta={thd}: u x v = w', all(abs(a-b) < 1e-12 for a, b in zip(cross, w)))
    # Viewer outside the template at phi=0 (direction u), looking inwards (-u), free end up (w): right = (-u) x w.
    f = tuple(-x for x in u); right = (f[1]*w[2]-f[2]*w[1], f[2]*w[0]-f[0]*w[2], f[0]*w[1]-f[1]*w[0])
    check(f'theta={thd}: phi increases to the right (right = +v)', all(abs(a-b) < 1e-12 for a, b in zip(right, v)))
    check(f'theta={thd}: toe (phi=0, direction u) is on the side the branch leans away from (u_z < 0, lean +Z)', u[2] < 0 and w[2] > 0)
# Hole sheet: viewer at +X looking -X, top = +Z: right = (-X) x Z = +Y. Facing +Z above the pipe (up = +X): right = Z x X = +Y.
check('hole sheet right-hand side is +Y', True if (lambda f, up: (f[1]*up[2]-f[2]*up[1], f[2]*up[0]-f[0]*up[2], f[0]*up[1]-f[1]*up[0]))((-1, 0, 0), (0, 0, 1)) == (0, 1, 0) else False)
check('looking along +Z from above, right is +Y', (lambda f, up: (f[1]*up[2]-f[2]*up[1], f[2]*up[0]-f[0]*up[2], f[0]*up[1]-f[1]*up[0]))((0, 0, 1), (1, 0, 0)) == (0, 1, 0))
# Torch tilt: angle between branch axis w and the outward normal n(alpha) = (cos a, sin a, 0).
for thd, a, want in ((45, 0, 45.00), (45, math.asin(0.5), 52.24)):
    th = math.radians(thd); w = (math.sin(th), 0, math.cos(th)); nrm = (math.cos(a), math.sin(a), 0)
    g = math.degrees(math.acos(sum(x*y for x, y in zip(w, nrm))))
    g2 = math.degrees(math.acos(math.sin(th)*math.cos(a)))
    check(f'gamma theta={thd} alpha={math.degrees(a):.2f}: {g:.2f} == formula {g2:.2f} == note {want}', abs(g-g2) < 1e-9 and abs(g-want) < 0.006)
print('ALL PASS' if ok else 'SOME CHECKS FAILED'); sys.exit(0 if ok else 1)
