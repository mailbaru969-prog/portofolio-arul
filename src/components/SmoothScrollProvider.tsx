"use client";

import { useEffect } from "react";
import Lenis from "lenis";

type ScrollListener = (scrollY: number) => void;

const scrollListeners = new Set<ScrollListener>();

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Subscribe secara sinkron ke setiap tick `lenis.raf()` (dalam frame rAF yang sama!).
 * Menghilangkan 1-frame phase lag antara scroll posisi halaman dan animasi parallax.
 */
export function subscribeLenisScroll(listener: ScrollListener): () => void {
  scrollListeners.add(listener);
  return () => {
    scrollListeners.delete(listener);
  };
}

export function getCurrentScrollY(): number {
  if (typeof window === "undefined") return 0;
  return window.__lenis ? window.__lenis.scroll : window.scrollY;
}

export function smoothScrollToElement(
  targetIdOrSelector: string,
  offset = -16
) {
  const id = targetIdOrSelector.startsWith("#")
    ? targetIdOrSelector.slice(1)
    : targetIdOrSelector;

  if (id === "Home") {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, {
        duration: 1.0,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }

  const el = document.getElementById(id);
  if (!el) return;

  if (window.__lenis) {
    window.__lenis.scrollTo(el, {
      offset,
      duration: 1.0,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
    });

    window.__lenis = lenis;
    lenis.scrollTo(0, { immediate: true, force: true });

    const notify = (y: number) => {
      scrollListeners.forEach((cb) => cb(y));
    };

    // Dipanggil secara sinkron di dalam `lenis.raf(time)` pada frame yang sama
    lenis.on("scroll", ({ scroll }) => {
      notify(scroll);
    });

    const resetFrame = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true, force: true });
      notify(0);
    });

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        window.scrollTo(0, 0);
        lenis.scrollTo(0, { immediate: true, force: true });
        notify(0);
      }
    };
    window.addEventListener("pageshow", handlePageShow);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(resetFrame);
      cancelAnimationFrame(rafId);
      window.removeEventListener("pageshow", handlePageShow);
      delete window.__lenis;
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
