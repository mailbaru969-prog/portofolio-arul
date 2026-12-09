import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  // GANTI: Judul, deskripsi, dan ikon website portofolio Anda
  title: "Syahrul Mubarok | Portofolio",
  description:
    "Portofolio Syahrul Mubarok — Mahasiswa Sistem Informasi Institut Widya Pratama.",
  icons: {
    icon: "/Photo.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#050510",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="antialiased">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if('scrollRestoration' in history){history.scrollRestoration='manual';}if(location.hash){history.replaceState(null,'',location.pathname+location.search);}window.scrollTo(0,0);}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#030712] text-white selection:bg-[#2c67ed] selection:text-white">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
