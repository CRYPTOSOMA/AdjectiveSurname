# AdjectiveSurname

Hashes any input to a name made of an adjective and a surname, like `MultivenueGansser`, with every name equally likely.
Built on [SpeckHashX](https://github.com/CRYPTOSOMA/SpeckHashX).

> **Beta.** Outputs are subject to change.

## Use

The npm package is in `pkg/npm/` ([`adjectivesurname`](https://www.npmjs.com/package/adjectivesurname)):

```sh
npm i adjectivesurname@beta
```

```js
import { adjectiveSurname } from 'adjectivesurname'

adjectiveSurname('hash')   // 'MultivenueGansser'
adjectiveSurname('abc')    // 'InhalantTiedeman'
```

Strings are hashed as UTF-8, and an `ArrayBuffer`, typed array or `DataView` as its bytes.

## How it works

There are 163,181 adjectives and 51,623 surnames, so 8,423,892,763 names, which is 33.0 bits.
SpeckHashX hashes the message to 5 bytes, and that number picks the adjective and the surname.
A number past the last whole pass over the names is thrown away and the message is hashed again, one byte longer.
That happens for 0.4% of messages and makes every name equally likely. The code is [`pkg/npm/core.js`](../pkg/npm/core.js).

A name is a label that is easy to read and say, not a fingerprint:
among 108,000 messages, two sharing a name is as likely as not.

## The lists

| File | What |
|---|---|
| [`list-builder/adjectives.txt`](../list-builder/adjectives.txt) | 163,181 adjectives, one per line |
| [`list-builder/surnames.txt`](../list-builder/surnames.txt) | 51,623 surnames, one per line |

A word's line number is its index in the hash, so a change to a list changes the names.

[`list-builder/build.mjs`](../list-builder/build.mjs) makes both from the English Wiktionary dump of 2026-10-30:

- A spelling is kept when it is two or more letters A-Z with no capital after the first letter.
- Capitalised spellings the dump tags as a demonym or nationality are left out.
- Spellings that contain `pedo` or `paedo` are left out.
- Every word gets a capital first letter, and each list is deduplicated.

The dump is `kaikki.org-dictionary-English.jsonl.gz` from [kaikki.org](https://kaikki.org/dictionary/English/),
made with [wiktextract](https://github.com/tatuylonen/wiktextract). The script reads it from the repo root,
downloads it from the [WiktionaryDump](https://github.com/CRYPTOSOMA/WiktionaryDump) `dump-2026-10-30` release when it is not there, and checks its SHA-256,
`4d03b6cba283744756c57ff661c2c6cbfe34fcf8ff513a966576cf7d97e91a99`.

## Run

```sh
bun list-builder/build.mjs     # the lists, from the dump
cd pkg/npm
bun install
bun run test                   # writes lists.js, then runs the tests
```

## License

[CC0 1.0](../LICENSE): public domain, the same terms as SpeckHashX.

The word lists are not: `list-builder/adjectives.txt`, `list-builder/surnames.txt` and the lists in the npm package come from
[Wiktionary](https://en.wiktionary.org/), by its contributors, and stay under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
and the [GFDL](https://www.gnu.org/licenses/fdl-1.3.html). The details are in [THIRD_PARTY_NOTICES](../THIRD_PARTY_NOTICES).
