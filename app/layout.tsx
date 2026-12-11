import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import GlobalProvider from "@/components/layout/GlovalProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Kayhan Audio Wholesale",
    template: "%s | Kayhan Audio Wholesale",
  },
  description:
    "Kayhan Audio wholesale portal: trade pricing, ordering and order tracking for car audio, head units, amplifiers and accessories.",
  robots: { index: false, follow: false }, // private trade portal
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
        {/* <Toaster position="top-right" reverseOrder={false} /> */}
        <Toaster
          position="top-center"
          reverseOrder={false}
          toastOptions={{
            style: {
              fontSize: "18px",
              padding: "16px 24px",
              borderRadius: "12px",
              minWidth: "350px",
            },
            success: {
              style: {
                background: "#22c55e",
                color: "#fff",
              },
            },
            error: {
              style: {
                background: "#ef4444",
                color: "#fff",
              },
            },
          }}
        />
        <GlobalProvider>{children}</GlobalProvider>
      </body>
    </html>
  );
}
