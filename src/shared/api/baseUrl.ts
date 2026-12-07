export interface ResolveApiBaseOptions {
  fallbackProd?: string;
  fallbackDev?: string;
}

export function resolveApiBase(options: ResolveApiBaseOptions = {}): string {
  const {
    fallbackProd = "https://api.viadca.app",
    fallbackDev = "http://localhost:3000",
  } = options;

  const viteEnv: Record<string, unknown> =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env as unknown as Record<string, unknown>)
      : {};
  const globalProcess = (
    globalThis as unknown as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process;
  const nodeEnv: Record<string, string | undefined> = globalProcess?.env ?? {};

  const candidates = [
    viteEnv.VITE_API_BASE_URL,
    viteEnv.VITE_API_URL,
    viteEnv.VITE_BACKEND_URL,
    nodeEnv.VITE_API_BASE_URL,
    nodeEnv.VITE_API_URL,
    nodeEnv.VITE_BACKEND_URL,
  ].filter(Boolean);

  let base = candidates.find(
    (c): c is string => typeof c === "string" && c.trim().length > 0,
  );

  if (!base) {
    const isDev = Boolean(viteEnv.DEV || nodeEnv.NODE_ENV === "development");
    base = isDev ? fallbackDev : fallbackProd;
  }

  return sanitize(base);
}

export function sanitize(url: string): string {
  return url ? url.replace(/\/$/, "") : url;
}

export default resolveApiBase;
