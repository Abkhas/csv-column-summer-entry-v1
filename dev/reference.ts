// Plain split-based reference implementation (the RULES-described plain
// program). Used only to cross-check main.ts outputs and as the >=2x
// speed baseline. Not the entry: it splits lines and commas and builds
// per-field strings via Number().

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const inName = readdirSync(INPUT_DIR).find((f) => f.endsWith('.in'));
if (inName === undefined) throw new Error('no .in file in input dir');
const id = inName.slice(0, -3);

const text = readFileSync(join(INPUT_DIR, inName), 'utf8');
const lines = text.split('\n');
if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();

const header = lines[0].replace(/\r$/, '');
const names = header.split(',');
const sums = new Array<number>(names.length).fill(0);

for (let r = 1; r < lines.length; r++) {
  const fields = lines[r].replace(/\r$/, '').split(',');
  for (let c = 0; c < names.length; c++) sums[c] += Number(fields[c]);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(
  join(OUTPUT_DIR, id + '.out'),
  names.map((nm, c) => nm + ' ' + sums[c]).join('\n') + '\n',
);
