import { assess } from "@/lib/feasibility";
import { AnalyzeError } from "@/lib/gemini";
import { AnalyzeBody, MAX_CHARS } from "@/lib/types";
import { saveSession } from "@/lib/database";

export const maxDuration = 100;

export async function POST(req: Request) {
  const body = AnalyzeBody.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: `Paste a request of up to ${MAX_CHARS} characters.` }, { status: 400 });
  }
  try {
    const saved = await saveSession(body.data.sources, body.data.sessionId);
    const report = await assess(body.data.sources);
    const updated = await saveSession(body.data.sources, saved.sessionId, {
      feasibility: report,
      feasibilitySourceCount: body.data.sources.length,
    });
    return Response.json({ ...report, ...updated });
  } catch (e) {
    const err = e instanceof AnalyzeError ? e : new AnalyzeError("Something went wrong. Try again.", 500);
    return Response.json({ error: err.message }, { status: err.status });
  }
}
