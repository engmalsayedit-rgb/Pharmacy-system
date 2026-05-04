import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { ToastProvider } from "@/components/Toast";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  title: "Pharmacy ERP | Premium Healthcare Management",
  description: "Modern, high-performance ERP system for pharmacies.",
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
                <Sidebar />
                <main className="flex-1 ltr:ml-64 rtl:mr-64 min-h-screen bg-background/50">
                  <div className="max-w-[1600px] mx-auto">
                    {children}
                  </div>
                </main>
              </ToastProvider>
            </div>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
