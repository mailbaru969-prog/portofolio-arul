"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code,
  Award,
  Trophy,
  ArrowRight,
  ExternalLink,
  Code2,
  X,
} from "lucide-react";
import {
  getCurrentScrollY,
  smoothScrollToElement,
  subscribeLenisScroll,
} from "@/components/SmoothScrollProvider";
import {
  PROJECTS_LIST,
  CERTIFICATES_LIST,
  AWARDS_LIST,
  type ProjectItem,
  type MediaCardItem,
} from "@/data/portfolioData";

export type PortfolioTab = "projects" | "certificates" | "awards";

interface PortfolioShowcaseProps {
  activeTab: PortfolioTab;
  onTabChange: (tab: PortfolioTab) => void;
}

const TABS: { id: PortfolioTab; label: string; icon: React.ReactNode }[] = [
  {
    id: "projects",
    label: "Projects",
    icon: <Code className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    id: "certificates",
    label: "Certificates",
    icon: <Award className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    id: "awards",
    label: "Awards",
    icon: <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/**
 * Sticky Vertical-to-Horizontal Showcase (#Portofolio-Gallery) — Zero-Lag Synchronous Lenis Track
 * - Mengupdate `translate3d(x, 0, 0)` secara sinkron pada tick `lenis.raf()` yang sama.
 */
export default function PortfolioShowcase({
  activeTab,
  onTabChange,
}: PortfolioShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [selectedMedia, setSelectedMedia] = useState<MediaCardItem | null>(
    null
  );

  useEffect(() => {
    if (!selectedProject && !selectedMedia) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        setSelectedMedia(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, selectedMedia]);

  useEffect(() => {
    let sectionTop = 0;
    let travel = 1800;
    let maxTranslate = 1800;
    let lastX = 1;

    const measure = () => {
      const sec = sectionRef.current;
      const track = trackRef.current;
      const vh = window.innerHeight || 900;
      const vw = window.innerWidth || 1440;
      if (sec) {
        sectionTop = sec.getBoundingClientRect().top + window.scrollY;
        travel = Math.max(1, sec.offsetHeight - vh);
      }
      if (track) {
        maxTranslate = Math.max(0, track.scrollWidth - vw + 64);
      }
    };

    const apply = (scrollY: number) => {
      const track = trackRef.current;
      if (!track) return;
      const p = clamp((scrollY - sectionTop) / travel, 0, 1);
      const t = clamp((p - 0.04) / 0.9, 0, 1);
      const x = -t * maxTranslate;
      if (Math.abs(x - lastX) < 0.05) return;
      lastX = x;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    };

    measure();
    const tId = setTimeout(() => {
      measure();
      lastX = 1;
      apply(getCurrentScrollY());
    }, 100);

    const unsubscribe = subscribeLenisScroll(apply);
    const ro = new ResizeObserver(() => {
      measure();
      lastX = 1;
      apply(getCurrentScrollY());
    });
    if (sectionRef.current) ro.observe(sectionRef.current);

    const onResize = () => {
      measure();
      lastX = 1;
      apply(getCurrentScrollY());
    };
    window.addEventListener("resize", onResize);

    return () => {
      clearTimeout(tId);
      unsubscribe();
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [activeTab]);

  const sectionHeightVh = 310;

  const handleSelectTab = (tabId: PortfolioTab) => {
    if (tabId === activeTab) return;
    onTabChange(tabId);
    if (sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      if (rect.top < -80) {
        smoothScrollToElement("Portofolio-Gallery", 0);
      }
    }
  };

  return (
    <>
      <section
        id="Portofolio-Gallery"
        ref={sectionRef}
        style={{ height: `${sectionHeightVh}vh` }}
        className="scroll-mt-12 relative z-10 w-full bg-transparent text-zinc-900"
      >
        <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-start md:justify-between overflow-hidden bg-transparent z-10 pt-20 sm:pt-24 md:pt-24 lg:pt-28 pb-4 sm:pb-6">
          {/* Header & Tab Bar */}
          <div className="w-full px-5 sm:px-8 md:px-[8%] lg:px-[10%]">
            <div className="text-center pb-2.5 sm:pb-3">
              <h2
                className="section-label text-3xl sm:text-4xl md:text-5xl font-black tracking-tight"
                style={{ color: "rgb(9, 9, 11)" }}
              >
                Portofolio
              </h2>
            </div>

            <div className="relative flex rounded-2xl w-full max-w-3xl mx-auto bg-white p-1.5 sm:p-2 soft-tabbar-shadow mt-2">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    className={`relative flex-1 flex flex-col items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2.5 sm:py-3 md:py-3.5 text-xs sm:text-sm md:text-[0.95rem] font-semibold rounded-xl mx-0.5 transition-colors duration-200 cursor-pointer font-display ${
                      isActive
                        ? "text-white"
                        : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/70"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="showcase-active-tab-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                          mass: 0.6,
                        }}
                        className="absolute inset-0 rounded-xl bg-[#2c67ed] shadow-[0_8px_18px_rgba(44,103,237,0.28),0_2px_6px_rgba(44,103,237,0.16)]"
                      />
                    )}
                    <span className="relative z-10">{tab.icon}</span>
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pure GPU Horizontal Track */}
          <div className="w-full overflow-visible flex-1 flex items-center relative z-10 pt-3 sm:pt-4 md:pt-0 md:my-auto">
            <div
              ref={trackRef}
              className="flex items-stretch gap-4 sm:gap-6 md:gap-7 lg:gap-8 px-5 sm:px-8 md:px-[8%] lg:px-[10%] py-2 sm:py-4 md:py-6 flex-nowrap w-max will-change-transform"
            >
              {activeTab === "projects" &&
                PROJECTS_LIST.map((project) => (
                  <div
                    key={project.id}
                    className="w-[84vw] max-w-[330px] sm:w-[360px] sm:max-w-none md:w-[410px] lg:w-[460px] flex-shrink-0 transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="group relative w-full h-full">
                      <div className="relative overflow-hidden rounded-2xl bg-white soft-card-shadow h-full flex flex-col justify-between">
                        <div className="relative p-4 sm:p-5 z-10 flex flex-col justify-between h-full">
                          <div className="relative overflow-hidden rounded-xl bg-zinc-100">
                            <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={project.imageUrl}
                                alt={project.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover aspect-[16/10] md:aspect-[16/8]"
                              />
                            </div>
                          </div>

                          <div className="mt-4 space-y-2.5">
                            <h3 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight font-display">
                              {project.title}
                            </h3>
                            <p className="text-zinc-600 text-sm leading-relaxed line-clamp-3 md:line-clamp-2">
                              {project.description}
                            </p>
                            <div className="pt-3 flex items-center justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => setSelectedProject(project)}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white bg-[#2c67ed] hover:bg-[#1d4ed8] shadow-sm transition-[transform,background-color] duration-200 hover:scale-[1.03] active:scale-95 focus:outline-none cursor-pointer font-display"
                              >
                                <span className="text-sm">Details</span>
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

              {activeTab === "certificates" &&
                CERTIFICATES_LIST.map((cert) => (
                  <div
                    key={cert.id}
                    onClick={() => setSelectedMedia(cert)}
                    className="w-[84vw] max-w-[330px] sm:w-[360px] sm:max-w-none md:w-[410px] lg:w-[460px] flex-shrink-0 flex flex-col justify-between rounded-2xl bg-white p-3.5 sm:p-4 soft-card-shadow transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="w-full">
                      <div className="relative overflow-hidden rounded-xl bg-zinc-100 cursor-pointer group">
                        <div
                          className="w-full bg-zinc-100 flex items-center justify-center overflow-hidden"
                          style={{ aspectRatio: "4 / 3" }}
                        >
                          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={cert.imageUrl}
                              alt={cert.title}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

              {activeTab === "awards" &&
                AWARDS_LIST.map((award) => (
                  <div
                    key={award.id}
                    onClick={() => setSelectedMedia(award)}
                    className="w-[84vw] max-w-[330px] sm:w-[360px] sm:max-w-none md:w-[410px] lg:w-[460px] flex-shrink-0 flex flex-col justify-between rounded-2xl bg-white p-3.5 sm:p-4 soft-card-shadow transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="w-full">
                      <div className="relative overflow-hidden rounded-xl bg-zinc-100 cursor-pointer group">
                        <div
                          className="w-full bg-zinc-100 flex items-center justify-center overflow-hidden"
                          style={{ aspectRatio: "4 / 3" }}
                        >
                          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={award.imageUrl}
                              alt={award.title}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modal Detail Proyek */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-[10000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[90svh] overflow-y-auto p-5 sm:p-7 md:p-8 shadow-2xl relative text-zinc-900"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Tutup modal"
                className="absolute top-5 right-5 w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden bg-zinc-100 mb-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <h3 className="text-2xl font-bold font-display text-zinc-900">
                {selectedProject.title}
              </h3>
              <p className="text-zinc-600 text-sm sm:text-base leading-relaxed mt-3 whitespace-pre-line max-h-48 overflow-y-auto custom-scrollbar pr-2">
                {selectedProject.description}
              </p>

              <div className="flex flex-wrap gap-2 mt-4">
                {selectedProject.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-[#2c67ed]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[140px] py-3 px-5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors font-display"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Live Demo</span>
                </a>
                <a
                  href={selectedProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[140px] py-3 px-5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold text-sm flex items-center justify-center gap-2 transition-colors font-display"
                >
                  <Code2 className="w-4 h-4" />
                  <span>Source Code</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Preview Sertifikat / Award */}
      <AnimatePresence>
        {selectedMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMedia(null)}
            className="fixed inset-0 z-[10000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[90svh] overflow-y-auto p-5 sm:p-6 shadow-2xl relative text-zinc-900"
            >
              <button
                type="button"
                onClick={() => setSelectedMedia(null)}
                aria-label="Tutup preview"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedMedia.imageUrl}
                  alt={selectedMedia.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-display">
                {selectedMedia.title}
              </h3>
              <p className="text-sm text-zinc-500 mt-1">
                {selectedMedia.issuer} &bull; {selectedMedia.year}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
