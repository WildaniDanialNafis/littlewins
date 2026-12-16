import type { SVGProps } from "react";

export function LittleMascot(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Maskot LittleWins"
      className={`chibi-mascot ${props.className ?? ""}`}
      {...props}
    >
      <circle cx="60" cy="60" r="56" fill="#F6EEDB" />
      <path d="M24 70c2-27 15-45 36-45s34 18 36 45c-5 9-18 17-36 17S29 79 24 70Z" fill="#2E8B68" />
      <path d="M31 67c0-17 12-31 29-31s29 14 29 31c0 11-10 25-29 25S31 78 31 67Z" fill="#FFE5C5" />
      <path d="M26 64c5-27 18-39 34-39 17 0 30 13 34 39-7-8-15-12-24-12H48c-9 0-16 4-22 12Z" fill="#3D9A78" />
      <circle cx="48" cy="66" r="3.2" fill="#334C42" />
      <circle cx="72" cy="66" r="3.2" fill="#334C42" />
      <path d="M55 77c3 2.5 7 2.5 10 0" fill="none" stroke="#9D6956" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="39" cy="74" r="5.2" fill="#F1B5AC" opacity=".7" />
      <circle cx="81" cy="74" r="5.2" fill="#F1B5AC" opacity=".7" />
      <path d="M38 88c6 7 14 10 22 10s16-3 22-10v13c-6 7-13 11-22 11s-16-4-22-11Z" fill="#F4DDBB" />
      <path d="M31 43c-5 0-11 5-12 11 5 2 11 1 15-3" fill="#C9A958" />
      <path d="M89 43c5 0 11 5 12 11-5 2-11 1-15-3" fill="#C9A958" />
      <path d="M60 8l2.4 5.1 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8Z" fill="#C9A958" />
    </svg>
  );
}
