# Question tree

One branch: `software` (the only active profile). Each leaf names what it informs.

- Q1 Geometry
  - Q1.1 Is the coping equation L(φ) correct for offset and inclined branches? → C-001, D-002, T-001, T-004 (answered: verified, spike S01)
  - Q1.2 Is the unrolled hole formula correct and single-valued per circumferential position? → C-003, D-007, T-002 (answered: verified)
  - Q1.3 How is the radial-cut envelope computed robustly? → C-004, C-007, D-003, T-003 (answered: concavity, ternary search)
  - Q1.4 How are equal-diameter corners kept sharp? → C-005, D-002, T-005 (answered)
  - Q1.5 Which inputs keep every curve real? → C-008, D-008, T-007 (answered: |e| + r ≤ R per radius pair)
  - Q1.6 Does double precision reproduce the note's worked example? → C-006, T-001, T-002 (answered)
- Q2 Rendering and output
  - Q2.1 Can three.js be bundled by Vite and render in headless browsers? → C-010, C-021, D-001, D-016, D-017 (answered for Chrome; Firefox/WebKit open → R5)
  - Q2.2 Do mm-sized SVGs render and print at true scale? → C-012, C-013, D-006, T-026 (screen answered; print → R5)
- Q3 Tooling and environment
  - Q3.1 Which versions exist and are mutually compatible? → C-017, C-018, plan/ENVIRONMENT.md (answered)
  - Q3.2 Which browsers can run in the planning and implementation sandbox? → C-011, D-013 (answered)
  - Q3.3 Can CI results and pull requests be handled from the session? → C-019, C-023, D-011, D-019 (runs/check-runs answered; PR creation open → R5)
- Q4 Deployment
  - Q4.1 What does a Pages Actions deployment need, and who enables Pages? → C-014, C-015, C-016, D-011, D-020, G-002 (answered)
  - Q4.2 Which runner label is current? → C-020, D-013 (answered)
- Q5 Performance
  - Q5.1 Can the geometry and redraw meet A-022? → C-009, T-011, T-021, D-014 (answered for Node in the sandbox; runner margin inferred)
