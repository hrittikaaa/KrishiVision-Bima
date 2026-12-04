import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BN, tr } from './core';

const SRC = join(__dirname, '..');
const I18N_DIR = __dirname;
const files: string[] = [];
(function walk(dir: string) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n) && dir !== I18N_DIR) files.push(p);
  }
})(SRC);

// t('literal') / tf('literal') calls, single- or double-quoted
const CALL = /(?<![\w$])(?:t|tf)\(\s*('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")/g;
const unquote = (q: string) => q.slice(1, -1).replace(/\\(['"\\])/g, '$1');

/** Every literal key passed to t('…') in the source, with the file that uses it. */
function usedKeys(): Map<string, string> {
  const out = new Map<string, string>();
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(CALL)) out.set(unquote(m[1]), f.slice(SRC.length + 1));
  }
  return out;
}
const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

describe('bn dictionary', () => {
  it('has an entry for every t("…") literal in the source', () => {
    const missing = [...usedKeys()].filter(([k]) => !(k in BN)).map(([k, f]) => `${k}   [${f}]`);
    expect(missing).toEqual([]);
  });
  it('keeps the same {placeholders} as the English key', () => {
    const bad = Object.entries(BN).filter(([k, v]) => holes(k) !== holes(v)).map(([k]) => k);
    expect(bad).toEqual([]);
  });
  it('has no entry that is still English', () => {
    const same = Object.entries(BN).filter(([k, v]) => !/[ঀ-৿]/.test(v) && /[A-Za-z]{3}/.test(k) && k === v).map(([k]) => k);
    expect(same).toEqual([]);
  });
});

describe('tr', () => {
  it('falls back to English for an unknown key, and fills placeholders', () => {
    expect(tr('bn', 'No such string {n}', { n: 3 })).toBe('No such string 3');
    expect(tr('en', 'Hello {n}', { n: 2 })).toBe('Hello 2');
  });
});
