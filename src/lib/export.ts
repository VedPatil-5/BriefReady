import { CATEGORIES, CATEGORY_LABELS, type Analysis, type Item } from "./types";

const open = (items: Item[]) => items.filter((i) => i.status !== "confirmed");

export function toBrief({ title, items }: Analysis) {
  const sections = CATEGORIES.map((c) => {
    const inCat = items.filter((i) => i.category === c);
    const lines = [
      ...inCat.filter((i) => i.status === "confirmed").map((i) => `- ${i.text}`),
      // Only the topic is shown, so unresolved guesses never read as facts.
      ...open(inCat).map((i) => `- ${i.topic}: To be confirmed`),
    ];
    return `## ${CATEGORY_LABELS[c]}\n${lines.join("\n") || "- To be confirmed"}`;
  });
  return `# ${title}\n\n${sections.join("\n\n")}\n`;
}

export function toChecklist({ items }: Analysis) {
  const done = items.filter((i) => i.status === "confirmed" && (i.category === "deliverable" || i.category === "feature"));
  return done.length
    ? done.map((i) => `[ ] ${i.text}`).join("\n")
    : "No deliverables are confirmed yet. Send the client questions first.";
}

export function toQuestions({ items }: Analysis, limit = 7) {
  const list = open(items)
    .filter((i) => i.question.trim())
    .sort((a, b) => a.priority - b.priority || (a.status === "missing" ? -1 : 1))
    .slice(0, limit)
    .map((i, n) => `${n + 1}. ${i.question}`);
  return list.length
    ? `Before we start, could you help with these?\n\n${list.join("\n")}`
    : "Nothing is left to ask.";
}
