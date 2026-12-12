import React from 'react';

export const CyberBackground: React.FC = () => {
  return (
    <svg
      className="pointer-events-none fixed inset-0 w-full h-full"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <filter id="cyberNeonGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="cyberBgVignette" cx="50%" cy="50%" r="72%">
          <stop offset="0%" stopColor="#0B1325" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#070B14" stopOpacity="0.9" />
        </radialGradient>
      </defs>

      {/* Subtle Dark Grid */}
      <g stroke="#1E293B" strokeWidth="0.7" opacity="0.35">
        {[120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
          <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="800" />
        ))}
        {[100, 200, 300, 400, 500, 600, 700].map((y) => (
          <line key={`hy-${y}`} x1="0" y1={y} x2="1200" y2={y} />
        ))}
      </g>

      {/* Base 45-degree Geometric Subway Tracks */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.35">
        <path d="M -40 180 L 240 180 L 380 320 L 820 320 L 960 180 L 1240 180" stroke="#00F5D4" strokeWidth="3.5" />
        <path d="M 160 -40 L 160 260 L 340 440 L 340 620 L 520 800" stroke="#9B5DE5" strokeWidth="3.5" />
        <path d="M 1040 -40 L 1040 240 L 860 420 L 860 640 L 700 800" stroke="#9B5DE5" strokeWidth="3.5" />
        <path d="M -40 620 L 220 620 L 380 460 L 820 460 L 980 620 L 1240 620" stroke="#FF6B00" strokeWidth="3.5" />
      </g>

      {/* Animated Flowing Energy Pulses */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#cyberNeonGlow)">
        <path
          d="M -40 180 L 240 180 L 380 320 L 820 320 L 960 180 L 1240 180"
          stroke="#00F5D4"
          strokeWidth="3.5"
          className="animate-circuit-cyan"
        />
        <path
          d="M 160 -40 L 160 260 L 340 440 L 340 620 L 520 800"
          stroke="#9B5DE5"
          strokeWidth="3.5"
          className="animate-circuit-purple"
        />
        <path
          d="M 1040 -40 L 1040 240 L 860 420 L 860 640 L 700 800"
          stroke="#9B5DE5"
          strokeWidth="3.5"
          className="animate-circuit-purple"
        />
        <path
          d="M -40 620 L 220 620 L 380 460 L 820 460 L 980 620 L 1240 620"
          stroke="#FF6B00"
          strokeWidth="3.5"
          className="animate-circuit-orange"
        />
      </g>

      {/* Glowing Interchange Nodes */}
      <g filter="url(#cyberNeonGlow)">
        <circle cx="240" cy="180" r="6" fill="#070B14" stroke="#00F5D4" strokeWidth="2.5" />
        <circle cx="960" cy="180" r="6" fill="#070B14" stroke="#00F5D4" strokeWidth="2.5" />
        <circle cx="160" cy="260" r="6" fill="#070B14" stroke="#9B5DE5" strokeWidth="2.5" />
        <circle cx="1040" cy="240" r="6" fill="#070B14" stroke="#9B5DE5" strokeWidth="2.5" />
        <circle cx="340" cy="440" r="7" fill="#070B14" stroke="#FF6B00" strokeWidth="2.5" />
        <circle cx="860" cy="420" r="7" fill="#070B14" stroke="#FF6B00" strokeWidth="2.5" />
        <circle cx="220" cy="620" r="6" fill="#070B14" stroke="#FF6B00" strokeWidth="2.5" />
        <circle cx="980" cy="620" r="6" fill="#070B14" stroke="#FF6B00" strokeWidth="2.5" />
      </g>

      <rect width="1200" height="800" fill="url(#cyberBgVignette)" />
    </svg>
  );
};
