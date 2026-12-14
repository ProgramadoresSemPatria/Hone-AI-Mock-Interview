"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import SignInForm from "@/components/auth/sign-in-form";
import { LoginHero } from "@/features/auth/login-hero";
import { useAuth } from "@/features/auth/session-provider";
import { useSiteLocale } from "@/features/site-locale/site-locale-provider";
import { SiteLocaleSwitcher } from "@/features/site-locale/site-locale-switcher";

export default function LoginPage() {
  const { isAuthenticated, isReady } = useAuth();
  const { t } = useSiteLocale();
  const router = useRouter();

  useEffect(() => {
    if (isReady && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isReady, isAuthenticated, router]);

  return (
    <div className="app-canvas">
      <main className="relative isolate min-h-dvh overflow-x-clip bg-[linear-gradient(170deg,#dce9e3_0%,#eef0ea_38%,#f5f1ec_68%,#ece4db_100%)] lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* Phones: a full-bleed looping clip that fades into the page's
            mint-to-sand gradient. Its height stops where the clip turns dark
            (the laptop in the foreground), so the fade stays light.
            Desktop: a rounded panel on the left that fades out at the
            bottom. */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[min(62svh,104vw)] [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] lg:sticky lg:[mask-image:linear-gradient(to_bottom,#000_55%,transparent_86%)] lg:z-0 lg:h-dvh lg:p-4">
          <div className="relative size-full overflow-hidden lg:rounded-[2rem]">
            <LoginHero
              kind="video"
              className="absolute inset-0"
              mediaClassName="object-[50%_0%] lg:object-[50%_0%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#e4efe9]/60 to-transparent lg:hidden"
            />
          </div>
        </div>

        <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 lg:max-w-[520px] lg:px-12 lg:py-10">
          <header className="flex items-center justify-between gap-3">
            <Link
              href="/"
              aria-label={t.signIn.backToHome}
              className="inline-flex size-10 items-center justify-center rounded-full border border-white bg-white/70 text-text-strong shadow-[0_6px_20px_-10px_rgba(23,19,17,0.35)] outline-none backdrop-blur-md transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <ArrowLeft className="size-[18px]" aria-hidden="true" />
            </Link>
            <span className="instrument-serif text-[1.75rem] leading-none tracking-tight text-text-strong">
              Hone
            </span>
            <SiteLocaleSwitcher className="!bg-white/75 backdrop-blur-md" />
          </header>

          {/* Pushes the copy and form to the bottom, over the clip's fade. */}
          <div className="min-h-[16svh] flex-1 lg:min-h-0" aria-hidden="true" />

          {/* Its own scrim, so the copy reads on the light page whatever the
              screen height: the clip fades out just above the heading. */}
          <div className="relative -mx-5 bg-[linear-gradient(to_bottom,rgba(243,240,234,0.85),rgba(243,240,234,0.85)_5.5rem,rgba(243,240,234,0)_11rem)] px-5 pt-1 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-36 before:bg-gradient-to-b before:from-transparent before:to-[#f3f0ea]/85 sm:-mx-6 sm:px-6 lg:mx-0 lg:bg-none lg:px-0 lg:before:hidden">
            <SignInForm />
          </div>

          <div className="hidden flex-1 lg:block" aria-hidden="true" />
        </div>
      </main>
    </div>
  );
}
