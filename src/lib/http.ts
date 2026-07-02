// Reusable, typed HTTP client — a thin wrapper over fetch with interceptors.
// Works with real REST endpoints and with `data:` URL mocks unchanged, so
// swapping the mock services for a real backend is a one-line baseURL change.

/** Error thrown for any non-2xx response; carries status + parsed body. */
export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly url: string,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export interface HttpRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
}

/** Hooks that run around every request — the place for auth, logging, etc. */
export interface Interceptors {
  onRequest?: (req: HttpRequest) => HttpRequest | Promise<HttpRequest>;
  onResponse?: (res: Response, req: HttpRequest) => void | Promise<void>;
  onError?: (err: unknown, req: HttpRequest) => void | Promise<void>;
}

export interface HttpClientOptions {
  baseURL?: string;
  headers?: Record<string, string>;
  interceptors?: Interceptors;
}

export class HttpClient {
  constructor(private readonly options: HttpClientOptions = {}) {}

  async request<T>(url: string, init: Partial<HttpRequest> = {}): Promise<T> {
    const { baseURL = "", headers = {}, interceptors = {} } = this.options;
    const isAbsolute = url.startsWith("data:") || /^https?:/.test(url);

    let req: HttpRequest = {
      url: isAbsolute ? url : baseURL + url,
      method: init.method ?? "GET",
      headers: { "Content-Type": "application/json", ...headers, ...init.headers },
      body: init.body,
      signal: init.signal,
    };

    if (interceptors.onRequest) req = await interceptors.onRequest(req);

    try {
      const res = await fetch(req.url, {
        method: req.method,
        headers: req.headers,
        body: req.body !== undefined ? JSON.stringify(req.body) : undefined,
        signal: req.signal,
      });
      await interceptors.onResponse?.(res, req);

      if (!res.ok) {
        throw new HttpError(
          `Request failed (${res.status})`,
          res.status,
          req.url,
          await safeJson(res),
        );
      }
      return (await safeJson(res)) as T;
    } catch (err) {
      await interceptors.onError?.(err, req);
      throw err;
    }
  }

  get<T>(url: string, init?: Partial<HttpRequest>) {
    return this.request<T>(url, { ...init, method: "GET" });
  }

  post<T>(url: string, body?: unknown, init?: Partial<HttpRequest>) {
    return this.request<T>(url, { ...init, method: "POST", body });
  }
}

/** Parse a JSON body, tolerating empty responses (204). */
async function safeJson(res: Response): Promise<unknown> {
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// App-wide client. Add auth headers / real baseURL here in one place.
export const http = new HttpClient({
  interceptors: {
    // onRequest: (req) => ({ ...req, headers: { ...req.headers, Authorization: `Bearer ${token}` } }),
    onError: (err, req) => {
      if (process.env.NODE_ENV !== "production") {
        console.debug(`[http] ${req.method} ${req.url} failed`, err);
      }
    },
  },
});
