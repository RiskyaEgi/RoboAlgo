import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'RoboAlgo: Game Edukasi Computational Thinking (Aspek Algoritma) - SD Kelas 5',
  description:
    'Game edukasi interaktif berbasis web untuk melatih kemampuan berpikir komputasional (Computational Thinking) pada aspek perancangan algoritma untuk siswa SD kelas 5. Skripsi Universitas Muhammadiyah Surakarta.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-100 text-slate-800">{children}</body>
    </html>
  );
}
