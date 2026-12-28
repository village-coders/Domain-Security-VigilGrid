import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  inverted?: boolean;
}

export function BrandLogo({
  size = "md",
  showTagline = false,
  inverted = false,
}: BrandLogoProps) {
  const heightClass =
    size === "sm" ? "h-10" : size === "lg" ? "h-14" : "h-12";

  return (
    <div className="inline-flex flex-col items-start select-none">
      {/* Unified single-color icon + wordmark logo image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={
          inverted
            ? "/accessguard-logo-full-white.svg?v=7"
            : "/accessguard-logo-full.svg?v=7"
        }
        alt="AccessGuard"
        className={`${heightClass} w-auto block object-contain`}
      />
      {showTagline && (
        <span
          className={`text-[10px] font-mono uppercase tracking-[0.18em] mt-1 pl-0.5 ${
            inverted ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Domain Security Portal
        </span>
      )}
    </div>
  );
}
