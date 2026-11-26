import { category, isCacheable, isEmptyBody, isOfficial, isRetryable, known } from './lookup';
import type { Category } from './lookup';
import { LEGACY_REASONS, Reason, Status, Unofficial } from './status';
import type { KnownStatusCode, ReasonPhrase } from './status';

/** Everything known about a status code, returned by {@link info}. */
export interface StatusInfo<C extends KnownStatusCode = KnownStatusCode> {
  /** The numeric code, e.g. `404`. */
  code: C;
  /** The reason phrase (RFC 9110 wording for official codes), e.g. `'Not Found'`. */
  reason: ReasonPhrase<C>;
  /** The constant name in `Status` or `Unofficial`, e.g. `'NOT_FOUND'`. */
  name: string;
  /** `'informational'`, `'success'`, `'redirection'`, `'client-error'` or `'server-error'`. */
  category: Category;
  /** `true` if registered with IANA; `false` for vendor-specific and reserved codes. */
  official: boolean;
  /** `true` if the code is deprecated, obsolete or retired (305, 510, 527). */
  deprecated: boolean;
  /** Where the code is defined: `'RFC 9110, Section 15.5.5'`, `'nginx'`, `'Cloudflare'`, ... */
  spec: string;
  /** Link to the definition, when there is a public spec. */
  url: string | undefined;
  /** One-sentence description of what the code means. */
  description: string;
  /** Older reason phrases for the same code, e.g. `['Payload Too Large', 'Request Entity Too Large']` for 413. */
  aliases: readonly string[];
  /** See {@link isRetryable}. */
  retryable: boolean;
  /** Heuristically cacheable by default (RFC 9110 section 15.1). See {@link isCacheable}. */
  cacheable: boolean;
  /** The response never has a body. See {@link isEmptyBody}. */
  emptyBody: boolean;
}

// code: [spec, description]. Spec "9110:15.5.5" expands to "RFC 9110, Section 15.5.5" with a link.
const DETAILS: Readonly<Record<number, readonly [string, string]>> = {
  100: ['9110:15.2.1', 'The request headers were received and the client should send the request body.'],
  101: ['9110:15.2.2', 'The server is switching to the protocol named in the Upgrade header, such as WebSocket.'],
  102: ['2518:10.1', 'The server accepted the request and is still working on it (WebDAV).'],
  103: ['8297:2', 'Preliminary headers, usually Link preload hints, sent before the final response.'],
  104: ['draft-ietf-httpbis-resumable-upload', 'The server supports resumable uploads; the client can resume an interrupted upload.'],
  200: ['9110:15.3.1', 'The request succeeded.'],
  201: ['9110:15.3.2', 'The request succeeded and created a new resource, usually identified by the Location header.'],
  202: ['9110:15.3.3', 'The request was accepted for processing, but processing has not finished.'],
  203: ['9110:15.3.4', 'The request succeeded, but a transforming proxy modified the content.'],
  204: ['9110:15.3.5', 'The request succeeded and there is no content to send.'],
  205: ['9110:15.3.6', 'The request succeeded and the client should reset the document view, such as clearing a form.'],
  206: ['9110:15.3.7', 'The response contains only the byte ranges the client asked for in the Range header.'],
  207: ['4918:11.1', 'The body contains separate status codes for several resources (WebDAV).'],
  208: ['5842:7.1', 'Members of a WebDAV binding were already listed earlier in this response.'],
  218: ['Apache', 'Catch-all error that lets the original response through, used by Apache servers on Pantheon.'],
  226: ['3229:10.4.1', 'The server applied instance manipulations (such as a delta encoding) to the current resource.'],
  300: ['9110:15.4.1', 'The resource has several representations and the client should pick one.'],
  301: ['9110:15.4.2', 'The resource moved permanently to the URL in the Location header.'],
  302: ['9110:15.4.3', 'The resource is temporarily at the URL in the Location header.'],
  303: ['9110:15.4.4', 'See the URL in the Location header, fetched with GET, for the result.'],
  304: ['9110:15.4.5', 'The cached copy is still valid; no body is sent.'],
  305: ['9110:15.4.6', 'The resource must be accessed through a proxy. Deprecated for security reasons.'],
  306: ['9110:15.4.7', 'Reserved. Used in an old draft of HTTP/1.1 and no longer used.'],
  307: ['9110:15.4.8', 'The resource is temporarily at the URL in the Location header; repeat the request with the same method and body.'],
  308: ['9110:15.4.9', 'The resource moved permanently to the URL in the Location header; repeat the request with the same method and body.'],
  400: ['9110:15.5.1', 'The server cannot process the request because it is malformed or invalid.'],
  401: ['9110:15.5.2', 'The request lacks valid authentication credentials for the resource.'],
  402: ['9110:15.5.3', 'Reserved for future use; some APIs use it when payment is required.'],
  403: ['9110:15.5.4', 'The server understood the request but refuses to fulfill it.'],
  404: ['9110:15.5.5', 'The server has no resource at this URL.'],
  405: ['9110:15.5.6', 'The resource does not support this request method.'],
  406: ['9110:15.5.7', 'No representation matches the Accept headers of the request.'],
  407: ['9110:15.5.8', 'The client must authenticate with the proxy first.'],
  408: ['9110:15.5.9', 'The server timed out waiting for the complete request.'],
  409: ['9110:15.5.10', 'The request conflicts with the current state of the resource.'],
  410: ['9110:15.5.11', 'The resource is permanently gone and will not come back.'],
  411: ['9110:15.5.12', 'The request needs a Content-Length header.'],
  412: ['9110:15.5.13', 'A condition in the request headers, such as If-Match, was false.'],
  413: ['9110:15.5.14', 'The request content is larger than the server is willing to process.'],
  414: ['9110:15.5.15', 'The request URL is longer than the server is willing to process.'],
  415: ['9110:15.5.16', 'The request content is in a format the resource does not support.'],
  416: ['9110:15.5.17', 'The ranges in the Range header cannot be satisfied.'],
  417: ['9110:15.5.18', 'The server cannot meet the Expect request header.'],
  418: ['2324:2.3.2', 'A teapot refuses to brew coffee. An April Fools joke, reserved by RFC 9110 so it is never assigned.'],
  419: ['Laravel', 'The CSRF token is missing or expired.'],
  420: ['Twitter', 'The client is being rate limited (Twitter API v1). Use 429 instead.'],
  421: ['9110:15.5.20', 'The request was sent to a server that cannot produce a response for this URL.'],
  422: ['9110:15.5.21', 'The request is well-formed but its content fails validation.'],
  423: ['4918:11.3', 'The resource is locked (WebDAV).'],
  424: ['4918:11.4', 'The request failed because a request it depends on failed (WebDAV).'],
  425: ['8470:5.2', 'The server will not process a request that might be replayed (TLS early data).'],
  426: ['9110:15.5.22', 'The client must switch to the protocol named in the Upgrade header.'],
  428: ['6585:3', 'The request must be conditional, for example with If-Match, to avoid lost updates.'],
  429: ['6585:4', 'The client sent too many requests in a given time (rate limiting).'],
  431: ['6585:5', 'A header field, or all headers together, are too large.'],
  440: ['Microsoft IIS', "The client's session has expired and the user must log in again."],
  444: ['nginx', 'nginx closed the connection without sending a response.'],
  449: ['Microsoft IIS', 'The request should be retried after performing the appropriate action.'],
  450: ['Microsoft', 'Windows Parental Controls blocked access to the page.'],
  451: ['7725:3', 'The resource is unavailable for legal reasons, such as censorship or a court order.'],
  494: ['nginx', 'The request headers are too large (nginx).'],
  495: ['nginx', 'The client certificate failed verification (nginx).'],
  496: ['nginx', 'A client certificate is required but was not sent (nginx).'],
  497: ['nginx', 'A plain HTTP request was sent to an HTTPS port (nginx).'],
  498: ['Esri ArcGIS', 'The token is expired or invalid (Esri ArcGIS).'],
  499: ['nginx', 'The client closed the connection before the server responded (nginx).'],
  500: ['9110:15.6.1', 'The server hit an unexpected condition.'],
  501: ['9110:15.6.2', 'The server does not support the functionality needed for the request.'],
  502: ['9110:15.6.3', 'A gateway or proxy got an invalid response from the upstream server.'],
  503: ['9110:15.6.4', 'The server is temporarily unable to handle the request, for example overloaded or in maintenance.'],
  504: ['9110:15.6.5', 'A gateway or proxy did not get a response from the upstream server in time.'],
  505: ['9110:15.6.6', 'The server does not support the HTTP version of the request.'],
  506: ['2295:8.1', 'Transparent content negotiation is misconfigured and loops.'],
  507: ['4918:11.5', 'The server cannot store what is needed to complete the request (WebDAV).'],
  508: ['5842:7.2', 'The server found an infinite loop while processing the request (WebDAV).'],
  509: ['Apache', 'The site exceeded the bandwidth limit set by the hosting provider.'],
  510: ['2774:7', 'The request needs further extensions. Obsolete: the HTTP Extension Framework is historic.'],
  511: ['6585:6', 'The client must authenticate to gain network access, e.g. a captive portal.'],
  520: ['Cloudflare', 'The origin server returned an empty, unknown or unexpected response to Cloudflare.'],
  521: ['Cloudflare', 'The origin server refused the connection from Cloudflare.'],
  522: ['Cloudflare', 'Cloudflare timed out connecting to the origin server.'],
  523: ['Cloudflare', 'Cloudflare could not reach the origin server, for example because of a DNS problem.'],
  524: ['Cloudflare', 'Cloudflare connected to the origin server, but it did not respond in time.'],
  525: ['Cloudflare', 'The TLS handshake between Cloudflare and the origin server failed.'],
  526: ['Cloudflare', 'Cloudflare could not validate the TLS certificate of the origin server.'],
  527: ['Cloudflare', 'The connection between Cloudflare and the Railgun listener failed. Railgun is retired.'],
  598: ['Proxy convention', 'A proxy timed out reading the response from the upstream server.'],
  599: ['Proxy convention', 'A proxy timed out connecting to the upstream server.'],
};

const DEPRECATED: readonly number[] = [305, 510, 527];

const expandSpec = (spec: string): [string, string | undefined] => {
  const m = /^(\d+):(.+)$/.exec(spec);
  if (m) return [`RFC ${m[1]}, Section ${m[2]}`, `https://www.rfc-editor.org/rfc/rfc${m[1]}#section-${m[2]}`];
  if (spec.startsWith('draft-')) return [`IETF ${spec}`, `https://datatracker.ietf.org/doc/${spec}/`];
  return [spec, undefined];
};

const nameOf = (code: number): string => {
  for (const table of [Status, Unofficial]) for (const [k, v] of Object.entries(table)) if (v === code) return k;
  /* c8 ignore next */ return '';
};

/**
 * Everything known about a status code, or `undefined` if the code is unknown.
 *
 * ```ts
 * info(429)
 * // {
 * //   code: 429, reason: 'Too Many Requests', name: 'TOO_MANY_REQUESTS',
 * //   category: 'client-error', official: true, deprecated: false,
 * //   spec: 'RFC 6585, Section 4', url: 'https://www.rfc-editor.org/rfc/rfc6585#section-4',
 * //   description: 'The client sent too many requests in a given time (rate limiting).',
 * //   aliases: [], retryable: true, cacheable: false, emptyBody: false,
 * // }
 * ```
 */
export function info<C extends KnownStatusCode>(code: C): StatusInfo<C>;
export function info(code: number | string): StatusInfo | undefined;
export function info(code: number | string): StatusInfo | undefined {
  if (!known(code)) return undefined;
  const n = Number(code) as KnownStatusCode;
  const [specRef, description] = DETAILS[n]!;
  const [spec, url] = expandSpec(specRef);
  return {
    code: n,
    reason: Reason[n],
    name: nameOf(n),
    category: category(n)!,
    official: isOfficial(n),
    deprecated: DEPRECATED.includes(n),
    spec,
    url,
    description,
    aliases: LEGACY_REASONS[n] ?? [],
    retryable: isRetryable(n),
    cacheable: isCacheable(n),
    emptyBody: isEmptyBody(n),
  };
}
