"use client";

import { PROFILE_DATA } from "@/data/portfolioData";
import { smoothScrollToElement } from "@/components/SmoothScrollProvider";

export default function Footer() {
  return (
    <footer className="relative z-10 bg-transparent pt-2 pb-6 px-4">
      <div className="mx-auto text-center">
        <hr className="mb-4 border-zinc-200 mx-auto lg:mb-6 text-center max-w-6xl" />
        <span className="block text-sm pb-2 text-zinc-500 text-center">
          © 2026{" "}
          <a
            href="#Home"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollToElement("Home", 0);
            }}
            className="font-medium text-zinc-700 hover:text-[#2c67ed] hover:underline transition-colors"
          >
            {PROFILE_DATA.brandName}
          </a>
          . All Rights Reserved.
        </span>
      </div>
    </footer>
  );
}
