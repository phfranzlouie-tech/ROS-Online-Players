export const dynamic = "force-dynamic";

const DEFAULT_URL =
  "https://raw.githubusercontent.com/phfranzlouie-tech/ROS-Online-Players/data/peaks.json";

export async function GET() {
  try {
    const res = await fetch(process.env.PEAKS_URL || DEFAULT_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const store = await res.json();
    if (!store?.games || typeof store.games !== "object") throw new Error("bad shape");
    return Response.json(store, {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=60" },
    });
  } catch (error) {
    console.warn(`[tracker] peaks unavailable: ${error.message}`);
    return Response.json({ games: {} }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
