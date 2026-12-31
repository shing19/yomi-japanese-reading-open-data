#!/usr/bin/env node
// Rebuilds the JLPT and Unihan files from the upstream releases. Needs Node 20+ and `unzip`.
//   node scripts/build.mjs [--check]
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { hiragana, save } from './files.mjs';

const SOURCES = {
  jlpt: {
    url: 'https://github.com/stephenmk/yomitan-jlpt-vocab/releases/download/2025.08.01.0/jlpt.zip',
    sha256: 'b475e2605fbf6d5372bd1d16153981f3924a1237715d33dd44f3312f70a61ce5',
  },
  unihan: {
    url: 'https://www.unicode.org/Public/18.0.0/ucd/Unihan.zip',
    sha256: '4c93ea9c1f636451729a840978f1667a53886af37ba854fdcce109721c63d43e',
  },
};

const dir = mkdtempSync(join(tmpdir(), 'yomi-open-data-'));
try {
  const zips = {};
  for (const [name, { url, sha256 }] of Object.entries(SOURCES)) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    const body = Buffer.from(await response.arrayBuffer());
    const actual = createHash('sha256').update(body).digest('hex');
    if (actual !== sha256) throw new Error(`${url}\nexpected ${sha256}\ngot      ${actual}`);
    writeFileSync((zips[name] = join(dir, `${name}.zip`)), body);
  }
  const unzip = (name, entry) => execFileSync('unzip', ['-p', zips[name], entry], { encoding: 'utf8', maxBuffer: 2 ** 28 });

  const words = [1, 2, 3, 4, 5].flatMap((bank) => JSON.parse(unzip('jlpt', `term_meta_bank_${bank}.json`)));
  save('jlpt_n5_n1_vocabulary_8113', words
    .map(([term, , { reading, frequency }]) => ({ term, reading, reading_hiragana: hiragana(reading), level: frequency.displayValue }))
    .sort((a, b) => b.level.localeCompare(a.level))); // N5 first; the order within a level is upstream's

  save('unihan_kvietnamese_readings_8306', unzip('unihan', 'Unihan_Readings.txt')
    .split('\n')
    .map((line) => line.trim().split('\t'))
    .filter(([code, field]) => code?.startsWith('U+') && field === 'kVietnamese')
    .map(([codepoint, , readings]) => ({ codepoint, character: String.fromCodePoint(parseInt(codepoint.slice(2), 16)), readings })));
} finally {
  rmSync(dir, { recursive: true });
}
