# Yomi Japanese Reading Open Data

Three data sets for people who build tools that read Japanese text, and one page of notes:

| File (CSV and JSON) | Rows | What a row is | License |
| --- | ---: | --- | --- |
| `data/jlpt_n5_n1_vocabulary_8113` | 8,113 | a word with one reading and a JLPT level, N5 to N1 | CC BY-SA 4.0 |
| `data/jukujikun_and_counters_benchmark` | 227 | a sentence, a word in it, its expected reading, and what IPADIC reads | CC BY 4.0 |
| `data/unihan_kvietnamese_readings_8306` | 8,306 | a Han character with its Vietnamese reading or readings from Unihan | Unicode License v3 |
| `notes/unidic_pitch_accent_index_notes.md` | – | counts and field notes for UniDic pitch accents, no dictionary data | CC BY 4.0 |

The files come from work on [Yomi](https://yomi.shing19.cc/en/), a browser extension that shows furigana on Japanese web pages.
Project page: <https://yomi.shing19.cc/open-data>. To see readings for your own text, use the [furigana converter](https://yomi.shing19.cc/en/furigana-converter).

The same files are on [Zenodo](https://zenodo.org/records/25849316) and [Kaggle](https://www.kaggle.com/datasets/shing19/yomi-japanese-reading-open-data-jlpt-and-jukujikun).

All files are UTF-8. CSV files have a header row; JSON files are arrays of objects with the same fields.

## JLPT N5–N1 vocabulary

**These are not official lists.** The JLPT does not publish vocabulary lists. Jonathan Waller compiled the lists over ten years ago, and Stephen Kraus later matched them to JMdict entries and replaced rare spellings with common ones. Kraus calls them "essentially an educated guess".

| Level | N5 | N4 | N3 | N2 | N1 | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Rows | 705 | 643 | 1,695 | 1,856 | 3,214 | 8,113 |

A row is a pair of spelling and reading. There are 7,901 different spellings, because some have more than one reading.

| Field | Meaning |
| --- | --- |
| `term` | the word as written |
| `reading` | the reading as the source gives it, katakana for loanwords |
| `reading_hiragana` | the same reading in hiragana |
| `level` | `N5`, `N4`, `N3`, `N2` or `N1` |

Source: [stephenmk/yomitan-jlpt-vocab](https://github.com/stephenmk/yomitan-jlpt-vocab), release 2025.08.01.0.
Our changes: Yomitan's JSON turned into a table, rows sorted by level, `reading_hiragana` added. No word, reading or level was changed.

## Jukujikun and counters benchmark

227 short sentences. Each marks one word whose reading depends on more than its characters.

| Category | Rows | Example | Reading |
| --- | ---: | --- | --- |
| `jukujikun` | 66 | 五月雨 | さみだれ |
| `counter` | 48 | 三本 | さんぼん |
| `date` | 30 | 二十日 | はつか |
| `context` | 30 | 十分待つ / 十分だ | じゅっぷん / じゅうぶん |
| `time` | 24 | 9時 | くじ |
| `large_number` | 16 | 八千 | はっせん |
| `chu_or_ju` | 13 | 一日中 | いちにちじゅう |

| Field | Meaning |
| --- | --- |
| `id` | row number, stable within this version |
| `category` | one of the seven above |
| `input` | the sentence |
| `target`, `target_start` | the word, and where it starts in `input`, counted from 0 |
| `expected_reading` | the reading in hiragana |
| `also_accepted` | other correct readings, separated by commas |
| `reading_found_in` | `JMdict` if JMdict lists this word with this reading, otherwise empty |
| `ipadic_reading` | what IPADIC returned for the tokens that touch the target |
| `ipadic_baseline_issue` | the result, see below |

We wrote the sentences ourselves. For 146 rows, JMdict lists the same word and reading (we looked up Arabic numerals as kanji numerals, and 間に合っ as 間に合う). The other 81 are our own judgement, mostly sound changes in numbers with counters.

We applied the same rule to every number in `also_accepted`: 十 before a doubled consonant can also be じっ (じっぷん), and 八 before a counter starting with a か, さ or は sound can also stay はち (はちさつ). 三階 can also be さんかい, 七人 ななにん, 七日 なぬか, and 二十歳 にじゅっさい or にじっさい. Readings we could not confirm are left out, for example ことしちゅう for 今年中.

If you think one is wrong, please open an issue.

### IPADIC baseline

`scripts/benchmark.mjs` runs each sentence through [Lindera](https://github.com/lindera/lindera) 2.3.4 (npm `lindera-wasm-ipadic-nodejs`, normal mode) with its built-in dictionary, mecab-ipadic 2.7.0-20250920.

| `ipadic_baseline_issue` | Meaning | Rows |
| --- | --- | ---: |
| `none` | expected or accepted reading | 105 |
| `wrong_reading` | another reading | 73 |
| `missing_reading` | IPADIC gives no reading for Arabic numerals, so the digits stay as they are | 48 |
| `token_boundary` | the word was split or merged wrongly | 1 |

Things to know before you quote these numbers:

- We chose rows that are known to be difficult. The share of errors here says nothing about IPADIC on ordinary text.
- 62 of the 66 `jukujikun` rows are read correctly. Most errors are in dates, times, counters and large numbers.
- IPADIC lists words. Joining a number and its counter with the right sound change is normally left to the program that uses it.

## Vietnamese readings from Unihan

The `kVietnamese` field of the Unihan database, Unicode 18.0.0.

**This is not a table of Sino-Vietnamese (Hán-Việt) readings.** Unicode describes the field as "the ideograph's pronunciation(s) in Quốc ngữ" and marks it provisional. It mixes Sino-Vietnamese readings with Nôm ones, and does not say which is which. For example, it gives 女 as *nữa*, while the Sino-Vietnamese reading is *nữ*. Some common characters, such as 学 and 食, have no value.

| Field | Meaning |
| --- | --- |
| `codepoint` | for example `U+65E5` |
| `character` | the character |
| `readings` | one or more readings, separated by spaces (138 rows have more than one) |

Our changes: one field taken out of `Unihan_Readings.txt`, `character` added. No reading was changed or removed.

## Rebuild and check

Needs Node.js 20 or later and `unzip`.

```sh
npm ci
npm run check
```

This downloads the two upstream releases, compares their SHA-256 with the ones in `scripts/build.mjs`, rebuilds every file, reruns the tokenizer, and fails if anything differs from `data/`. Use `npm run build` and `npm run benchmark` to write the files again. To add benchmark rows, edit `data/benchmark_source.tsv`.

## License

There is no single license for the whole repository. See [LICENSE](LICENSE) for the license and attribution of each file.

## Cite

Version 1.0.0 is archived on Zenodo: [10.5281/zenodo.25849316](https://doi.org/10.5281/zenodo.25849316). To cite the data set without naming a version, use [10.5281/zenodo.25849315](https://doi.org/10.5281/zenodo.25849315).

```bibtex
@misc{yomi_japanese_reading_open_data_2027,
  author       = {{Yomi}},
  title        = {Yomi Japanese Reading Open Data},
  year         = {2027},
  version      = {1.0.0},
  doi          = {10.5281/zenodo.25849316},
  howpublished = {\url{https://github.com/shing19/yomi-japanese-reading-open-data}}
}
```

For the JLPT and Unihan files, please credit the original sources too.
