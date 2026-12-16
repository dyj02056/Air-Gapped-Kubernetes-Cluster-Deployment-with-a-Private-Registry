import Link from 'next/link';
import { NAV } from '@/lib/nav';
export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-card/90 backdrop-blur">
      <nav aria-label="주 메뉴" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-3">
        <Link href="/" className="font-bold text-brand">⎈ AirGap K8s</Link>
        {NAV.map((n) => (<Link key={n.href} href={n.href} className="text-sm text-mute hover:text-ink">{n.label}</Link>))}
      </nav>
    </header>
  );
}
