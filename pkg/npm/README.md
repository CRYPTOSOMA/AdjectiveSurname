# AdjectiveSurname

Hashes any input to a name made of an adjective and a surname, like `MultivenueGansser`.
Built on [SpeckHashX](https://www.npmjs.com/package/speckhashx).

> **Beta.** Outputs are subject to change.

## Use

`npm i adjectivesurname@beta` (works in Node, Bun and browsers):

```js
import { adjectiveSurname } from 'adjectivesurname'

adjectiveSurname('hash')   // 'MultivenueGansser'
adjectiveSurname('abc')    // 'InhalantTiedeman'
adjectiveSurname('')       // 'AuricledFroome'
adjectiveSurname(bytes)    // the name for those bytes
```

Strings are hashed as UTF-8, and an `ArrayBuffer`, typed array or `DataView` as its bytes.
The same input always gives the same name.

## How it works

There are 163,181 adjectives and 51,623 surnames, so 8,423,892,763 names.
SpeckHashX hashes the message to 5 bytes, and that number picks the adjective and the surname.
A number past the last whole pass over the names is thrown away and the message is hashed again, one byte longer.
That happens for 0.4% of messages and makes every name equally likely.

## Security

| Bits | Tries to find two messages with the same name | Tries to find a message for a given name |
|---|---|---|
| 33.0 | 2<sup>16.5</sup> | 2<sup>33</sup> |

A name is a label that is easy to read and say, not a fingerprint:
among 108,000 messages, two sharing a name is as likely as not.

## License

The code is [CC0 1.0](https://github.com/CRYPTOSOMA/AdjectiveSurname/blob/main/LICENSE): public domain.

The word lists are not: they come from [Wiktionary](https://en.wiktionary.org/), by its contributors,
and stay under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and the [GFDL](https://www.gnu.org/licenses/fdl-1.3.html).
The details are in [THIRD_PARTY_NOTICES](https://github.com/CRYPTOSOMA/AdjectiveSurname/blob/main/THIRD_PARTY_NOTICES).
