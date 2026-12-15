import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Analytics } from "@/components/Analytics";
import { Shell } from "@/components/Shell";
import { site } from "@/data/config";
import { jsonLd, meta } from "@/lib/seo";

export const metadata: Metadata = {
  ...meta(site.tagline, site.description, "/"),
  metadataBase: new URL(site.url),
  title: { default: `GRADLY | ${site.tagline}`, template: "%s | GRADLY" },
  icons: { icon: `${site.url}/icon.png`, apple: `${site.url}/apple-icon.png` },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#101a30" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body><Shell>{children}</Shell><Analytics />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@type": "Organization", name: site.name, url: site.url, logo: `${site.url}/icon.png`, slogan: site.tagline, sameAs: [site.instagram.url], contactPoint: { "@type": "ContactPoint", telephone: `+${site.whatsapp.international}`, contactType: "customer service", areaServed: "EG" } })} /></body></html>
  );
}
