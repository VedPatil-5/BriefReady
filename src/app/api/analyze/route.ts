import { analyze, AnalyzeError } from "@/lib/gemini";
import { AnalyzeBody, MAX_CHARS } from "@/lib/types";
import { verify } from "@/lib/verify";
import { saveSession } from "@/lib/database";

export const maxDuration = 100;

export async function POST(req: Request) {
  const body = AnalyzeBody.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: `Paste a request of up to ${MAX_CHARS} characters.` }, { status: 400 });
  }
  try {
    const { title, items } = await analyze(body.data.sources);
    const analysis = { title, items: verify(items, body.data.sources) };
    const saved = await saveSession(body.data.sources, body.data.sessionId, { analysis });
    return Response.json({ ...analysis, ...saved });
  } catch (e) {
    const err = e instanceof AnalyzeError ? e : new AnalyzeError("Something went wrong. Try again.", 500);
    return Response.json({ error: err.message }, { status: err.status });
  }
}
