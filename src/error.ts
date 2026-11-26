import { isClientError, isError, reason } from './lookup';

/** The `application/problem+json` media type from RFC 9457. */
export const PROBLEM_JSON = 'application/problem+json';

/** An RFC 9457 problem details object, as returned by {@link HttpError.toJSON}. */
export interface ProblemDetails {
  /** A URI identifying the problem type. `'about:blank'` means "nothing beyond the status code". */
  type: string;
  /** A short summary of the problem type. With `about:blank` this is the reason phrase. */
  title: string;
  /** The HTTP status code. */
  status: number;
  /** An explanation of this occurrence. Only present when the error is exposed. */
  detail?: string;
  /** A URI identifying this occurrence. */
  instance?: string;
  /** Extension members. */
  [extension: string]: unknown;
}

export interface HttpErrorOptions {
  /** The underlying error, kept as `error.cause`. */
  cause?: unknown;
  /** Response headers to send with the error, e.g. `{ 'Retry-After': '120' }` for 429. */
  headers?: Record<string, string>;
  /**
   * Whether the message is safe to show to clients. Default: `true` for 4xx, `false` for 5xx.
   * When `false`, `toJSON()` leaves out `detail` so internal messages do not leak.
   */
  expose?: boolean;
  /** RFC 9457 problem type URI. Default `'about:blank'`. */
  type?: string;
  /** RFC 9457 title. Default: the reason phrase. */
  title?: string;
  /** RFC 9457 instance URI identifying this occurrence. */
  instance?: string;
  /** Extra members for `toJSON()`, e.g. `{ errors: [...] }`. They cannot override `type`, `title`, `status`, `detail` or `instance`. */
  extensions?: Record<string, unknown>;
}

const BRAND = 'fourohfour.HttpError';
const CORE = ['type', 'title', 'status', 'detail', 'instance'];

const defaultReason = (status: number): string =>
  reason(status) ?? (isClientError(status) ? 'Client Error' : 'Server Error');

/**
 * An error carrying an HTTP status code. Same shape as an `http-errors` error
 * (`status`, `statusCode`, `expose`, `headers`), and serializes to RFC 9457 problem details.
 *
 * ```ts
 * throw new HttpError(404)                          // message 'Not Found'
 * throw new HttpError(404, 'No user with id 42')
 * throw new HttpError(429, { headers: { 'Retry-After': '60' } })
 * throw new HttpError(502, 'Upstream failed', { cause: err })
 * ```
 */
export class HttpError<S extends number = number> extends Error {
  /** The HTTP status code, 400-599. */
  readonly status: S;
  /** Same as `status`, for code that reads `statusCode`. */
  readonly statusCode: S;
  /** Whether `message` is safe to send to the client. */
  readonly expose: boolean;
  /** Headers to set on the response. */
  readonly headers: Readonly<Record<string, string>>;
  /** RFC 9457 problem type URI. */
  readonly type: string;
  /** RFC 9457 title. */
  readonly title: string;
  /** RFC 9457 instance URI. */
  readonly instance: string | undefined;
  /** Extra RFC 9457 members. */
  readonly extensions: Readonly<Record<string, unknown>>;

  constructor(status: S, message?: string, options?: HttpErrorOptions);
  constructor(status: S, options?: HttpErrorOptions);
  constructor(status: S, messageOrOptions?: string | HttpErrorOptions, maybeOptions?: HttpErrorOptions) {
    if (!isError(status) || typeof status !== 'number') {
      throw new RangeError(`HttpError status must be an integer from 400 to 599, got ${typeof status === 'number' ? status : typeof status}`);
    }
    const options = (typeof messageOrOptions === 'object' && messageOrOptions !== null ? messageOrOptions : maybeOptions) ?? {};
    const message = typeof messageOrOptions === 'string' ? messageOrOptions : defaultReason(status);
    super(message, 'cause' in options ? { cause: options.cause } : undefined);
    // Older runtimes ignore the second Error() argument.
    if ('cause' in options && !('cause' in this)) (this as { cause?: unknown }).cause = options.cause;
    this.name = 'HttpError';
    this.status = status;
    this.statusCode = status;
    this.expose = options.expose ?? status < 500;
    this.headers = { ...options.headers };
    this.type = options.type ?? 'about:blank';
    this.title = options.title ?? defaultReason(status);
    this.instance = options.instance;
    this.extensions = { ...options.extensions };
    Object.defineProperty(this, Symbol.for(BRAND), { value: true });
  }

  /**
   * RFC 9457 problem details. `detail` is the message, included only when the error
   * is exposed and the message says more than the title.
   *
   * ```ts
   * new HttpError(404, 'No user with id 42').toJSON()
   * // { type: 'about:blank', title: 'Not Found', status: 404, detail: 'No user with id 42' }
   * ```
   */
  toJSON(): ProblemDetails {
    const body: ProblemDetails = { type: this.type, title: this.title, status: this.status };
    if (this.expose && this.message && this.message !== this.title) body.detail = this.message;
    if (this.instance !== undefined) body.instance = this.instance;
    for (const [k, v] of Object.entries(this.extensions)) if (!CORE.includes(k)) body[k] = v;
    return body;
  }

  /**
   * A web-standard `Response` with the problem details as `application/problem+json`
   * and the error's headers. Handy in fetch handlers, edge functions, Bun and Deno.
   */
  toResponse(): Response {
    return new Response(JSON.stringify(this.toJSON()), {
      status: this.status,
      headers: { 'content-type': PROBLEM_JSON, ...this.headers },
    });
  }
}

/**
 * `true` for an {@link HttpError}, including one created by another copy of this package
 * (duplicate installs, other realms).
 */
export const isHttpError = (value: unknown): value is HttpError =>
  value instanceof HttpError ||
  (typeof value === 'object' && value !== null && (value as Record<symbol, unknown>)[Symbol.for(BRAND)] === true);

/**
 * Creates an {@link HttpError}. Same arguments as `new HttpError(...)`.
 *
 * ```ts
 * throw createError(404)
 * throw createError(403, 'Admins only')
 * throw createError(503, { headers: { 'Retry-After': '30' } })
 * ```
 */
export function createError<S extends number>(status: S, message?: string, options?: HttpErrorOptions): HttpError<S>;
export function createError<S extends number>(status: S, options?: HttpErrorOptions): HttpError<S>;
export function createError<S extends number>(status: S, a?: string | HttpErrorOptions, b?: HttpErrorOptions): HttpError<S> {
  return new HttpError(status, a as string, b);
}
