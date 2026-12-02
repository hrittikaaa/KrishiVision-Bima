import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function run(root: string): { code: number; out: string } {
  try {
    return { code: 0, out: execFileSync('node', ['scripts/check-compliance.mjs', root], { encoding: 'utf8' }) };
  } catch (e) {
    const err = e as { status: number; stdout: string };
    return { code: err.status, out: err.stdout };
  }
}

function fixture(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'kvb-compliance-'));
  for (const [p, body] of Object.entries(files)) {
    const full = join(root, p);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, body);
  }
  return root;
}

describe('compliance checker', () => {
  it('flags every forbidden pattern and exits non-zero', () => {
    const root = fixture({
      'src/a.ts': "const r = fetch('/x');\nimport axios from 'axios';\nconst u = 'https://example.com';\n",
      'src/b.ts': "'use server';\nnavigator.geolocation.getCurrentPosition(() => {});\n",
      'src/app/api/x/route.ts': 'export const GET = () => new Response();\n',
      'middleware.ts': 'export {};\n',
    });
    const { code, out } = run(root);
    expect(code).not.toBe(0);
    for (const needle of ['fetch(', 'axios', 'https://', 'use server', 'geolocation', 'src/app/api', 'middleware']) expect(out).toContain(needle);
  });

  it('allows the SVG xmlns inside .svg files only', () => {
    const ok = fixture({ 'public/logo.svg': '<svg xmlns="http://www.w3.org/2000/svg"></svg>' });
    expect(run(ok).code).toBe(0);
    const bad = fixture({ 'src/c.ts': "const ns = 'http://www.w3.org/2000/svg';" });
    expect(run(bad).code).not.toBe(0);
  });

  it('ignores test files that mention the patterns', () => {
    const root = fixture({ 'src/x.test.ts': "expect('fetch(').toBeTruthy(); // axios https://example.com" });
    expect(run(root).code).toBe(0);
  });

  it('passes on the real project', () => {
    const r = run('.');
    expect(r.out).toContain('0 findings');
    expect(r.code).toBe(0);
  });
});
