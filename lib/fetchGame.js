// Server only. Fetches one provider with timeout, short cache and request coalescing.
import { UpstreamError } from "./providers/validate.js";

const TIMEOUT_MS = 8000;
const OK_TTL_MS = 10_000;
const ERROR_TTL_MS = 5_000; // avoids hammering an upstream that is down
const MAX_BODY_CHARS = 10_000;

const cache = new Map(); // id -> { result, expires }
const inflight = new Map(); // id -> Promise

async function requestUpstream(provider, config, fetchImpl) {
  const url = new URL(config.url);
  const isLocal = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && isLocal)) {
    throw new UpstreamError("misconfigured", "API URL must use https");
  }

  const res = await fetchImpl(url, {
    headers: { Accept: "application/json", ...config.headers },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new UpstreamError("unavailable", `Upstream HTTP ${res.status}`);

  const text = await res.text();
  if (text.length > (provider.maxBody ?? MAX_BODY_CHARS)) {
    throw new UpstreamError("invalid_response", "Response too large");
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new UpstreamError("invalid_response", "Response is not JSON");
  }
  return provider.parse(body);
}

async function load(provider, config, fetchImpl) {
  try {
    const data = await requestUpstream(provider, config, fetchImpl);
    return { status: "ok", ...data, fetchedAt: new Date().toISOString() };
  } catch (error) {
    const code =
      error?.name === "TimeoutError" || error?.name === "AbortError"
        ? "timeout"
        : error instanceof UpstreamError
          ? error.code
          : "unavailable";
    // Log the reason only, never URLs or headers (they may hold credentials).
    console.warn(`[tracker] ${provider.id} fetch failed (${code}): ${error?.message}`);
    return { status: "error", code };
  }
}

export async function fetchGame(provider, { fetchImpl = fetch, env = process.env } = {}) {
  const config = provider.getConfig(env);
  if (!config) return { status: "unconfigured" };

  const hit = cache.get(provider.id);
  if (hit && hit.expires > Date.now()) return hit.result;
  if (inflight.has(provider.id)) return inflight.get(provider.id);

  const promise = load(provider, config, fetchImpl)
    .then((result) => {
      const ttl = result.status === "ok" ? OK_TTL_MS : ERROR_TTL_MS;
      cache.set(provider.id, { result, expires: Date.now() + ttl });
      return result;
    })
    .finally(() => inflight.delete(provider.id));
  inflight.set(provider.id, promise);
  return promise;
}

export function clearCache() {
  cache.clear();
  inflight.clear();
}
