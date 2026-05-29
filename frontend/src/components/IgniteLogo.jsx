// IGNITE 2026 — SVG Flame Logo Component
// Usage: <IgniteLogo size={32} /> or <IgniteLogo size={32} textColor="#fff" />

export default function IgniteLogo({ size = 32, showText = false, textColor = '#0F172A', variant = 'color' }) {
  const isDark = variant === 'dark'

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
      {/* Flame SVG */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0 }}
      >
        {/* Outer flame */}
        <path
          d="M20 2C20 2 28 10 28 18C28 22 26 25 23 27C24 24 23 21 21 19C21 23 19 26 16 28C17 25 16 22 13 21C10 23 8 26 8 30C8 37 13.4 42 20 42C26.6 42 32 37 32 30C32 22 26 14 20 2Z"
          fill="url(#flame_outer)"
        />
        {/* Inner flame */}
        <path
          d="M20 16C20 16 24 21 24 26C24 28.5 22.5 30.5 20.5 31.5C21 29.5 20.5 27.5 19 26C19 28 18 30 16 31C17 29 16.5 27 15 26.5C13.5 27.5 13 29 13 30.5C13 33.5 16 36 20 36C24 36 27 33.5 27 30.5C27 24 23 19 20 16Z"
          fill="url(#flame_inner)"
          opacity="0.85"
        />
        {/* Core glow */}
        <ellipse cx="20" cy="35" rx="4" ry="3" fill="url(#flame_core)" opacity="0.6" />

        <defs>
          <linearGradient id="flame_outer" x1="20" y1="2" x2="20" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#4F46E5" />
            <stop offset="40%"  stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
          <linearGradient id="flame_inner" x1="20" y1="16" x2="20" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <radialGradient id="flame_core" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#EDE9FE" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {showText && (
        <div>
          <div style={{
            fontFamily: "'Space Grotesk', Inter, sans-serif",
            fontWeight: 900, fontSize: size * 0.44,
            color: textColor, lineHeight: 1.1,
            letterSpacing: '-0.03em',
          }}>
            IGNITE
          </div>
          <div style={{
            fontFamily: "'Space Grotesk', Inter, sans-serif",
            fontWeight: 700, fontSize: size * 0.28,
            color: isDark ? 'rgba(255,255,255,0.45)' : '#94A3B8',
            letterSpacing: '0.02em', lineHeight: 1,
          }}>
            2026
          </div>
        </div>
      )}
    </div>
  )
}
