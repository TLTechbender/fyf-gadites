import { NextResponse } from "next/server";
import type { ApiErrorBody, ApiErrorCode, ApiFailure, ApiSuccess } from "@/shared/types/apiResponse";

/**
 * Server-only API helpers.
 *
 * Routes throw `AppError` for anything that should reach the client with a
 * specific status, and are wrapped in `catchAsync` so unexpected errors still
 * produce a clean JSON response instead of a bare 500.
 */

/***
 * See the client to know what we plan to add
 */


const CODE_BY_STATUS: Record<number, ApiErrorCode> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  415: "UNSUPPORTED_MEDIA_TYPE",
  422: "VALIDATION",
  429: "RATE_LIMITED",
  500: "INTERNAL",
};

export class AppError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: unknown;

  constructor(status: number, code?: ApiErrorCode, message?: string, details?: unknown) {
    super(message ?? defaultMessage(code ?? CODE_BY_STATUS[status] ?? "INTERNAL"));
    this.name = "AppError";
    this.status = status;
    this.code = code ?? CODE_BY_STATUS[status] ?? "INTERNAL";
    this.details = details;
  }
}

function defaultMessage(code: ApiErrorCode): string {
  switch (code) {
    case "UNAUTHORIZED":
      return "Sign in to continue.";
    case "FORBIDDEN":
      return "You don't have access to this.";
    case "NOT_FOUND":
      return "Not found.";
    case "VALIDATION":
      return "Please check the highlighted fields.";
    case "RATE_LIMITED":
      return "Too many attempts. Please wait a minute and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export function appResponse<T>(data: T, init?: ResponseInit): NextResponse<ApiSuccess<T>> {
  return NextResponse.json({ success: true as const, data }, init);
}

export function appError(error: unknown): NextResponse<ApiFailure> {
  const err =
    error instanceof AppError
      ? error
      : new AppError(500, "INTERNAL", "Something went wrong. Please try again.");
  const body: ApiErrorBody = { code: err.code, message: err.message };
  if (err.details !== undefined) body.details = err.details;
  return NextResponse.json({ success: false as const, error: body }, { status: err.status });
}

type RouteHandler<Ctx> = (request: Request, context: Ctx) => Promise<Response> | Response;

/**
 * Wraps a route handler so thrown `AppError`s (and unexpected errors) become
 * JSON error responses. Named after the Express pattern of the same idea.
 */
export function catchAsync<Ctx = unknown>(handler: RouteHandler<Ctx>): RouteHandler<Ctx> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (!(error instanceof AppError)) {
        console.error("[api] unexpected error:", error);
      }
      return appError(error);
    }
  };
}
