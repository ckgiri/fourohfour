# Changelog

All notable changes to this package are documented here. This project follows [Semantic Versioning](https://semver.org/).

## 1.2.0 - Unreleased

Package metadata only. No code or behavior changes.
- Package metadata: author, funding link, homepage, repository and issue tracker in `package.json`, and the copyright holder in `LICENSE`.

## 1.0.0 - 2026-11-26

First release.

- `Status` constants for every IANA-registered code, named after the RFC 9110 reason phrase and typed as literals (`Status.OK` is the type `200`). Legacy names (`UNPROCESSABLE_ENTITY`, `PAYLOAD_TOO_LARGE`, `REQUEST_ENTITY_TOO_LARGE`, ...) are kept as deprecated aliases.
- `Unofficial` constants for common non-standard codes: 418, 419, 420, IIS 440/449, nginx 444/494-499, 509, Cloudflare 520-527, 598/599 and more, flagged `official: false`.
- `Reason` map with RFC 9110 phrases (413 *Content Too Large*, 422 *Unprocessable Content*).
- `reason(code, { legacy })`: reason phrase, with Node.js-compatible legacy phrases on request; literal return types for known codes.
- `code(phrase)`: reverse lookup ignoring case and punctuation; accepts legacy phrases and constant names.
- `info(code)`: name, category, official/deprecated flags, RFC section and link, description, aliases, and retryable/cacheable/empty-body flags.
- `allCodes()`, `category()`.
- Predicates: `isValid`, `isKnown`, `isOfficial`, `isInformational`, `isSuccess`, `isRedirection`, `isClientError`, `isServerError`, `isError`, `isRedirect`, `isRedirectWithBody`, `isRetryable`, `isEmptyBody`, `isCacheable`.
- `HttpError` and `createError()`: `status`, `statusCode`, `expose`, `headers`, `cause`; `toJSON()` returns RFC 9457 problem details and `toResponse()` a web `Response`. `isHttpError()` works across duplicate installs.
- Types: `StatusCode`, `UnofficialStatusCode`, `KnownStatusCode`, `InformationalStatus`, `SuccessStatus`, `RedirectionStatus`, `ClientErrorStatus`, `ServerErrorStatus`, `ErrorStatus`, `ReasonPhrase<C>`, `CodeOf<P>`, `StatusName`, `StatusInfo`, `ProblemDetails`.
- Tree-shakeable named exports, ESM + CommonJS, zero dependencies.
