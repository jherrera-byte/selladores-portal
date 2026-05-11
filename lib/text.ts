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

// Walks any value and runs asciiSafe on every string it finds. Use at the
// boundary before handing user-controlled data to APIs that reject
// non-Latin-1 (Supabase auth invite, Resend, anything header-bound).
export function deepAsciiSafe<T>(value: T): T {
  if (typeof value === 'string') return asciiSafe(value) as T;
  if (Array.isArray(value)) return value.map(deepAsciiSafe) as unknown as T;
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const key in value as Record<string, unknown>) {
      result[key] = deepAsciiSafe((value as Record<string, unknown>)[key]);
    }
    return result as T;
  }
  return value;
}
