"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import borderlessIcon from "@/assets/borderless-icon.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { env } from "@/config/env";
import { extractErrorMessage, useAuth } from "@/features/auth/session-provider";
import { useKeepInView } from "@/features/auth/use-keep-in-view";
import { useSiteLocale } from "@/features/site-locale/site-locale-provider";

const inputClassName =
  "manrope h-12 rounded-2xl border-[#e3dbd1] bg-white/90 px-4 text-base text-text-strong shadow-[0_1px_0_rgba(23,19,17,0.03)] placeholder:text-[#8a827a] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20 disabled:bg-muted disabled:text-text-strong disabled:opacity-100 md:text-base";

const labelClassName = "manrope text-[13px] font-semibold text-text-strong";

export default function SignInForm() {
  const { login } = useAuth();
  const { t } = useSiteLocale();
  const copy = t.signIn;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fieldsRef = useRef<HTMLDivElement>(null);
  useKeepInView(fieldsRef);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="signin-title" className="manrope w-full">
      <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
        {/* The copy sits over the bottom of the clip on phones: a soft frosted
            band right behind it keeps it readable without washing out the
            rest of the video. */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -bottom-48 -top-3 -z-10 bg-[#f3f0ea]/70 backdrop-blur-md [mask-image:linear-gradient(to_bottom,transparent,#000_2.5rem)] lg:hidden"
          />
          <h1
            id="signin-title"
            ref={headingRef}
            tabIndex={-1}
            className="inline-block rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.14em] text-primary-strong outline-none backdrop-blur-sm"
          >
            {copy.heading}
          </h1>
          <p className="mt-2.5 text-balance text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-text-strong [text-shadow:0_0_22px_rgba(243,240,234,0.9),0_0_6px_rgba(243,240,234,0.8)] min-[380px]:text-[2.125rem] lg:text-[2.75rem]">
            {copy.headline}
          </p>
          <p className="mt-2.5 text-pretty text-[14px] leading-[1.45] text-text-base [text-shadow:0_0_14px_rgba(243,240,234,0.95),0_0_4px_rgba(243,240,234,0.9)] min-[380px]:text-[15px]">
            {copy.valueLine}
          </p>
        </div>

        <div className="mt-5 rounded-[1.75rem] border border-white/90 bg-white/75 p-3.5 shadow-[0_30px_70px_-34px_rgba(10,92,74,0.4)] backdrop-blur-xl">
          <div className="flex items-center gap-3 rounded-2xl bg-surface-soft/90 px-3 py-2">
            <Image
              src={borderlessIcon}
              alt=""
              width={36}
              height={36}
              className="size-8 shrink-0 rounded-[9px]"
            />
            <p className="text-[13px] leading-[1.15rem] text-text-muted">
              <span className="block font-semibold text-text-strong">
                {copy.accountTag}
              </span>
              {copy.description}
            </p>
          </div>

          <div ref={fieldsRef} className="mt-3 space-y-2.5">
            <div className="space-y-1.5">
              <Label htmlFor="signin-email" className={labelClassName}>
                {copy.emailLabel}
              </Label>
              <Input
                id="signin-email"
                type="email"
                placeholder={copy.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                disabled={isSubmitting}
                className={inputClassName}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signin-password" className={labelClassName}>
                {copy.passwordLabel}
              </Label>
              <Input
                id="signin-password"
                type="password"
                placeholder={copy.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                enterKeyHint="go"
                disabled={isSubmitting}
                className={inputClassName}
              />
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              {isSubmitting ? copy.submittingStatus : ""}
            </p>

            <Button
              type="submit"
              shape="pill"
              className="!mt-4 h-[3.25rem] w-full border-primary bg-primary text-base font-semibold text-primary-foreground shadow-[0_14px_30px_-12px_rgba(11,139,115,0.55)] hover:border-primary-strong hover:bg-primary-strong focus-visible:ring-4 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-100"
              disabled={isSubmitting}
            >
              {isSubmitting ? copy.submitting : copy.submit}
            </Button>
          </div>
        </div>

        <p className="mt-3 text-center text-sm text-text-muted">
          {copy.noAccount}{" "}
          <a
            href={env.NEXT_PUBLIC_BORDERLESS_SIGNUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary-strong underline-offset-4 outline-none hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-primary"
          >
            {copy.createAccount}
          </a>
        </p>
      </form>
    </section>
  );
}
