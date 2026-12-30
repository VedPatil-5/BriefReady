// Deterministic checks run on the model's output. The model proposes; this file decides
// what is allowed to be called "confirmed".
import { CATEGORIES, type Category, type Item, type ModelItem } from "./types";

const VAGUE = ["modern", "simple", "quickly", "quick", "asap", "soon", "clean", "nice", "professional",
  "user-friendly", "responsive design soon", "fast", "cheap", "affordable", "etc", "some", "a few", "basic", "good-looking", "cool"];

const FILLER = new Set(["a", "an", "the", "and", "or", "it", "be", "is", "should", "must", "very", "look", "looking",
  "make", "build", "need", "we", "i", "to", "as", "possible", "website", "site", "app", "design"]);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Finds a quote in the text, ignoring case, spacing and curly/straight quote differences. */
export function findQuote(text: string, quote: string): [number, number] | null {
  const q = quote.trim().replace(/^["“]+|["”]+$/g, "");
  if (!q) return null;
  const pattern = q.split(/\s+/).map((w) =>
    escape(w).replace(/['’]/g, "['’]").replace(/["“”]/g, '["“”]')).join("\\s+");
  // Whole words only, so "app" cannot be "quoted" from "happy".
  const match = new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?![\\p{L}\\p{N}])`, "iu").exec(text);
  return match ? [match.index, match.index + match[0].length] : null;
}

export const vagueTermsIn = (text: string) => VAGUE.filter((t) => findQuote(text, t));

function onlyVague(quote: string) {
  if (!vagueTermsIn(quote).length) return false;
  const rest = quote.toLowerCase().match(/[\p{L}\p{N}-]+/gu)?.filter((w) => !VAGUE.includes(w) && !FILLER.has(w)) ?? [];
  return rest.length === 0;
}

const numbers = (s: string): string[] => s.match(/\d+/g) ?? [];

function check(item: ModelItem, sources: string[]): ModelItem {
  const found = sources.some((s) => findQuote(s, item.quote));
  if (item.status === "missing") return { ...item, quote: "" };
  if (!found) {
    return { ...item, status: "missing", quote: "", reason: "No matching wording was found in the request.",
      question: item.question || `Can you confirm the ${item.topic.toLowerCase()}?` };
  }
  if (item.status === "confirmed") {
    const inQuote = numbers(item.quote);
    const invented = numbers(item.text).some((n) => !inQuote.includes(n));
    if (invented || onlyVague(item.quote)) {
      return { ...item, status: "unclear",
        reason: invented ? "The summary contains a number that the quoted words do not." : "The wording is too vague to build from.",
        question: item.question || `What exactly do you mean by “${item.quote}”?` };
    }
  }
  return item;
}

const DEFAULTS: Record<Category, [string, string, 1 | 2 | 3]> = {
  deliverable: ["Deliverables", "What exactly should we hand over, including which pages or screens?", 1],
  feature: ["Features", "What must visitors be able to do on it?", 1],
  content: ["Content", "Who will provide the text, images and logo, and by when?", 2],
  constraint: ["Budget and constraints", "Is there a budget, platform or technology we need to work within?", 2],
  date: ["Deadline", "What date do you need this delivered by?", 1],
  responsibility: ["Sign-off", "Who approves the work, and what counts as done?", 2],
};

export function verify(raw: ModelItem[], sources: string[]): Item[] {
  const items = raw.map((i) => check(i, sources));

  // Vague words in the client's text must be raised even if the model skipped them.
  for (const source of sources.slice(0, 1)) {
    for (const term of vagueTermsIn(source)) {
      if (items.some((i) => i.status === "unclear" && findQuote(i.quote, term))) continue;
      const span = findQuote(source, term)!;
      const word = source.slice(...span);
      items.push({ category: "constraint", status: "unclear", topic: `Meaning of “${word}”`,
        text: `“${word}” is not defined.`, quote: word, reason: "Different people read this differently.",
        question: `What does “${word}” mean to you? An example or a measurable target would help.`, priority: 2 });
    }
  }

  // A category nobody mentioned is a missing decision, not something to skip.
  for (const category of CATEGORIES) {
    if (items.some((i) => i.category === category)) continue;
    const [topic, question, priority] = DEFAULTS[category];
    items.push({ category, status: "missing", topic, text: "Not stated in the request.", quote: "",
      reason: "", question, priority });
  }
  return items.map((i, n) => ({ ...i, id: `i${n}` }));
}

/** On a re-run, items the user edited win over newly extracted ones on the same topic. */
export function merge(previous: Item[], next: Item[]): Item[] {
  const key = (i: Item) => `${i.category}|${i.topic.trim().toLowerCase()}`;
  const kept = previous.filter((i) => i.edited);
  const taken = new Set(kept.map(key));
  return [...kept, ...next.filter((i) => !taken.has(key(i)))].map((i, n) => ({ ...i, id: `i${n}` }));
}
