import { parseOnlineCount, UpstreamError } from "./validate.js";

// Response shape: { games: { "ros-origin": { online, updatedAt } } }
export function parseOriginStats(body) {
  const game = body?.games?.["ros-origin"];
  if (!game) {
    throw new UpstreamError("invalid_response", "games.ros-origin is missing");
  }
  return parseOnlineCount({
    success: true,
    total_online: game.online,
    captured_at: game.updatedAt,
  });
}

export const origin = {
  id: "origin",
  getConfig: (env = process.env) => {
    const key = env.ROS_ORIGIN_API_KEY?.trim();
    return {
      url: env.ROS_ORIGIN_API_URL?.trim() || "https://api.prod-obsidiangames.dev/v1/stats",
      headers: key ? { Authorization: `Bearer ${key}` } : {},
    };
  },
  parse: parseOriginStats,
};
