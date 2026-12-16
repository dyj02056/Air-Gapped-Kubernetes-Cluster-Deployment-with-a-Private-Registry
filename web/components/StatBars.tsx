type Item = { label: string; value: number; color: string };
export default function StatBars({ title, items }: { title: string; items: Item[] }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <figure className="rounded-xl border border-line bg-card p-4">
      <figcaption className="mb-3 font-bold">{title}</figcaption>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.label} className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0 truncate text-mute">{i.label}</span>
            <span className="h-4 flex-1 rounded bg-line/60"><span className="block h-4 rounded" style={{ width: `${(i.value / max) * 100}%`, background: i.color }} /></span>
            <span className="w-6 text-right font-semibold">{i.value}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
