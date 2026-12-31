#!/usr/bin/env node
// Reads data/benchmark_source.tsv, runs every sentence through Lindera with IPADIC, and records what came out.
//   node scripts/benchmark.mjs [--check]
import lindera from 'lindera-wasm-ipadic-nodejs';
import { hiragana, read, save } from './files.mjs';

const builder = new lindera.TokenizerBuilder();
builder.setDictionary('embedded://ipadic');
builder.setMode('normal');
const tokenizer = builder.build();

/** What IPADIC reads for the tokens that touch text[start, end). */
function baseline(text, start, end) {
  let at = 0;
  let reading = '';
  let missing = false;
  let cut = false;
  for (const { surface, details } of tokenizer.tokenize(text)) {
    const from = at;
    at += surface.length;
    if (at <= start || from >= end) continue;
    if (from < start || at > end) cut = true;
    const kana = details[7] && details[7] !== '*' ? details[7] : /^[ぁ-ゖァ-ヶー]+$/.test(surface) ? surface : '';
    if (!kana) missing = true;
    reading += kana || surface;
  }
  return { issue: cut ? 'token_boundary' : missing ? 'missing_reading' : '', reading: hiragana(reading) };
}

const rows = read('benchmark_source.tsv').split('\n').filter((line) => line && !line.startsWith('#')).map((line, i) => {
  const [category, marked, expected, accepted = '', source = ''] = line.split('\t');
  const start = marked.indexOf('[');
  const end = marked.indexOf(']') - 1;
  const input = marked.replace(/[[\]]/g, '');
  const got = baseline(input, start, end);
  const right = [expected, ...accepted.split(',')].includes(got.reading);
  return {
    id: `yomi-${String(i + 1).padStart(3, '0')}`,
    category,
    input,
    target: input.slice(start, end),
    target_start: start,
    expected_reading: expected,
    also_accepted: accepted,
    reading_found_in: source,
    ipadic_reading: got.reading,
    ipadic_baseline_issue: got.issue || (right ? 'none' : 'wrong_reading'),
  };
});
save('jukujikun_and_counters_benchmark', rows);

const table = {};
for (const { category, ipadic_baseline_issue: issue } of rows) {
  for (const key of [category, 'total']) {
    table[key] ??= { rows: 0, none: 0, wrong_reading: 0, missing_reading: 0, token_boundary: 0 };
    table[key].rows += 1;
    table[key][issue] += 1;
  }
}
console.table(table);
