import { readPeaks } from "@/lib/peaksDb.js";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await readPeaks(), {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=30" },
    });
  } catch (error) {
    console.warn(`[tracker] peaks unavailable: ${error.message}`);
    return Response.json({ games: {} }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
