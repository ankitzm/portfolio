import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MotionProvider } from "@/components/layout/motion-provider";
import { ConsoleEgg } from "@/components/layout/console-egg";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { SpeedInsights } from "@vercel/speed-insights/next";

const mona = Mona_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mona",
});

export const metadata: Metadata = {
  title: "Ankit Singh — Software Developer & DevRel",
  description:
    "Software developer and DevRel building web3 products, SDKs and interfaces since 2021. Open to freelance and full-time work.",
};

export const viewport: Viewport = {
  themeColor: "#e4edf3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${mona.variable} antialiased`}
    >
      <body className="font-sans">
        <MotionProvider>
          <SmoothScroll />
          <ConsoleEgg />
          <Header />
          {children}
          <Footer />
        </MotionProvider>
        {/* Vercel serves these; in development they only log errors. */}
        {process.env.NODE_ENV === "production" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
