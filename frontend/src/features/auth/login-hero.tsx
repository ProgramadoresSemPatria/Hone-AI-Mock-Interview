"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Public assets are not rewritten by Next's `basePath`, so prefix them the
 * same way the landing does (Cloudflare builds serve under a subpath).
 */
const basePath = process.env.__NEXT_ROUTER_BASEPATH ?? "";

type HeroImage = { src: string; srcSet?: string };

type HeroSlide = {
  /** Stable key, also exposed as `data-slide` for tests. */
  id: string;
  photo: HeroImage;
  /** The rendered width of the photo, for its srcset. */
  sizes: string;
  /** Framing classes (object-position, scale): keep the face clear of the form. */
  position: string;
  /** Optional looping clip, shown when `LoginHero` gets `kind="video"`. */
  video?: { src: string; poster: HeroImage };
};

/** A photo in `public/login/`, as `<name>.webp` plus a smaller `<name>-sm.webp`. */
function heroPhoto(name: string, smallWidth: number, width: number): HeroImage {
  const dir = `${basePath}/login`;
  return {
    src: `${dir}/${name}.webp`,
    srcSet: `${dir}/${name}-sm.webp ${smallWidth}w, ${dir}/${name}.webp ${width}w`,
  };
}

/** Rendered width of a portrait photo: the hero box's width. */
const PORTRAIT_SIZES = "(min-width: 1024px) 52vw, 100vw";
/**
 * Rendered width of a 16:9 photo covering the portrait hero box: about 1.8x
 * the box height (68svh on phones, the full height beside the form).
 */
const LANDSCAPE_SIZES = "(min-width: 1024px) 175vh, 122vh";

/**
 * The sign-in hero slides, in `public/login/`. They rotate in this order and
 * loop: each one shows for `intervalMs`, then crossfades into the next over
 * `fadeMs`. To add a slide, drop its files in `public/login/` and add an
 * entry; to change one, overwrite its files (same names and formats).
 * `position` frames the person on phones (form below, header above) and,
 * with `lg:`, in the desktop panel.
 *
 * 1. `practice`: the original hero, and the only slide that loads with the page.
 *    - hero.webp / hero-sm.webp: the photo, 1012px and 720px wide.
 *    - hero.mp4: the looping clip (H.264, no audio, faststart).
 *    - hero-poster.webp: the clip's first frame, shown until it plays.
 * 2. `mug`: hero-2(-sm).webp, portrait 9:16, 1080px and 720px wide.
 * 3. `man`: hero-3(-sm).webp, landscape, 1600px and 900px wide.
 * 4. `desk`: hero-4(-sm).webp, landscape, woman on the right.
 * 5. `plants`: hero-5(-sm).webp, landscape, woman in profile on the right.
 *
 * Each slide after the first is fetched shortly before its turn. Visitors
 * who prefer reduced motion or turned on Save-Data see the first slide
 * alone, as a still, and nothing else is fetched.
 */
export const LOGIN_HERO = {
  intervalMs: 4000,
  fadeMs: 1000,
  slides: [
    {
      id: "practice",
      photo: heroPhoto("hero", 720, 1012),
      sizes: PORTRAIT_SIZES,
      position: "object-[58%_18%] lg:object-[58%_30%]",
      video: {
        src: `${basePath}/login/hero.mp4`,
        poster: { src: `${basePath}/login/hero-poster.webp` },
      },
    },
    {
      id: "mug",
      photo: heroPhoto("hero-2", 720, 1080),
      sizes: PORTRAIT_SIZES,
      // Phones: a little closer in, so she sits above the form like the rest.
      position:
        "origin-[47%_60%] scale-[1.25] object-[50%_100%] lg:scale-100 lg:object-[50%_60%]",
    },
    {
      id: "man",
      photo: heroPhoto("hero-3", 900, 1600),
      sizes: LANDSCAPE_SIZES,
      position: "object-[52%_50%] lg:object-[50%_50%]",
    },
    {
      id: "desk",
      photo: heroPhoto("hero-4", 900, 1600),
      sizes: LANDSCAPE_SIZES,
      position: "object-[85%_50%] lg:object-[80%_50%]",
    },
    {
      id: "plants",
      photo: heroPhoto("hero-5", 900, 1600),
      sizes: LANDSCAPE_SIZES,
      position: "object-[79%_50%] lg:object-[79%_50%]",
    },
  ] satisfies HeroSlide[] as HeroSlide[],
} as const;

/** How long before its turn the next slide starts downloading. */
const PRELOAD_LEAD_MS = 2500;
/** The slow zoom on the visible still. */
const ZOOM_SCALE = 1.04;

type NetworkInformation = { saveData?: boolean };

/** Whether the visitor asked for less motion or less data. */
function usePosterOnly() {
  const [posterOnly, setPosterOnly] = useState(true);

  useEffect(() => {
    const connection = (
      navigator as Navigator & { connection?: NetworkInformation }
    ).connection;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setPosterOnly(query.matches || connection?.saveData === true);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return posterOnly;
}

/** True once the page has loaded and while the tab is visible. */
function usePageActive() {
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onLoad = () => setLoaded(true);
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    const onVisibility = () =>
      setVisible(document.visibilityState === "visible");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("load", onLoad);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return loaded && visible;
}

type LoginHeroProps = {
  /** `photo` shows stills only; `video` loops the clip on slides that have one. */
  kind: "photo" | "video";
  className?: string;
};

/**
 * Decorative hero media for the sign-in screen: the `LOGIN_HERO` slides,
 * crossfading in a loop. Fills its parent; the caller adds the scrims that
 * keep text over it readable.
 *
 * Videos are muted, inline and looping; a clip stays mounted while its slide
 * is hidden (paused, so it is not downloaded again) and resumes when its
 * slide returns. Reduced motion or Save-Data: the first slide only, as a
 * still, and nothing else is fetched.
 */
export function LoginHero({ kind, className }: LoginHeroProps) {
  const { slides, intervalMs, fadeMs } = LOGIN_HERO;
  const posterOnly = usePosterOnly();
  const pageActive = usePageActive();
  const rotating = !posterOnly && slides.length > 1;

  const [active, setActive] = useState(0);
  // Slides are mounted (and so fetched) in order, and then stay mounted.
  const [mounted, setMounted] = useState(1);
  // Slides whose photo has loaded, and the one whose turn came before that.
  // Rotation moves on only to a loaded photo, so it never fades in blank.
  const readyRef = useRef(new Set([0]));
  const waitingRef = useRef<number | null>(null);
  const next = (active + 1) % slides.length;

  useEffect(() => {
    if (!rotating || !pageActive) return;
    const preload = window.setTimeout(
      () => setMounted((count) => Math.max(count, next + 1)),
      Math.max(0, intervalMs - PRELOAD_LEAD_MS),
    );
    const turn = window.setTimeout(() => {
      if (readyRef.current.has(next)) setActive(next);
      else waitingRef.current = next;
    }, intervalMs);
    return () => {
      window.clearTimeout(preload);
      window.clearTimeout(turn);
      waitingRef.current = null;
    };
  }, [rotating, pageActive, active, next, intervalMs]);

  const markReady = useCallback((index: number) => {
    readyRef.current.add(index);
    if (waitingRef.current === index) {
      waitingRef.current = null;
      setActive(index);
    }
  }, []);

  const visibleSlides = rotating
    ? slides.slice(0, mounted)
    : slides.slice(0, 1);

  return (
    <div
      className={`pointer-events-none overflow-hidden ${className ?? ""}`}
      aria-hidden="true"
      data-login-hero
      data-active-slide={slides[rotating ? active : 0].id}
    >
      {visibleSlides.map((slide, index) => (
        <HeroSlideView
          key={slide.id}
          slide={slide}
          index={index}
          isActive={(rotating ? active : 0) === index}
          first={index === 0}
          animate={rotating}
          withVideo={kind === "video" && !posterOnly}
          fadeMs={fadeMs}
          zoomMs={intervalMs + fadeMs}
          onReady={markReady}
        />
      ))}
    </div>
  );
}

type HeroSlideViewProps = {
  slide: HeroSlide;
  index: number;
  isActive: boolean;
  first: boolean;
  animate: boolean;
  withVideo: boolean;
  fadeMs: number;
  zoomMs: number;
  onReady: (index: number) => void;
};

function HeroSlideView({
  slide,
  index,
  isActive,
  first,
  animate,
  withVideo,
  fadeMs,
  zoomMs,
  onReady,
}: HeroSlideViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const showVideo = withVideo && slide.video !== undefined;
  const still = showVideo && slide.video ? slide.video.poster : slide.photo;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !showVideo) return;
    if (!isActive) {
      // Pause once the slide has faded out; it resumes where it stopped.
      const pause = window.setTimeout(() => video.pause(), fadeMs);
      return () => window.clearTimeout(pause);
    }
    // iOS only autoplays inline media that is muted at the property level.
    video.muted = true;
    video.defaultMuted = true;
    const play = () => {
      if (document.visibilityState === "visible" && video.paused) {
        // Rejected in Low Power Mode; the poster stays.
        void video.play().catch(() => {});
      }
    };
    play();
    // iOS pauses media in the background and on back/forward navigation.
    document.addEventListener("visibilitychange", play);
    window.addEventListener("pageshow", play);
    return () => {
      document.removeEventListener("visibilitychange", play);
      window.removeEventListener("pageshow", play);
    };
  }, [showVideo, isActive, fadeMs]);

  const imgRef = useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete && img.naturalWidth > 0) onReady(index);
    },
    [index, onReady],
  );

  // Fade in and slowly zoom while visible. Fading out keeps the zoom and
  // only resets it once hidden, so the reset is never seen.
  const zoom = animate && !showVideo;
  const style = animate
    ? {
        opacity: isActive ? 1 : 0,
        transform: zoom && isActive ? `scale(${ZOOM_SCALE})` : undefined,
        transitionProperty: "opacity, transform",
        transitionTimingFunction: "ease-in-out, linear",
        transitionDuration: isActive
          ? `${fadeMs}ms, ${zoomMs}ms`
          : `${fadeMs}ms, 0ms`,
        transitionDelay: isActive ? "0ms, 0ms" : `0ms, ${fadeMs}ms`,
        // The incoming slide sits on top while it fades in.
        zIndex: isActive ? 1 : 0,
      }
    : undefined;

  const media = `absolute inset-0 size-full object-cover ${slide.position}`;

  return (
    <div
      className="absolute inset-0 will-change-[opacity,transform]"
      style={style}
      data-slide={slide.id}
      data-active={isActive ? "true" : "false"}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static file from /public, sized by CSS */}
      <img
        ref={imgRef}
        src={still.src}
        srcSet={still.srcSet}
        sizes={slide.sizes}
        alt=""
        decoding="async"
        fetchPriority={first ? "high" : "low"}
        onLoad={() => onReady(index)}
        className={media}
      />
      {showVideo && slide.video ? (
        <video
          ref={videoRef}
          poster={slide.video.poster.src}
          muted
          loop
          playsInline
          autoPlay={isActive}
          preload="auto"
          onPlaying={() => setPlaying(true)}
          tabIndex={-1}
          className={`${media} transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`}
        >
          <source src={slide.video.src} type="video/mp4" />
        </video>
      ) : null}
    </div>
  );
}
