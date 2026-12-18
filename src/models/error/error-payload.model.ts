export interface ErrorPayload {
  traceId?: string;
  errorType?: string;
  message?: string;
  [key: string]: unknown;
}
