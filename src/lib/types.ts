import { z } from "zod";

export const CATEGORIES = ["deliverable", "feature", "content", "constraint", "date", "responsibility"] as const;
export const STATUSES = ["confirmed", "unclear", "missing"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Status = (typeof STATUSES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  deliverable: "Deliverables",
  feature: "Features",
  content: "Content",
  constraint: "Constraints",
  date: "Dates",
  responsibility: "Responsibilities",
};

export const ModelItem = z.object({
  category: z.enum(CATEGORIES),
  status: z.enum(STATUSES),
  topic: z.string(),
  text: z.string(),
  quote: z.string().default(""),
  reason: z.string().default(""),
  question: z.string().default(""),
  priority: z.number().int().min(1).max(3).catch(2),
});
export const ModelOutput = z.object({ title: z.string(), items: z.array(ModelItem).max(60) });
export type ModelItem = z.infer<typeof ModelItem>;

export type Item = ModelItem & { id: string; edited?: boolean };
export type Analysis = { title: string; items: Item[] };

export const MAX_CHARS = 8000;
export const AnalyzeBody = z.object({
  sources: z.array(z.string().trim().min(1).max(MAX_CHARS)).min(1).max(8),
  sessionId: z.string().uuid().optional(),
});
