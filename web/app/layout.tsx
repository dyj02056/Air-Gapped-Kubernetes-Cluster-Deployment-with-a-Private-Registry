import './globals.css';
import Header from '@/components/Header';
export const metadata = { title: 'Air-Gapped K8s 구축 · 장애 10종 플레이북', description: '폐쇄망 쿠버네티스 구축 가이드와 장애 진단 교육 자료' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ko"><body><Header /><main className="mx-auto max-w-6xl px-4 py-8">{children}</main></body></html>);
}
