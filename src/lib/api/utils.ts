import { API_KEY, BACKEND_URL } from "@/lib/backend";
import { API_KEY_HEADER } from "@/lib/proxy-policy";
import { ApiError } from "./errors";

const DEFAULT_REVALIDATE = 300;

export async function get<T>(
  endpoint: string,
  options?: {
    headers?: HeadersInit;
    next?: NextFetchRequestConfig;
  }
): Promise<T> {
  const url = `${BACKEND_URL}/${endpoint}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(API_KEY && { [API_KEY_HEADER]: API_KEY }),
      ...options?.headers,
    },
    next: { revalidate: DEFAULT_REVALIDATE, ...options?.next },
  });

  if (!response.ok)
    throw new ApiError(`[get] ${url} failed (HTTP: ${response.status})`, response.status);

  return (await response.json()) as T;
}