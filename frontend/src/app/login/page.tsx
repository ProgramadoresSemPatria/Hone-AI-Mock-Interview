"use client";

import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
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
  const chip = t.signIn.previewChip;
  const router = useRouter();

  useEffect(() => {
    if (isReady && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isReady, isAuthenticated, router]);

  return (
    <div className="app-canvas">
      <main className="relative isolate min-h-dvh overflow-x-clip bg-[linear-gradient(170deg,#dce9e3_0%,#eef0ea_38%,#f5f1ec_68%,#ece4db_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-[#9ae8d6]/35 blur-3xl"
        />

        {/* Phones: header, card, form stacked (form at the bottom).
            Desktop: the card fills the left column. */}
        <div className="mx-auto grid min-h-dvh w-full max-w-[460px] grid-rows-[auto_auto_1fr] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] [grid-template-areas:'header'_'card'_'form'] sm:px-6 lg:max-w-[1320px] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:px-10 lg:py-8 lg:[grid-template-areas:'card_header'_'card_form']">
          <header className="flex items-center justify-between gap-3 [grid-area:header]">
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

          {/* Decorative: the photo as a floating product card. */}
          <div
            aria-hidden="true"
            className="login-card-in relative mt-3 [grid-area:card] lg:sticky lg:top-8 lg:mt-0 lg:h-[calc(100dvh-4rem)]"
          >
            <div className="relative h-[clamp(7rem,calc(100svh-40.5rem),18rem)] overflow-hidden rounded-[1.75rem] border-4 border-white/80 bg-[#dce9e3] shadow-[0_30px_60px_-28px_rgba(10,92,74,0.45)] lg:h-full lg:rounded-[2.25rem]">
              <LoginHero
                kind="photo"
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="absolute inset-0"
                mediaClassName="object-[58%_22%] lg:object-[58%_30%]"
              />
            </div>

            <div className="login-chip-in absolute -bottom-5 left-4 flex items-center gap-2.5 rounded-2xl border border-white bg-surface-elevated/95 py-2 pl-2 pr-3.5 shadow-[0_18px_40px_-16px_rgba(23,19,17,0.35)] backdrop-blur-md lg:bottom-10 lg:left-10 lg:py-3 lg:pl-3 lg:pr-5">
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground lg:size-10">
                <Check className="size-4 lg:size-5" strokeWidth={3} />
              </span>
              <span className="manrope leading-tight">
                <span className="block text-[13px] font-semibold text-text-strong lg:text-[15px]">
                  {chip.label} ·{" "}
                  <span className="text-primary-strong">{chip.score}</span>
                </span>
                <span className="block text-[11px] text-text-muted lg:text-[13px]">
                  {chip.topic}
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-end pt-7 [grid-area:form] lg:mx-auto lg:w-full lg:max-w-[440px] lg:justify-center lg:pt-0">
            <SignInForm />
          </div>
        </div>
      </main>
    </div>
  );
}
