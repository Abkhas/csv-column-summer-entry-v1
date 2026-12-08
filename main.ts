// Fastest CSV Column Summer — main.ts (Node 22, no dependencies).
//
// Reads one CSV from MAKEFUN_INPUT_DIR (fallback /input), writes the
// per-column sums to MAKEFUN_OUTPUT_DIR (fallback /output) as
// "<name> <sum>\n" per column, header order, LF only.
//
// Design: one readFileSync of the whole input as a Buffer, one byte-level
// scan, Float64Array sums, inline digit parsing (no per-field strings,
// no split, no readline, no BigInt, no regex, no per-row storage).
// Sums stay exact: every field and every column total is within
// +/- (2^53 - 1) per the bounty rules.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The input dir holds exactly one case file, "<id>.in".
const inName = readdirSync(INPUT_DIR).find((f) => f.endsWith('.in'));
if (inName === undefined) throw new Error('no .in file in input dir');
const id = inName.slice(0, -3);

const buf = readFileSync(join(INPUT_DIR, inName));
const n = buf.length;

// ---- Header: names split on ',' up to the first LF (CR skipped). ----
const names: string[] = [];
let start = 0;
let i = 0;
for (; i < n; i++) {
  const b = buf[i];
  if (b === 44) { // ','
    names.push(buf.toString('ascii', start, i));
    start = i + 1;
  } else if (b === 10) { // '\n'
    if (start >= 0) names.push(buf.toString('ascii', start, i));
    i++;
    break;
  } else if (b === 13) { // '\r' of a CRLF line end: name ends here;
    // the LF that follows must not push a second (empty) name.
    names.push(buf.toString('ascii', start, i));
    start = -1;
  }
}
// File is header-only with no trailing break: last name not yet pushed.
if (i >= n && start >= 0 && start < n) names.push(buf.toString('ascii', start, n));

const ncols = names.length;
const sums = new Float64Array(ncols);

// ---- Rows: one byte-level scan. ----
// Per field: optional '-', then digits. ',' ends a field, '\n' ends a row,
// '\r' is only ever the first half of a CRLF line end, so skip it.
let col = 0;
let v = 0;
let neg = false;
let hasField = false;
for (; i < n; i++) {
  const b = buf[i];
  if (b >= 48 && b <= 57) { // digit
    v = v * 10 + (b - 48);
    hasField = true;
  } else if (b === 44) { // ','
    sums[col] += neg ? -v : v;
    col++;
    v = 0;
    neg = false;
    hasField = false;
  } else if (b === 45) { // '-'
    neg = true;
    hasField = true;
  } else if (b === 10) { // '\n'
    sums[col] += neg ? -v : v;
    col = 0;
    v = 0;
    neg = false;
    hasField = false;
  }
  // '\r' (13) falls through: ignored.
}
// Last line may have no line break: flush the pending field.
if (hasField) sums[col] += neg ? -v : v;

// ---- Answer: one string, one write. ----
const out: string[] = new Array(ncols);
for (let c = 0; c < ncols; c++) out[c] = names[c] + ' ' + sums[c];
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, id + '.out'), out.join('\n') + '\n');
