/**
 * Look of the first-run flow ("Dark immersive"): a full-screen #080909
 * surface, big bold white headlines, glassy rounded cards and a bright
 * teal pill pinned to the bottom, like a native iOS onboarding. Every class
 * the flow's screens use lives here, so a restyle touches this file and
 * not the flow's logic.
 */
export const theme = {
  /** The full-screen layer behind every screen. */
  surface: "bg-surface-inverse text-text-inverse",
  /** Soft teal light at the top of the screen. */
  glow: "bg-[radial-gradient(90%_55%_at_50%_0%,color-mix(in_oklab,var(--primary)_38%,transparent)_0%,transparent_75%)]",

  header: "text-text-inverse",
  iconButton:
    "bg-white/[0.08] text-text-inverse hover:bg-white/15 focus-visible:ring-primary focus-visible:ring-offset-surface-inverse",
  progressTrack: "bg-white/10",
  progressFill: "bg-primary shadow-[0_0_12px_var(--primary)]",
  stepCount: "text-text-inverse-muted",

  title:
    "manrope text-[2rem] leading-[1.08] font-extrabold tracking-[-0.03em] text-white sm:text-[2.5rem]",
  subtitle: "text-text-inverse-muted",
  groupTitle: "text-white font-bold",
  multiHint: "text-text-inverse-muted",

  option:
    "border-white/10 bg-white/[0.06] text-white backdrop-blur-xl hover:bg-white/10 focus-visible:ring-primary focus-visible:ring-offset-surface-inverse rounded-[1.375rem]",
  optionSelected:
    "border-primary bg-primary/20 shadow-[0_0_0_1px_var(--primary),0_12px_32px_-16px_var(--primary)]",
  optionIcon: "bg-white/10 text-white",
  optionIconSelected: "bg-primary text-primary-foreground",
  optionHint: "text-text-inverse-muted",
  optionCheck: "border-white/25 bg-transparent",
  optionCheckSelected: "border-primary bg-primary text-primary-foreground",

  chip: "border-white/10 bg-white/[0.06] text-white backdrop-blur-xl hover:bg-white/10 focus-visible:ring-primary focus-visible:ring-offset-surface-inverse",
  chipSelected: "border-primary bg-primary text-primary-foreground",

  footer: "bg-surface-inverse/85 backdrop-blur-xl",
  /** Fade above the footer, hinting that the screen scrolls. */
  footerFade: "from-surface-inverse",
  primaryButton:
    "bg-primary text-surface-inverse shadow-[0_10px_30px_-12px_var(--primary)] hover:brightness-110 disabled:bg-white/10 disabled:text-white/40 disabled:shadow-none focus-visible:ring-primary focus-visible:ring-offset-surface-inverse",
  secondaryButton:
    "text-text-inverse-muted hover:bg-white/10 hover:text-white focus-visible:ring-primary focus-visible:ring-offset-surface-inverse",

  plan: {
    eyebrow: "text-primary",
    card: "border-white/10 bg-white/[0.06] backdrop-blur-xl",
    divider: "divide-white/10",
    icon: "bg-primary/20 text-primary",
    label: "text-text-inverse-muted",
    value: "text-white",
    chip: "bg-white/10 text-white",
    note: "text-primary",
  },

  stories: {
    /** Dark look: CSS light instead of the (light) background clip. */
    backgroundVideo: false,
    surface:
      "bg-[radial-gradient(60%_40%_at_85%_75%,color-mix(in_oklab,var(--secondary)_22%,transparent)_0%,transparent_70%),radial-gradient(120%_70%_at_50%_20%,color-mix(in_oklab,var(--primary-strong)_55%,transparent)_0%,transparent_70%),linear-gradient(180deg,color-mix(in_oklab,var(--surface-inverse)_85%,var(--primary-strong))_0%,var(--surface-inverse)_60%)] text-text-inverse",
    segmentTrack: "bg-white/20",
    segmentFill: "bg-white",
    iconButton:
      "text-white hover:bg-white/10 focus-visible:ring-primary focus-visible:ring-offset-surface-inverse",
    phone: "",
    phoneBezel:
      "bg-[color-mix(in_oklab,var(--surface-inverse)_88%,white)] shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_40px_90px_-30px_rgba(11,139,115,0.7)]",
    screenBackdrop: "bg-surface-inverse",
    title:
      "manrope text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.03em] text-white",
    body: "text-text-inverse-muted",
    hint: "text-text-inverse-muted",
    cta: "bg-primary text-surface-inverse shadow-[0_10px_30px_-12px_var(--primary)] hover:brightness-110 focus-visible:ring-primary focus-visible:ring-offset-surface-inverse",
    ctaSecondary:
      "text-text-inverse-muted hover:text-white underline-offset-4 hover:underline focus-visible:ring-primary",
  },
} as const;
