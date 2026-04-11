import type { Metadata } from "next";
import { DM_Mono, DM_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DoItTimer",
  description: "A focused timer workspace for deep work and routines.",
};

const hydrationAttributeSanitizer = `(() => {
  const scrub = () => {
    document.querySelectorAll('[bis_skin_checked]').forEach((node) => {
      node.removeAttribute('bis_skin_checked');
    });
  };

  scrub();

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== 'attributes') continue;
      if (mutation.attributeName !== 'bis_skin_checked') continue;
      mutation.target?.removeAttribute?.('bis_skin_checked');
    }
  });

  observer.observe(document.documentElement, {
    subtree: true,
    attributes: true,
    attributeFilter: ['bis_skin_checked'],
  });

  window.addEventListener('load', () => {
    setTimeout(() => observer.disconnect(), 1500);
  }, { once: true });
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${dmMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-background text-text-primary font-sans"
      >
        <Script
          id="hydrate-attr-sanitizer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: hydrationAttributeSanitizer }}
        />
        {children}
      </body>
    </html>
  );
}
