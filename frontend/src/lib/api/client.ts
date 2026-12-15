import type { FieldError, Pagination } from "./types";

/** Error from the API. `status` drives UI decisions (401 = signed out, 409 = conflict, 422 = validation). */
export class ApiError extends Error {
  readonly status: number;
  readonly errors: FieldError[];

  constructor(status: number, message: string, errors: FieldError[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  /** Field error text for a react-hook-form field, if the API reported one. */
  fieldMessage(field: string): string | undefined {
    return this.errors.find((e) => e.field === field)?.message;
  }
}

// Held in memory only. Never written to localStorage or cookies readable by scripts.
let csrfToken: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue>;

export interface ApiResult<T> {
  data: T;
  pagination?: Pagination;
  message?: string;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: QueryParams;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: QueryParams) {
  const params = new URLSearchParams();
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return `/api${path}${qs ? `?${qs}` : ""}`;
}

async function parse<T>(response: Response): Promise<ApiResult<T>> {
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) {
    throw new ApiError(response.status, json?.message ?? "Something went wrong. Please try again.", json?.errors ?? []);
  }
  return { data: json.data as T, pagination: json.pagination, message: json.message };
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiResult<T>> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;

  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  if (method !== "GET" && csrfToken) headers["X-CSRF-Token"] = csrfToken;

  const response = await fetch(buildUrl(path, options.query), {
    method,
    headers,
    body,
    credentials: "same-origin",
    cache: "no-store",
    signal: options.signal,
  });
  return parse<T>(response);
}

/** Multipart upload with real progress events (fetch cannot report upload progress). */
export function uploadWithProgress<T>(path: string, form: FormData, onProgress: (percent: number) => void): Promise<ApiResult<T>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", buildUrl(path));
    xhr.withCredentials = true;
    if (csrfToken) xhr.setRequestHeader("X-CSRF-Token", csrfToken);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      let json: { success?: boolean; message?: string; data?: T; errors?: FieldError[] } | null = null;
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        json = null;
      }
      if (xhr.status >= 200 && xhr.status < 300 && json?.success) {
        resolve({ data: json.data as T, message: json.message });
      } else {
        reject(new ApiError(xhr.status, json?.message ?? "Upload failed", json?.errors ?? []));
      }
    };
    xhr.onerror = () => reject(new ApiError(0, "Network error while uploading. Check your connection and try again."));
    xhr.send(form);
  });
}
