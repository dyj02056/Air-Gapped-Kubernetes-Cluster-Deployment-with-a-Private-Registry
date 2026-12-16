import './globals.css';
export const metadata = { title: 'Air-Gapped K8s 구축 · 장애 플레이북' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ko"><body>{children}</body></html>);
}
