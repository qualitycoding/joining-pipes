# S-006 action 4: every backticked repository path in README.md must be tracked by git.
# Fails when no path is found, so it cannot pass vacuously (verified failing and passing at planning, s17).
import re, subprocess, sys
paths = sorted(set(re.findall(r'`([A-Za-z0-9_./-]+\.(?:md|js|mjs|pdf|json|yml))`', open('README.md', encoding='utf-8').read())))
tracked = set(subprocess.run(['git', 'ls-files'], capture_output=True, text=True, check=True).stdout.split())
missing = [p for p in paths if p not in tracked]
print('checked', len(paths), 'paths; missing:', missing)
sys.exit(1 if missing or not paths else 0)
