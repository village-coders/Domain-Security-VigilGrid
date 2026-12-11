import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function BrandLogo({ size = "md", showTagline = false }: BrandLogoProps) {
  const iconDim = size === "sm" ? 30 : size === "lg" ? 42 : 36;
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        style={{ width: iconDim, height: iconDim }}
        className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 via-cyan-500/15 to-slate-900 border border-emerald-400/30 shadow-[0_0_24px_rgba(16,185,129,0.2)]"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="w-5 h-5"
          aria-hidden="true"
        >
          <path
            d="M16 3L27 7.5V15.5C27 22.1 22.3 27.6 16 29.5C9.7 27.6 5 22.1 5 15.5V7.5L16 3Z"
            stroke="#10B981"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle
            cx="16"
            cy="15.5"
            r="5.5"
            stroke="#06B6D4"
            strokeWidth="1.4"
            strokeDasharray="2.5 2.5"
          />
          <circle cx="16" cy="15.5" r="2.2" fill="#10B981" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-semibold tracking-tight text-white`}
          style={{ fontFamily: "var(--font-display)" }}
        >
          Trace<span className="text-emerald-400">Guard</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 mt-1">
            Domain Security Portal
          </span>
        )}
      </div>
    </div>
  );
}
