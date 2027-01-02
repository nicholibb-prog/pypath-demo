import { useId } from "react";

export function Flame({ lit, className = "h-6 w-6" }: { lit: boolean; className?: string }) {
  const gid = `flame-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" className={`${className} ${lit ? "flame-lit" : ""}`} aria-hidden>
      <path
        d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.2 1-3.8 2.2-5 .2 1.6 1 2.7 2.3 3.2C11 8.6 11.3 5.2 12 2Z"
        fill={lit ? `url(#${gid})` : "currentColor"}
        opacity={lit ? 1 : 0.25}
      />
      <defs>
        <linearGradient id={gid} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f97316" />
          <stop offset="1" stopColor="#facc15" />
        </linearGradient>
      </defs>
    </svg>
  );
}
