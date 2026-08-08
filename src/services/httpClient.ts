import type { Router } from "vue-router";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Lazy-import to avoid circular dependency (router → httpClient → router)
let _router: Router | null = null;
const getRouter = async (): Promise<Router> => {
  if (!_router) {
    const mod = await import("@/router");
    _router = mod.default;
  }
  return _router;
};

type RequestOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
};

async function request<T>(
  url: string,
  options: RequestOptions = {},
): Promise<T> {
  const accessToken = localStorage.getItem("accessToken");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${BASE_URL}${url}`, {
    method: options.method || "GET",
    headers,
    credentials: "include",
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 401) {
    const refreshed = await fetch(`${BASE_URL}/auth/refresh`, {
      credentials: "include",
    });

    if (!refreshed.ok) {
      localStorage.removeItem("accessToken");
      const router = await getRouter();
      await router.push("/login");
      throw { message: "Session expired" };
    }

    const { accessToken: newToken } = await refreshed.json();
    localStorage.setItem("accessToken", newToken);
    headers["Authorization"] = `Bearer ${newToken}`;

    const retryResponse = await fetch(`${BASE_URL}${url}`, {
      method: options.method || "GET",
      headers,
      credentials: "include",
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!retryResponse.ok) {
      const errorData = await retryResponse.json().catch(() => ({
        message: "Something went wrong",
      }));
      throw errorData;
    }

    if (retryResponse.status === 204) {
      return undefined as T;
    }
    return retryResponse.json();
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      message: "Something went wrong",
    }));

    throw errorData;
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const httpClient = {
  get: <T>(url: string) => request<T>(url),

  post: <T>(url: string, body: unknown) =>
    request<T>(url, { method: "POST", body }),

  patch: <T>(url: string, body: unknown) =>
    request<T>(url, { method: "PATCH", body }),

  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};
