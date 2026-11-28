import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { getSiteSettings, getSocialLinks } from "@/lib/content";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Eight Beat Measure · RIT A Cappella",
  description:
    "Eight Beat Measure is Rochester Institute of Technology's premier TTBB a cappella group. Stream our music, meet the voices, and book us for your next event.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [socials, settings] = await Promise.all([
    getSocialLinks(),
    getSiteSettings(),
  ]);
  const footerSocials = socials.filter((s) => s.showInFooter);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <SiteChrome
          footer={
            <Footer
              socialLinks={footerSocials}
              donation={
                settings.donationEnabled && settings.donationUrl
                  ? {
                      label: settings.donationLabel || "Donate",
                      url: settings.donationUrl,
                    }
                  : undefined
              }
            />
          }
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
