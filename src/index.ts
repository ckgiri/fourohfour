/**
 * fourohfour - HTTP status codes, reason phrases, predicates and errors.
 *
 *   Status.NOT_FOUND          // 404 (type: 404)
 *   reason(404)               // 'Not Found'
 *   code('not found')         // 404
 *   isRetryable(503)          // true
 *   throw new HttpError(404)  // serializes to RFC 9457 problem+json
 */

export { Status, Unofficial, Reason } from './status';
export type {
  StatusName,
  UnofficialStatusName,
  StatusCode,
  UnofficialStatusCode,
  KnownStatusCode,
  InformationalStatus,
  SuccessStatus,
  RedirectionStatus,
  ClientErrorStatus,
  ServerErrorStatus,
  ErrorStatus,
  ReasonPhrase,
  CodeOf,
} from './status';

export {
  reason,
  code,
  allCodes,
  category,
  isValid,
  isKnown,
  isOfficial,
  isInformational,
  isSuccess,
  isRedirection,
  isRedirect,
  isRedirectWithBody,
  isClientError,
  isServerError,
  isError,
  isRetryable,
  isEmptyBody,
  isCacheable,
} from './lookup';
export type { Category, ReasonOptions, AllCodesOptions } from './lookup';

export { info } from './info';
export type { StatusInfo } from './info';

export { HttpError, createError, isHttpError, PROBLEM_JSON } from './error';
export type { HttpErrorOptions, ProblemDetails } from './error';
