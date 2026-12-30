import { useState } from "react";

/** Generated text that the user can overwrite, copy, or rebuild from the items. */
export function Output({ label, generated, draft, onDraft }: {
  label: string; generated: string; draft: string | undefined; onDraft: (v: string | undefined) => void;
}) {
  const [note, setNote] = useState("");
  const value = draft ?? generated;
  async function copy() {
    try { await navigator.clipboard.writeText(value); setNote("Copied"); }
    catch { setNote("Copy failed. Select the text and copy it."); }
    setTimeout(() => setNote(""), 2500);
  }
  return (
    <div className="p-4">
      <textarea aria-label={label} value={value} onChange={(e) => onDraft(e.target.value)} rows={22}
        className="w-full rounded border border-[#e8e4dc] p-3 font-serif leading-7" />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button onClick={copy} className="rounded bg-[#17232d] px-4 py-2 font-semibold text-white">Copy {label.toLowerCase()}</button>
        {draft !== undefined && (
          <button onClick={() => onDraft(undefined)} className="underline text-gray-600">Discard my edits and rebuild</button>
        )}
        <span role="status" className="text-sm">{note}</span>
      </div>
      {draft !== undefined && <p className="mt-2 text-sm text-gray-600">You edited this text, so changes to items no longer update it.</p>}
    </div>
  );
}
