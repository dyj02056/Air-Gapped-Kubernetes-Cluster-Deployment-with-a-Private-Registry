export default function Code({ children, label }: { children: string; label?: string }) {
  return (
    <figure className="my-2">
      {label && <figcaption className="text-xs text-mute">{label}</figcaption>}
      <pre className="rounded-lg bg-code p-3 text-[13px] leading-relaxed text-slate-100"><code>{children}</code></pre>
    </figure>
  );
}
