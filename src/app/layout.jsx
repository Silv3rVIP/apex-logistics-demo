import "./globals.css";
import { Suspense } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "./providers";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090d16" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata = {
  title: "APEX-LOGISTIKA | Enterprise Logistics & Financial KPI Platform (Demo)",
  description:
    "Interaktivni portfolio demo enterprise logističke i BI platforme (Apex Retail d.o.o. — 100% sintetički podaci). Autor: Silvio Suljić.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "APEX-LOGISTIKA",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="bs" className={`light ${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('logistika_theme');if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.classList.remove('light');document.documentElement.style.colorScheme='dark';}else{document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');document.documentElement.style.colorScheme='light';}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased selection:bg-cyan-500 selection:text-white bg-background text-foreground">
        <Suspense fallback={null}>
          <Providers>
            <AppShell>
              <Suspense fallback={null}>{children}</Suspense>
            </AppShell>
          </Providers>
        </Suspense>
      </body>
    </html>
  );
}
