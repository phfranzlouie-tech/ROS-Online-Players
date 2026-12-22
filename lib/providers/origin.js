import { parseOnlineCount } from "./validate.js";

// ROS Origin has no verified endpoint yet, so there is deliberately no default URL.
export const origin = {
  id: "origin",
  getConfig: (env = process.env) => {
    const url = env.ROS_ORIGIN_API_URL?.trim();
    if (!url) return null;
    const key = env.ROS_ORIGIN_API_KEY?.trim();
    return { url, headers: key ? { Authorization: `Bearer ${key}` } : {} };
  },
  // If the real API uses different field names, map them here, e.g.
  // parse: (body) => parseOnlineCount({
  //   success: body.ok, total_online: body.players, captured_at: body.time,
  // }),
  parse: parseOnlineCount,
};
