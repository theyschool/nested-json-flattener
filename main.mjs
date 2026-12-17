// Flatten a JSON array of nested objects into dotted-column CSV.
// Reads the sole file in the input dir, writes the matching .out file.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

const NEEDS_QUOTE = /[",\n\r]/;
function esc(s) {
  // Most cells are short plain strings; the regex test is the fast path,
  // and empty strings skip it entirely.
  if (s === '' || !NEEDS_QUOTE.test(s)) return s;
  return '"' + (s.includes('"') ? s.replaceAll('"', '""') : s) + '"';
}

// First pass: flatten each row to a flat [columnIndex, cell, ...] list,
// numbering columns in first-seen order in a null-prototype map (so keys
// like __proto__ and constructor are ordinary columns).
const colIndex = Object.create(null);
const colNames = [];
const flatRows = new Array(rows.length);

function walk(obj, prefix, out) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const v = obj[key];
    const col = prefix + key;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, col + '.', out);
    } else {
      let idx = colIndex[col];
      if (idx === undefined) {
        idx = colNames.length;
        colIndex[col] = idx;
        colNames.push(col);
      }
      const t = typeof v;
      let cell;
      if (v === null) cell = '';
      else if (t === 'string') cell = esc(v);
      else if (t === 'object') cell = esc(JSON.stringify(v)); // array
      else cell = String(v); // number or boolean: never needs quoting
      out.push(idx, cell);
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  const out = [];
  walk(rows[r], '', out);
  flatRows[r] = out;
}

// Sort columns in JS default (UTF-16 code unit) order and map each
// first-seen index to its sorted position.
const sorted = colNames.slice().sort();
const perm = new Array(colNames.length);
for (let i = 0; i < sorted.length; i++) perm[colIndex[sorted[i]]] = i;

const ncols = sorted.length;
// One reusable cell row: fill('') per record beats allocating per row
// when the column count is large and most rows are sparse.
const cells = new Array(ncols);
const parts = new Array(rows.length + 1);
parts[0] = sorted.map(esc).join(',') + '\n';
for (let r = 0; r < rows.length; r++) {
  cells.fill('');
  const flat = flatRows[r];
  for (let i = 0; i < flat.length; i += 2) cells[perm[flat[i]]] = flat[i + 1];
  parts[r + 1] = cells.join(',') + '\n';
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', parts.join(''));
