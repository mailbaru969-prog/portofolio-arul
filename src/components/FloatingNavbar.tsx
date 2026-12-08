"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  getCurrentScrollY,
  smoothScrollToElement,
  subscribeLenisScroll,
} from "@/components/SmoothScrollProvider";

interface NavItem {
  id: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "Home", label: "Home", href: "#Home" },
  { id: "About", label: "About", href: "#About" },
  { id: "Portofolio", label: "Portfolio", href: "#Portofolio" },
  { id: "Contact", label: "Contact", href: "#Contact" },
];

interface CachedOffsets {
  Home: number;
  About: number;
  Portofolio: number;
  Contact: number;
  lightStart: number;
  vh: number;
}

export default function FloatingNavbar() {
  const [activeSection, setActiveSection] = useState<string>("Home");
  const [isLightSurface, setIsLightSurface] = useState<boolean>(false);
  const offsetsRef = useRef<CachedOffsets>({
    Home: 0,
    About: 1800,
    Portofolio: 4200,
    Contact: 9500,
    lightStart: 5000,
    vh: 900,
  });

  useEffect(() => {
    // Cache posisi dokumen hanya saat mount/resize (ZERO getBoundingClientRect reflow saat scroll!)
    const measureOffsets = () => {
      const sy = window.scrollY;
      const vh = window.innerHeight || 900;
      const getTop = (id: string, fallback: number) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + sy : fallback;
      };

      const portTop = getTop("Portofolio", 4200);
      offsetsRef.current = {
        Home: getTop("Home", 0),
        About: getTop("About", 1800),
        Portofolio: portTop,
        Contact: getTop("Contact", 9500),
        // Bidang putih #fafafa penuh di sekitar 0.58 * 1.7 * vh dari awal #Portofolio
        lightStart: portTop + 0.56 * 1.7 * vh - 80,
        vh,
      };
    };

    measureOffsets();

    const evaluateScroll = (sy: number) => {
      const o = offsetsRef.current;
      const trigger = sy + o.vh * 0.36;

      let current = "Home";
      if (trigger >= o.Contact) current = "Contact";
      else if (trigger >= o.Portofolio) current = "Portofolio";
      else if (trigger >= o.About) current = "About";

      setActiveSection((prev) => (prev === current ? prev : current));

      const nextLight = sy >= o.lightStart;
      setIsLightSurface((prev) => (prev === nextLight ? prev : nextLight));
    };

    const onResize = () => {
      measureOffsets();
      evaluateScroll(getCurrentScrollY());
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("resize", onResize);
    const unsubscribe = subscribeLenisScroll(evaluateScroll);
    evaluateScroll(getCurrentScrollY());

    return () => {
      ro.disconnect();
      unsubscribe();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="fixed top-2 sm:top-3 md:top-5 left-0 right-0 z-[9999] pointer-events-none">
      <div className="flex justify-center pt-6 sm:pt-7 md:pt-6 px-2 sm:px-3">
        <nav
          aria-label="Primary Navigation"
          className={`pointer-events-auto max-w-[calc(100vw-1rem)] flex items-center gap-0.5 sm:gap-2 md:gap-2.5 py-1.5 sm:py-2 px-1.5 sm:px-2.5 rounded-full relative backdrop-blur-[1.5px] transition-[background-color,box-shadow] duration-300 ${
            isLightSurface
              ? "bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_28px_rgba(15,23,42,0.10),0_2px_8px_rgba(15,23,42,0.05)]"
              : "bg-slate-950/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.20),0_8px_24px_rgba(0,0,0,0.22)]"
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;

            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveSection(item.id);
                  smoothScrollToElement(
                    item.id,
                    item.id === "Home" ? 0 : -12
                  );
                  if (window.location.hash) {
                    window.history.replaceState(
                      null,
                      "",
                      window.location.pathname + window.location.search
                    );
                  }
                }}
                className={`relative cursor-pointer text-[11px] sm:text-xs md:text-sm font-semibold px-2.5 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-2 lg:px-6 lg:py-2.5 rounded-full transition-colors duration-200 whitespace-nowrap font-display ${
                  isActive
                    ? "text-white"
                    : isLightSurface
                    ? "text-zinc-800 hover:text-zinc-950"
                    : "text-white/95 hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    transition={{
                      type: "spring",
                      stiffness: 340,
                      damping: 30,
                      mass: 0.6,
                    }}
                    className="absolute inset-0 rounded-full -z-10 bg-[#2c67ed] shadow-[0_6px_16px_rgba(44,103,237,0.32)]"
                  />
                )}

                <span className="relative z-10">{item.label}</span>

                {isActive && (
                  <motion.div
                    layoutId="active-nav-ghost"
                    transition={{
                      type: "spring",
                      stiffness: 280,
                      damping: 24,
                      mass: 0.65,
                    }}
                    className="absolute -top-9 sm:-top-11 md:-top-12 left-1/2 -translate-x-1/2 pointer-events-none"
                    style={{
                      filter:
                        "drop-shadow(rgba(15, 23, 42, 0.18) 0px 3px 6px)",
                    }}
                    aria-hidden="true"
                  >
                    <div className="relative w-12 h-12 scale-[0.76] sm:scale-90 md:scale-100 origin-bottom">
                      <motion.div
                        animate={{ y: [-1.4, -4.2, -1.4] }}
                        transition={{
                          duration: 2.6,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="absolute w-10 h-10 bg-white rounded-full left-1/2 -translate-x-1/2 will-change-transform"
                      >
                        <div
                          className="absolute w-2 h-2 bg-black rounded-full"
                          style={{ left: "25%", top: "40%" }}
                        />
                        <div
                          className="absolute w-2 h-2 bg-black rounded-full"
                          style={{ right: "25%", top: "40%" }}
                        />
                        <div
                          className="absolute w-2 h-1.5 bg-pink-300 rounded-full"
                          style={{ left: "15%", top: "55%", opacity: 0.65 }}
                        />
                        <div
                          className="absolute w-2 h-1.5 bg-pink-300 rounded-full"
                          style={{ right: "15%", top: "55%", opacity: 0.65 }}
                        />
                        <div
                          className="absolute w-4 h-2 border-b-2 border-black rounded-full"
                          style={{ left: "30%", top: "60%" }}
                        />
                      </motion.div>

                      <motion.div
                        animate={{ y: [0.6, -0.4, 0.6] }}
                        transition={{
                          duration: 2.6,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: 0.12,
                        }}
                        className="absolute -bottom-1 left-1/2 w-4 h-4 -translate-x-1/2 will-change-transform"
                      >
                        <div className="w-full h-full bg-white rotate-45 transform origin-center rounded-[2px]" />
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
