import type { ApiResponse } from "@/shared/types/apiResponse";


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

interface FetchOptions extends RequestInit {
  timeout?: number;
}

export async function apiFetch<T>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<T> {
  const { timeout = 10000, ...fetchOptions } = options;

  const headers = new Headers(fetchOptions.headers);
  
  if (!(fetchOptions.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(endpoint, {
      ...fetchOptions,
      headers,
      signal: fetchOptions.signal ?? AbortSignal.timeout(timeout),
    });

   
    const body: ApiResponse<T> | null = await response
      .json()
      .catch(() => null);

    if (!response.ok || !body?.success) {
      const failure = body && !body.success ? body.error : undefined;

      throw new ApiClientError(
        failure?.message ?? `Request failed: ${response.statusText}`,
        {
          code: failure?.code ?? "INTERNAL",
          status: response.status,
          details: failure?.details,
        },
      );
    }

    return body.data;
  } catch (error) {
    if (error instanceof ApiClientError) throw error;

    const isTimeout = error instanceof Error && error.name === "TimeoutError";

    
    throw new ApiClientError(
      isTimeout ? "Request timeout" : "Network error - check your connection",
      { code: isTimeout ? "TIMEOUT" : "NETWORK", status: 0 },
    );
  }
}

export const apiClient = {
  get: <T>(endpoint: string, options?: FetchOptions) =>
    apiFetch<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
};