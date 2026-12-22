import { fetchGame } from "@/lib/fetchGame.js";
import { savePeak } from "@/lib/peaksDb.js";
import { providers } from "@/lib/providers/index.js";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const NO_STORE = "no-store";
const SHORT_CDN = "public, max-age=0, s-maxage=10, stale-while-revalidate=5";

export async function GET(_request, { params }) {
  const { game } = await params;
  if (!Object.hasOwn(providers, game)) {
    return Response.json(
      { status: "error", code: "unknown_game" },
      { status: 404, headers: { "Cache-Control": NO_STORE } },
    );
  }

  const result = await fetchGame(providers[game]);
  // Save before answering, so any count a visitor sees is already recorded.
  if (result.status === "ok") await savePeak(game, result);
  const status = result.status !== "error" ? 200 : result.code === "timeout" ? 504 : 502;
  return Response.json(result, {
    status,
    headers: { "Cache-Control": result.status === "ok" ? SHORT_CDN : NO_STORE },
  });
}
