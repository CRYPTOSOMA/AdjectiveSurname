/**
 * Hashes `message` to an AdjectiveSurname name, such as `SizzlingBallard`.
 * A string is hashed as UTF-8; a buffer, typed array or DataView as its bytes.
 * Every name is equally likely.
 */
export function adjectiveSurname(message: string | ArrayBuffer | ArrayBufferView): string
