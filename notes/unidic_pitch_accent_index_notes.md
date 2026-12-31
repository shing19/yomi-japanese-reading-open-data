# Notes on UniDic pitch accents

Yomi shows pitch accents for 30,820 words. The accents come from UniDic. This page describes the source and gives counts. It contains no dictionary entries; to get the data, download UniDic.

## Source

- UniDic for MeCab 2.1.2 with kana and accent fields, `unidic-mecab_kana-accent-2.1.2_src.zip`, from the [NINJAL UniDic site](https://clrd.ninjal.ac.jp/unidic/).
- Copyright (c) 2011–2013, The UniDic Consortium. Released under the GPL, the LGPL or the BSD License, at your choice. Yomi uses the BSD License; the text is in `LICENSES/UniDic-BSD-3-Clause.txt`.

## Fields used

Column numbers in `lex.csv` start at 0.

| Column | Use |
| ---: | --- |
| 0 | surface form |
| 11 | lemma |
| 14 | base spelling |
| 21 | reading in kana (column 10 if empty) |
| 27 | accent type, `aType` |

`aType` is the number of the mora after which the pitch falls. `0` means it does not fall. Several values, such as `0,3`, mean that several accents are in use. A mora is one kana, not counting small ゃ, ゅ, ょ and small vowels, so とうきょう has four.

`lex.csv` has 756,463 rows, 751,897 of them with an `aType`.

## The 30,820 words

Of these, 30,516 are entries in Yomi's English dictionary, which is based on JMdict. The other 304 are JLPT words without an accent there. By the first accent of each word:

| Pattern | `aType` | Words |
| --- | --- | ---: |
| heiban, no fall | 0 | 16,195 |
| atamadaka, falls after the first mora | 1 | 7,346 |
| nakadaka, falls inside the word | 2 or more, less than the word's length | 6,497 |
| odaka, falls after the last mora | equal to the word's length, 2 or more | 769 |
| longer than the word | see below | 13 |

5,117 words have two accents. Yomi keeps at most two per word.

## Limits

- A word is matched by spelling and reading. If that fails, by spelling alone, then by reading alone. The fallbacks can pick the accent of another word: in the 13 words in the last row, the accent does not fit the reading at all.
- The accents are for words on their own. In a sentence, compounds and particles change them.
