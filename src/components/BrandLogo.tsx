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
          rx="8"
          fill={isDark ? "#18181b" : "#09090b"}
        />
        <rect
          x="0.5"
          y="0.5"
          width="31"
          height="31"
          rx="7.5"
          stroke={isDark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.08)"}
        />
        {/* Bespoke Geometric M-Portal Monogram ("Mở Web") */}
        <path
          d="M8.5 22.5V10.5L16 17.5L23.5 10.5V22.5"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Precision Cobalt Corner Aperture Accent */}
        <circle cx="23.5" cy="9.5" r="2.2" fill="#3b82f6" />
      </svg>
      <span className="brand-wordmark">
        <strong>Mở Web</strong>
        <span>Studio</span>
      </span>
    </span>
  );
}
