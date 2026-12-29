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
    size === "sm" ? "h-16" : size === "lg" ? "h-28" : "h-20";

  return (
    <div className="inline-flex flex-col items-start select-none">
      <div
        className={
          inverted
            ? "inline-flex items-center rounded-xl bg-white/95 px-2.5 py-1.5 shadow-sm"
            : "inline-flex items-center"
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/accessguard-logo.png?v=9"
          alt="Access Guards — Domain Security"
          className={`${heightClass} w-auto block object-contain`}
        />
      </div>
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
