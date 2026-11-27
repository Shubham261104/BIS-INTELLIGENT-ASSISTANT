import React from 'react'
import { Sparkles, BookOpen } from 'lucide-react'
import { BISLogoMark } from '../Icons'

/**
 * Sansad Bhavan / Monument Dome Architectural Silhouette
 */
function ParliamentSilhouette() {
  return (
    <svg
      viewBox="0 0 400 160"
      className="w-full h-full opacity-20 pointer-events-none select-none text-blue-900 fill-current"
    >
      <defs>
        <linearGradient id="parliamentGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0252B4" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0252B4" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {/* Central Dome */}
      <path d="M 197 10 L 203 10 L 203 25 L 197 25 Z" />
      <circle cx="200" cy="8" r="3" />
      <path d="M 175 45 C 175 22 225 22 225 45 Z" />
      <rect x="170" y="45" width="60" height="10" rx="2" />
      {/* Colonnade row under dome */}
      <rect x="160" y="55" width="80" height="6" />
      {/* Curved Circular Parliament Structure Colonnade */}
      <path
        d="M 60 120 C 130 90 270 90 340 120 L 340 150 L 60 150 Z"
        fill="url(#parliamentGrad)"
      />
      {/* Repeated Pillars */}
      {[...Array(26)].map((_, i) => (
        <rect
          key={i}
          x={70 + i * 10}
          y={102 - Math.sin((i / 26) * Math.PI) * 12}
          width="4"
          height="45"
          rx="1"
          opacity="0.5"
        />
      ))}
      {/* Base Foundation */}
      <rect x="50" y="145" width="300" height="15" rx="3" />
    </svg>
  )
}

/**
 * 3D Robot Mascot giving Thumbs Up (matching reference image)
 */
function ThumbsUpRobot({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Cyan/Blue Aura Glow */}
      <div className="absolute w-36 h-36 bg-cyan-400/25 rounded-full blur-2xl animate-pulse pointer-events-none" />

      <svg
        viewBox="0 0 200 200"
        className="w-full h-full relative z-10 drop-shadow-[0_12px_24px_rgba(2,82,180,0.3)]"
      >
        <defs>
          <linearGradient id="robotBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="robotScreen" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="eyeCyan" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="earBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>

        {/* Floating Shadow */}
        <ellipse cx="100" cy="186" rx="40" ry="6" fill="#000000" opacity="0.18" />

        {/* Torso */}
        <rect
          x="74"
          y="116"
          width="52"
          height="54"
          rx="18"
          fill="url(#robotBody)"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />

        {/* Chest Plate with BIS Logo Mark */}
        <rect
          x="84"
          y="126"
          width="32"
          height="28"
          rx="8"
          fill="#FFFFFF"
          stroke="#E2E8F0"
        />
        {/* Stylized BIS Logo inside Chest */}
        <path d="M 100 131 L 110 147 L 90 147 Z" fill="#2563EB" />
        <path d="M 100 137 L 105 145 L 95 145 Z" fill="#DC2626" />

        {/* Left Arm (Giving Thumbs Up! 👍) */}
        {/* Arm segment reaching left & up */}
        <path
          d="M 74 126 C 58 130 52 118 56 104"
          stroke="url(#robotBody)"
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
        {/* Glove */}
        <circle cx="56" cy="104" r="7" fill="#3B82F6" />
        {/* Thumb pointing up 👍 */}
        <rect x="53" y="93" width="6" height="12" rx="3" fill="#38BDF8" />

        {/* Right Arm (Holding side) */}
        <path
          d="M 126 126 C 142 134 148 144 146 156"
          stroke="url(#robotBody)"
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="145" cy="156" r="6" fill="#3B82F6" />

        {/* Neck */}
        <rect x="91" y="106" width="18" height="14" rx="4" fill="#64748B" />

        {/* Left Ear Disc */}
        <rect x="38" y="56" width="14" height="30" rx="7" fill="url(#earBlue)" />
        <circle cx="45" cy="71" r="3.5" fill="#38BDF8" />

        {/* Right Ear Disc */}
        <rect x="148" y="56" width="14" height="30" rx="7" fill="url(#earBlue)" />
        <circle cx="155" cy="71" r="3.5" fill="#38BDF8" />

        {/* Head Shell */}
        <rect
          x="46"
          y="36"
          width="108"
          height="76"
          rx="38"
          fill="url(#robotBody)"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />

        {/* Highlight sheen */}
        <ellipse cx="78" cy="46" rx="22" ry="5" fill="#FFFFFF" opacity="0.8" />

        {/* Black Visor Screen */}
        <rect
          x="58"
          y="50"
          width="84"
          height="50"
          rx="20"
          fill="url(#robotScreen)"
          stroke="#334155"
          strokeWidth="1.5"
        />

        {/* Smiling Cyan Eyes (Curved happy eyes) */}
        <path
          d="M 72 72 C 72 63 84 63 84 72"
          stroke="url(#eyeCyan)"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 116 72 C 116 63 128 63 128 72"
          stroke="url(#eyeCyan)"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Cheerful Blush Dots */}
        <circle cx="70" cy="83" r="3" fill="#38BDF8" opacity="0.6" />
        <circle cx="130" cy="83" r="3" fill="#38BDF8" opacity="0.6" />
      </svg>
    </div>
  )
}

export default function WelcomeBanner({ userName = 'Shubham Kumar', onAskAI, onExploreStandards }) {
  return (
    <div className="w-full bg-gradient-to-r from-[#EBF3FE] via-[#F3F8FF] to-white rounded-3xl border border-blue-100 shadow-[0_10px_30px_rgba(2,82,180,0.06)] p-6 sm:p-8 lg:p-10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
      {/* Architectural Parliament Dome Silhouette in Background */}
      <div className="absolute right-12 bottom-0 w-80 sm:w-96 h-44 pointer-events-none hidden md:block">
        <ParliamentSilhouette />
      </div>

      {/* Script Tagline at Top Right ("Quality. Safety. Trust.") */}
      <div className="absolute top-5 right-8 text-right hidden sm:block">
        <span className="font-serif italic text-base sm:text-lg text-blue-900/80 font-bold tracking-wide">
          Quality. Safety.
          <br />
          Trust.
        </span>
      </div>

      {/* Left Content Area */}
      <div className="relative z-10 max-w-xl text-center md:text-left">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Welcome back,{' '}
          <span className="text-blue-700 block sm:inline">
            {userName}!
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 font-medium leading-relaxed max-w-md">
          Your gateway to Indian Standards &amp; BIS Services
        </p>

        {/* Action Buttons Row */}
        <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
          <button
            type="button"
            onClick={onAskAI}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-cyan-200" />
            <span>Ask AI Assistant →</span>
          </button>

          <button
            type="button"
            onClick={onExploreStandards}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-700 font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Explore Standards</span>
          </button>
        </div>
      </div>

      {/* Right Robot Mascot Illustration */}
      <div className="relative z-10 flex-shrink-0 flex items-center justify-center mt-2 md:mt-0">
        <ThumbsUpRobot className="w-36 h-36 sm:w-44 sm:h-44 lg:w-48 lg:h-48" />
      </div>
    </div>
  )
}
