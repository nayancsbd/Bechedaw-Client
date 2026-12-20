import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AssistantLauncher } from "@/components/ai/AssistantLauncher";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MotionProvider } from "@/components/shared/MotionProvider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com — Community Marketplace for Pre-Owned Goods",
    template: "%s | Bechedaw.com",
  },
  description:
    "Buy and sell verified pre-owned electronics, furniture, vehicles, books, and more across Bangladesh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased">
        <MotionProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          <AssistantLauncher />
          <Toaster position="top-right" richColors closeButton />
        </MotionProvider>
      </body>
    </html>
  );
}
