import { authClient } from "@/lib/auth-client";
import type { ApiEnvelope } from "@/types/marketplace";

export interface ApiFieldError {
  path: string;
  message: string;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errors?: ApiFieldError[];

  constructor(status: number, message: string, errors?: ApiFieldError[]) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

let cachedToken: string | null = null;
let inflightTokenPromise: Promise<string | null> | null = null;

export function clearAccessToken(): void {
  cachedToken = null;
  inflightTokenPromise = null;
}

export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken) {
    return cachedToken;
  }

  if (typeof window === "undefined") {
    return null;
  }

  if (!forceRefresh && inflightTokenPromise) {
    return inflightTokenPromise;
  }

  inflightTokenPromise = (async () => {
    try {
      const result = await authClient.token();
      const token = result?.data?.token ?? null;
      cachedToken = token;
      return token;
    } catch {
      cachedToken = null;
      return null;
    } finally {
      inflightTokenPromise = null;
    }
  })();

  return inflightTokenPromise;
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
  skipAuthRetry?: boolean;
}

function normalizeErrorPayload(
  status: number,
  payload: unknown,
): ApiClientError {
  if (payload && typeof payload === "object") {
    const env = payload as Partial<ApiEnvelope>;
    const message =
      typeof env.message === "string" && env.message.trim().length > 0
        ? env.message
        : `Request failed with status ${status}`;
    const errors = Array.isArray(env.errors) ? env.errors : undefined;
    return new ApiClientError(status, message, errors);
  }
  return new ApiClientError(status, `Request failed with status ${status}`);
}

async function performRequest<T>(
  path: string,
  options: RequestOptions = {},
  hasRetried = false,
): Promise<T> {
  const {
    body,
    headers: customHeaders,
    auth = true,
    skipAuthRetry = false,
    ...rest
  } = options;

  const headers = new Headers(customHeaders);
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (!isFormData && body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let usedToken = false;
  if (auth) {
    const token = await getAccessToken(false);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
      usedToken = true;
    }
  }

  const response = await fetch(path, {
    ...rest,
    headers,
    credentials: "include",
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
  });

  if (response.status === 401 && auth && !skipAuthRetry && !hasRetried) {
    clearAccessToken();
    const refreshed = await getAccessToken(true);
    if (refreshed && (usedToken || refreshed)) {
      return performRequest<T>(path, options, true);
    }
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    throw normalizeErrorPayload(response.status, payload);
  }

  if (payload && typeof payload === "object" && "success" in payload) {
    const envelope = payload as ApiEnvelope<T>;
    if (!envelope.success) {
      throw normalizeErrorPayload(response.status, payload);
    }
    return envelope.data as T;
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    performRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    performRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    performRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    performRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    performRequest<T>(path, { ...options, method: "DELETE" }),
  upload: <T>(path: string, formData: FormData, options?: RequestOptions) =>
    performRequest<T>(path, { ...options, method: "POST", body: formData }),
};
