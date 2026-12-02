// Competition hard rules: frontend only, no network calls, no backend/AI code, no external URLs.
// Usage: node scripts/check-compliance.mjs [rootDir]   (exit 1 when anything is found)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const root = process.argv[2] ?? '.';
const TEXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.json', '.svg', '.md']);
const SKIP_DIRS = new Set(['node_modules', '.next', 'out', '.git', 'design-reference', '.superpowers', '.playwright-mcp']);

const PATTERNS = [
  ['fetch(', /\bfetch\s*\(/], ['axios', /\baxios\b/], ['XMLHttpRequest', /XMLHttpRequest/], ['WebSocket', /new\s+WebSocket/],
  ['/api/', /['"`]\/api\//], ['use server', /['"]use server['"]/],
  ['navigator.geolocation', /navigator\.geolocation/], ['getUserMedia', /getUserMedia/],
  ['external URL (http://)', /http:\/\//], ['external URL (https://)', /https:\/\//],
];
const SVG_NS = 'http://www.w3.org/2000/svg';

const norm = (p) => p.split(String.fromCharCode(92)).join('/');
const findings = [];
const add = (file, what) => findings.push(`${(relative(root, file) || file).split(String.fromCharCode(92)).join('/')}: ${what}`);

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (SKIP_DIRS.has(name)) continue;
      if (name === 'api' && norm(dir).endsWith('/src/app')) add(p, 'src/app/api route directory (no API routes allowed)');
      walk(p);
    } else if (/^middleware\.(t|j)sx?$/.test(name)) add(p, 'middleware file (not allowed)');
    else if (TEXT.has(extname(name)) && !/\.test\.(t|j)sx?$/.test(name) && name !== 'package-lock.json' && extname(name) !== '.md') scan(p);
  }
}

function scan(file) {
  let text = readFileSync(file, 'utf8');
  if (extname(file) === '.svg') text = text.replaceAll(`xmlns="${SVG_NS}"`, '');
  for (const [label, re] of PATTERNS) if (re.test(text)) add(file, label);
}

for (const dir of ['src', 'public']) if (existsSync(join(root, dir))) walk(join(root, dir));
for (const f of ['next.config.ts', 'middleware.ts']) {
  const p = join(root, f);
  if (existsSync(p)) {
    if (f.startsWith('middleware')) add(p, 'middleware file (not allowed)');
    else scan(p);
  }
}

if (findings.length) {
  console.log(findings.join('\n'));
  console.log(`\ncompliance: ${findings.length} findings`);
  process.exit(1);
}
console.log('compliance: 0 findings');
