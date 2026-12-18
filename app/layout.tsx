import NotificationToasts from "@/components/NotificationToasts";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const paperMono = localFont({
  src: [
    {
      path: "../public/fonts/PaperMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/PaperMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/PaperMono-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/PaperMono-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-paper",
  display: "swap",
});

// Canonical site domain
const CANONICAL_URL = "https://bitz.is-a.dev";

// Portrait is hosted on the free Vercel Blob CDN instead of the git repo
// (https://vercel.com/docs/vercel-blob). Keep in sync with AboutHalftoneImage.
const PORTRAIT_URL = "https://ipfhkjeedqyo2rxr.public.blob.vercel-storage.com/me.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_URL),
  title: {
    default: "Dev Borah | bitzzdev",
    template: "%s | Dev Borah",
  },
  description:
    "Official developer portfolio and open-source directory for Dev Borah (legal name Bitupan Borah, bitzzdev): software developer and open-source creator from Lakhimpur, Assam, India. Creator of DEVos, quickShelf, devSubstrate, devLauncher, bitzdots, and oha.",
  authors: [{ name: "Dev Borah", url: CANONICAL_URL }],
  creator: "Dev Borah",
  publisher: "Dev Borah",
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: CANONICAL_URL,
    siteName: "Bitz: Dev Borah",
    title: "Dev Borah | bitzzdev",
    description:
      "Official website and portfolio of Dev Borah (Bitupan Borah, @bitzzdev): software developer and open-source creator based in Assam, India.",
    firstName: "Dev",
    lastName: "Borah",
    username: "bitzzdev",
    gender: "male",
    images: [
      {
        url: PORTRAIT_URL,
        width: 1215,
        height: 1295,
        alt: "Dev Borah (Bitupan Borah), Software Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@bitzzdev",
    creator: "@bitzzdev",
    title: "Dev Borah | bitzzdev",
    description:
      "Official portfolio of Dev Borah (Bitupan Borah, @bitzzdev): software developer in Assam, India.",
    images: [PORTRAIT_URL],
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  verification: {
    google: "google8c5cc6188709f829",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={paperMono.variable}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var r=document.documentElement,s=null;try{s=localStorage.getItem("theme")}catch(e){}var t=s==="light"||s==="dark"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");r.dataset.theme=t;})();`,
          }}
        />
      </head>
      <body>
        <NotificationToasts>{children}</NotificationToasts>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
