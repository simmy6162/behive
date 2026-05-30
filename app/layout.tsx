import type { Metadata } from "next";
import "./globals.css";
import { AccessibilityProvider } from "@/features/navigation/AccessibilityContext";
import Navbar from "@/features/navigation/Navbar";
import Footer from "@/features/navigation/Footer";
import FloatingBee from "@/features/assistant/FloatingBee";

export const metadata: Metadata = {
  title: "BEE-IT HIVE | Gandaki University",
  description: "Official portal of the IT Student Association at Gandaki University, BIT program.",
  icons: {
    icon: "/logo/logo_beehive.png",
    apple: "/logo/logo_beehive.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col font-sans antialiased text-foreground bg-background">
        <AccessibilityProvider>
          <Navbar />
          <main className="flex-1 flex flex-col w-full pt-16">
            {children}
          </main>
          <Footer />
          <FloatingBee />
        </AccessibilityProvider>
      </body>
    </html>
  );
}


