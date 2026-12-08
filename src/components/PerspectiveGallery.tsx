"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  getCurrentScrollY,
  subscribeLenisScroll,
} from "@/components/SmoothScrollProvider";
import { GALLERY_3D_CARDS } from "@/data/portfolioData";

interface ComputedCardSpec {
  id: string;
  imageUrl: string;
  angleCos: number;
  angleSin: number;
  radiusFactorX: number;
  radiusFactorY: number;
  rotationZ: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * 1:1 Verbatim Reconstruction of #Gallery — Zero-Lag Synchronous GPU Pipeline
 * - Mengupdate 9 kartu 3D langsung lewat DOM refs di dalam `lenis.raf()` yang sama
 *   (nol Framer Motion `useMotionTemplate` string allocation per frame!).
 */
export default function PerspectiveGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const cardSpecs = useMemo<ComputedCardSpec[]>(() => {
    return GALLERY_3D_CARDS.map((item, i) => {
      const angle = 137.5 * i * (Math.PI / 180);
      return {
        id: item.id,
        imageUrl: item.imageUrl,
        angleCos: Math.cos(angle),
        angleSin: Math.sin(angle),
        radiusFactorX: 0.28 + (i % 3) * 0.08,
        radiusFactorY: 0.26 + (i % 2) * 0.09,
        rotationZ: (i % 2 === 0 ? 1 : -1) * (3 + (i % 5) * 2),
      };
    });
  }, []);

  useEffect(() => {
    let sectionTop = 0;
    let startY = 0;
    let endY = 1000;
    let stageW = 1440;
    let stageH = 900;
    let isMobile = false;
    let isTablet = false;

    let currentScrollP = 0.14;
    let ptrTargetX = 0;
    let ptrTargetY = 0;
    let ptrX = 0;
    let ptrY = 0;
    let ptrRaf: number | null = null;
    let isInViewport = false;

    const measure = () => {
      const sec = sectionRef.current;
      const stage = stageRef.current;
      const vh = window.innerHeight || 900;
      const vw = window.innerWidth || 1440;
      stageW = stage?.clientWidth || vw;
      stageH = stage?.clientHeight || vh;
      isMobile = vw < 768;
      isTablet = !isMobile && vw < 1024;

      if (stage) {
        stage.style.perspective = isMobile ? "900px" : "1200px";
      }

      if (sec) {
        sectionTop = sec.getBoundingClientRect().top + window.scrollY;
        // Match offset ['start 30%', 'end end']
        startY = sectionTop - 0.3 * vh;
        endY = sectionTop + sec.offsetHeight - vh;
      }

      const cardW = isMobile
        ? Math.max(128, Math.min(176, 0.36 * stageW))
        : isTablet
        ? Math.max(180, Math.min(232, 0.24 * stageW))
        : Math.max(195, Math.min(285, 0.19 * stageW));

      cardRefs.current.forEach((el) => {
        if (el) el.style.width = `${cardW}px`;
      });
    };

    const renderCards = () => {
      const total = cardSpecs.length;
      const zStart = isMobile ? -1200 : -1700;
      const zEnd = isMobile ? 350 : 500;
      const rxScale = isMobile ? 0.78 : isTablet ? 0.9 : 1;
      const ryScale = isMobile ? 0.85 : 1;
      const amp = isMobile ? 18 : isTablet ? 30 : 45;

      if (lineRef.current) {
        const rawT = clamp((currentScrollP - 0.14) / (1.02 - 0.14), 0, 1);
        lineRef.current.style.opacity = clamp(1 - rawT / 0.16, 0, 1).toFixed(3);
      }

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const spec = cardSpecs[i];

        const tStart = (i / total) * 0.45;
        const local = clamp((currentScrollP - tStart) / 0.55, 0, 1);

        if (local <= 0.001 || local >= 0.999) {
          el.style.display = "none";
          continue;
        }

        el.style.display = "block";
        const z = lerp(zStart, zEnd, local);

        let op = 1;
        if (local < 0.18) op = local / 0.18;
        else if (local > 0.82) op = clamp((0.98 - local) / 0.16, 0, 1);

        const baseX = spec.angleCos * (stageW * spec.radiusFactorX * rxScale);
        const baseY = spec.angleSin * (stageH * spec.radiusFactorY * ryScale);
        const dx = baseX - ptrX * amp;
        const dy = baseY - ptrY * amp;

        el.style.opacity = op.toFixed(3);
        el.style.pointerEvents = local > 0.06 && local < 0.86 ? "auto" : "none";
        el.style.transform = `translate3d(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px), ${z.toFixed(1)}px) rotateZ(${spec.rotationZ}deg)`;
      }
    };

    const onScroll = (scrollY: number) => {
      const span = Math.max(1, endY - startY);
      const raw = clamp((scrollY - startY) / span, 0, 1);
      currentScrollP = lerp(0.14, 1.02, raw);
      renderCards();
    };

    const tickPointer = () => {
      const dx = ptrTargetX - ptrX;
      const dy = ptrTargetY - ptrY;
      ptrX += dx * 0.12;
      ptrY += dy * 0.12;
      renderCards();

      if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002) {
        ptrRaf = requestAnimationFrame(tickPointer);
      } else {
        ptrX = ptrTargetX;
        ptrY = ptrTargetY;
        renderCards();
        ptrRaf = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isInViewport) return;
      ptrTargetX = 2 * (e.clientX / (window.innerWidth || 1) - 0.5);
      ptrTargetY = 2 * (e.clientY / (window.innerHeight || 1) - 0.5);
      if (ptrRaf === null) {
        ptrRaf = requestAnimationFrame(tickPointer);
      }
    };

    measure();
    onScroll(getCurrentScrollY());

    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: "200px 0px" }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const ro = new ResizeObserver(() => {
      measure();
      onScroll(getCurrentScrollY());
    });
    if (sectionRef.current) ro.observe(sectionRef.current);

    const unsubscribe = subscribeLenisScroll(onScroll);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", () => {
      measure();
      onScroll(getCurrentScrollY());
    });

    return () => {
      if (ptrRaf !== null) cancelAnimationFrame(ptrRaf);
      io.disconnect();
      ro.disconnect();
      unsubscribe();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [cardSpecs]);

  return (
    <section
      id="Gallery"
      ref={sectionRef}
      style={{ height: "220vh" }}
      className="relative z-10 w-full bg-transparent select-none"
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-transparent text-zinc-900 flex items-center justify-center"
        style={{
          perspective: "1200px",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          ref={lineRef}
          className="pointer-events-none absolute bottom-8 z-20 flex flex-col items-center gap-2 text-xs font-medium text-zinc-500"
        >
          <div className="h-5 w-px bg-zinc-400" />
        </div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{ transformStyle: "preserve-3d" }}
        >
          {cardSpecs.map((spec, idx) => (
            <div
              key={spec.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              style={{ zIndex: idx + 1 }}
              className="absolute left-1/2 top-1/2 aspect-[4/5] will-change-[transform,opacity] select-none cursor-pointer"
            >
              <div className="group relative h-full w-full overflow-hidden rounded-2xl bg-zinc-100 shadow-[0_8px_20px_rgba(15,23,42,0.14),0_2px_6px_rgba(15,23,42,0.08)] hover:shadow-[0_12px_24px_rgba(15,23,42,0.18)] transition-shadow duration-300">
                <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-105">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={spec.imageUrl}
                    alt="Gallery photo"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
