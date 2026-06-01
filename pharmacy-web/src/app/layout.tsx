import type { Metadata } from "next";
import "./globals.css";
import LayoutWrapper from "@/components/LayoutWrapper";
import { ToastProvider } from "@/components/Toast";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SyncProvider } from "@/components/SyncProvider";

export const viewport = {
  themeColor: "#10b981",
};

export const metadata: Metadata = {
  title: "Pharmacy ERP | Premium Healthcare Management",
  description: "Modern, high-performance ERP system for pharmacies.",
  manifest: "/manifest.json",
  other: {
    "google": "notranslate",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning translate="no">
      <body
        className="font-sans antialiased bg-background text-foreground overflow-x-hidden"
        suppressHydrationWarning
      >


        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          storageKey="theme"
        >
          <LanguageProvider>
            <div className="flex min-h-screen">
              <ToastProvider>
                <SyncProvider>
                  <LayoutWrapper>
                    {children}
                  </LayoutWrapper>
                </SyncProvider>
              </ToastProvider>
            </div>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
