// Next (on some platforms) writes App Router segment payloads as nested folders (__next.officer/__PAGE__.txt)
// while the client requests the flat name (__next.officer.__PAGE__.txt). Copy them to the flat name so every
// static host serves the prefetch requests without 404s.
import { readdirSync, statSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'out';
let copied = 0;

function files(dir, parts) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...files(p, [...parts, name]));
    else out.push({ path: p, parts: [...parts, name] });
  }
  return out;
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith('__next.')) {
      for (const f of files(p, [name])) {
        const flat = join(dir, f.parts.join('.'));
        if (!existsSync(flat)) { copyFileSync(f.path, flat); copied++; }
      }
    } else if (name !== '_next') {
      walk(p);
    }
  }
}

if (existsSync(root)) walk(root);
console.log(`flatten-rsc: ${copied} segment files copied`);
