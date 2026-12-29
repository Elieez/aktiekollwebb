import "server-only"; // The build fails if a client component ever imports the API key.

export const BACKEND_URL = (process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

/** Must equal ApiKeys__Website in the backend. Never give it a NEXT_PUBLIC_ name. */
export const API_KEY = process.env.AKTIEKOLL_API_KEY ?? "";
