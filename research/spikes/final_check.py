"""Phase 5.1 final consistency check (mechanical, T4). Run from the repository root:
python3 research/spikes/final_check.py <skills clone> > research/spikes/final_check.out ; exit 0 iff no problem."""
import json, re, subprocess, sys, pathlib

SK = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/qualitycoding/skills')
probs, notes = [], []
def bad(m): probs.append(m)
def read(p): return pathlib.Path(p).read_text(encoding='utf-8')

# Freeze manifest
r = subprocess.run(['sha256sum', '-c', 'tests/FROZEN_MANIFEST.sha256'], capture_output=True, text=True)
if r.returncode: bad('freeze manifest check failed:\n' + r.stdout + r.stderr)
notes.append(f"manifest: {r.stdout.count(': OK')} files OK")

# Layout
need = ['HANDOFF.md', 'plan/PLAN.md', 'plan/DECISIONS.md', 'plan/ASSUMPTIONS.md', 'plan/GATES.md', 'plan/ENVIRONMENT.md', 'plan/TRACEABILITY.md',
        'plan/PROFILE.md', 'plan/OPERATIONS.md', 'plan/TEMPLATES.md', 'scripts/check_knowledge_schema.py', 'research/QUESTIONS.md', 'research/claims.json',
        'research/SOURCES.md', 'research/PRIOR_KNOWLEDGE.md', 'research/REFERENCES.md', 'research/rounds/round-1.md', 'premortem/RISK_REGISTER.md',
        'premortem/ASSUMPTION_AUDIT.md', 'premortem/round-1.md', 'premortem/round-2.md', 'tests/FROZEN_MANIFEST.sha256', '.checkpoints/state.json', '.checkpoints/RESUME.md']
for f in need:
    if not pathlib.Path(f).is_file(): bad(f'missing file {f}')
for f in ['reviews/CODE_REVIEW.md', 'reviews/ADVERSARIAL_REVIEW.md', 'reviews/MUTATION.md', 'research/NOVELTY.md']:
    if pathlib.Path(f).exists(): bad(f'file must not exist yet: {f}')

plan, dec, gates, trace, asm, risk = (read(p) for p in ['plan/PLAN.md', 'plan/DECISIONS.md', 'plan/GATES.md', 'plan/TRACEABILITY.md', 'plan/ASSUMPTIONS.md', 'premortem/RISK_REGISTER.md'])
claims = {c['id'] for c in json.load(open('research/claims.json'))}
defined = {
    'S': set(re.findall(r'^### (S-[A-Z0-9]+)', plan, re.M)),
    'D': set(re.findall(r'^### (D-\d{3})', dec, re.M)),
    'G': set(re.findall(r'^## (G-[A-Z0-9]+)', gates, re.M)),
    'T': set(re.findall(r'^\| (T-\d{3}[ab]?) \|', trace, re.M)),
    'A': set(re.findall(r'\*\*(A-\d{3})', asm)),
    'SC': set(re.findall(r'\*\*(SC-\d+)\*\*', asm)),
    'R': set(re.findall(r'^\| (R-\d{3}) \|', risk, re.M)),
    'C': claims,
}
notes.append('defined: ' + ', '.join(f'{k} {len(v)}' for k, v in defined.items()))
# Every ID is defined once, and no heading is glued to another (lesson L-20261204T235900Z)
for f, txt, rx in [('plan/DECISIONS.md', dec, r'^### (D-\d{3})'), ('plan/PLAN.md', plan, r'^### (S-[A-Z0-9]+)'), ('plan/GATES.md', gates, r'^## (G-[A-Z0-9]+)')]:
    ids = re.findall(rx, txt, re.M)
    for d in sorted({i for i in ids if ids.count(i) > 1}): bad(f'{f}: {d} defined more than once')
    for line in txt.splitlines():
        if line.startswith('#') and line.count('### ') + line.count('## ') > 1 and re.search(r'#{2,3} [A-Z]-', line[3:]): bad(f'{f}: glued heading: {line[:70]}')
scan = ['HANDOFF.md', 'plan/PLAN.md', 'plan/DECISIONS.md', 'plan/GATES.md', 'plan/TRACEABILITY.md', 'plan/ASSUMPTIONS.md', 'plan/ENVIRONMENT.md',
        'plan/OPERATIONS.md', 'plan/PROFILE.md', 'premortem/RISK_REGISTER.md', 'premortem/ASSUMPTION_AUDIT.md', 'research/PRIOR_KNOWLEDGE.md', 'research/SOURCES.md',
        'research/REFERENCES.md'] + [str(p) for p in pathlib.Path('tests').rglob('*.js')] + ['scripts/check-build.mjs']
pat = {'S': r'\bS-(?:\d{3}|[A-Z]{2,})\b', 'D': r'\bD-\d{3}\b', 'G': r'\bG-(?:\d{3}|[A-Z]{2,})\b', 'T': r'\bT-\d{3}[ab]?\b', 'A': r'\bA-\d{3}\b', 'SC': r'\bSC-\d+\b', 'R': r'\bR-\d{3}\b', 'C': r'\bC-\d{3}\b'}
allowed_missing = {'S-MUTATE', 'G-001', 'G-INT', 'S-PAGE'}
for f in scan:
    t = read(f)
    for k, p in pat.items():
        for m in set(re.findall(p, t)):
            if m not in defined[k] and m not in allowed_missing:
                bad(f'{f}: {m} referenced but not defined')

# Gates referenced by steps are defined; G-003 present
for g in re.findall(r'^- Gate: (.*)$', plan, re.M):
    for gid in re.findall(r'G-[A-Z0-9]+', g):
        if gid not in defined['G']: bad(f'step gate {gid} not defined')
if 'G-003' not in defined['G']: bad('G-003 missing')

# Step order
steps = re.findall(r'^### (S-[A-Z0-9]+)', plan, re.M)
if steps[0] != 'S-000': bad('plan does not begin with S-000')
if steps[-2:] != ['S-RETRO', 'S-KNOW']: bad(f'plan does not end with S-RETRO, S-KNOW: {steps[-2:]}')
if 'S-INTEGRATE' not in steps or steps.index('S-INTEGRATE') > steps.index('S-RETRO'): bad('S-INTEGRATE missing or after S-RETRO')
for s in ['S-REVIEW', 'S-ADVERSARIAL']:
    i = plan.index(f'### {s}'); block = plan[i:plan.index('\n### ', i + 5)]
    if 'reviews/' not in block or 'Tier: T2' not in block or 'Critical' not in block: bad(f'{s} lacks output file, tier or blocking rule')
if 'D-012' not in plan or 'Mutation testing opt-out' not in dec: bad('S-MUTATE opt-out missing')
notes.append('steps: ' + ' '.join(steps))

# Operations rollback
if 'git revert -m 1' not in read('plan/OPERATIONS.md'): bad('no rollback command in OPERATIONS.md')

# Failure-swallowing idioms
for f in ['plan/PLAN.md', 'plan/ENVIRONMENT.md', 'plan/templates/ci.yml', 'plan/templates/pages.yml']:
    t = read(f)
    for line in t.splitlines():
        if 'never add' in line: continue  # the plan's own prohibition of these idioms
        for idiom in ['|| true', 'continue-on-error', 'set +e']:
            if idiom in line: bad(f'{f} contains {idiom}: {line.strip()[:80]}')

# Traceability: every T in a test file appears in TRACEABILITY
for p in list(pathlib.Path('tests').rglob('*.js')):
    for m in set(re.findall(r"T-\d{3}[ab]?", read(p))):
        if m not in defined['T']: bad(f'{p}: {m} not in TRACEABILITY')

# Templates and schema script match the protocol appendices
proto = read(SK / 'protocols/planning-protocol.md')
appx = proto[proto.index('## Appendix A: Lesson Template'):].rstrip()
if appx not in read('plan/TEMPLATES.md'): bad('plan/TEMPLATES.md does not contain Appendices A to C verbatim')
m = re.search(r"```python\n(.*?)```", proto[proto.index('**Schema check.**'):], re.S)
if m.group(1) != read('scripts/check_knowledge_schema.py'): bad('schema script differs from Appendix C')
r = subprocess.run([sys.executable, 'scripts/check_knowledge_schema.py'], capture_output=True, text=True)
if r.returncode: bad('schema check failed: ' + r.stdout + r.stderr)

# HANDOFF verbatim rules
h = read('HANDOFF.md')
for n_, title in [(4, 'Severity Rubric'), (6, 'Everything Is Committed'), (9, 'Integrity'), (11, 'Lessons'), (12, 'Knowledge'), (13, 'Lesson & Knowledge Stores'), (14, 'Honest'), (15, 'Project Nature'), (16, 'Untrusted')]:
    if not re.search(rf'^{n_}\. \*\*{title}', h, re.M): bad(f'HANDOFF lacks verbatim Global Rule {n_} ({title})')
for k in ['Immutability Rule', 'Test Challenge Rule', 'Gate record', '3.7.1 `S-RETRO`', '3.7.2 `S-KNOW`', '### 1.5']:
    if k not in h: bad(f'HANDOFF lacks {k}')

# Profile
prof = read('plan/PROFILE.md')
for k in ['light', 'core v4.0', 'software-ci.md` v1.0', 'ephemeral.md` v1.0']:
    if k not in prof: bad(f'PROFILE lacks {k}')

# Prior knowledge covers every loaded lesson
pk = read('research/PRIOR_KNOWLEDGE.md')
loaded = [l.split('|')[1] for l in pathlib.Path('/tmp/lessons_r0.txt').read_text().splitlines()] if pathlib.Path('/tmp/lessons_r0.txt').exists() else []
for i in loaded:
    if f'| {i} |' not in pk: bad(f'PRIOR_KNOWLEDGE lacks {i}')
notes.append(f'lessons loaded in R0: {len(loaded)}')

# References and source register
if 'redistributable' not in read('research/REFERENCES.md') or '| true |' not in read('research/REFERENCES.md'): bad('reference link record lacks redistributable flag')
regs = [p for p in pathlib.Path('knowledge').glob('K-*.md') if 'kind:source-register' in read(p)]
if len(regs) != 1: bad(f'expected exactly one source register, found {len(regs)}')
else:
    rt = read(regs[0]); rows = [l for l in rt.splitlines() if re.match(r'^\| \d+ \|', l)]
    for l in rows:
        c = [x.strip() for x in l.split('|')]
        if not c[7] or not c[10] or not c[11]: bad(f'register row lacks outcome/licence/use: {c[1]}')
    from collections import Counter
    oc = Counter(x.split('|')[7].strip() for x in rows)
    unk = sum(1 for x in rows if x.split('|')[10].strip() in ('not read',) or x.split('|')[10].strip().startswith('none stated'))
    stmt = re.search(r'^statement: "(.*)"$', rt, re.M).group(1)
    for k_, v in oc.items():
        if f'{v} {k_}' not in stmt: bad(f'register statement count wrong for {k_}: {v}')
    if f'{unk} have a licence' not in stmt or f'{len(rows)} external sources' not in stmt: bad('register statement totals wrong')
    notes.append(f'register rows {len(rows)}: ' + ', '.join(f'{v} {k_}' for k_, v in sorted(oc.items())) + f'; licence not read or none stated {unk}')

# State
st = json.load(open('.checkpoints/state.json'))
if st['pending'] not in (['5'], []) or (st['pending'] == [] and st.get('plan_status') != 'READY'): bad(f"state.json not at Phase 5 or complete: {st['pending']}")

# Unit counts in plan equal reality
r = subprocess.run(['npx', 'vitest', 'run', '--reporter=json', '--outputFile=/tmp/fc.json'], capture_output=True, text=True)
d = json.load(open('/tmp/fc.json'))
tot = d['numTotalTests']
if f'(7 files, {tot} tests)' not in h: bad(f'HANDOFF test count differs from {tot}')
if f'reports {tot} tests passed in 7 files' not in plan: bad(f'PLAN S-004 count differs from {tot}')
notes.append(f'unit tests collected: {tot}')

print('\n'.join(notes))
print(f'{len(probs)} problem(s)')
for p in probs: print('-', p)
sys.exit(1 if probs else 0)
