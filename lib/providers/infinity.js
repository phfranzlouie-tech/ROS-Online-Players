import { parseOnlineCount, UpstreamError } from "./validate.js";

// Launcher feed: { server: { online, players }, serverTime (unix seconds), ... }
// Only the count and time are read. Nothing else in the feed is kept or sent on.
export function parseInfinityFeed(body) {
  if (body?.server?.online !== true) {
    throw new UpstreamError("unsuccessful", "server is not reported online");
  }
  if (!Number.isSafeInteger(body.serverTime) || body.serverTime <= 0) {
    throw new UpstreamError("invalid_response", "serverTime is missing");
  }
  return parseOnlineCount({
    success: true,
    total_online: body.server.players,
    captured_at: new Date(body.serverTime * 1000).toISOString(),
  });
}

export const infinity = {
  id: "infinity",
  maxBody: 1_000_000, // the feed carries launcher data besides the count
  getConfig: (env = process.env) => ({
    url: env.ROS_INFINITY_API_URL?.trim() || "https://api.rosinfinity.com/api/launcher/feed",
    headers: {},
  }),
  parse: parseInfinityFeed,
};
