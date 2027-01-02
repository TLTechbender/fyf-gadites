import { ApiClientError } from "./apiUtilsClient";
import { MAX_IMAGE_LABEL } from "./uploadLimits";

export function isTimeout(error: unknown): boolean {
  return error instanceof ApiClientError && error.code === "TIMEOUT";
}

/** Validation / conversion failures shouldn't offer a Retry button. */
export function isRetryableError(error: unknown): boolean {
  if (!(error instanceof ApiClientError)) return true;
  return ![
    "PAYLOAD_TOO_LARGE",
    "UNSUPPORTED_MEDIA_TYPE",
    "BAD_REQUEST",
  ].includes(error.code);
}

/** Human-readable, action-specific error copy for admin mutations. */
export function describeActionError(error: unknown, action: string): string {
  if (error instanceof ApiClientError) {
    switch (error.code) {
      case "TIMEOUT":
        return `${action} timed out. Check your connection and try again.`;
      case "NETWORK":
        return `Couldn’t reach the server while ${action.toLowerCase()}. Check your connection and try again.`;
      case "PAYLOAD_TOO_LARGE":
        return `Image must be ${MAX_IMAGE_LABEL} or smaller.`;
      case "UNSUPPORTED_MEDIA_TYPE":
        return "Use a JPEG, PNG, WebP or SVG image.";
      case "UNAUTHORIZED":
        return "Your session expired — please sign in again.";
      default:
        return error.message || `Couldn’t ${action.toLowerCase()}.`;
    }
  }
  return error instanceof Error
    ? error.message
    : `Couldn’t ${action.toLowerCase()}.`;
}
