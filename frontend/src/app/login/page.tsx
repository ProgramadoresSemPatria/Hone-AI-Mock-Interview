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
      <main className="login-dark relative isolate min-h-dvh overflow-x-clip bg-[#080909] [color-scheme:dark] lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* Phones: a full-bleed looping clip that fades into near-black.
            Desktop: a rounded panel on the left. */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[72svh] lg:sticky lg:z-0 lg:h-dvh lg:p-4">
          <div className="relative size-full overflow-hidden lg:rounded-[2rem]">
            <LoginHero
              kind="video"
              className="absolute inset-0"
              mediaClassName="object-[50%_20%] lg:object-[50%_30%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/60 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent via-[#080909]/70 to-[#080909] lg:h-1/3 lg:via-transparent lg:to-black/40"
            />
          </div>
        </div>

        <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 lg:max-w-[520px] lg:px-12 lg:py-10">
          <header className="flex items-center justify-between gap-3">
            <Link
              href="/"
              aria-label={t.signIn.backToHome}
              className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white outline-none backdrop-blur-md transition-colors hover:bg-black/50 focus-visible:ring-2 focus-visible:ring-[#5fd4bd] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <ArrowLeft className="size-[18px]" aria-hidden="true" />
            </Link>
            <span className="instrument-serif text-[1.75rem] leading-none tracking-tight text-white">
              Hone
            </span>
            <SiteLocaleSwitcher className="!bg-white/85 backdrop-blur-md" />
          </header>

          {/* Pushes the copy and form to the bottom, over the clip's fade. */}
          <div className="min-h-[16svh] flex-1 lg:min-h-0" aria-hidden="true" />

          {/* Its own scrim, so the copy reads on near-black whatever the
              screen height: the clip fades out just above the heading. */}
          <div className="relative -mx-5 bg-[linear-gradient(to_bottom,rgba(8,9,9,0.55),#080909_7rem)] px-5 pt-1 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-40 before:bg-gradient-to-b before:from-transparent before:to-[#080909]/55 sm:-mx-6 sm:px-6 lg:mx-0 lg:bg-none lg:px-0 lg:before:hidden">
            <SignInForm />
          </div>

          <div className="hidden flex-1 lg:block" aria-hidden="true" />
        </div>
      </main>
    </div>
  );
}
