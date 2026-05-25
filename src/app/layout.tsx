import type { Metadata } from "next";
import { DM_Sans, DM_Mono } from "next/font/google";
import "./globals.css";
import { AuthSessionProvider } from "@/components/auth/SessionProvider";
import { CookieBanner } from "@/components/marketing/CookieBanner";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const mono = DM_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Elearning",
    template: "%s · Elearning",
  },
  description:
    "Elearning — structured paths in C, C++, Python, and embedded systems with practice and progress tracking.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/icon.png", sizes: "512x512", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <AuthSessionProvider>
          <ThemeProvider>
            {children}
            <CookieBanner />
          </ThemeProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
