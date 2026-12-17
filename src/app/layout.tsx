import type { Metadata, Viewport } from "next";
import { clientEnv } from "@/lib/env";
import { Inter, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { ThemeModeProvider } from "@/providers/theme-mode-provider";
import { ThemeColorProvider } from "@/providers/theme-color-provider";
import { CleanExtensionAttributes } from "@/components/feedback/clean-extension-attributes";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.NEXT_PUBLIC_APP_URL),
  title: {
    default: `${clientEnv.NEXT_PUBLIC_APP_NAME} Dashboard`,
    template: `%s · ${clientEnv.NEXT_PUBLIC_APP_NAME}`,
  },
  description: "Next.js App Router Enterprise Template",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0e" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      data-color-preset="emerald"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const removeBis = function() {
                    const nodes = document.querySelectorAll('[bis_skin_checked], [bis_register]');
                    for (let i = 0; i < nodes.length; i++) {
                      nodes[i].removeAttribute('bis_skin_checked');
                      nodes[i].removeAttribute('bis_register');
                    }
                  };
                  if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', removeBis);
                  } else {
                    removeBis();
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-background font-sans text-foreground antialiased"
      >
        <CleanExtensionAttributes />
        <ThemeModeProvider>
          <ThemeColorProvider>
            {children}
            <Toaster position="top-right" richColors closeButton />
          </ThemeColorProvider>
        </ThemeModeProvider>
      </body>
    </html>
  );
}
