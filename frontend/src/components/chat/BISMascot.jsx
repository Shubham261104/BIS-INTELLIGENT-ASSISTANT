import React from 'react'
import { BISLogoMark } from '../Icons'

/**
 * 3D-styled animated BIS Robot Mascot matching the reference image.
 * Features white/blue rounded futuristic helmet, glowing cyan visor eyes,
 * BIS triangle insignia on chest, waving right arm, and Indian tricolor sash beneath.
 */
export function BISMascot({ className = 'w-48 h-48', animated = true }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xl"
      >
        <defs>
          {/* Gradients */}
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#E6F0FA" />
            <stop offset="100%" stopColor="#B8D5F2" />
          </linearGradient>

          <linearGradient id="blueAccent" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>

          <linearGradient id="darkVisor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0A1E3F" />
            <stop offset="100%" stopColor="#030D1E" />
          </linearGradient>

          <linearGradient id="cyanGlow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#67E8F9" />
          </linearGradient>

          {/* Indian Tricolor Wave */}
          <linearGradient id="saffronGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF9933" />
            <stop offset="100%" stopColor="#FF6F00" />
          </linearGradient>
          <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#138808" />
            <stop offset="100%" stopColor="#0A5C03" />
          </linearGradient>
        </defs>

        {/* ── Tricolor Flowing Wave Sash at Bottom ── */}
        <g opacity="0.95">
          {/* Saffron Ribbon */}
          <path
            d="M 10,215 Q 80,185 150,210 T 235,195 Q 210,210 150,225 T 10,215 Z"
            fill="url(#saffronGrad)"
          />
          {/* White Middle Ribbon */}
          <path
            d="M 8,222 Q 80,192 150,217 T 237,202 Q 210,217 150,232 T 8,222 Z"
            fill="#FFFFFF"
          />
          {/* Green Ribbon */}
          <path
            d="M 6,229 Q 80,199 150,224 T 239,209 Q 210,224 150,239 T 6,229 Z"
            fill="url(#greenGrad)"
          />
        </g>

        {/* ── Robot Torso ── */}
        <path
          d="M 75,125 C 75,120 85,115 120,115 C 155,115 165,120 165,125 L 175,190 C 175,202 165,208 120,208 C 75,208 65,202 65,190 Z"
          fill="url(#bodyGrad)"
          stroke="#0284C7"
          strokeWidth="3"
        />

        {/* Chest Panel Outer */}
        <path
          d="M 90,135 C 90,130 100,126 120,126 C 140,126 150,130 150,135 L 152,175 C 152,180 142,185 120,185 C 98,185 88,180 88,175 Z"
          fill="#FFFFFF"
          stroke="#0284C7"
          strokeWidth="2.5"
        />

        {/* BIS Chest Emblem (Blue Triangle + Wheel) */}
        <g transform="translate(108, 142) scale(0.65)">
          <polygon
            points="18,4 34,32 2,32"
            fill="none"
            stroke="#003E92"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polygon points="18,12 28,28 8,28" fill="#D32F2F" />
          <circle cx="18" cy="22" r="3" fill="#FFFFFF" />
        </g>

        {/* ── Left Arm (Resting) ── */}
        <path
          d="M 65,130 Q 42,150 48,175 Q 56,182 64,170 Q 68,145 74,135 Z"
          fill="url(#bodyGrad)"
          stroke="#0284C7"
          strokeWidth="2.5"
        />
        {/* Left Hand Knuckle */}
        <ellipse cx="50" cy="177" rx="8" ry="8" fill="url(#blueAccent)" />

        {/* ── Right Arm (Waving / Welcoming) ── */}
        <path
          d="M 165,130 Q 192,120 205,100 Q 212,106 202,120 Q 185,142 165,142 Z"
          fill="url(#bodyGrad)"
          stroke="#0284C7"
          strokeWidth="2.5"
        />
        {/* Right Hand Waving Palm */}
        <ellipse cx="206" cy="103" rx="10" ry="10" fill="url(#blueAccent)" />
        {/* Friendly pointing finger */}
        <path
          d="M 212,98 C 216,92 222,94 220,102 C 218,107 212,108 210,104 Z"
          fill="#FFFFFF"
          stroke="#0284C7"
          strokeWidth="1.5"
        />

        {/* ── Neck Joint ── */}
        <ellipse cx="120" cy="118" rx="20" ry="6" fill="#0284C7" />

        {/* ── Head / Helmet ── */}
        {/* Head Main Shell */}
        <rect
          x="62"
          y="42"
          width="116"
          height="82"
          rx="40"
          fill="url(#bodyGrad)"
          stroke="#0284C7"
          strokeWidth="3.5"
        />

        {/* Blue Earphones Left & Right */}
        <ellipse cx="58" cy="83" rx="9" ry="17" fill="url(#blueAccent)" />
        <ellipse cx="182" cy="83" rx="9" ry="17" fill="url(#blueAccent)" />
        <circle cx="58" cy="83" r="4" fill="#38BDF8" />
        <circle cx="182" cy="83" r="4" fill="#38BDF8" />

        {/* Top Antenna / Head Node */}
        <path d="M 120,42 L 120,26" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        <circle cx="120" cy="23" r="6" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />

        {/* Black Visor Screen */}
        <rect
          x="75"
          y="56"
          width="90"
          height="54"
          rx="22"
          fill="url(#darkVisor)"
          stroke="#0369A1"
          strokeWidth="2"
        />

        {/* Glowing Cyan Eyes */}
        <ellipse cx="102" cy="81" rx="9" ry="12" fill="url(#cyanGlow)" />
        <ellipse cx="138" cy="81" rx="9" ry="12" fill="url(#cyanGlow)" />
        {/* Eye Pupil Highlights */}
        <circle cx="104" cy="78" r="3.5" fill="#FFFFFF" />
        <circle cx="140" cy="78" r="3.5" fill="#FFFFFF" />

        {/* Friendly Cyan Smile */}
        <path
          d="M 112,94 Q 120,101 128,94"
          stroke="url(#cyanGlow)"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  )
}

/**
 * Small Robot Avatar icon for AI response message cards
 */
export function RobotAvatar({ className = 'w-10 h-10' }) {
  return (
    <div
      className={`rounded-full bg-gradient-to-br from-[#0284C7] to-[#0A1E3F] p-1 flex items-center justify-center flex-shrink-0 shadow-md ${className}`}
    >
      <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
        {/* Helmet */}
        <rect x="18" y="22" width="64" height="56" rx="28" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
        {/* Ears */}
        <ellipse cx="16" cy="50" rx="5" ry="10" fill="#38BDF8" />
        <ellipse cx="84" cy="50" rx="5" ry="10" fill="#38BDF8" />
        {/* Visor */}
        <rect x="26" y="32" width="48" height="34" rx="14" fill="#0A1E3F" />
        {/* Eyes */}
        <ellipse cx="40" cy="48" rx="5" ry="7" fill="#38BDF8" />
        <ellipse cx="60" cy="48" rx="5" ry="7" fill="#38BDF8" />
        <circle cx="41" cy="46" r="2" fill="#FFFFFF" />
        <circle cx="61" cy="46" r="2" fill="#FFFFFF" />
        {/* Smile */}
        <path d="M 46,57 Q 50,61 54,57" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  )
}

export default BISMascot
