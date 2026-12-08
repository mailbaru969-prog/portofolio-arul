"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { FileText, Code, ChevronDown } from "lucide-react";
import TopographyCanvas from "@/components/TopographyCanvas";
import { smoothScrollToElement } from "@/components/SmoothScrollProvider";
import {
  PROFILE_DATA,
  EDUCATION_LIST,
  EXPERIENCE_LIST,
  PROJECTS_LIST,
  CERTIFICATES_LIST,
  AWARDS_LIST,
  type TimelineItem,
} from "@/data/portfolioData";

interface AboutSectionProps {
  onSelectPortfolioTab: (tab: "projects" | "certificates" | "awards") => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Liquid Spring Radial Spotlight Photo Reveal (Zero React Re-render!)
 * - Lingkaran senter mengejar kursor secara elastis (`useSpring`)
 * - Radius senter mekar membesar (0px -> 122px) saat kursor masuk & menyusut halus saat keluar
 */
function InteractiveProfilePhoto() {
  const [isHovering, setIsHovering] = useState(false);
  const rawX = useMotionValue(250);
  const rawY = useMotionValue(250);
  const rawRadius = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 380, damping: 30, mass: 0.2 });
  const smoothY = useSpring(rawY, { stiffness: 380, damping: 30, mass: 0.2 });
  const smoothRadius = useSpring(rawRadius, {
    stiffness: 280,
    damping: 26,
    mass: 0.25,
  });

  const radialMask = useMotionTemplate`radial-gradient(${smoothRadius}px at ${smoothX}px ${smoothY}px, black 62%, transparent 100%)`;
  const baseInverseMask = useTransform(
    [smoothRadius, smoothX, smoothY],
    ([r, x, y]: number[]) =>
      r < 0.8
        ? "none"
        : `radial-gradient(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent 52%, rgba(0,0,0,0.45) 74%, black 98%)`
  );
  const revealOpacity = useTransform(smoothRadius, (r) => (r < 0.8 ? 0 : 1));

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    rawX.jump(x);
    rawY.jump(y);
    rawRadius.set(122);
    setIsHovering(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set(e.clientX - rect.left);
    rawY.set(e.clientY - rect.top);
    if (!isHovering) {
      rawRadius.set(122);
      setIsHovering(true);
    }
  };

  const handlePointerLeave = () => {
    rawRadius.set(0);
    setIsHovering(false);
  };

  return (
    <div className="flex justify-center items-center w-full max-w-md mx-auto lg:max-w-none">
      <div className="relative group flex-shrink-0">
        <div
          className="relative z-10"
          style={{
            maskImage: "linear-gradient(black 75%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(black 75%, transparent 100%)",
            isolation: "isolate",
          }}
        >
          <div
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="w-[min(300px,80vw)] h-[min(300px,80vw)] sm:w-[380px] sm:h-[380px] md:w-[420px] md:h-[420px] lg:w-[340px] lg:h-[340px] xl:w-[460px] xl:h-[460px] 2xl:w-[500px] 2xl:h-[500px] cursor-none relative select-none mx-auto"
          >
            {/* GANTI GAMBAR: Foto profil utama di PROFILE_DATA.profileImageUrl */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskImage: baseInverseMask,
                WebkitMaskImage: baseInverseMask,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PROFILE_DATA.profileImageUrl}
                alt={PROFILE_DATA.name}
                decoding="async"
                className="w-full h-full object-contain object-bottom pointer-events-none"
              />
            </motion.div>

            {/* Hint kilas Spiderman sekali saat pertama kali tampil (sesuai referensi) */}
            <div
              className="absolute inset-0 pointer-events-none z-10 opacity-0"
              style={{
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskImage:
                  "radial-gradient(115px at 50% 34%, black 58%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(115px at 50% 34%, black 58%, transparent 100%)",
                animation: "spiderman-hint-once 2.8s ease 0.8s forwards",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PROFILE_DATA.profileRevealImageUrl}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-contain object-bottom"
              />
            </div>

            {/* Layer Reveal Kedua (Spider-Man) dengan spring mekar & menyusut mulus */}
            <motion.div
              className="absolute inset-0 pointer-events-none z-10"
              style={{
                opacity: revealOpacity,
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskImage: radialMask,
                WebkitMaskImage: radialMask,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PROFILE_DATA.profileRevealImageUrl}
                alt="Reveal"
                decoding="async"
                className="w-full h-full object-contain object-bottom"
              />
            </motion.div>

            {isHovering && (
              <motion.div
                style={{
                  x: rawX,
                  y: rawY,
                }}
                className="absolute left-0 top-0 w-2.5 h-2.5 -ml-1.25 -mt-1.25 rounded-full pointer-events-none z-50 bg-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.55)] will-change-transform"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineColumn({
  title,
  items,
  scrollable = false,
}: {
  title: string;
  items: TimelineItem[];
  scrollable?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollBoxRef = useRef<HTMLDivElement>(null);

  const handleScrollNext = () => {
    if (!scrollBoxRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollBoxRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 16) {
      scrollBoxRef.current.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      scrollBoxRef.current.scrollBy({ top: 150, behavior: "smooth" });
    }
  };

  return (
    <div className="flex flex-col justify-between min-w-0">
      <div>
        <h4 className="text-xl font-bold text-white mb-6 font-display">
          {title}
        </h4>

        <div
          ref={scrollable ? scrollBoxRef : undefined}
          data-lenis-prevent={scrollable ? "true" : undefined}
          className={
            scrollable
              ? "relative overflow-y-auto px-2 pt-3.5 pb-2 overscroll-contain max-h-[360px] no-scrollbar"
              : "relative pt-2 pb-2 px-2"
          }
        >
          <div>
            {items.map((item, idx) => {
              const isActive = idx === activeIndex;
              const isLast = idx === items.length - 1;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{
                    opacity: isActive ? 1 : 0.48,
                    y: 0,
                  }}
                  whileHover={{ opacity: isActive ? 1 : 0.92, x: 3 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.06, 0.24),
                    ease: EASE_OUT_EXPO,
                  }}
                  onClick={() => setActiveIndex(idx)}
                  className="relative flex items-start group cursor-pointer pb-6 sm:pb-7"
                >
                  {!isLast && (
                    <div
                      className="absolute left-[17px] top-9 bottom-0 w-[2px] bg-white/15 z-0"
                      aria-hidden="true"
                    />
                  )}

                  <div className="relative z-10 flex-shrink-0 mr-4 sm:mr-5">
                    <motion.div
                      animate={{
                        scale: isActive ? 1.07 : 1,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 22,
                      }}
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-colors duration-300 ${
                        isActive
                          ? "bg-white text-zinc-950 shadow-[0_0_20px_rgba(255,255,255,0.38)] ring-4 ring-white/15"
                          : "bg-zinc-900/90 text-zinc-400 border border-white/20 group-hover:border-white/40 group-hover:text-zinc-200"
                      }`}
                    >
                      {idx + 1}
                    </motion.div>
                  </div>

                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 p-1 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {item.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.logoUrl}
                            alt={item.organization}
                            width={40}
                            height={40}
                            loading="lazy"
                            className="w-full h-full object-contain rounded-lg"
                          />
                        ) : (
                          <span className="text-xs font-bold text-[#60a5fa] font-display">
                            {item.initials}
                          </span>
                        )}
                      </div>
                      <span className="text-sm sm:text-base font-semibold text-zinc-200 truncate">
                        {item.organization}
                      </span>
                      <span className="ml-auto flex-shrink-0 text-xs px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 font-medium">
                        {item.period}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center">
                      <h5 className="text-base sm:text-lg font-bold text-white tracking-tight">
                        {item.role}
                      </h5>
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400 flex-wrap">
                      <span>{item.location}</span>
                      <span className="text-zinc-600">•</span>
                      <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-zinc-300 font-medium">
                        {item.type}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {scrollable && (
        <div className="relative border-t border-dashed border-white/15 pt-3 mt-4 flex items-center justify-center">
          <button
            type="button"
            onClick={handleScrollNext}
            className="text-xs font-mono text-zinc-400 tracking-wider flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group"
          >
            <span>SCROLL FOR MORE</span>
            <ChevronDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
          </button>
        </div>
      )}
    </div>
  );
}

const BACK_FOLDER_MASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 340 272'%3E%3Cpath fill='%23000' d='M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z'/%3E%3C/svg%3E")`;
const FRONT_FOLDER_MASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 340 198'%3E%3Cpath fill='%23000' d='M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z'/%3E%3C/svg%3E")`;

interface VerbatimGlassFolderProps {
  idSuffix: string;
  count: number;
  label: string;
  sheets: { title: string; imageUrl: string }[];
  onNavigateToShowcase: () => void;
}

/**
 * 3D Glass Folder (.gf-root) dengan 120fps rAF Lerp Pointer Tilt (Zero React Re-render!)
 */
function VerbatimGlassFolder({
  idSuffix,
  count,
  label,
  sheets,
  onNavigateToShowcase,
}: VerbatimGlassFolderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const targetTilt = useRef({ px: 0, py: 0 });
  const currentTilt = useRef({ px: 0, py: 0 });
  const rafRef = useRef<number | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const animateTilt = () => {
    const dx = targetTilt.current.px - currentTilt.current.px;
    const dy = targetTilt.current.py - currentTilt.current.py;
    currentTilt.current.px += dx * 0.14;
    currentTilt.current.py += dy * 0.14;

    if (rootRef.current) {
      rootRef.current.style.setProperty(
        "--gf-px",
        currentTilt.current.px.toFixed(4)
      );
      rootRef.current.style.setProperty(
        "--gf-py",
        currentTilt.current.py.toFixed(4)
      );
    }

    if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
      rafRef.current = requestAnimationFrame(animateTilt);
    } else {
      rafRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    targetTilt.current.px = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetTilt.current.py = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(animateTilt);
    }
  };

  const handlePointerLeave = () => {
    targetTilt.current.px = 0;
    targetTilt.current.py = 0;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(animateTilt);
    }
    setMenuOpen(false);
  };

  const previewItems = sheets.slice(0, 4);
  const slots = [-1.5, -0.5, 0.5, 1.5];

  return (
    <div className="flex flex-col items-center max-w-full">
      <div className="scale-[0.88] sm:scale-95 md:scale-95 lg:scale-[0.86] xl:scale-100 origin-top">
        <div
          ref={rootRef}
          className="gf-root"
          data-tone="dark"
          data-place="bottom-left"
          data-entered="true"
          data-open={isOpen ? "true" : undefined}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{
            width: "320px",
            height: "306.824px",
          }}
        >
        <div
          className="gf-stage"
          style={{ transform: "translateY(50.8235px) scale(0.941176)" }}
        >
          <div className="gf-tilt">
            <div className="gf-shadow" aria-hidden="true" />

            <div
              className="gf-back"
              aria-hidden="true"
              style={{
                maskImage: BACK_FOLDER_MASK,
                WebkitMaskImage: BACK_FOLDER_MASK,
                maskSize: "100% 100%",
                WebkitMaskSize: "100% 100%",
                maskRepeat: "no-repeat",
              }}
            >
              <div className="gf-back-sheen" />
            </div>

            <svg
              className="gf-rim gf-back-rim"
              viewBox="0 0 340 272"
              aria-hidden="true"
            >
              <path d="M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z" />
            </svg>

            <div className="gf-files">
              {previewItems.map((sheet, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={onNavigateToShowcase}
                  className="gf-sheet gf-sheet--art"
                  style={
                    {
                      "--gf-depth": previewItems.length - 1 - idx,
                      "--gf-slot": slots[idx] ?? 0,
                      "--gf-jx": `${(idx - 1.5) * 3}px`,
                      "--gf-jr": `${(idx - 1.5) * 1.1}deg`,
                    } as React.CSSProperties
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sheet.imageUrl}
                    alt=""
                    width={272}
                    height={184}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="gf-sheet-art"
                  />
                </button>
              ))}
            </div>

            <div
              className="gf-front"
              style={{
                maskImage: FRONT_FOLDER_MASK,
                WebkitMaskImage: FRONT_FOLDER_MASK,
                maskSize: "100% 100%",
                WebkitMaskSize: "100% 100%",
                maskRepeat: "no-repeat",
              }}
            >
              <div className="gf-tint" aria-hidden="true" />
              <div className="gf-spec" aria-hidden="true" />
              <svg
                className="gf-rim gf-front-rim"
                viewBox="0 0 340 198"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id={`gf-rim-${idSuffix}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
                    <stop offset="0.35" stopColor="#fff" stopOpacity="0.35" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0.12" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z"
                  stroke={`url(#gf-rim-${idSuffix})`}
                />
              </svg>

              <button
                type="button"
                className="gf-hit"
                aria-expanded={isOpen}
                aria-label={`Open ${label}, ${previewItems.length} items`}
                onClick={() => setIsOpen((prev) => !prev)}
              />

              <div className="gf-label">
                <span className="gf-meta">{count}</span>
                <span className="gf-title">{label}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="gf-key"
              aria-label={`More options for ${label}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <svg className="gf-glyph" viewBox="0 0 30 12" aria-hidden="true">
                <rect x="1" y="1.5" width="8" height="9" rx="3.4" />
                <rect x="11" y="1.5" width="8" height="9" rx="3.4" />
                <rect x="21" y="1.5" width="8" height="9" rx="3.4" />
              </svg>
            </button>

            {menuOpen && (
              <div className="gf-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsOpen((prev) => !prev);
                  }}
                  className="gf-menu-item"
                >
                  {isOpen ? "Tutup Preview Folder" : "Buka Isi Folder"}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigateToShowcase();
                  }}
                  className="gf-menu-item"
                >
                  Lihat Semua {label} &rarr;
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

export default function AboutSection({
  onSelectPortfolioTab,
}: AboutSectionProps) {
  const handleNavigateTab = (tab: "projects" | "certificates" | "awards") => {
    onSelectPortfolioTab(tab);
    smoothScrollToElement("Portofolio-Gallery", 0);
  };

  return (
    <section
      id="About"
      className="scroll-mt-16 h-auto pb-16 lg:pb-[10%] text-white px-5 sm:px-8 md:px-10 lg:px-[6%] xl:px-[10%] pt-24 sm:pt-28 lg:pt-28 bg-[#030712] relative z-10 overflow-x-clip"
    >
      {/* Sticky 100svh wrapper membatasi ukuran kanvas WebGL menjadi seukuran layar (bukan 2500px) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="sticky top-0 h-[100svh] w-full">
          <TopographyCanvas
            tone="dark"
            className="relative w-full h-full"
          />
        </div>
      </div>

      <div className="relative z-10 w-full mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="text-center lg:mb-10 mb-4 sm:mb-8 px-[5%]"
        >
          <h2 className="section-label mx-auto">About Me</h2>
        </motion.div>

        <div className="w-full mx-auto pt-4 sm:pt-10 lg:pt-6 relative">
          {/* Desktop (lg+) 3-Column Grid */}
          <div className="hidden lg:grid lg:grid-cols-[2.3fr_2.8fr_2.1fr] xl:grid-cols-[2.5fr_3fr_2fr] gap-5 xl:gap-6 items-center">
            <motion.div
              initial={{ opacity: 0, x: -32 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
              className="relative z-20 min-w-0 space-y-6 text-left"
            >
              <h3 className="text-4xl lg:text-4xl xl:text-6xl 2xl:text-7xl font-bold tracking-tight leading-tight font-display">
                <span className="grad-vi block">{PROFILE_DATA.greeting}</span>
                <span className="block text-white mt-1 whitespace-nowrap">
                  {PROFILE_DATA.nameLine1}
                </span>
                <span className="block text-white whitespace-nowrap">
                  {PROFILE_DATA.nameLine2}
                </span>
              </h3>
              <div className="mt-8">
                <motion.a
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  href={PROFILE_DATA.cvUrl}
                  target={
                    PROFILE_DATA.cvUrl.startsWith("http") ? "_blank" : undefined
                  }
                  rel={
                    PROFILE_DATA.cvUrl.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-[#2c67ed] hover:bg-[#1d4ed8] transition-colors duration-200 text-white whitespace-nowrap font-display shadow-[0_8px_20px_rgba(44,103,237,0.28)]"
                >
                  <FileText className="w-4 h-4" />
                  <span>View CV</span>
                </motion.a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 32, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
              className="min-w-0 flex justify-center items-end"
            >
              <InteractiveProfilePhoto />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 32 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
              className="relative z-20 min-w-0 space-y-6 text-left"
            >
              <div
                className="text-base sm:text-lg leading-relaxed"
                style={{ color: "var(--col-muted)" }}
              >
                <p>{PROFILE_DATA.bio}</p>
              </div>
              <div className="mt-8">
                <motion.a
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  href="#Portofolio-Gallery"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScrollToElement("Portofolio-Gallery", 0);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-[#2c67ed] hover:bg-[#1d4ed8] transition-colors duration-200 text-white whitespace-nowrap font-display shadow-[0_8px_20px_rgba(44,103,237,0.28)]"
                >
                  <Code className="w-4 h-4" />
                  <span>View Projects</span>
                </motion.a>
              </div>
            </motion.div>
          </div>

          {/* Mobile & Tablet (<lg) Stack */}
          <div className="flex lg:hidden flex-col items-start md:items-center gap-6 max-w-2xl mx-auto">
            <div className="flex justify-center w-full">
              <InteractiveProfilePhoto />
            </div>

            <h3 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight text-left md:text-center w-full font-display">
              <span className="grad-vi block">{PROFILE_DATA.greeting}</span>
              <span className="block text-white mt-1">{PROFILE_DATA.name}</span>
            </h3>

            <div
              className="text-sm sm:text-base md:text-lg leading-relaxed text-left md:text-center w-full"
              style={{ color: "var(--col-muted)" }}
            >
              <p>{PROFILE_DATA.bio}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:justify-center">
              <a
                href={PROFILE_DATA.cvUrl}
                target={
                  PROFILE_DATA.cvUrl.startsWith("http") ? "_blank" : undefined
                }
                rel={
                  PROFILE_DATA.cvUrl.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                className="w-full sm:flex-1 md:flex-initial md:min-w-[200px] px-6 py-3 rounded-xl font-semibold bg-[#2c67ed] hover:bg-[#1d4ed8] transition-colors duration-200 flex items-center justify-center gap-2 text-white font-display"
              >
                <FileText className="w-4 h-4" />
                <span>View CV</span>
              </a>
              <a
                href="#Portofolio-Gallery"
                onClick={(e) => {
                  e.preventDefault();
                  smoothScrollToElement("Portofolio-Gallery", 0);
                }}
                className="w-full sm:flex-1 md:flex-initial md:min-w-[200px] px-6 py-3 rounded-xl font-semibold bg-[#2c67ed] hover:bg-[#1d4ed8] transition-colors duration-200 flex items-center justify-center gap-2 text-white font-display"
              >
                <Code className="w-4 h-4" />
                <span>View Projects</span>
              </a>
            </div>
          </div>

          {/* Timeline 2 Kolom */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mt-14"
          >
            <TimelineColumn title="Education" items={EDUCATION_LIST} />
            <TimelineColumn
              title="Experience"
              items={EXPERIENCE_LIST}
              scrollable
            />
          </motion.div>

          {/* 3 Interactive 3D Glass Folder Cards dengan Mobile-First Breakpoints (base -> md -> lg) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-6 sm:gap-y-10 md:gap-y-12 gap-x-4 lg:gap-x-6 xl:gap-x-8 mt-10 sm:mt-14 lg:mt-16 justify-items-center">
            {[
              {
                idSuffix: "r1",
                count: PROJECTS_LIST.length,
                label: "Projects",
                tab: "projects" as const,
                sheets: PROJECTS_LIST.map((p) => ({
                  title: p.title,
                  imageUrl: p.imageUrl,
                })),
              },
              {
                idSuffix: "r2",
                count: CERTIFICATES_LIST.length,
                label: "Certificates",
                tab: "certificates" as const,
                sheets: CERTIFICATES_LIST.map((c) => ({
                  title: c.title,
                  imageUrl: c.imageUrl,
                })),
              },
              {
                idSuffix: "r3",
                count: AWARDS_LIST.length,
                label: "Awards",
                tab: "awards" as const,
                sheets: AWARDS_LIST.map((a) => ({
                  title: a.title,
                  imageUrl: a.imageUrl,
                })),
              },
            ].map((folder, i) => (
              <motion.div
                key={folder.idSuffix}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.75,
                  delay: i * 0.1,
                  ease: EASE_OUT_EXPO,
                }}
                className={
                  i === 2
                    ? "md:col-span-2 lg:col-span-1 flex justify-center w-full"
                    : "flex justify-center w-full"
                }
              >
                <VerbatimGlassFolder
                  idSuffix={folder.idSuffix}
                  count={folder.count}
                  label={folder.label}
                  sheets={folder.sheets}
                  onNavigateToShowcase={() => handleNavigateTab(folder.tab)}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
