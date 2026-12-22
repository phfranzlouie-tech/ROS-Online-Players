// Called every minute by a scheduler so peaks are saved with no visitors.
import { fetchGame } from "@/lib/fetchGame.js";
import { importOldPeaks, savePeak } from "@/lib/peaksDb.js";
import { providers } from "@/lib/providers/index.js";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET() {
  try {
    await importOldPeaks();
  } catch (error) {
    console.warn(`[tracker] old peaks not imported: ${error.message}`);
  }
  const report = {};
  for (const [id, provider] of Object.entries(providers)) {
    const result = await fetchGame(provider);
    report[id] = result.status === "ok"
      ? { count: result.count, saved: await savePeak(id, result) }
      : { saved: false, problem: result.code ?? result.status };
  }
  const ok = Object.values(report).some((r) => r.saved);
  return Response.json(report, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
