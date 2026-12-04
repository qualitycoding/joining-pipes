// FROZEN — DO NOT MODIFY (tests/FROZEN_MANIFEST.sha256; HANDOFF.md, "Immutability Rule")
// T-030: production build checks of plan/DECISIONS.md D-017 (claim C-010).
// Run after `npm run build`: node scripts/check-build.mjs   (exit status 0 only if every check holds)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const BASE = '/joining-pipes/';
const ENTRY_MAX = 60000;
const CHUNK_MAX = 800000;
const problems = [];
const dist = 'dist';
const assets = join(dist, 'assets');

if (!existsSync(join(dist, 'index.html'))) problems.push('dist/index.html is missing');
if (!existsSync(assets)) problems.push('dist/assets is missing');

if (problems.length === 0) {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  if (!/<title>Joining pipes<\/title>/.test(html)) problems.push('index.html has no <title>Joining pipes</title>');
  const urls = [...html.matchAll(/\s(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:') && !u.startsWith('#') && !/^https?:/.test(u));
  if (urls.length === 0) problems.push('index.html references no local assets');
  for (const u of urls) if (!u.startsWith(BASE)) problems.push(`asset URL does not start with ${BASE}: ${u}`);
  const files = readdirSync(assets).filter((f) => f.endsWith('.js'));
  const info = files.map((f) => {
    const text = readFileSync(join(assets, f), 'utf8');
    return { f, size: statSync(join(assets, f)).size, three: /WebGLRenderer|THREE\.WebGLRenderer|three\.module/.test(text) };
  });
  console.log('assets:', info.map((i) => `${i.f} ${i.size} B${i.three ? ' (three)' : ''}`).join('; '));
  const entryNames = [...html.matchAll(/<script[^>]+src="[^"]*\/assets\/([^"]+\.js)"/g)].map((m) => m[1]);
  if (entryNames.length !== 1) problems.push(`expected exactly one entry script in index.html, found ${entryNames.length}`);
  for (const name of entryNames) {
    const e = info.find((i) => i.f === name);
    if (!e) problems.push(`entry ${name} not found in dist/assets`);
    else {
      if (e.three) problems.push(`entry chunk ${name} contains three.js; it must be loaded with dynamic import (D-007)`);
      if (e.size > ENTRY_MAX) problems.push(`entry chunk ${name} is ${e.size} B > ${ENTRY_MAX} B`);
    }
  }
  const threeChunks = info.filter((i) => i.three);
  if (threeChunks.length < 1) problems.push('no separate chunk containing three.js was found');
  for (const i of info) if (i.size > CHUNK_MAX) problems.push(`${i.f} is ${i.size} B > ${CHUNK_MAX} B`);
}

if (problems.length) {
  console.error(`check-build: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('check-build: all checks passed');
