import { parseOnlineCount } from "./validate.js";

export const legacy = {
  id: "legacy",
  getConfig: (env = process.env) => ({
    url: env.ROS_LEGACY_API_URL?.trim() || "https://api.roslegacy.net/v2/ros/online-count",
    headers: {},
  }),
  parse: parseOnlineCount,
};
