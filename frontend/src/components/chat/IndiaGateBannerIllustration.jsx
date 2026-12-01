import React from 'react'

/**
 * High-fidelity India Gate & Indian Monument Skyline illustration
 * Matching the right side of the Welcome Banner from the reference image.
 * Features golden/sandstone India Gate arch, historical domes, lush trees, and soft sky.
 */
export function IndiaGateBannerIllustration({ className = 'w-80 h-36' }) {
  return (
    <div className={`relative select-none pointer-events-none flex items-end justify-end ${className}`}>
      <svg
        viewBox="0 0 380 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="skySoft" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C8E2FA" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#EAF2FC" stopOpacity="0.8" />
          </linearGradient>

          {/* Sandstone India Gate Gradient */}
          <linearGradient id="sandstoneGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E2A76F" />
            <stop offset="50%" stopColor="#F5C799" />
            <stop offset="100%" stopColor="#D9975B" />
          </linearGradient>

          <linearGradient id="gateArchDeep" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8A5025" />
            <stop offset="100%" stopColor="#4A260B" />
          </linearGradient>

          {/* Teal / Cyan Historical Buildings */}
          <linearGradient id="tealBuildingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5EA4C8" />
            <stop offset="100%" stopColor="#256B8F" />
          </linearGradient>

          <linearGradient id="darkTealGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3B7D9E" />
            <stop offset="100%" stopColor="#174A63" />
          </linearGradient>

          {/* Foliage Green */}
          <linearGradient id="treeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#55A774" />
            <stop offset="100%" stopColor="#1E6539" />
          </linearGradient>
        </defs>

        {/* ── Background Soft Clouds / Silhouettes ── */}
        <circle cx="210" cy="50" r="1.5" fill="#F8B179" opacity="0.7" />
        <path d="M 208,49 L 212,49 M 210,47 L 210,51" stroke="#F8B179" strokeWidth="0.8" />

        {/* ── Left Historical Architecture (Teal/Cyan Heritage) ── */}
        <g opacity="0.95">
          {/* Distant Minarets & Domes */}
          <path d="M 28,150 L 28,88 Q 36,75 44,88 L 44,150 Z" fill="url(#tealBuildingGrad)" opacity="0.6" />
          <path d="M 52,150 L 52,100 L 68,100 L 68,150 Z" fill="url(#darkTealGrad)" opacity="0.7" />

          {/* Left Palace Dome Complex */}
          <rect x="74" y="110" width="46" height="40" fill="url(#tealBuildingGrad)" />
          <path d="M 82,110 Q 97,85 112,110 Z" fill="url(#darkTealGrad)" />
          <path d="M 97,85 L 97,76" stroke="#256B8F" strokeWidth="2" strokeLinecap="round" />
          <circle cx="97" cy="74" r="2" fill="#F5C799" />

          {/* Windows / Arches on palace */}
          <path d="M 80,128 Q 85,120 90,128 L 90,145 L 80,145 Z" fill="#143C50" />
          <path d="M 94,128 Q 99,120 104,128 L 104,145 L 94,145 Z" fill="#143C50" />
          <path d="M 108,128 Q 113,120 118,128 L 118,145 L 108,145 Z" fill="#143C50" />
        </g>

        {/* ── Central Majestic Monument: INDIA GATE ── */}
        <g id="IndiaGate" transform="translate(195, 20)">
          {/* Top Cornice Layer 1 */}
          <rect x="18" y="24" width="76" height="7" rx="1.5" fill="#E2A76F" stroke="#C4864A" strokeWidth="0.8" />
          {/* Top Cornice Layer 2 */}
          <rect x="22" y="31" width="68" height="6" rx="1" fill="#F5C799" stroke="#C4864A" strokeWidth="0.8" />
          {/* Inscription Frieze */}
          <rect x="26" y="37" width="60" height="12" fill="#E2A76F" />
          <line x1="32" y1="43" x2="80" y2="43" stroke="#A76831" strokeWidth="1" strokeDasharray="2,2" />

          {/* Main Arch Structure */}
          {/* Left Pylon Column */}
          <rect x="24" y="49" width="22" height="85" fill="url(#sandstoneGrad)" stroke="#C4864A" strokeWidth="0.8" />
          {/* Right Pylon Column */}
          <rect x="66" y="49" width="22" height="85" fill="url(#sandstoneGrad)" stroke="#C4864A" strokeWidth="0.8" />

          {/* Central Archway Open Span */}
          <path
            d="M 46,134 L 46,80 Q 56,64 66,80 L 66,134 Z"
            fill="url(#gateArchDeep)"
            stroke="#381B05"
            strokeWidth="1.2"
          />

          {/* Amar Jawan Jyoti Inner Glow */}
          <ellipse cx="56" cy="132" rx="4" ry="2" fill="#FFB300" />
          <path d="M 56,131 Q 57,125 56,122 Q 55,125 56,131 Z" fill="#FF3D00" />

          {/* Column Bases */}
          <rect x="20" y="130" width="30" height="6" rx="1" fill="#C4864A" />
          <rect x="62" y="130" width="30" height="6" rx="1" fill="#C4864A" />
        </g>

        {/* ── Right Heritage Spire & Monument ── */}
        <g opacity="0.95">
          {/* Tall Classical Tower / Spire */}
          <path d="M 315,150 L 315,68 Q 323,38 325,32 Q 327,38 335,68 L 335,150 Z" fill="url(#tealBuildingGrad)" />
          {/* Tier Bands */}
          <line x1="313" y1="80" x2="337" y2="80" stroke="#174A63" strokeWidth="2" />
          <line x1="316" y1="105" x2="334" y2="105" stroke="#174A63" strokeWidth="2" />
          <line x1="314" y1="130" x2="336" y2="130" stroke="#174A63" strokeWidth="2" />

          {/* Dome next to tower */}
          <rect x="338" y="105" width="26" height="45" fill="url(#darkTealGrad)" />
          <path d="M 340,105 Q 351,88 362,105 Z" fill="url(#tealBuildingGrad)" />
          <line x1="351" y1="88" x2="351" y2="80" stroke="#256B8F" strokeWidth="1.5" />
          <circle cx="351" cy="79" r="1.5" fill="#F5C799" />
        </g>

        {/* ── Lush Foreground Green Trees & Shrubbery ── */}
        <g opacity="0.98">
          {/* Far Left Tree */}
          <ellipse cx="18" cy="148" rx="18" ry="14" fill="url(#treeGrad)" />
          {/* Cluster near Left Complex */}
          <ellipse cx="68" cy="148" rx="16" ry="12" fill="url(#treeGrad)" />
          <ellipse cx="132" cy="148" rx="20" ry="15" fill="url(#treeGrad)" />
          <ellipse cx="156" cy="150" rx="18" ry="13" fill="#3D8E5C" />
          <ellipse cx="180" cy="151" rx="15" ry="12" fill="url(#treeGrad)" />

          {/* Trees flanking India Gate */}
          <ellipse cx="295" cy="150" rx="18" ry="14" fill="url(#treeGrad)" />
          <ellipse cx="310" cy="151" rx="14" ry="11" fill="#3D8E5C" />
          <ellipse cx="368" cy="150" rx="16" ry="12" fill="url(#treeGrad)" />
        </g>

        {/* Base Ground Promenade */}
        <path d="M 0,152 L 380,152 L 380,180 L 0,180 Z" fill="#D3E5F8" opacity="0.5" />
      </svg>
    </div>
  )
}

export default IndiaGateBannerIllustration
