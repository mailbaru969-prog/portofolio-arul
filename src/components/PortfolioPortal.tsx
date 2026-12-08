"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import TopographyCanvas from "@/components/TopographyCanvas";
import {
  getCurrentScrollY,
  smoothScrollToElement,
  subscribeLenisScroll,
} from "@/components/SmoothScrollProvider";

const PORTAL_WORD = "PORTOFOLIO";
const PORTAL_LENGTH = 1.7;
const PORTAL_FONT_PX = 100;
const PORTAL_FONT_FAMILY =
  '"Arial Black", "Segoe UI Black", Impact, Arial, sans-serif';

interface GlyphMetric {
  char: string;
  index: number;
  /** Pusat piksel putih tertebal di dalam huruf (koordinat lokal font 100px) */
  x: number;
  y: number;
  /** Jari-jari lingkaran putih dalam daging huruf */
  radius: number;
  /** Bounding box huruf dalam koordinat lokal font 100px */
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
}

interface WordMeasurement {
  wordX: number;
  wordY: number;
  wordW: number;
  wordH: number;
  centerX: number;
  centerY: number;
  glyphs: GlyphMetric[];
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function cubicInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function configurePortalFont(ctx: CanvasRenderingContext2D, fontPx = PORTAL_FONT_PX) {
  ctx.font = `900 ${fontPx}px ${PORTAL_FONT_FAMILY}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  if ("fontKerning" in ctx) {
    ctx.fontKerning = "none";
  }
}

/**
 * Mengukur pusat bagian putih paling tebal (largest inscribed solid region)
 * pada sebuah karakter dengan 2-pass Chamfer Distance Transform di offscreen canvas
 * (mereplikasi fungsi `N()` pada /assets/KBaaddEt.js referensi).
 */
function findGlyphSolidCenter(char: string): {
  relX: number;
  relY: number;
  relRadius: number;
  tightTopRatio: number;
  tightHeightRatio: number;
} {
  const size = 240;
  const fontPx = 150;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return {
      relX: 0.35,
      relY: 0.5,
      relRadius: 0.14,
      tightTopRatio: 0.15,
      tightHeightRatio: 0.72,
    };
  }

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#ffffff";
  configurePortalFont(ctx, fontPx);

  const m = ctx.measureText(char);
  const adv = Math.max(1, m.width);
  const drawX = Math.max(12, Math.floor((size - adv) / 2));
  const drawY = 180;
  ctx.fillText(char, drawX, drawY);

  const img = ctx.getImageData(0, 0, size, size).data;
  const dist = new Float32Array(size * size);
  const INF = 1e6;

  let minX = size;
  let maxX = 0;
  let minY = size;
  let maxY = 0;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const alpha = img[(y * size + x) * 4 + 3];
      if (alpha > 245) {
        dist[y * size + x] = INF;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      } else {
        dist[y * size + x] = 0;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return {
      relX: 0.5,
      relY: 0.5,
      relRadius: 0.14,
      tightTopRatio: 0.15,
      tightHeightRatio: 0.72,
    };
  }

  // Forward pass
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = y * size + x;
      if (dist[idx] === 0) continue;
      const d1 = dist[(y - 1) * size + x] + 1;
      const d2 = dist[y * size + (x - 1)] + 1;
      const d3 = dist[(y - 1) * size + (x - 1)] + 1.4142;
      const d4 = dist[(y - 1) * size + (x + 1)] + 1.4142;
      dist[idx] = Math.min(dist[idx], d1, d2, d3, d4);
    }
  }

  // Backward pass + cari jarak maksimum (titik terdalam di daging putih huruf)
  let bestDist = 0;
  let bestX = (minX + maxX) / 2;
  let bestY = (minY + maxY) / 2;
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  for (let y = size - 2; y >= 1; y--) {
    for (let x = size - 2; x >= 1; x--) {
      const idx = y * size + x;
      if (dist[idx] === 0) continue;
      const d1 = dist[(y + 1) * size + x] + 1;
      const d2 = dist[y * size + (x + 1)] + 1;
      const d3 = dist[(y + 1) * size + (x + 1)] + 1.4142;
      const d4 = dist[(y + 1) * size + (x - 1)] + 1.4142;
      const d = Math.min(dist[idx], d1, d2, d3, d4);
      dist[idx] = d;

      if (
        d > bestDist + 0.15 ||
        (Math.abs(d - bestDist) <= 0.15 &&
          Math.hypot(x - midX, y - midY) < Math.hypot(bestX - midX, bestY - midY))
      ) {
        bestDist = d;
        bestX = x;
        bestY = y;
      }
    }
  }

  const emHeight = fontPx * 1.16;
  const emTop = drawY - fontPx * 0.92;

  return {
    relX: clamp((bestX - drawX) / adv, 0.1, 0.9),
    relY: clamp((bestY - emTop) / emHeight, 0.15, 0.85),
    relRadius: Math.max(0.06, bestDist / fontPx),
    tightTopRatio: clamp((minY - emTop) / emHeight, 0, 0.4),
    tightHeightRatio: clamp((maxY - minY) / emHeight, 0.45, 1),
  };
}

interface HitboxRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface PortfolioPortalProps {
  children: React.ReactNode;
}

/**
 * 1:1 Verbatim Reconstruction of #Portofolio Scroll-Pinned 10-Letter Portal Gate
 * Menggunakan perender vektor HTML5 2D <canvas> seukuran viewport (anti bug tile-culling
 * GPU Chromium pada SVG <clipPath> saat scroll bolak-balik About <-> Portofolio):
 * - Logarithmic zoom interpolation + Chamfer Distance Transform glyph center
 * - Hover / Click pada salah satu dari 10 huruf memilih huruf target saat progress < 0.04
 * - WebGL2 3D Simplex Noise Topographic Contour Map di latar gelap #030712
 */
export default function PortfolioPortal({ children }: PortfolioPortalProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const portalCanvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lightTopoWrapRef = useRef<HTMLDivElement>(null);

  const [selectedIdx, setSelectedIdx] = useState<number>(2); // Default 'R' (index 2)
  const [isReady, setIsReady] = useState<boolean>(false);
  const [isChoosing, setIsChoosing] = useState<boolean>(true);
  const [isEntered, setIsEntered] = useState<boolean>(false);
  const [topoPaused, setTopoPaused] = useState<boolean>(false);
  const [hitboxes, setHitboxes] = useState<HitboxRect[]>([]);

  const measurementRef = useRef<WordMeasurement | null>(null);
  const solidCacheRef = useRef<
    Map<string, ReturnType<typeof findGlyphSolidCenter>>
  >(new Map());
  const selectedIdxRef = useRef<number>(2);
  const progressRef = useRef<number>(0);

  useEffect(() => {
    selectedIdxRef.current = selectedIdx;
  }, [selectedIdx]);

  // Render frame zoom logaritmik langsung ke buffer 2D Canvas seukuran viewport
  const applyPortalFrame = useCallback((p: number) => {
    const m = measurementRef.current;
    const section = sectionRef.current;
    const canvas = portalCanvasRef.current;
    const caption = captionRef.current;
    const content = contentRef.current;
    const pin = pinRef.current;

    if (!m || !section || !canvas || !pin) return;

    const W = pin.clientWidth || window.innerWidth || 1440;
    const H = pin.clientHeight || window.innerHeight || 900;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(W * dpr));
    const ph = Math.max(1, Math.round(H * dpr));

    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const focus = m.glyphs[selectedIdxRef.current] ?? m.glyphs[2] ?? m.glyphs[0];
    const availH = 0.38 * H;
    const widthRatio = W < 640 ? 0.88 : 0.84;
    const baseScale = Math.max(
      0.1,
      Math.min((widthRatio * W) / m.wordW, availH / m.wordH)
    );
    const targetScale = Math.max(
      baseScale * 72,
      Math.hypot(W, H) / (0.82 * Math.max(3.5, focus.radius))
    );

    const t = clamp(p / 0.78, 0, 1);

    if (t >= 1) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#fafafa";
      ctx.fillRect(0, 0, pw, ph);
    } else {
      const ease = cubicInOut(t);
      const s = Math.exp(
        Math.log(baseScale) + Math.log(targetScale / baseScale) * ease
      );
      const rot =
        -4 * smoothstep(0.06, 0.5, t) * (1 - smoothstep(0.62, 0.92, t));
      const rad = (rot * Math.PI) / 180;

      const denom = 1 / targetScale - 1 / baseScale;
      const u =
        Math.abs(denom) > 1e-9
          ? clamp((1 / s - 1 / baseScale) / denom, 0, 1)
          : ease;

      const cx = m.centerX + (focus.x - m.centerX) * u;
      const cy = m.centerY + (focus.y - m.centerY) * u;
      const targetX = W / 2;
      const targetY = 0.46 * H + 0.04 * H * ease;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, pw, ph);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.translate(targetX, targetY);
      ctx.rotate(rad);
      ctx.scale(s, s);
      ctx.translate(-cx, -cy);

      configurePortalFont(ctx, PORTAL_FONT_PX);
      ctx.fillStyle = "#fafafa";
      ctx.fillText(PORTAL_WORD, 0, 0);
      ctx.restore();
    }

    const captionAlpha = 1 - smoothstep(0.015, 0.16, p);
    if (caption) {
      caption.style.opacity = String(captionAlpha);
      caption.style.pointerEvents = p < 0.08 ? "auto" : "none";
    }

    const reveal = t < 1 ? 0 : smoothstep(0.78, 0.92, p);
    if (content) {
      content.style.opacity = String(reveal);
    }
    if (lightTopoWrapRef.current) {
      lightTopoWrapRef.current.style.opacity = String(reveal);
    }

    section.setAttribute("data-portal-light", p >= 0.58 ? "true" : "false");

    const choosingNow = p < 0.04;
    const enteredNow = p >= 0.88;
    const pausedNow = p >= 0.84;

    setIsChoosing((prev) => (prev === choosingNow ? prev : choosingNow));
    setIsEntered((prev) => (prev === enteredNow ? prev : enteredNow));
    setTopoPaused((prev) => (prev === pausedNow ? prev : pausedNow));
  }, []);

  // Ukur metrik kata "PORTOFOLIO" & pusat daging putih 10 huruf secara presisi di Canvas 2D
  const measureAll = useCallback(() => {
    const canvas = portalCanvasRef.current;
    const pin = pinRef.current;
    if (!canvas || !pin) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = pin.clientWidth || window.innerWidth || 1440;
    const H = pin.clientHeight || window.innerHeight || 900;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(W * dpr));
    const ph = Math.max(1, Math.round(H * dpr));

    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    configurePortalFont(ctx, PORTAL_FONT_PX);

    const fullMetrics = ctx.measureText(PORTAL_WORD);
    const wordW = Math.max(1, fullMetrics.width);
    if (wordW <= 1) return;

    const emY = -PORTAL_FONT_PX * 0.92;
    const emH = PORTAL_FONT_PX * 1.16;

    const solidCache = solidCacheRef.current;
    const glyphs: GlyphMetric[] = [];

    for (let i = 0; i < PORTAL_WORD.length; i++) {
      const ch = PORTAL_WORD[i];
      let solid = solidCache.get(ch);
      if (!solid) {
        solid = findGlyphSolidCenter(ch);
        solidCache.set(ch, solid);
      }

      const x0 = i === 0 ? 0 : ctx.measureText(PORTAL_WORD.slice(0, i)).width;
      const x1 = ctx.measureText(PORTAL_WORD.slice(0, i + 1)).width;
      const charW = Math.max(1, x1 - x0);

      glyphs.push({
        char: ch,
        index: i,
        x: x0 + charW * solid.relX,
        y: emY + emH * solid.relY,
        radius: PORTAL_FONT_PX * solid.relRadius,
        boxX: x0,
        boxY: emY + emH * solid.tightTopRatio * 0.35,
        boxW: charW,
        boxH: emH * clamp(solid.tightHeightRatio + 0.18, 0.72, 1),
      });
    }

    const centerY =
      fullMetrics.actualBoundingBoxAscent > 0
        ? (-fullMetrics.actualBoundingBoxAscent +
            (fullMetrics.actualBoundingBoxDescent || 0)) /
          2
        : emY + emH / 2;

    const wordM: WordMeasurement = {
      wordX: 0,
      wordY: emY,
      wordW,
      wordH: emH,
      centerX: wordW / 2,
      centerY,
      glyphs,
    };

    measurementRef.current = wordM;

    // Hitung posisi pixel 10 radio button hitbox di layar pada progress = 0 (min 44px touch height di mobile)
    const widthRatio = W < 640 ? 0.88 : 0.84;
    const baseScale = Math.max(
      0.1,
      Math.min((widthRatio * W) / wordM.wordW, (0.38 * H) / wordM.wordH)
    );
    const screenOriginX = W / 2 - wordM.centerX * baseScale;
    const screenOriginY = 0.46 * H - wordM.centerY * baseScale;

    const boxes: HitboxRect[] = glyphs.map((g) => {
      const rawH = g.boxH * baseScale;
      const touchH = Math.max(44, rawH);
      const topOffset = (touchH - rawH) / 2;
      return {
        left: screenOriginX + g.boxX * baseScale,
        top: screenOriginY + g.boxY * baseScale - topOffset,
        width: g.boxW * baseScale,
        height: touchH,
      };
    });

    setHitboxes(boxes);
    setIsReady(true);
    applyPortalFrame(progressRef.current);
  }, [applyPortalFrame]);

  // Synchronous Lenis scroll sync (0-frame phase lag + boundary-exact 0/1 rendering)
  useEffect(() => {
    measureAll();

    let portalDocTop = 4200;
    let vh = 900;
    let lastAppliedP = -1;

    const cacheMetrics = () => {
      const section = sectionRef.current;
      const pin = pinRef.current;
      if (!section || !pin) return;
      vh = pin.clientHeight || window.innerHeight || 900;
      portalDocTop = section.getBoundingClientRect().top + window.scrollY;
    };

    cacheMetrics();

    const onScrollY = (sy: number) => {
      const travel = PORTAL_LENGTH * vh;
      const rawP = clamp((sy - portalDocTop) / travel, 0, 1);

      const isBoundary =
        (rawP === 0 && lastAppliedP !== 0) ||
        (rawP === 1 && lastAppliedP !== 1);

      if (!isBoundary && Math.abs(rawP - lastAppliedP) < 0.0001) {
        return;
      }

      lastAppliedP = rawP;
      progressRef.current = rawP;
      applyPortalFrame(rawP);
    };

    const onResize = () => {
      measureAll();
      cacheMetrics();
      lastAppliedP = -1;
      onScrollY(getCurrentScrollY());
    };

    const ro = new ResizeObserver(() => {
      cacheMetrics();
      onScrollY(getCurrentScrollY());
    });
    ro.observe(document.body);

    onScrollY(getCurrentScrollY());
    const unsubscribe = subscribeLenisScroll(onScrollY);
    window.addEventListener("resize", onResize);

    return () => {
      ro.disconnect();
      unsubscribe();
      window.removeEventListener("resize", onResize);
    };
  }, [applyPortalFrame, measureAll]);

  const handleSelectLetter = (idx: number) => {
    if (progressRef.current >= 0.04) return;
    selectedIdxRef.current = idx;
    setSelectedIdx(idx);
    if (progressRef.current > 0) {
      applyPortalFrame(progressRef.current);
    }
  };

  return (
    <section
      id="Portofolio"
      ref={sectionRef}
      aria-label="PORTOFOLIO"
      data-gp-ready={isReady ? "true" : undefined}
      data-gp-motion="on"
      data-gp-choosing={isChoosing ? "true" : "false"}
      data-gp-entered={isEntered ? "true" : "false"}
      data-gp-focus={PORTAL_WORD[selectedIdx]}
      data-gp-focus-index={selectedIdx}
      data-portal-light="false"
      className="relative isolate w-full bg-[#030712] text-white"
      style={{ fontFamily: "Arial, sans-serif" }}
    >
      {/* ====================================================================
          [data-gp-pin]: Sticky 100svh Letter Portal Stage (z-[1])
         ==================================================================== */}
      <div
        ref={pinRef}
        data-gp-pin="true"
        className="sticky top-0 w-full h-[100svh] overflow-clip isolate z-[1]"
      >
        {/* 1. [data-gp-backdrop]: WebGL Topographic Contour Map over #030712 */}
        <div
          data-gp-backdrop="true"
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none"
        >
          <div className="relative w-full h-full pointer-events-none">
            <TopographyCanvas
              tone="dark"
              paused={topoPaused}
              className="relative overflow-hidden h-full w-full bg-[#030712]"
            />
            <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#030712] via-[#030712]/90 to-transparent pointer-events-none" />
          </div>
        </div>

        {/* 2. Viewport-Sized 2D Vector Canvas untuk "PORTOFOLIO" & White Portal Fill (#fafafa) */}
        <canvas
          ref={portalCanvasRef}
          data-gp-art="true"
          aria-hidden="true"
          className="absolute inset-0 z-[1] w-full h-full pointer-events-none"
          style={{ opacity: isReady ? 1 : 0 }}
        />

        {/* 3. Viewport-sized Light Topographic Contour Map (muncul halus saat portal terbuka ke #fafafa) */}
        <div
          ref={lightTopoWrapRef}
          aria-hidden="true"
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{ opacity: 0 }}
        >
          <TopographyCanvas
            tone="light"
            paused={!topoPaused}
            className="relative overflow-hidden h-full w-full"
          />
        </div>

        {/* 4. [data-gp-choices]: 10 Radio Hitboxes (Hover / Click selects target letter!) */}
        <div
          data-gp-choices="true"
          role="radiogroup"
          aria-label="Choose the letter to enter through"
          className="absolute inset-0 z-[3] pointer-events-none"
          style={{ visibility: isChoosing && isReady ? "visible" : "hidden" }}
        >
          {hitboxes.map((box, idx) => {
            const ch = PORTAL_WORD[idx];
            const checked = idx === selectedIdx;
            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                data-gp-letter={idx}
                aria-label={`${ch}, letter ${idx + 1} of 10`}
                disabled={!isChoosing}
                onPointerEnter={() => handleSelectLetter(idx)}
                onClick={() => handleSelectLetter(idx)}
                onFocus={() => handleSelectLetter(idx)}
                className="box-border absolute border-0 p-0 m-0 bg-transparent cursor-pointer pointer-events-auto focus-visible:outline-2 focus-visible:outline-[#fafafa] focus-visible:outline-offset-4"
                style={{
                  left: `${box.left.toFixed(2)}px`,
                  top: `${box.top.toFixed(2)}px`,
                  width: `${box.width.toFixed(2)}px`,
                  height: `${box.height.toFixed(2)}px`,
                }}
              />
            );
          })}
        </div>

        {/* 5. [data-gp-caption]: Subtle Bottom-Left Enter Arrow `↘` (persis referensi) */}
        <div
          ref={captionRef}
          data-gp-caption="true"
          className="absolute z-[3] inset-x-[8%] bottom-[9%] flex items-center justify-between gap-4 text-xs"
        >
          <a
            data-gp-enter="true"
            href="#Portofolio-content"
            aria-label="Masuk ke bagian Portofolio"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollToElement("Portofolio-Gallery", 0);
            }}
            className="inline-flex items-center gap-4 min-h-[44px] text-white/90 hover:text-white no-underline"
          >
            <span aria-hidden="true">↘</span>
          </a>
        </div>
      </div>

      {/* ====================================================================
          #Portofolio-content: Margin-Top (1.7 - 1) * 100svh = 70svh (z-[2])
          Persis seperti CSS :where(#Portofolio)[data-gp-motion=on] [data-gp-content]
         ==================================================================== */}
      <div
        id="Portofolio-content"
        ref={contentRef}
        data-gp-content="true"
        className="relative z-[2] mt-[70svh] min-h-[100svh] w-full bg-transparent text-[#09090b]"
        style={{
          opacity: 0,
          pointerEvents: isEntered ? "auto" : "none",
          fontFamily: "var(--font-body)",
        }}
      >
        <div className="relative z-10">{children}</div>
      </div>
    </section>
  );
}
