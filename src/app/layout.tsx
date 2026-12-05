import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700", "800"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "KopiSpeak — From Café-Speak to Kopitiam Confidence in 60 Seconds",
  description:
    "Decode Singapore kopitiam orders, snap drink signboards, and practice speaking live with Kopi Uncle powered by Gemini Audio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-[family-name:var(--font-sans)] antialiased selection:bg-[#00C875]/35 selection:text-white">
        {/* Real Optical Liquid Glass SVG Refraction Lens Filters (warps background pixels cleanly) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed h-0 w-0 overflow-hidden"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Panel & Pill Curved Edge Refraction Lens */}
            <filter
              id="liquid-glass-refract"
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                result="lensMap"
                preserveAspectRatio="none"
                href={`data:image/svg+xml,${encodeURIComponent(
                  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>
                    <defs>
                      <linearGradient id='gx' x1='0%' y1='0%' x2='100%' y2='0%'>
                        <stop offset='0%' stop-color='rgb(255,128,128)'/>
                        <stop offset='14%' stop-color='rgb(128,128,128)'/>
                        <stop offset='86%' stop-color='rgb(128,128,128)'/>
                        <stop offset='100%' stop-color='rgb(0,128,128)'/>
                      </linearGradient>
                      <linearGradient id='gy' x1='0%' y1='0%' x2='0%' y2='100%'>
                        <stop offset='0%' stop-color='rgb(128,255,128)'/>
                        <stop offset='16%' stop-color='rgb(128,128,128)'/>
                        <stop offset='84%' stop-color='rgb(128,128,128)'/>
                        <stop offset='100%' stop-color='rgb(128,0,128)'/>
                      </linearGradient>
                    </defs>
                    <rect width='100' height='100' fill='url(#gx)'/>
                    <rect width='100' height='100' fill='url(#gy)' style='mix-blend-mode:overlay'/>
                  </svg>`
                )}`}
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lensMap"
                scale="22"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>

            {/* High-Curvature Liquid Droplet Lens for Sliders & Sliding Tabs */}
            <filter
              id="liquid-slider-refract"
              x="-15%"
              y="-15%"
              width="130%"
              height="130%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                result="dropletMap"
                preserveAspectRatio="none"
                href={`data:image/svg+xml,${encodeURIComponent(
                  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>
                    <defs>
                      <radialGradient id='rg' cx='50%' cy='50%' r='50%'>
                        <stop offset='0%' stop-color='rgb(128,128,128)'/>
                        <stop offset='55%' stop-color='rgb(148,148,128)'/>
                        <stop offset='82%' stop-color='rgb(230,210,128)'/>
                        <stop offset='100%' stop-color='rgb(20,30,128)'/>
                      </radialGradient>
                    </defs>
                    <rect width='100' height='100' fill='url(#rg)'/>
                  </svg>`
                )}`}
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dropletMap"
                scale="32"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
        {children}
      </body>
    </html>
  );
}
