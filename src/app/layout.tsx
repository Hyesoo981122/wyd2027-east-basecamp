import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '2027 WYD 동부지역 디지털 베이스캠프',
  openGraph: {
    title: '2027 WYD 동부지역 디지털 베이스캠프',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased bg-[#F8F5EE] text-slate-800 overflow-hidden select-none">
        {children}
      </body>
    </html>
  );
}
