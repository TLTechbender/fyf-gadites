import type { ApiFailure, ApiResponse } from "@/types/api";

/** Error thrown by `apiFetch` when the server responds with a failure. */
export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(
    message: string,
    options: { code: string; status: number; details?: unknown },
  ) {
    super(message);
    this.name = "ApiClientError";
    this.code = options.code;
    this.status = options.status;
    this.details = options.details;
  }
}

/**
 * Typed fetch for the app's API routes: unwraps the `{ success, data }`
 * envelope and throws `ApiClientError` for `{ success: false, error }`.
 */
export async function apiFetch<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  const body = (await res.json().catch(() => null)) as ApiResponse<T> | null;

  if (!body || !res.ok || !body.success) {
    const failure = body && !body.success ? (body as ApiFailure) : null;
    throw new ApiClientError(failure?.error.message ?? `Request failed (${res.status}).`, {
      code: failure?.error.code ?? "INTERNAL",
      status: res.status,
      details: failure?.error.details,
    });
  }

  return body.data;
}
