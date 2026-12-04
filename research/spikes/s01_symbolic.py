"""Spike S01: symbolic checks of the research note's equations (claims C-001 to C-005).

Run: python3 research/spikes/s01_symbolic.py > research/spikes/s01_symbolic.out
Exit status 0 only if every check holds.
"""
import sys
import sympy as sp

phi, L, r, R, e, th, s = sp.symbols('phi L r R e theta s', real=True)
ok = True


def check(name, expr):
    global ok
    val = sp.simplify(expr)
    good = val == 0
    ok &= good
    print(f"{'PASS' if good else 'FAIL'} {name}: residual simplifies to {val}")


# Branch surface point P(phi, L) (research note, coordinate system section)
P = sp.Matrix([L*sp.sin(th) + r*sp.cos(phi)*sp.cos(th),
               e + r*sp.sin(phi),
               L*sp.cos(th) - r*sp.cos(phi)*sp.sin(th)])
rad = sp.sqrt(R**2 - (e + r*sp.sin(phi))**2)
Lphi = (rad - r*sp.cos(phi)*sp.cos(th))/sp.sin(th)

# C-001: L(phi) puts P on the main cylinder X^2 + Y^2 = R^2 with X >= 0
Pc = P.subs(L, Lphi)
check("C-001 P(phi, L(phi)) lies on X^2+Y^2=R^2", Pc[0]**2 + Pc[1]**2 - R**2)
check("C-001 X(phi) equals the near-side root sqrt(R^2-(e+r sin phi)^2)", Pc[0] - rad)

# C-002: closed form of Z(phi) for the 3D curve
Zclosed = (rad*sp.cos(th) - r*sp.cos(phi))/sp.sin(th)
check("C-002 Z(phi) closed form", Pc[2] - Zclosed)

# C-003: header unrolled coordinates s_h = R asin(Y/R), Z_h = Z(phi); explicit Z_h(s_h)
# For each s_h, Y = R sin(s_h/R); the + and - roots of r^2-(Y-e)^2 correspond to cos(phi) = -/+ ...
Y = R*sp.sin(s/R)
for sign in (+1, -1):
    # choose cos(phi) = -sign*sqrt(...)/r so that Z = [R cos(s/R) cos th + sign*sqrt(r^2-(Y-e)^2)]/sin th
    sinphi = (Y - e)/r
    cosphi = -sign*sp.sqrt(r**2 - (Y - e)**2)/r
    Zfrom_phi = (sp.sqrt(R**2 - (e + r*sinphi)**2)*sp.cos(th) - r*cosphi)/sp.sin(th)
    Zexplicit = (R*sp.cos(s/R)*sp.cos(th) + sign*sp.sqrt(r**2 - (Y - e)**2))/sp.sin(th)
    # sqrt(R^2 - Y^2) = R cos(s/R) for |s/R| <= pi/2
    resid = Zfrom_phi.subs(sp.sqrt(R**2 - R**2*sp.sin(s/R)**2), R*sp.cos(s/R)) - Zexplicit
    resid = sp.simplify(resid.subs(sp.sqrt(R**2 - R**2*sp.sin(s/R)**2), R*sp.cos(s/R)))
    # numeric fallback check at sample points (sympy may not cancel the sqrt identity)
    import random
    random.seed(1)
    maxerr = 0.0
    for _ in range(200):
        vals = {R: 100, r: random.uniform(5, 90), e: random.uniform(-5, 5), th: random.uniform(0.2, sp.pi/2)}
        lim_lo = max(-100, vals[e] - vals[r]); lim_hi = min(100, vals[e] + vals[r])
        Yv = random.uniform(lim_lo, lim_hi)
        sv = 100*sp.asin(Yv/100)
        err = abs(sp.N((Zfrom_phi - Zexplicit).subs(vals).subs(s, sv)))
        maxerr = max(maxerr, float(err))
    good = maxerr < 1e-9
    ok &= good
    print(f"{'PASS' if good else 'FAIL'} C-003 explicit Z_h(s_h) branch sign {sign:+d}: max numeric error {maxerr:.3e} over 200 random points")

# C-004: second radial derivative of L(r, phi) is -R^2 sin^2 phi / (sin th (R^2-(e+r sin phi)^2)^(3/2))
d2 = sp.diff(Lphi, r, 2)
target = -R**2*sp.sin(phi)**2/(sp.sin(th)*(R**2 - (e + r*sp.sin(phi))**2)**sp.Rational(3, 2))
check("C-004 d2L/dr2 closed form (concavity in r)", d2 - target)

# C-005: equal diameters r=R, e=0: one-sided slopes at the saddle phi=90 deg give a right-angle corner
Req = Lphi.subs({r: R, e: 0})
Leq = R*(sp.Abs(sp.cos(phi)) - sp.cos(phi)*sp.cos(th))/sp.sin(th)
# left of 90 deg cos>0, right cos<0; slope dL/ds with s = R phi
left = sp.diff(R*(sp.cos(phi) - sp.cos(phi)*sp.cos(th))/sp.sin(th), phi).subs(phi, sp.pi/2)/R
right = sp.diff(R*(-sp.cos(phi) - sp.cos(phi)*sp.cos(th))/sp.sin(th), phi).subs(phi, sp.pi/2)/R
check("C-005 left slope = -tan(theta/2)", sp.simplify(left + sp.tan(th/2)).rewrite(sp.sin))
check("C-005 right slope = +cot(theta/2)", sp.simplify(right - sp.cot(th/2)).rewrite(sp.sin))
check("C-005 product of slopes = -1", sp.simplify(left*right + 1))

print("ALL PASS" if ok else "SOME CHECKS FAILED")
sys.exit(0 if ok else 1)
