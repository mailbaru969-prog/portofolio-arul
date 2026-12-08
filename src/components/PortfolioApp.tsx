"use client";

import { useState } from "react";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import FloatingNavbar from "@/components/FloatingNavbar";
import ParallaxHero from "@/components/ParallaxHero";
import AboutSection from "@/components/AboutSection";
import PortfolioPortal from "@/components/PortfolioPortal";
import PortfolioShowcase, {
  type PortfolioTab,
} from "@/components/PortfolioShowcase";
import PerspectiveGallery from "@/components/PerspectiveGallery";
import ContactAndGuestbook from "@/components/ContactAndGuestbook";
import Footer from "@/components/Footer";

export default function PortfolioApp() {
  const [activePortfolioTab, setActivePortfolioTab] =
    useState<PortfolioTab>("projects");

  return (
    <SmoothScrollProvider>
      <div className="relative min-h-screen w-full max-w-[100vw] overflow-x-clip bg-[#030712]">
        {/* 1. Verbatim Fixed Global Dark Backdrop */}
        <div
          data-slot="cinematic-dark-background"
          aria-hidden="true"
          className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#030712]"
        />

        {/* 2. Floating Glassmorphism Navbar + Ghost Mascot */}
        <FloatingNavbar />

        {/* Main Content */}
        <main className="relative z-10 w-full">
          {/* 3. Multi-Layer 2-Stage Parallax Hero (#Home) */}
          <ParallaxHero />

          {/* 4. About Me (3-Col Desktop + Spotlight Photo Reveal + Timelines + .gf-root Glass Folders) */}
          <AboutSection onSelectPortfolioTab={setActivePortfolioTab} />

          {/* 5. Scroll-Pinned 10-Letter Zoom Portal Gate (#Portofolio -> #Portofolio-content) */}
          <PortfolioPortal>
            {/* 6. Scroll-Linked Horizontal Showcase (#Portofolio-Gallery) */}
            <PortfolioShowcase
              activeTab={activePortfolioTab}
              onTabChange={setActivePortfolioTab}
            />

            {/* 7. Sticky 3D Z-Axis Fly-Through Perspective Gallery (#Gallery) */}
            <PerspectiveGallery />

            {/* 8. Contact Form & Guestbook (#Contact) */}
            <ContactAndGuestbook />

            {/* 9. Footer */}
            <Footer />
          </PortfolioPortal>
        </main>
      </div>
    </SmoothScrollProvider>
  );
}
