const numberFormat = new Intl.NumberFormat("en-US");
export const formatCount = (n) => numberFormat.format(n);

/** Shows every timestamp in UTC+08:00 so both games compare directly. */
export function formatTimestamp(iso) {
  const d = new Date(Date.parse(iso) + 8 * 3_600_000);
  const month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[d.getUTCMonth()];
  const time = d.toISOString().slice(11, 19);
  return `${month} ${d.getUTCDate()}, ${d.getUTCFullYear()} · ${time} (UTC+08:00)`;
}
