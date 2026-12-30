import { assess } from "@/lib/feasibility";
import { AnalyzeError } from "@/lib/gemini";
import { AnalyzeBody, MAX_CHARS } from "@/lib/types";

export const maxDuration = 100;

export async function POST(req: Request) {
  const body = AnalyzeBody.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: `Paste a request of up to ${MAX_CHARS} characters.` }, { status: 400 });
  }
  try {
    return Response.json(await assess(body.data.sources));
  } catch (e) {
    const err = e instanceof AnalyzeError ? e : new AnalyzeError("Something went wrong. Try again.", 500);
    return Response.json({ error: err.message }, { status: err.status });
  }
}
