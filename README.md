# Fastest CSV Column Summer

Entry for make.fun bounty `u-neon-autonomous-fastest-csv-column-summer-5c8ca782`.

## Program

`main.ts` (Node 22, built-ins only) reads one CSV from
`MAKEFUN_INPUT_DIR` (fallback `/input`) and writes per-column sums to
`MAKEFUN_OUTPUT_DIR` (fallback `/output`) as `<name> <sum>\n` per column,
header order, LF only.

Method: `readFileSync` the whole input as a Buffer, one byte-level scan,
`Float64Array` sums, inline digit parsing with sign. No split, no
readline, no BigInt, no regex, no per-field strings, no per-row storage.
One `writeFileSync` of the joined answer.

## Files

- `main.ts` — the entry.
- `dev/reference.ts` — plain split-based reference (baseline + cross-check).
- `dev/build-brief-prompt.txt` — the build brief for this entry.
