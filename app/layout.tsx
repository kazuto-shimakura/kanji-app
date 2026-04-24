import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "かんじけんてい8きゅう れんしゅう",
  description: "しょうがく2ねんせい むけ かんじけんてい8きゅう れんしゅうアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
