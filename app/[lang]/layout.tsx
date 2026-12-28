import { i18nProvider } from "fumadocs-ui/i18n";
import { Anybody, Atkinson_Hyperlegible_Next } from "next/font/google";
import Script from "next/script";
import { ConsentBanner } from "@/components/consent";
import { Provider } from "@/components/provider";
import {
  consentDefaultsScript,
  googleTagScript,
  openaiPixelScript,
} from "@/lib/consent";
import { i18n } from "@/lib/i18n";
import { translations } from "@/lib/layout.shared";
import { siteUrl } from "@/lib/shared";
import "../global.css";

const anybody = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-anybody",
});
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
});
const ahrefsKey = process.env.NEXT_PUBLIC_AHREFS_KEY;
const googleTagId = process.env.NEXT_PUBLIC_GTAG_ID;
const openaiPixelId = process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID;

export const metadata = { metadataBase: new URL(siteUrl) };

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}

export default async function Layout({
  params,
  children,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  return (
    <html
      lang={lang}
      className={`${anybody.variable} ${atkinson.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: fixed consent defaults */}
        <script dangerouslySetInnerHTML={{ __html: consentDefaultsScript }} />
        {googleTagId && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleTagId)}`}
            />
            <script
              // biome-ignore lint/security/noDangerouslySetInnerHtml: fixed Google tag loader
              dangerouslySetInnerHTML={{
                __html: googleTagScript(googleTagId),
              }}
            />
          </>
        )}
        {openaiPixelId && (
          <script
            // biome-ignore lint/security/noDangerouslySetInnerHtml: fixed pixel loader
            dangerouslySetInnerHTML={{
              __html: openaiPixelScript(openaiPixelId),
            }}
          />
        )}
      </head>
      <body className="flex flex-col min-h-screen">
        {ahrefsKey && (
          <Script
            src="https://analytics.ahrefs.com/analytics.js"
            data-key={ahrefsKey}
            data-cfasync="false"
            strategy="afterInteractive"
          />
        )}
        <Provider i18n={i18nProvider(translations, lang)}>
          {children}
          <ConsentBanner />
        </Provider>
      </body>
    </html>
  );
}
