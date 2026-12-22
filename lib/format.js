const numberFormat = new Intl.NumberFormat("en-US");
export const formatCount = (n) => numberFormat.format(n);

/** Shows the wall-clock time and offset exactly as the API sent them. */
export function formatTimestamp(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2}:\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})$/.exec(iso);
  if (!m) return iso;
  const [, y, mo, d, time, offset] = m;
  const month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[Number(mo) - 1];
  const zone = offset === "Z" ? "UTC" : `UTC${offset}`;
  return `${month} ${Number(d)}, ${y} · ${time} (${zone})`;
}
