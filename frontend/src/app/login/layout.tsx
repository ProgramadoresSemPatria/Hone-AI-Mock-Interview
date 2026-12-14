import type { Viewport } from "next";

import { getSiteLocale } from "@/features/site-locale/get-site-locale";
import { SiteLocaleProvider } from "@/features/site-locale/site-locale-provider";

// The dark sign-in screen tints the browser bars to match.
export const viewport: Viewport = {
  themeColor: "#080909",
};

export default async function LoginLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Read on the server so PT visitors get Portuguese HTML (no EN flash).
  const locale = await getSiteLocale();

  return (
    <SiteLocaleProvider initialLocale={locale}>{children}</SiteLocaleProvider>
  );
}
