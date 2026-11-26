/**
 * Status code constants and reason phrases.
 *
 * Plain object literals with literal types, so `Status.OK` is the type `200`
 * and bundlers can drop whatever you do not import.
 */

/**
 * IANA-registered HTTP status codes, named after their RFC 9110 reason phrase.
 *
 * ```ts
 * Status.NOT_FOUND           // 404 (type: 404)
 * Status.CONTENT_TOO_LARGE   // 413
 * ```
 *
 * A few legacy names (`UNPROCESSABLE_ENTITY`, `PAYLOAD_TOO_LARGE`, ...) are kept as
 * deprecated aliases so code written for other packages keeps working.
 * Non-standard codes (418, 499, Cloudflare 52x, ...) live in {@link Unofficial}.
 */
export const Status = {
  // 1xx Informational
  /** 100 Continue (RFC 9110) */
  CONTINUE: 100,
  /** 101 Switching Protocols (RFC 9110) */
  SWITCHING_PROTOCOLS: 101,
  /** 102 Processing (RFC 2518, WebDAV) */
  PROCESSING: 102,
  /** 103 Early Hints (RFC 8297) */
  EARLY_HINTS: 103,

  // 2xx Success
  /** 200 OK (RFC 9110) */
  OK: 200,
  /** 201 Created (RFC 9110) */
  CREATED: 201,
  /** 202 Accepted (RFC 9110) */
  ACCEPTED: 202,
  /** 203 Non-Authoritative Information (RFC 9110) */
  NON_AUTHORITATIVE_INFORMATION: 203,
  /** 204 No Content (RFC 9110) */
  NO_CONTENT: 204,
  /** 205 Reset Content (RFC 9110) */
  RESET_CONTENT: 205,
  /** 206 Partial Content (RFC 9110) */
  PARTIAL_CONTENT: 206,
  /** 207 Multi-Status (RFC 4918, WebDAV) */
  MULTI_STATUS: 207,
  /** 208 Already Reported (RFC 5842, WebDAV) */
  ALREADY_REPORTED: 208,
  /** 226 IM Used (RFC 3229) */
  IM_USED: 226,

  // 3xx Redirection
  /** 300 Multiple Choices (RFC 9110) */
  MULTIPLE_CHOICES: 300,
  /** 301 Moved Permanently (RFC 9110). Clients may change POST to GET; use 308 to keep the method. */
  MOVED_PERMANENTLY: 301,
  /** 302 Found (RFC 9110). Clients may change POST to GET; use 307 to keep the method. */
  FOUND: 302,
  /** 303 See Other (RFC 9110) */
  SEE_OTHER: 303,
  /** 304 Not Modified (RFC 9110) */
  NOT_MODIFIED: 304,
  /** 305 Use Proxy (RFC 9110). @deprecated Deprecated by RFC 7231; clients ignore it. */
  USE_PROXY: 305,
  /** 307 Temporary Redirect (RFC 9110) */
  TEMPORARY_REDIRECT: 307,
  /** 308 Permanent Redirect (RFC 9110) */
  PERMANENT_REDIRECT: 308,

  // 4xx Client Error
  /** 400 Bad Request (RFC 9110) */
  BAD_REQUEST: 400,
  /** 401 Unauthorized (RFC 9110). Means "unauthenticated"; send a `WWW-Authenticate` header. */
  UNAUTHORIZED: 401,
  /** 402 Payment Required (RFC 9110) */
  PAYMENT_REQUIRED: 402,
  /** 403 Forbidden (RFC 9110) */
  FORBIDDEN: 403,
  /** 404 Not Found (RFC 9110) */
  NOT_FOUND: 404,
  /** 405 Method Not Allowed (RFC 9110). Send an `Allow` header. */
  METHOD_NOT_ALLOWED: 405,
  /** 406 Not Acceptable (RFC 9110) */
  NOT_ACCEPTABLE: 406,
  /** 407 Proxy Authentication Required (RFC 9110) */
  PROXY_AUTHENTICATION_REQUIRED: 407,
  /** 408 Request Timeout (RFC 9110) */
  REQUEST_TIMEOUT: 408,
  /** 409 Conflict (RFC 9110) */
  CONFLICT: 409,
  /** 410 Gone (RFC 9110) */
  GONE: 410,
  /** 411 Length Required (RFC 9110) */
  LENGTH_REQUIRED: 411,
  /** 412 Precondition Failed (RFC 9110) */
  PRECONDITION_FAILED: 412,
  /** 413 Content Too Large (RFC 9110). Formerly "Payload Too Large". */
  CONTENT_TOO_LARGE: 413,
  /** 414 URI Too Long (RFC 9110) */
  URI_TOO_LONG: 414,
  /** 415 Unsupported Media Type (RFC 9110) */
  UNSUPPORTED_MEDIA_TYPE: 415,
  /** 416 Range Not Satisfiable (RFC 9110) */
  RANGE_NOT_SATISFIABLE: 416,
  /** 417 Expectation Failed (RFC 9110) */
  EXPECTATION_FAILED: 417,
  /** 421 Misdirected Request (RFC 9110) */
  MISDIRECTED_REQUEST: 421,
  /** 422 Unprocessable Content (RFC 9110). Formerly "Unprocessable Entity". */
  UNPROCESSABLE_CONTENT: 422,
  /** 423 Locked (RFC 4918, WebDAV) */
  LOCKED: 423,
  /** 424 Failed Dependency (RFC 4918, WebDAV) */
  FAILED_DEPENDENCY: 424,
  /** 425 Too Early (RFC 8470) */
  TOO_EARLY: 425,
  /** 426 Upgrade Required (RFC 9110) */
  UPGRADE_REQUIRED: 426,
  /** 428 Precondition Required (RFC 6585) */
  PRECONDITION_REQUIRED: 428,
  /** 429 Too Many Requests (RFC 6585). Consider a `Retry-After` header. */
  TOO_MANY_REQUESTS: 429,
  /** 431 Request Header Fields Too Large (RFC 6585) */
  REQUEST_HEADER_FIELDS_TOO_LARGE: 431,
  /** 451 Unavailable For Legal Reasons (RFC 7725) */
  UNAVAILABLE_FOR_LEGAL_REASONS: 451,

  // 5xx Server Error
  /** 500 Internal Server Error (RFC 9110) */
  INTERNAL_SERVER_ERROR: 500,
  /** 501 Not Implemented (RFC 9110) */
  NOT_IMPLEMENTED: 501,
  /** 502 Bad Gateway (RFC 9110) */
  BAD_GATEWAY: 502,
  /** 503 Service Unavailable (RFC 9110). Consider a `Retry-After` header. */
  SERVICE_UNAVAILABLE: 503,
  /** 504 Gateway Timeout (RFC 9110) */
  GATEWAY_TIMEOUT: 504,
  /** 505 HTTP Version Not Supported (RFC 9110) */
  HTTP_VERSION_NOT_SUPPORTED: 505,
  /** 506 Variant Also Negotiates (RFC 2295) */
  VARIANT_ALSO_NEGOTIATES: 506,
  /** 507 Insufficient Storage (RFC 4918, WebDAV) */
  INSUFFICIENT_STORAGE: 507,
  /** 508 Loop Detected (RFC 5842, WebDAV) */
  LOOP_DETECTED: 508,
  /** 510 Not Extended (RFC 2774). @deprecated Marked obsolete by IANA. */
  NOT_EXTENDED: 510,
  /** 511 Network Authentication Required (RFC 6585) */
  NETWORK_AUTHENTICATION_REQUIRED: 511,

  // Legacy aliases
  /** 302. @deprecated HTTP/1.0 name; use `Status.FOUND`. */
  MOVED_TEMPORARILY: 302,
  /** 413. @deprecated RFC 7231 name; use `Status.CONTENT_TOO_LARGE`. */
  PAYLOAD_TOO_LARGE: 413,
  /** 413. @deprecated RFC 2616 name; use `Status.CONTENT_TOO_LARGE`. */
  REQUEST_ENTITY_TOO_LARGE: 413,
  /** 413. @deprecated `http-status-codes` name; use `Status.CONTENT_TOO_LARGE`. */
  REQUEST_TOO_LONG: 413,
  /** 414. @deprecated RFC 2616 name; use `Status.URI_TOO_LONG`. */
  REQUEST_URI_TOO_LONG: 414,
  /** 416. @deprecated RFC 2616 name; use `Status.RANGE_NOT_SATISFIABLE`. */
  REQUESTED_RANGE_NOT_SATISFIABLE: 416,
  /** 422. @deprecated RFC 4918 name; use `Status.UNPROCESSABLE_CONTENT`. */
  UNPROCESSABLE_ENTITY: 422,
} as const;

/**
 * Non-standard status codes that are common in the wild. None of them are
 * registered with IANA, and some numbers mean different things to different vendors.
 *
 * ```ts
 * Unofficial.CLIENT_CLOSED_REQUEST // 499 (nginx)
 * Unofficial.IM_A_TEAPOT           // 418
 * ```
 */
export const Unofficial = {
  /** 104 Upload Resumption Supported (IETF draft, temporary IANA registration) */
  UPLOAD_RESUMPTION_SUPPORTED: 104,
  /** 218 This Is Fine (Apache) */
  THIS_IS_FINE: 218,
  /** 306 Switch Proxy (reserved by RFC 9110, no longer used) */
  SWITCH_PROXY: 306,
  /** 418 I'm a Teapot (RFC 2324 April Fools; reserved by RFC 9110) */
  IM_A_TEAPOT: 418,
  /** 419 Page Expired (Laravel: CSRF token missing or expired) */
  PAGE_EXPIRED: 419,
  /** 420 Enhance Your Calm (Twitter API v1 rate limiting) */
  ENHANCE_YOUR_CALM: 420,
  /** 440 Login Time-out (Microsoft IIS) */
  LOGIN_TIME_OUT: 440,
  /** 444 No Response (nginx: connection closed without a response) */
  NO_RESPONSE: 444,
  /** 449 Retry With (Microsoft IIS) */
  RETRY_WITH: 449,
  /** 450 Blocked by Windows Parental Controls (Microsoft) */
  BLOCKED_BY_WINDOWS_PARENTAL_CONTROLS: 450,
  /** 494 Request Header Too Large (nginx) */
  REQUEST_HEADER_TOO_LARGE: 494,
  /** 495 SSL Certificate Error (nginx) */
  SSL_CERTIFICATE_ERROR: 495,
  /** 496 SSL Certificate Required (nginx) */
  SSL_CERTIFICATE_REQUIRED: 496,
  /** 497 HTTP Request Sent to HTTPS Port (nginx) */
  HTTP_REQUEST_SENT_TO_HTTPS_PORT: 497,
  /** 498 Invalid Token (Esri ArcGIS) */
  INVALID_TOKEN: 498,
  /** 499 Client Closed Request (nginx) */
  CLIENT_CLOSED_REQUEST: 499,
  /** 509 Bandwidth Limit Exceeded (Apache, cPanel) */
  BANDWIDTH_LIMIT_EXCEEDED: 509,
  /** 520 Unknown Error (Cloudflare: origin returned something unexpected) */
  UNKNOWN_ERROR: 520,
  /** 521 Web Server Is Down (Cloudflare: origin refused the connection) */
  WEB_SERVER_IS_DOWN: 521,
  /** 522 Connection Timed Out (Cloudflare: TCP connection to origin timed out) */
  CONNECTION_TIMED_OUT: 522,
  /** 523 Origin Is Unreachable (Cloudflare) */
  ORIGIN_IS_UNREACHABLE: 523,
  /** 524 A Timeout Occurred (Cloudflare: origin did not send a response in time) */
  A_TIMEOUT_OCCURRED: 524,
  /** 525 SSL Handshake Failed (Cloudflare) */
  SSL_HANDSHAKE_FAILED: 525,
  /** 526 Invalid SSL Certificate (Cloudflare) */
  INVALID_SSL_CERTIFICATE: 526,
  /** 527 Railgun Error (Cloudflare). @deprecated Railgun has been retired. */
  RAILGUN_ERROR: 527,
  /** 598 Network Read Timeout Error (some proxies) */
  NETWORK_READ_TIMEOUT_ERROR: 598,
  /** 599 Network Connect Timeout Error (some proxies) */
  NETWORK_CONNECT_TIMEOUT_ERROR: 599,
} as const;

/**
 * Reason phrase for every known code, official (RFC 9110 wording) and unofficial.
 *
 * ```ts
 * Reason[404] // 'Not Found' (type: 'Not Found')
 * Reason[413] // 'Content Too Large'
 * ```
 */
export const Reason = {
  100: 'Continue',
  101: 'Switching Protocols',
  102: 'Processing',
  103: 'Early Hints',
  104: 'Upload Resumption Supported',
  200: 'OK',
  201: 'Created',
  202: 'Accepted',
  203: 'Non-Authoritative Information',
  204: 'No Content',
  205: 'Reset Content',
  206: 'Partial Content',
  207: 'Multi-Status',
  208: 'Already Reported',
  218: 'This Is Fine',
  226: 'IM Used',
  300: 'Multiple Choices',
  301: 'Moved Permanently',
  302: 'Found',
  303: 'See Other',
  304: 'Not Modified',
  305: 'Use Proxy',
  306: 'Switch Proxy',
  307: 'Temporary Redirect',
  308: 'Permanent Redirect',
  400: 'Bad Request',
  401: 'Unauthorized',
  402: 'Payment Required',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  406: 'Not Acceptable',
  407: 'Proxy Authentication Required',
  408: 'Request Timeout',
  409: 'Conflict',
  410: 'Gone',
  411: 'Length Required',
  412: 'Precondition Failed',
  413: 'Content Too Large',
  414: 'URI Too Long',
  415: 'Unsupported Media Type',
  416: 'Range Not Satisfiable',
  417: 'Expectation Failed',
  418: "I'm a Teapot",
  419: 'Page Expired',
  420: 'Enhance Your Calm',
  421: 'Misdirected Request',
  422: 'Unprocessable Content',
  423: 'Locked',
  424: 'Failed Dependency',
  425: 'Too Early',
  426: 'Upgrade Required',
  428: 'Precondition Required',
  429: 'Too Many Requests',
  431: 'Request Header Fields Too Large',
  440: 'Login Time-out',
  444: 'No Response',
  449: 'Retry With',
  450: 'Blocked by Windows Parental Controls',
  451: 'Unavailable For Legal Reasons',
  494: 'Request Header Too Large',
  495: 'SSL Certificate Error',
  496: 'SSL Certificate Required',
  497: 'HTTP Request Sent to HTTPS Port',
  498: 'Invalid Token',
  499: 'Client Closed Request',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
  505: 'HTTP Version Not Supported',
  506: 'Variant Also Negotiates',
  507: 'Insufficient Storage',
  508: 'Loop Detected',
  509: 'Bandwidth Limit Exceeded',
  510: 'Not Extended',
  511: 'Network Authentication Required',
  520: 'Unknown Error',
  521: 'Web Server Is Down',
  522: 'Connection Timed Out',
  523: 'Origin Is Unreachable',
  524: 'A Timeout Occurred',
  525: 'SSL Handshake Failed',
  526: 'Invalid SSL Certificate',
  527: 'Railgun Error',
  598: 'Network Read Timeout Error',
  599: 'Network Connect Timeout Error',
} as const;

/**
 * Older reason phrases still seen in the wild. The first entry is the name
 * Node.js `http.STATUS_CODES` and `statuses` use, returned by `reason(code, { legacy: true })`
 * when it differs from the RFC 9110 phrase.
 * @internal
 */
export const LEGACY_REASONS: Readonly<Record<number, readonly string[]>> = {
  302: ['Moved Temporarily'],
  413: ['Payload Too Large', 'Request Entity Too Large'],
  414: ['Request-URI Too Long', 'Request-URI Too Large'],
  416: ['Requested Range Not Satisfiable'],
  422: ['Unprocessable Entity'],
};

/** Codes whose `legacy: true` phrase differs (what Node.js `http.STATUS_CODES` says). @internal */
export const NODE_REASONS: Readonly<Record<number, string>> = {
  413: 'Payload Too Large',
  422: 'Unprocessable Entity',
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Names of the constants in {@link Status}, e.g. `'NOT_FOUND'`. */
export type StatusName = keyof typeof Status;
/** Names of the constants in {@link Unofficial}, e.g. `'CLIENT_CLOSED_REQUEST'`. */
export type UnofficialStatusName = keyof typeof Unofficial;

/** Every IANA-registered status code: `100 | 101 | ... | 511`. */
export type StatusCode = (typeof Status)[StatusName];
/** Every non-standard code in {@link Unofficial}: `104 | 218 | 306 | 418 | ... | 599`. */
export type UnofficialStatusCode = (typeof Unofficial)[UnofficialStatusName];
/** Every code this package knows: official and unofficial. */
export type KnownStatusCode = StatusCode | UnofficialStatusCode;

type StartsWith<C, D extends string> = C extends number ? (`${C}` extends `${D}${string}` ? C : never) : never;

/** Official 1xx codes. */
export type InformationalStatus = StartsWith<StatusCode, '1'>;
/** Official 2xx codes. */
export type SuccessStatus = StartsWith<StatusCode, '2'>;
/** Official 3xx codes. */
export type RedirectionStatus = StartsWith<StatusCode, '3'>;
/** Official 4xx codes. */
export type ClientErrorStatus = StartsWith<StatusCode, '4'>;
/** Official 5xx codes. */
export type ServerErrorStatus = StartsWith<StatusCode, '5'>;
/** Official 4xx and 5xx codes. */
export type ErrorStatus = ClientErrorStatus | ServerErrorStatus;

/** The reason phrase of a known code: `ReasonPhrase<404>` is `'Not Found'`. Without a parameter, every known phrase. */
export type ReasonPhrase<C extends KnownStatusCode = KnownStatusCode> = (typeof Reason)[C];

/** The code for a reason phrase: `CodeOf<'Not Found'>` is `404`. */
export type CodeOf<P extends ReasonPhrase> = { [C in KnownStatusCode]: (typeof Reason)[C] extends P ? C : never }[KnownStatusCode];
