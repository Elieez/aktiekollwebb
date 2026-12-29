/** Thrown when the backend answers with an error status, so callers can tell "not found" from "down". */
export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

/** Turns a 404 into `fallback`. Any other failure is passed on. */
export function orIfMissing<T>(fallback: T) {
  return (error: unknown): T => {
    if (error instanceof ApiError && error.status === 404) return fallback;
    throw error;
  };
}
