import { describe, expect, it, expectTypeOf } from 'vitest';
import { STATUS_CODES } from 'node:http';
import {
  Status, Unofficial, Reason,
  reason, code, info, allCodes, category,
  isValid, isKnown, isOfficial,
  isInformational, isSuccess, isRedirection, isRedirect, isRedirectWithBody,
  isClientError, isServerError, isError, isRetryable, isEmptyBody, isCacheable,
  HttpError, createError, isHttpError, PROBLEM_JSON,
  type StatusCode, type UnofficialStatusCode, type KnownStatusCode, type ClientErrorStatus,
  type ServerErrorStatus, type SuccessStatus, type InformationalStatus, type RedirectionStatus,
  type ErrorStatus, type ReasonPhrase, type CodeOf, type StatusInfo, type ProblemDetails, type Category,
} from '../src/index';

// The IANA registry (https://www.iana.org/assignments/http-status-codes), minus
// "(Unused)" 306/418 and the temporary 104 registration.
const IANA: Record<number, string> = {
  100: 'Continue', 101: 'Switching Protocols', 102: 'Processing', 103: 'Early Hints',
  200: 'OK', 201: 'Created', 202: 'Accepted', 203: 'Non-Authoritative Information', 204: 'No Content',
  205: 'Reset Content', 206: 'Partial Content', 207: 'Multi-Status', 208: 'Already Reported', 226: 'IM Used',
  300: 'Multiple Choices', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified',
  305: 'Use Proxy', 307: 'Temporary Redirect', 308: 'Permanent Redirect',
  400: 'Bad Request', 401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found',
  405: 'Method Not Allowed', 406: 'Not Acceptable', 407: 'Proxy Authentication Required', 408: 'Request Timeout',
  409: 'Conflict', 410: 'Gone', 411: 'Length Required', 412: 'Precondition Failed', 413: 'Content Too Large',
  414: 'URI Too Long', 415: 'Unsupported Media Type', 416: 'Range Not Satisfiable', 417: 'Expectation Failed',
  421: 'Misdirected Request', 422: 'Unprocessable Content', 423: 'Locked', 424: 'Failed Dependency',
  425: 'Too Early', 426: 'Upgrade Required', 428: 'Precondition Required', 429: 'Too Many Requests',
  431: 'Request Header Fields Too Large', 451: 'Unavailable For Legal Reasons',
  500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Unavailable',
  504: 'Gateway Timeout', 505: 'HTTP Version Not Supported', 506: 'Variant Also Negotiates',
  507: 'Insufficient Storage', 508: 'Loop Detected', 510: 'Not Extended', 511: 'Network Authentication Required',
};
const IANA_CODES = Object.keys(IANA).map(Number);

const toName = (phrase: string) => phrase.replace(/'/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '_');

describe('Status', () => {
  it('has the common codes', () => {
    expect(Status.OK).toBe(200);
    expect(Status.CREATED).toBe(201);
    expect(Status.NO_CONTENT).toBe(204);
    expect(Status.MOVED_PERMANENTLY).toBe(301);
    expect(Status.NOT_MODIFIED).toBe(304);
    expect(Status.BAD_REQUEST).toBe(400);
    expect(Status.UNAUTHORIZED).toBe(401);
    expect(Status.FORBIDDEN).toBe(403);
    expect(Status.NOT_FOUND).toBe(404);
    expect(Status.CONTENT_TOO_LARGE).toBe(413);
    expect(Status.UNPROCESSABLE_CONTENT).toBe(422);
    expect(Status.TOO_MANY_REQUESTS).toBe(429);
    expect(Status.INTERNAL_SERVER_ERROR).toBe(500);
    expect(Status.SERVICE_UNAVAILABLE).toBe(503);
  });

  it('covers exactly the IANA registry', () => {
    expect([...new Set(Object.values(Status))].sort((a, b) => a - b)).toEqual(IANA_CODES);
  });

  it('names every code after its RFC 9110 reason phrase', () => {
    for (const c of IANA_CODES) expect(Status[toName(IANA[c]!) as keyof typeof Status]).toBe(c);
  });

  it('keeps legacy aliases', () => {
    expect(Status.PAYLOAD_TOO_LARGE).toBe(413);
    expect(Status.REQUEST_ENTITY_TOO_LARGE).toBe(413);
    expect(Status.REQUEST_TOO_LONG).toBe(413);
    expect(Status.UNPROCESSABLE_ENTITY).toBe(422);
    expect(Status.REQUEST_URI_TOO_LONG).toBe(414);
    expect(Status.REQUESTED_RANGE_NOT_SATISFIABLE).toBe(416);
    expect(Status.MOVED_TEMPORARILY).toBe(302);
  });

  it('has literal types', () => {
    expectTypeOf(Status.OK).toEqualTypeOf<200>();
    expectTypeOf(Status.NOT_FOUND).toEqualTypeOf<404>();
    expectTypeOf(Unofficial.CLIENT_CLOSED_REQUEST).toEqualTypeOf<499>();
    // @ts-expect-error read-only
    if (false as boolean) Status.OK = 201;
  });

  it('works with switch exhaustiveness', () => {
    const label = (s: 200 | 404) => {
      switch (s) {
        case Status.OK: return 'ok';
        case Status.NOT_FOUND: return 'missing';
      }
    };
    expect(label(404)).toBe('missing');
    expectTypeOf(label).returns.toEqualTypeOf<'ok' | 'missing'>();
  });
});

describe('Unofficial', () => {
  it('has the common non-standard codes', () => {
    expect(Unofficial.IM_A_TEAPOT).toBe(418);
    expect(Unofficial.PAGE_EXPIRED).toBe(419);
    expect(Unofficial.ENHANCE_YOUR_CALM).toBe(420);
    expect(Unofficial.NO_RESPONSE).toBe(444);
    expect(Unofficial.CLIENT_CLOSED_REQUEST).toBe(499);
    expect(Unofficial.BANDWIDTH_LIMIT_EXCEEDED).toBe(509);
    for (let c = 520; c <= 527; c++) expect(Object.values(Unofficial)).toContain(c);
  });

  it('never overlaps with official codes', () => {
    for (const c of Object.values(Unofficial)) expect(IANA_CODES).not.toContain(c);
  });

  it('has unique codes named after their phrase', () => {
    const values = Object.values(Unofficial);
    expect(new Set(values).size).toBe(values.length);
    for (const [k, v] of Object.entries(Unofficial)) expect(toName(Reason[v])).toBe(k);
  });
});

describe('Reason', () => {
  it('has the RFC 9110 phrase for every official code', () => {
    for (const c of IANA_CODES) expect(Reason[c as StatusCode]).toBe(IANA[c]);
  });

  it('has exactly one entry per known code', () => {
    const known = [...new Set([...Object.values(Status), ...Object.values(Unofficial)])].sort((a, b) => a - b);
    expect(Object.keys(Reason).map(Number)).toEqual(known);
  });

  it('has unique phrases, even ignoring case and punctuation', () => {
    const norm = Object.values(Reason).map((p) => p.toLowerCase().replace(/[^a-z0-9]/g, ''));
    expect(new Set(norm).size).toBe(norm.length);
  });

  it('agrees with Node.js http.STATUS_CODES apart from the RFC 9110 renames', () => {
    for (const [c, p] of Object.entries(STATUS_CODES)) {
      const n = Number(c) as KnownStatusCode;
      if (n === 413 || n === 422) continue;
      expect(Reason[n]).toBe(p);
    }
  });

  it('is typed', () => {
    expectTypeOf(Reason[404]).toEqualTypeOf<'Not Found'>();
    expectTypeOf<keyof typeof Reason>().toEqualTypeOf<KnownStatusCode>();
  });
});

describe('reason', () => {
  it('returns RFC 9110 phrases', () => {
    expect(reason(200)).toBe('OK');
    expect(reason(404)).toBe('Not Found');
    expect(reason(413)).toBe('Content Too Large');
    expect(reason(422)).toBe('Unprocessable Content');
    expect(reason(418)).toBe("I'm a Teapot");
    expect(reason(499)).toBe('Client Closed Request');
  });

  it('returns Node.js-compatible names with legacy: true', () => {
    expect(reason(413, { legacy: true })).toBe('Payload Too Large');
    expect(reason(422, { legacy: true })).toBe('Unprocessable Entity');
    expect(reason(404, { legacy: true })).toBe('Not Found');
    for (const [c, p] of Object.entries(STATUS_CODES)) expect(reason(Number(c), { legacy: true })).toBe(p);
  });

  it('accepts numeric strings', () => {
    expect(reason('404')).toBe('Not Found');
    expect(reason(' 503 ')).toBe('Service Unavailable');
  });

  it('returns undefined for unknown codes and junk', () => {
    expect(reason(299)).toBeUndefined();
    expect(reason(600)).toBeUndefined();
    expect(reason(99)).toBeUndefined();
    expect(reason(404.5)).toBeUndefined();
    expect(reason(NaN)).toBeUndefined();
    expect(reason('abc')).toBeUndefined();
    expect(reason('4040')).toBeUndefined();
    expect(reason('')).toBeUndefined();
    expect(reason(null as unknown as number)).toBeUndefined();
    expect(reason('toString')).toBeUndefined();
  });

  it('has literal return types for known codes', () => {
    expectTypeOf(reason(404)).toEqualTypeOf<'Not Found'>();
    expectTypeOf(reason(Status.CONTENT_TOO_LARGE)).toEqualTypeOf<'Content Too Large'>();
    expectTypeOf(reason(413, { legacy: true })).toEqualTypeOf<string | undefined>();
    const n: number = 404;
    expectTypeOf(reason(n)).toEqualTypeOf<string | undefined>();
  });
});

describe('code', () => {
  it('looks up reason phrases', () => {
    expect(code('Not Found')).toBe(404);
    expect(code('OK')).toBe(200);
    expect(code('Content Too Large')).toBe(413);
    expect(code('Client Closed Request')).toBe(499);
  });

  it('ignores case, spaces and punctuation', () => {
    expect(code('not found')).toBe(404);
    expect(code('NOT FOUND')).toBe(404);
    expect(code('  Not   Found ')).toBe(404);
    expect(code('not-found')).toBe(404);
    expect(code("i'm a teapot")).toBe(418);
    expect(code('Im A Teapot')).toBe(418);
    expect(code('non authoritative information')).toBe(203);
    expect(code('Multi Status')).toBe(207);
    expect(code('Request Time-out')).toBe(408);
    expect(code('Gateway Time-out')).toBe(504);
  });

  it('accepts constant names', () => {
    expect(code('NOT_FOUND')).toBe(404);
    expect(code('UNPROCESSABLE_CONTENT')).toBe(422);
    expect(code('REQUEST_TOO_LONG')).toBe(413);
    expect(code('CLIENT_CLOSED_REQUEST')).toBe(499);
  });

  it('accepts legacy phrases', () => {
    expect(code('Payload Too Large')).toBe(413);
    expect(code('Request Entity Too Large')).toBe(413);
    expect(code('Unprocessable Entity')).toBe(422);
    expect(code('Request-URI Too Long')).toBe(414);
    expect(code('Request-URI Too Large')).toBe(414);
    expect(code('Requested Range Not Satisfiable')).toBe(416);
    expect(code('Moved Temporarily')).toBe(302);
  });

  it('round-trips every known code', () => {
    for (const c of allCodes({ unofficial: true })) {
      expect(code(reason(c)!)).toBe(c);
      expect(code(reason(c)!.toUpperCase())).toBe(c);
      expect(code(info(c).name)).toBe(c);
    }
  });

  it('accepts numeric strings', () => {
    expect(code('404')).toBe(404);
    expect(code('299')).toBeUndefined();
  });

  it('returns undefined for unknown input', () => {
    expect(code('Nope')).toBeUndefined();
    expect(code('')).toBeUndefined();
    expect(code('   ')).toBeUndefined();
    expect(code('---')).toBeUndefined();
    expect(code('constructor')).toBeUndefined();
    expect(code('__proto__')).toBeUndefined();
    expect(code(404 as unknown as string)).toBeUndefined();
  });

  it('has literal return types for known phrases', () => {
    expectTypeOf(code('Not Found')).toEqualTypeOf<404>();
    expectTypeOf(code('Too Many Requests')).toEqualTypeOf<429>();
    expectTypeOf(code('not found')).toEqualTypeOf<KnownStatusCode | undefined>();
  });
});

describe('info', () => {
  it('describes an official code', () => {
    expect(info(429)).toEqual({
      code: 429,
      reason: 'Too Many Requests',
      name: 'TOO_MANY_REQUESTS',
      category: 'client-error',
      official: true,
      deprecated: false,
      spec: 'RFC 6585, Section 4',
      url: 'https://www.rfc-editor.org/rfc/rfc6585#section-4',
      description: expect.stringMatching(/rate limit/),
      aliases: [],
      retryable: true,
      cacheable: false,
      emptyBody: false,
    });
  });

  it('links RFC 9110 sections', () => {
    expect(info(404).spec).toBe('RFC 9110, Section 15.5.5');
    expect(info(404).url).toBe('https://www.rfc-editor.org/rfc/rfc9110#section-15.5.5');
    expect(info(404).cacheable).toBe(true);
    expect(info(204).emptyBody).toBe(true);
    expect(info(503).retryable).toBe(true);
  });

  it('lists legacy names as aliases and uses the canonical constant name', () => {
    expect(info(413).aliases).toEqual(['Payload Too Large', 'Request Entity Too Large']);
    expect(info(413).name).toBe('CONTENT_TOO_LARGE');
    expect(info(422).aliases).toEqual(['Unprocessable Entity']);
    expect(info(302).name).toBe('FOUND');
  });

  it('flags unofficial codes', () => {
    const teapot = info(418);
    expect(teapot.official).toBe(false);
    expect(teapot.name).toBe('IM_A_TEAPOT');
    expect(teapot.spec).toBe('RFC 2324, Section 2.3.2');
    const cf = info(522);
    expect(cf).toMatchObject({ official: false, spec: 'Cloudflare', url: undefined, category: 'server-error' });
    expect(info(499)).toMatchObject({ official: false, spec: 'nginx', reason: 'Client Closed Request' });
    expect(info(104).url).toBe('https://datatracker.ietf.org/doc/draft-ietf-httpbis-resumable-upload/');
  });

  it('flags deprecated codes', () => {
    expect(info(305).deprecated).toBe(true);
    expect(info(510).deprecated).toBe(true);
    expect(info(527).deprecated).toBe(true);
    expect(info(200).deprecated).toBe(false);
  });

  it('has complete details for every known code', () => {
    for (const c of allCodes({ unofficial: true })) {
      const i = info(c);
      expect(i.code).toBe(c);
      expect(i.reason).toBe(Reason[c]);
      expect(i.name).toMatch(/^[A-Z0-9_]+$/);
      expect(i.description.length).toBeGreaterThan(10);
      expect(i.description).toMatch(/\.$/);
      expect(i.spec.length).toBeGreaterThan(0);
      expect(i.official).toBe(IANA_CODES.includes(c));
      if (i.official) expect(i.url).toMatch(/^https:\/\/www\.rfc-editor\.org\/rfc\/rfc\d+#section-[\d.]+$/);
    }
  });

  it('accepts numeric strings and returns undefined for unknown codes', () => {
    expect(info('404')?.reason).toBe('Not Found');
    expect(info(299)).toBeUndefined();
    expect(info(1000)).toBeUndefined();
    expect(info('x')).toBeUndefined();
  });

  it('is typed', () => {
    expectTypeOf(info(404)).toEqualTypeOf<StatusInfo<404>>();
    expectTypeOf(info(404).reason).toEqualTypeOf<'Not Found'>();
    const n: number = 404;
    expectTypeOf(info(n)).toEqualTypeOf<StatusInfo | undefined>();
  });
});

describe('allCodes', () => {
  it('lists official codes by default, sorted', () => {
    expect(allCodes()).toEqual(IANA_CODES);
    expectTypeOf(allCodes()).toEqualTypeOf<StatusCode[]>();
  });

  it('includes unofficial codes on request', () => {
    const all = allCodes({ unofficial: true });
    expect(all).toContain(418);
    expect(all).toContain(499);
    expect(all.length).toBe(IANA_CODES.length + Object.keys(Unofficial).length);
    expect([...all].sort((a, b) => a - b)).toEqual(all);
    expect(allCodes({ unofficial: false })).toEqual(IANA_CODES);
  });
});

describe('category and class predicates', () => {
  const cases: [number, Category][] = [
    [100, 'informational'], [199, 'informational'], [200, 'success'], [299, 'success'],
    [300, 'redirection'], [304, 'redirection'], [400, 'client-error'], [499, 'client-error'],
    [500, 'server-error'], [599, 'server-error'],
  ];

  it('categorizes by first digit, known or not', () => {
    for (const [c, cat] of cases) expect(category(c)).toBe(cat);
    expect(category('404')).toBe('client-error');
    expect(category(99)).toBeUndefined();
    expect(category(600)).toBeUndefined();
    expect(category(404.1)).toBeUndefined();
    expect(category('abc')).toBeUndefined();
  });

  it('has a predicate per class', () => {
    expect([isInformational(100), isInformational(103), isInformational(199), isInformational(200)]).toEqual([true, true, true, false]);
    expect([isSuccess(200), isSuccess(204), isSuccess(299), isSuccess(300), isSuccess(199)]).toEqual([true, true, true, false, false]);
    expect([isRedirection(300), isRedirection(304), isRedirection(399), isRedirection(400)]).toEqual([true, true, true, false]);
    expect([isClientError(400), isClientError(404), isClientError(499), isClientError(500)]).toEqual([true, true, true, false]);
    expect([isServerError(500), isServerError(599), isServerError(600), isServerError(499)]).toEqual([true, true, false, false]);
    expect([isError(399), isError(400), isError(503), isError(599), isError(600)]).toEqual([false, true, true, true, false]);
  });

  it('returns false for non-codes', () => {
    for (const fn of [isInformational, isSuccess, isRedirection, isClientError, isServerError, isError, isValid, isKnown, isOfficial, isRetryable, isRedirect, isEmptyBody, isCacheable]) {
      for (const bad of [NaN, Infinity, -404, 404.5, null, undefined, {}, '4o4', '', true]) expect(fn(bad)).toBe(false);
    }
  });

  it('accepts numeric strings like fetch statusText users have', () => {
    expect(isClientError('404')).toBe(true);
    expect(isSuccess('200')).toBe(true);
  });
});

describe('isValid / isKnown / isOfficial', () => {
  it('isValid accepts any integer 100-599', () => {
    expect(isValid(100)).toBe(true);
    expect(isValid(299)).toBe(true);
    expect(isValid(599)).toBe(true);
    expect(isValid(99)).toBe(false);
    expect(isValid(600)).toBe(false);
    expect(isValid(0)).toBe(false);
    expect(isValid('404')).toBe(false); // type guard: numbers only
    expect(isKnown('404')).toBe(false);
    expect(isOfficial('404')).toBe(false);
  });

  it('isKnown accepts official and unofficial codes', () => {
    expect(isKnown(404)).toBe(true);
    expect(isKnown(499)).toBe(true);
    expect(isKnown(299)).toBe(false);
    expect(isKnown('toString')).toBe(false);
  });

  it('isOfficial only accepts IANA codes', () => {
    for (const c of IANA_CODES) expect(isOfficial(c)).toBe(true);
    for (const c of Object.values(Unofficial)) expect(isOfficial(c)).toBe(false);
    expect(isOfficial(299)).toBe(false);
  });

  it('narrows types', () => {
    const n: unknown = 404;
    if (isKnown(n)) expectTypeOf(n).toEqualTypeOf<KnownStatusCode>();
    if (isOfficial(n)) expectTypeOf(n).toEqualTypeOf<StatusCode>();
    if (isValid(n)) expectTypeOf(n).toEqualTypeOf<number>();
  });
});

describe('behavior predicates', () => {
  const only = (fn: (c: unknown) => boolean) => {
    const out: number[] = [];
    for (let c = 0; c < 1000; c++) if (fn(c)) out.push(c);
    return out;
  };

  it('isRetryable', () => {
    expect(only(isRetryable)).toEqual([408, 425, 429, 500, 502, 503, 504]);
    expect(isRetryable('503')).toBe(true);
  });

  it('isRedirect is the Fetch standard redirect status set', () => {
    expect(only(isRedirect)).toEqual([301, 302, 303, 307, 308]);
  });

  it('isRedirectWithBody keeps method and body', () => {
    expect(only(isRedirectWithBody)).toEqual([307, 308]);
  });

  it('isEmptyBody', () => {
    const empty = only(isEmptyBody);
    expect(empty.filter((c) => c >= 200)).toEqual([204, 205, 304]);
    expect(empty.filter((c) => c < 200).length).toBe(100);
  });

  it('isCacheable', () => {
    expect(only(isCacheable)).toEqual([200, 203, 204, 206, 300, 301, 308, 404, 405, 410, 414, 501]);
  });
});

describe('HttpError', () => {
  it('defaults the message to the reason phrase', () => {
    const err = new HttpError(404);
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(HttpError);
    expect(err.name).toBe('HttpError');
    expect(err.message).toBe('Not Found');
    expect(err.status).toBe(404);
    expect(err.statusCode).toBe(404);
    expect(err.expose).toBe(true);
    expect(err.headers).toEqual({});
    expect(err.stack).toMatch(/HttpError: Not Found/);
    expect(String(err)).toBe('HttpError: Not Found');
  });

  it('takes a message and options', () => {
    const cause = new Error('db down');
    const err = new HttpError(503, 'Try later', { cause, headers: { 'Retry-After': '30' } });
    expect(err.message).toBe('Try later');
    expect(err.cause).toBe(cause);
    expect(err.headers).toEqual({ 'Retry-After': '30' });
    expect(err.expose).toBe(false);
  });

  it('takes options without a message', () => {
    const err = new HttpError(429, { headers: { 'Retry-After': '60' } });
    expect(err.message).toBe('Too Many Requests');
    expect(err.headers['Retry-After']).toBe('60');
    expect('cause' in err).toBe(false);
  });

  it('exposes 4xx and hides 5xx by default, overridable', () => {
    expect(new HttpError(400).expose).toBe(true);
    expect(new HttpError(499).expose).toBe(true);
    expect(new HttpError(500).expose).toBe(false);
    expect(new HttpError(500, { expose: true }).expose).toBe(true);
    expect(new HttpError(400, { expose: false }).expose).toBe(false);
  });

  it('works for unknown error codes', () => {
    expect(new HttpError(460).message).toBe('Client Error');
    expect(new HttpError(561).message).toBe('Server Error');
    expect(new HttpError(561).toJSON().title).toBe('Server Error');
  });

  it('rejects non-error statuses', () => {
    for (const bad of [200, 302, 399, 600, 404.5, NaN, -1]) expect(() => new HttpError(bad)).toThrow(RangeError);
    expect(() => new HttpError('404' as unknown as number)).toThrow(/got string/);
    expect(() => new HttpError(200)).toThrow(/400 to 599, got 200/);
  });

  it('serializes to RFC 9457 problem details', () => {
    expect(new HttpError(404).toJSON()).toEqual({ type: 'about:blank', title: 'Not Found', status: 404 });
    expect(new HttpError(404, 'No user 42').toJSON()).toEqual({ type: 'about:blank', title: 'Not Found', status: 404, detail: 'No user 42' });
    expect(JSON.parse(JSON.stringify(new HttpError(403, 'Admins only')))).toEqual({ type: 'about:blank', title: 'Forbidden', status: 403, detail: 'Admins only' });
  });

  it('does not leak 5xx messages', () => {
    expect(new HttpError(500, 'SQL syntax error near users').toJSON()).toEqual({ type: 'about:blank', title: 'Internal Server Error', status: 500 });
    expect(new HttpError(500, 'Maintenance', { expose: true }).toJSON().detail).toBe('Maintenance');
  });

  it('supports type, title, instance and extensions', () => {
    const err = new HttpError(422, 'Invalid input', {
      type: 'https://example.com/probs/validation',
      title: 'Validation failed',
      instance: '/orders/12',
      extensions: { errors: [{ field: 'email' }], status: 999, type: 'nope' },
    });
    const json: ProblemDetails = err.toJSON();
    expect(json).toEqual({
      type: 'https://example.com/probs/validation',
      title: 'Validation failed',
      status: 422,
      detail: 'Invalid input',
      instance: '/orders/12',
      errors: [{ field: 'email' }],
    });
    expect(Object.keys(json)).toEqual(['type', 'title', 'status', 'detail', 'instance', 'errors']);
  });

  it('copies headers and extensions', () => {
    const headers = { a: '1' };
    const err = new HttpError(400, { headers });
    headers.a = '2';
    expect(err.headers.a).toBe('1');
  });

  it('builds a web Response', async () => {
    const res = new HttpError(429, 'Slow down', { headers: { 'Retry-After': '60' } }).toResponse();
    expect(res).toBeInstanceOf(Response);
    expect(res.status).toBe(429);
    expect(res.headers.get('content-type')).toBe(PROBLEM_JSON);
    expect(res.headers.get('retry-after')).toBe('60');
    expect(await res.json()).toEqual({ type: 'about:blank', title: 'Too Many Requests', status: 429, detail: 'Slow down' });
  });

  it('is typed with the status literal', () => {
    expectTypeOf(new HttpError(404).status).toEqualTypeOf<404>();
    expectTypeOf(createError(Status.CONFLICT).status).toEqualTypeOf<409>();
    expectTypeOf(new HttpError(404 as number).status).toEqualTypeOf<number>();
  });
});

describe('createError', () => {
  it('creates HttpErrors', () => {
    const a = createError(404);
    expect(a).toBeInstanceOf(HttpError);
    expect(a.message).toBe('Not Found');
    const b = createError(403, 'Admins only', { expose: false });
    expect(b.message).toBe('Admins only');
    expect(b.expose).toBe(false);
    const c = createError(503, { headers: { 'Retry-After': '1' } });
    expect(c.headers).toEqual({ 'Retry-After': '1' });
    expect(() => createError(200)).toThrow(RangeError);
  });
});

describe('isHttpError', () => {
  it('recognizes HttpErrors', () => {
    expect(isHttpError(new HttpError(400))).toBe(true);
    expect(isHttpError(createError(500))).toBe(true);
    expect(isHttpError(new Error('x'))).toBe(false);
    expect(isHttpError({ status: 404 })).toBe(false);
    expect(isHttpError(null)).toBe(false);
    expect(isHttpError('HttpError')).toBe(false);
  });

  it('recognizes errors from another copy of the package', () => {
    const foreign = Object.assign(new Error('x'), { status: 404 });
    Object.defineProperty(foreign, Symbol.for('fourohfour.HttpError'), { value: true });
    expect(isHttpError(foreign)).toBe(true);
  });
});

describe('type unions', () => {
  it('splits official codes by class', () => {
    expectTypeOf<404>().toMatchTypeOf<ClientErrorStatus>();
    expectTypeOf<422>().toMatchTypeOf<ClientErrorStatus>();
    expectTypeOf<500>().toMatchTypeOf<ServerErrorStatus>();
    expectTypeOf<200>().toMatchTypeOf<SuccessStatus>();
    expectTypeOf<101>().toMatchTypeOf<InformationalStatus>();
    expectTypeOf<308>().toMatchTypeOf<RedirectionStatus>();
    expectTypeOf<ClientErrorStatus | ServerErrorStatus>().toEqualTypeOf<ErrorStatus>();
    expectTypeOf<InformationalStatus | SuccessStatus | RedirectionStatus | ErrorStatus>().toEqualTypeOf<StatusCode>();
    expectTypeOf<499>().not.toMatchTypeOf<ClientErrorStatus>();
    expectTypeOf<499>().toMatchTypeOf<UnofficialStatusCode>();
    expectTypeOf<299>().not.toMatchTypeOf<KnownStatusCode>();
  });

  it('maps codes and phrases', () => {
    expectTypeOf<ReasonPhrase<404>>().toEqualTypeOf<'Not Found'>();
    expectTypeOf<CodeOf<'Not Found'>>().toEqualTypeOf<404>();
    expectTypeOf<CodeOf<'Not Found' | 'Gone'>>().toEqualTypeOf<404 | 410>();
  });
});

describe('README examples', () => {
  it('quick example', () => {
    expect(info(429).description).toBe('The client sent too many requests in a given time (rate limiting).');
    expect(code('Unprocessable Entity')).toBe(422);
    expect(code('Gateway Time-out')).toBe(504);
    expect(reason(422, { legacy: true })).toBe('Unprocessable Entity');
  });

  it('info(413)', () => {
    expect(info(413)).toEqual({
      code: 413,
      reason: 'Content Too Large',
      name: 'CONTENT_TOO_LARGE',
      category: 'client-error',
      official: true,
      deprecated: false,
      spec: 'RFC 9110, Section 15.5.14',
      url: 'https://www.rfc-editor.org/rfc/rfc9110#section-15.5.14',
      description: 'The request content is larger than the server is willing to process.',
      aliases: ['Payload Too Large', 'Request Entity Too Large'],
      retryable: false,
      cacheable: false,
      emptyBody: false,
    });
    expect(info(522)).toMatchObject({ code: 522, reason: 'Connection Timed Out', official: false, spec: 'Cloudflare', url: undefined });
  });

  it('problem details with extensions', () => {
    expect(new HttpError(500, 'SQL error near "users"').toJSON()).toEqual({ type: 'about:blank', title: 'Internal Server Error', status: 500 });
  });

  it('type-checks success statuses', () => {
    const send = (status: SuccessStatus) => status;
    send(Status.OK);
    // @ts-expect-error 404 is not a success status
    send(Status.NOT_FOUND);
  });
});
