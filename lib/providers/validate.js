export class UpstreamError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "UpstreamError";
    this.code = code;
  }
}

/** Validates { success, total_online, captured_at } and normalizes it. */
export function parseOnlineCount(body) {
  if (!body || typeof body !== "object") {
    throw new UpstreamError("invalid_response", "Body is not a JSON object");
  }
  if (body.success !== true) {
    throw new UpstreamError("unsuccessful", "Upstream did not report success");
  }
  const { total_online: count, captured_at: capturedAt } = body;
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new UpstreamError("invalid_response", "total_online is not a non-negative integer");
  }
  if (typeof capturedAt !== "string" || Number.isNaN(Date.parse(capturedAt))) {
    throw new UpstreamError("invalid_response", "captured_at is not a valid timestamp");
  }
  return { count, capturedAt };
}
