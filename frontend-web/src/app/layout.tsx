import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { QueryProvider } from "@/providers/query-provider";
import { SessionProvider } from "@/providers/session-provider";
import { SocketProvider } from "@/providers/socket-provider";
import { PushNotificationProvider } from "@/providers/push-notification-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BroShaLege",
  description: "Brother Share Knowledge - Institutional Social Network",
};

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryProvider>
          <SessionProvider>
            <SocketProvider>
              <PushNotificationProvider>
                {children}
                <Toaster richColors position="top-right" />
              </PushNotificationProvider>
            </SocketProvider>
          </SessionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
