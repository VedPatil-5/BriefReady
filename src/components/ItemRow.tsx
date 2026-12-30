import { CATEGORIES, CATEGORY_LABELS, STATUSES, type Category, type Item, type Status } from "@/lib/types";

const TONE: Record<Status, string> = { confirmed: "bg-emerald-100", unclear: "bg-amber-200", missing: "bg-red-100" };

export function ItemRow({ item, active, onFocus, onChange, onDelete }: {
  item: Item; active: boolean; onFocus: () => void;
  onChange: (patch: Partial<Item>) => void; onDelete: () => void;
}) {
  return (
    <li id={item.id} onFocus={onFocus} className={`border-b border-[#e8e4dc] py-4 px-3 ${active ? "bg-red-50" : ""}`}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <select aria-label="Status" value={item.status} onChange={(e) => onChange({ status: e.target.value as Status })}
          className={`rounded px-2 py-0.5 font-semibold capitalize ${TONE[item.status]}`}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select aria-label="Category" value={item.category} onChange={(e) => onChange({ category: e.target.value as Category })}
          className="text-gray-600 bg-transparent">
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
        </select>
        <input aria-label="Topic" value={item.topic} onChange={(e) => onChange({ topic: e.target.value })}
          className="min-w-0 flex-1 bg-transparent font-semibold" />
        {item.edited && <span className="text-[#17232d]">Edited by you</span>}
        <button onClick={onDelete} className="text-gray-600 underline">Delete</button>
      </div>
      <textarea aria-label="Detail" value={item.text} rows={2} onChange={(e) => onChange({ text: e.target.value })}
        className="mt-2 w-full resize-y rounded border border-transparent hover:border-[#e8e4dc] bg-transparent p-1" />
      {item.quote && <p className="font-serif italic text-gray-600">“{item.quote}”</p>}
      {item.status !== "confirmed" && (
        <>
          {item.reason && <p className="text-sm text-gray-600 mt-1">{item.reason}</p>}
          <label className="mt-2 block text-sm">
            Question for the client
            <input value={item.question} onChange={(e) => onChange({ question: e.target.value })}
              className="mt-1 w-full rounded border border-[#e8e4dc] bg-white px-2 py-1" />
          </label>
        </>
      )}
    </li>
  );
}
