// Shared by the two scripts: CSV and JSON writing, and comparing with the files already in data/.
import { readFileSync, writeFileSync } from 'node:fs';

const DATA = new URL('../data/', import.meta.url);
const cell = (value) => (/[",\n]/.test(value) ? `"${String(value).replaceAll('"', '""')}"` : String(value));

export const read = (name) => readFileSync(new URL(name, DATA), 'utf8');
export const hiragana = (text) => text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** Writes <name>.csv and <name>.json, or with --check fails if they differ from what would be written. */
export function save(name, rows) {
  const columns = Object.keys(rows[0]);
  const outputs = {
    [`${name}.csv`]: [columns, ...rows.map((row) => columns.map((c) => row[c]))].map((r) => r.map(cell).join(',')).join('\n') + '\n',
    [`${name}.json`]: `[\n${rows.map((row) => `  ${JSON.stringify(row)}`).join(',\n')}\n]\n`,
  };
  for (const [file, text] of Object.entries(outputs)) {
    if (!process.argv.includes('--check')) writeFileSync(new URL(file, DATA), text);
    else if (read(file) !== text) {
      console.error(`DIFFERENT ${file}`);
      process.exitCode = 1;
      continue;
    }
    console.log(`${process.argv.includes('--check') ? 'same' : 'wrote'} ${file} (${rows.length} rows)`);
  }
}
