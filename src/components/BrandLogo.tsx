interface BrandLogoProps {
  readonly variant?: "light" | "dark";
}

export function BrandLogo({ variant = "light" }: BrandLogoProps) {
  const isDark = variant === "dark";
  return (
    <span className={`brand-lockup${isDark ? " brand-lockup--dark" : ""}`}>
      <svg
        className="brand-svg"
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="4"
          fill={isDark ? "#fafaf8" : "#111211"}
        />
        {/* Architectural M-Portal Monogram */}
        <path
          d="M8.5 22.5V10.5L16 17.5L23.5 10.5V22.5"
          stroke={isDark ? "#111211" : "#fafaf8"}
          strokeWidth="2.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Architectural Forest / Botanical Sage Signature Mark */}
        <rect
          x="21.5"
          y="7.5"
          width="4"
          height="4"
          rx="1"
          fill={isDark ? "#14532d" : "#74e0a0"}
        />
      </svg>
      <span className="brand-wordmark">
        <strong>MỞ WEB</strong>
        <span>STUDIO</span>
      </span>
    </span>
  );
}
