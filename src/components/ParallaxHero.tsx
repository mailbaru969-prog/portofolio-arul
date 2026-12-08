"use client";

import { useEffect, useRef } from "react";
import {
  getCurrentScrollY,
  subscribeLenisScroll,
} from "@/components/SmoothScrollProvider";
import { HERO_LAYERS, PROFILE_DATA } from "@/data/portfolioData";

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Multi-Layer 2-Stage Parallax Hero (#Home) — Zero-Lag Synchronous GPU Pipeline:
 * - Mengupdate seluruh `transform` dan `opacity` secara sinkron di dalam tick `lenis.raf()`
 *   (0 frame phase-lag antara scroll dan gerakan layer!).
 * - Seluruh 5 layer memakai tekstur `.webp` murni di GPU VRAM.
 */
export default function ParallaxHero() {
  const containerRef = useRef<HTMLElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const mountainRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const characterRef = useRef<HTMLDivElement>(null);
  const forestRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let travel = 1125;
    let lastP = -1;

    const measure = () => {
      const el = containerRef.current;
      const vh = window.innerHeight || 900;
      if (el) {
        travel = Math.max(1, el.offsetHeight - vh);
      }
    };

    const apply = (scrollY: number) => {
      const p = clamp(scrollY / travel, 0, 1);
      if (Math.abs(p - lastP) < 0.0001) return;
      lastP = p;

      // Stage 1 (0.00 -> 0.22): Forest zoom menembus kamera & fade out (power2.in)
      if (forestRef.current) {
        if (p < 0.23) {
          const t1 = clamp(p / 0.22, 0, 1);
          const easeIn = t1 * t1;
          const fScale = lerp(1, 4.6, easeIn);
          const fOp = clamp(1 - easeIn, 0, 1);
          forestRef.current.style.visibility = "visible";
          forestRef.current.style.opacity = fOp.toFixed(3);
          forestRef.current.style.transform = `translate3d(0,0,0) scale(${fScale.toFixed(4)})`;
        } else {
          forestRef.current.style.visibility = "hidden";
          forestRef.current.style.opacity = "0";
        }
      }

      // Stage 2 (0.22 -> 1.00): Depth parallax
      const t2 = clamp((p - 0.22) / 0.78, 0, 1);

      if (skyRef.current) {
        const y = lerp(0, -15, t2);
        skyRef.current.style.transform = `translate3d(0,${y.toFixed(3)}%,0)`;
      }

      if (mountainRef.current) {
        const y = lerp(0, -32, t2);
        const s = lerp(1, 1.06, t2);
        mountainRef.current.style.transform = `translate3d(0,${y.toFixed(3)}%,0) scale(${s.toFixed(4)})`;
      }

      if (characterRef.current) {
        const y = lerp(0, -60, t2);
        const s = lerp(1, 1.04, t2);
        characterRef.current.style.transform = `translate3d(0,${y.toFixed(3)}%,0) scale(${s.toFixed(4)})`;
      }

      if (titleRef.current) {
        if (p >= 0.2 && p <= 0.96) {
          const inT = clamp((p - 0.2) / 0.14, 0, 1);
          const inEase = 1 - (1 - inT) * (1 - inT);
          const outT = clamp((p - 0.82) / 0.12, 0, 1);
          const op = inEase * (1 - outT);
          const yPct = lerp(0, -50, t2);
          const yPx = lerp(25, 0, inEase);
          const s = lerp(0.94, 1, inEase);
          titleRef.current.style.visibility = "visible";
          titleRef.current.style.opacity = op.toFixed(3);
          titleRef.current.style.transform = `translate3d(0,calc(${yPct.toFixed(3)}% + ${yPx.toFixed(1)}px),0) scale(${s.toFixed(4)})`;
        } else {
          titleRef.current.style.visibility = "hidden";
          titleRef.current.style.opacity = "0";
        }
      }
    };

    measure();
    apply(getCurrentScrollY());

    const unsubscribe = subscribeLenisScroll(apply);
    const onResize = () => {
      measure();
      lastP = -1;
      apply(getCurrentScrollY());
    };
    window.addEventListener("resize", onResize);

    return () => {
      unsubscribe();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const { personPlacement } = HERO_LAYERS;

  return (
    <section
      id="Home"
      ref={containerRef}
      className="parallax relative w-full h-[180svh] md:h-[225vh] bg-[#030712]"
    >
      <div className="parallax__visuals sticky top-0 w-full h-[100svh] overflow-clip select-none">
        <div
          data-parallax-layers="true"
          className="parallax__layers absolute inset-0 w-full h-full overflow-clip"
        >
          {/* LAYER 1 (z-0): LANGIT & BULAN */}
          <div
            ref={skyRef}
            data-parallax-layer="1"
            style={{ transformOrigin: "center bottom" }}
            className="absolute inset-0 w-full h-full will-change-transform z-[0]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_LAYERS.skyAndMoonImage}
              alt="Sky and Moon"
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover"
              style={{ objectPosition: "center 22%" }}
            />
          </div>

          {/* LAYER 2 (z-10): PUNCAK GUNUNG */}
          <div
            ref={mountainRef}
            data-parallax-layer="2"
            style={{ transformOrigin: "center bottom" }}
            className="absolute inset-0 w-full h-full will-change-transform z-[10]"
          >
            <div className="relative w-full h-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HERO_LAYERS.mountainImage}
                alt="Mountain Peak"
                loading="eager"
                decoding="sync"
                className="w-full h-full object-cover scale-[1.12] origin-[center_26%] md:scale-100 md:origin-center"
                style={{ objectPosition: "center 52%" }}
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#030712] to-transparent pointer-events-none" />
            </div>
            <div className="absolute inset-x-0 top-full h-[40vh] bg-[#030712] pointer-events-none" />
          </div>

          {/* LAYER 3 (z-20): JUDUL HERO */}
          <div
            ref={titleRef}
            data-parallax-layer="3"
            style={{
              visibility: "hidden",
              opacity: 0,
              transformOrigin: "center center",
            }}
            className="parallax__layer-title absolute inset-0 flex flex-col items-center justify-center z-[20] pointer-events-none px-4 select-none will-change-[transform,opacity]"
          >
            <div className="w-full max-w-5xl mx-auto text-center -translate-y-4 sm:-translate-y-10 md:-translate-y-12">
              <h1 className="parallax__title font-display text-[clamp(1.4rem,6.5vw,2.5rem)] sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tight text-white uppercase leading-[1.08] select-none">
                <span className="block whitespace-nowrap">
                  {PROFILE_DATA.heroTopLine}
                </span>
                <span className="block mt-1 whitespace-nowrap">
                  {PROFILE_DATA.heroBottomLine}
                </span>
              </h1>
            </div>
          </div>

          {/* LAYER 4 (z-30): BUKIT PIJAKAN + FOTO ORANG TERPISAH */}
          <div
            ref={characterRef}
            data-parallax-layer="4"
            style={{ transformOrigin: "center bottom" }}
            className="absolute inset-0 w-full h-full will-change-transform z-[30]"
          >
            <div className="relative w-full h-full overflow-hidden">
              <div className="w-full h-full relative scale-[1.22] origin-[center_18%] md:scale-100 md:origin-center">
                <div
                  className="absolute pointer-events-none"
                  style={{
                    left: "50%",
                    top: "36%",
                    width: "max(100%, calc(100svh * 2000 / 1906))",
                    aspectRatio: "2000 / 1906",
                    transform: "translate(-50%, -29.8%)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={HERO_LAYERS.groundRidgeImage}
                    alt="Foreground Ground Ridge"
                    loading="eager"
                    decoding="sync"
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "-2.4659%",
                      width: "100%",
                      height: "104.931%",
                      objectFit: "fill",
                    }}
                  />

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={HERO_LAYERS.personImage}
                    alt="Hero Character"
                    loading="eager"
                    decoding="sync"
                    style={{
                      position: "absolute",
                      left: `${personPlacement.leftPercent}%`,
                      top: `${personPlacement.topPercent}%`,
                      width: `${personPlacement.widthPercent}%`,
                      height: `${personPlacement.heightPercent}%`,
                      objectFit: personPlacement.objectFit,
                      objectPosition: "center bottom",
                    }}
                  />
                </div>
              </div>

              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#030712] to-transparent pointer-events-none" />
            </div>
            <div className="absolute inset-x-0 top-full h-[68vh] bg-[#030712] pointer-events-none" />
          </div>

          {/* LAYER 5 (z-35): BOTTOM GRADIENT FADE */}
          <div className="parallax__fade absolute inset-x-0 bottom-0 h-28 md:h-44 bg-gradient-to-t from-[#030712] via-[#030712]/90 to-transparent pointer-events-none z-[35]" />

          {/* LAYER 6 (z-40): BINGKAI PEPOHONAN HUTAN */}
          <div
            ref={forestRef}
            style={{ transformOrigin: "center 42%" }}
            className="absolute inset-0 w-full h-full will-change-[transform,opacity] z-[40] pointer-events-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_LAYERS.forestFrameImage}
              alt="Forest Canopy Frame"
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover object-bottom"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
