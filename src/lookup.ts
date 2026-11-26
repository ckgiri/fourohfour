import { LEGACY_REASONS, NODE_REASONS, Reason, Status, Unofficial } from './status';
import type { CodeOf, KnownStatusCode, ReasonPhrase, StatusCode } from './status';

// ---------------------------------------------------------------------------
// Categories and predicates
// ---------------------------------------------------------------------------

/** The class of a status code, from its first digit. */
export type Category = 'informational' | 'success' | 'redirection' | 'client-error' | 'server-error';

// Functions, not top-level values, so bundlers can drop whatever is unused.
const isUnofficial = (n: number): boolean => (Object.values(Unofficial) as number[]).includes(n);

const CATEGORIES: readonly Category[] = ['informational', 'success', 'redirection', 'client-error', 'server-error'];

/** Accepts numbers and numeric strings like `'404'`; anything else becomes `NaN`. */
const toCode = (value: unknown): number =>
  typeof value === 'number' ? value : typeof value === 'string' && /^\s*\d{3}\s*$/.test(value) ? Number(value) : NaN;

const between = (value: unknown, min: number, max: number): boolean => {
  const n = toCode(value);
  return Number.isInteger(n) && n >= min && n <= max;
};

// Like isKnown, but also accepts numeric strings (for the lookup functions).
/** @internal */
export const known = (code: unknown): boolean => between(code, 100, 599) && Object.prototype.hasOwnProperty.call(Reason, toCode(code));

/**
 * `true` for any integer from 100 to 599, the range RFC 9110 allows,
 * whether or not the code is registered. Type guard: strings are always `false`.
 */
export const isValid = (code: unknown): code is number => typeof code === 'number' && between(code, 100, 599);

/** `true` if this package knows the code (official or unofficial). Type guard: strings are always `false`. */
export const isKnown = (code: unknown): code is KnownStatusCode => typeof code === 'number' && known(code);

/** `true` if the code is registered with IANA (`Status`), not just common in the wild. Type guard: strings are always `false`. */
export const isOfficial = (code: unknown): code is StatusCode => isKnown(code) && !isUnofficial(code);


/** 1xx */
export const isInformational = (code: unknown): boolean => between(code, 100, 199);
/** 2xx */
export const isSuccess = (code: unknown): boolean => between(code, 200, 299);
/** 3xx, including 304 Not Modified. See {@link isRedirect} for codes that send you somewhere else. */
export const isRedirection = (code: unknown): boolean => between(code, 300, 399);
/** 4xx */
export const isClientError = (code: unknown): boolean => between(code, 400, 499);
/** 5xx */
export const isServerError = (code: unknown): boolean => between(code, 500, 599);
/** 4xx or 5xx */
export const isError = (code: unknown): boolean => between(code, 400, 599);


/**
 * `true` for redirects a client follows via the `Location` header:
 * 301, 302, 303, 307, 308 (the Fetch standard's "redirect status").
 * 300 and 304 are 3xx but not followed automatically.
 */
export const isRedirect = (code: unknown): boolean => [301, 302, 303, 307, 308].includes(toCode(code));

/**
 * `true` for redirects that must repeat the request with the same method and body:
 * 307 and 308. Clients may turn a POST into a GET for 301 and 302, and must for 303.
 */
export const isRedirectWithBody = (code: unknown): boolean => [307, 308].includes(toCode(code));

/**
 * `true` for codes where retrying the same request later can succeed:
 * 408, 425, 429, 500, 502, 503, 504. Check the `Retry-After` header for 429 and 503.
 */
export const isRetryable = (code: unknown): boolean => [408, 425, 429, 500, 502, 503, 504].includes(toCode(code));

/** `true` for responses that never have a body: 1xx, 204, 205, 304. */
export const isEmptyBody = (code: unknown): boolean => isInformational(code) || [204, 205, 304].includes(toCode(code));

/**
 * `true` for codes that caches may store without explicit freshness headers
 * ("heuristically cacheable", RFC 9110 section 15.1):
 * 200, 203, 204, 206, 300, 301, 308, 404, 405, 410, 414, 501.
 */
export const isCacheable = (code: unknown): boolean => [200, 203, 204, 206, 300, 301, 308, 404, 405, 410, 414, 501].includes(toCode(code));

/** The category of a code, or `undefined` if it is not an integer from 100 to 599. */
export const category = (code: unknown): Category | undefined =>
  between(code, 100, 599) ? CATEGORIES[Math.floor(toCode(code) / 100) - 1] : undefined;

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

export interface ReasonOptions {
  /**
   * Return the pre-RFC 9110 phrase that Node.js `http.STATUS_CODES` and `statuses` use:
   * 413 `'Payload Too Large'` and 422 `'Unprocessable Entity'`. Other codes are unchanged.
   */
  legacy?: boolean;
}

/**
 * The reason phrase for a status code, or `undefined` if the code is unknown.
 *
 * ```ts
 * reason(404)                    // 'Not Found'
 * reason(413)                    // 'Content Too Large'
 * reason(413, { legacy: true })  // 'Payload Too Large'
 * reason('503')                  // 'Service Unavailable'
 * reason(299)                    // undefined
 * ```
 */
export function reason<C extends KnownStatusCode>(code: C, options?: { legacy?: false }): ReasonPhrase<C>;
export function reason(code: number | string, options?: ReasonOptions): string | undefined;
export function reason(code: number | string, options?: ReasonOptions): string | undefined {
  if (!known(code)) return undefined;
  const n = toCode(code);
  return (options?.legacy && NODE_REASONS[n]) || Reason[n as KnownStatusCode];
}

const normalize = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]/g, '');

let byName: Map<string, number> | undefined;
const names = (): Map<string, number> => {
  if (byName) return byName;
  byName = new Map();
  // Constant names first, then legacy phrases, then current phrases, so current wins any clash.
  for (const table of [Status, Unofficial]) for (const [k, v] of Object.entries(table)) byName.set(normalize(k), v);
  for (const [k, list] of Object.entries(LEGACY_REASONS)) for (const p of list) byName.set(normalize(p), Number(k));
  for (const [k, p] of Object.entries(Reason)) byName.set(normalize(p), Number(k));
  return byName;
};

/**
 * The status code for a reason phrase or constant name, or `undefined` if unknown.
 * Case, spaces, hyphens, underscores and apostrophes are ignored, and legacy names work too.
 *
 * ```ts
 * code('Not Found')            // 404
 * code('not found')            // 404
 * code('NOT_FOUND')            // 404
 * code('Payload Too Large')    // 413 (legacy name)
 * code("i'm a teapot")         // 418
 * code('404')                  // 404
 * code('Nope')                 // undefined
 * ```
 */
export function code<P extends ReasonPhrase>(phrase: P): CodeOf<P>;
export function code(phrase: string): KnownStatusCode | undefined;
export function code(phrase: string): KnownStatusCode | undefined {
  if (typeof phrase !== 'string') return undefined;
  if (known(phrase)) return toCode(phrase) as KnownStatusCode;
  const key = normalize(phrase);
  return key ? (names().get(key) as KnownStatusCode | undefined) : undefined;
}

export interface AllCodesOptions {
  /** Include the non-standard codes from `Unofficial`. Default `false`. */
  unofficial?: boolean;
}

/**
 * Every known code, sorted ascending. Official (IANA) codes only, unless `unofficial: true`.
 *
 * ```ts
 * allCodes()                      // [100, 101, 102, 103, 200, ...]
 * allCodes({ unofficial: true })  // [100, 101, 102, 103, 104, 200, ...]
 * ```
 */
export function allCodes(options?: { unofficial?: false }): StatusCode[];
export function allCodes(options: AllCodesOptions): KnownStatusCode[];
export function allCodes(options?: AllCodesOptions): KnownStatusCode[] {
  return Object.keys(Reason)
    .map(Number)
    .filter((c) => options?.unofficial || !isUnofficial(c))
    .sort((a, b) => a - b) as KnownStatusCode[];
}
