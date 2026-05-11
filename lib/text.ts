// Replace typographic Unicode punctuation that breaks HTTP ByteString
// contexts (headers, some downstream metadata fields). Accented letters like
// ñ/é are fine — they stay below 0xFF — so we only target characters above
// the Latin-1 range that we know appear in our copy.
export function asciiSafe(input: string): string {
  return input
    .replace(/[—–]/g, '-') // em dash, en dash
    .replace(/…/g, '...')        // ellipsis
    .replace(/[‘’]/g, "'") // curly single quotes
    .replace(/[“”]/g, '"'); // curly double quotes
}
