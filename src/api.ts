import type { App, LogicalDevice, RemoteKey } from "./types";

// Base path for the gateway API. Defaults to a relative "/api", which works
// both behind the production nginx proxy and through the Vite dev proxy.
// Override with VITE_API_BASE if you ever serve the UI from a different origin.
const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? "/api";

/** Thrown for any non-2xx response, carrying the HTTP status for the UI. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, init);
  } catch (e) {
    throw new ApiError(
      `Cannot reach the gateway. Is device-gateway running and on the network? (${String(e)})`,
      0,
    );
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(body || `Request failed (${res.status})`, res.status);
  }
  // Many endpoints return no body (void). Guard JSON parsing accordingly.
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const api = {
  listTvs: () => request<LogicalDevice[]>("/v1/remote/tvdevices"),

  connect: (host: string) =>
    request<void>(`/v1/remote/connect/${encodeURIComponent(host)}`, {
      method: "POST",
    }),

  supportedKeys: (host: string) =>
    request<RemoteKey[]>(`/v1/remote/${encodeURIComponent(host)}/supportedkeys`),

  pressKey: (host: string, key: RemoteKey) =>
    request<void>(
      `/v1/remote/${encodeURIComponent(host)}/presskey/${encodeURIComponent(key)}`,
      { method: "POST" },
    ),

  listApps: (host: string) =>
    request<App[]>(`/v1/remote/${encodeURIComponent(host)}/apps`),

  openApp: (host: string, appName: string) =>
    request<void>(
      `/v1/remote/${encodeURIComponent(host)}/apps/${encodeURIComponent(appName)}/open`,
      { method: "POST" },
    ),
};
