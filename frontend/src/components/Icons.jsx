import React from 'react'

export function MailIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  )
}

export function LockIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  )
}

export function EyeIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

export function EyeOffIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  )
}

export function UserIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  )
}

export function PhoneIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
    </svg>
  )
}

export function ShieldIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
    </svg>
  )
}

export function ArrowRightIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  )
}

export function ArrowLeftIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
  )
}

export function HomeIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  )
}

export function UserPlusIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v6m3-3h-6m-1.5-3.75a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM1.5 20.25a7.5 7.5 0 0115 0v.75H1.5v-.75z" />
    </svg>
  )
}

export function CheckIcon({ className = "w-3 h-3" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  )
}

export function UsersIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    </svg>
  )
}

export function FactoryIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
    </svg>
  )
}

export function GraduationCapIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-5.25 6.557q0-.001 0 0z" />
    </svg>
  )
}

export function SparklesIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
    </svg>
  )
}

/**
 * Official BIS Logo Graphic
 */
export function BISLogoMark({ className = "w-10 h-10" }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none">
      <defs>
        <linearGradient id="bisBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E40AF" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <path d="M50 8 L92 82 C94 86 91 90 86 90 L14 90 C9 90 6 86 8 82 Z" fill="url(#bisBlueGrad)" />
      <path d="M50 24 L78 76 L22 76 Z" fill="#FFFFFF" />
      <path d="M50 38 L68 70 L32 70 Z" fill="#1E40AF" />
      <path d="M50 48 L58 62 L42 62 Z" fill="#DC2626" />
      <circle cx="50" cy="70" r="3.5" fill="#DC2626" />
    </svg>
  )
}

/**
 * 3D Robot Mascot (Vector-perfect representation)
 */
export function BISMascotRobot({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <div className="absolute w-32 h-32 bg-cyan-400/20 rounded-full blur-2xl" />
      <svg viewBox="0 0 200 200" className="w-full h-full relative z-10 drop-shadow-[0_10px_20px_rgba(0,120,255,0.35)]">
        <defs>
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="visorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0B132B" />
            <stop offset="100%" stopColor="#1C2541" />
          </linearGradient>
          <linearGradient id="cyanGlow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="earBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>

        <ellipse cx="100" cy="186" rx="38" ry="6" fill="#000000" opacity="0.25" />

        {/* Torso */}
        <rect x="74" y="118" width="52" height="52" rx="16" fill="url(#bodyGrad)" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="85" y="128" width="30" height="24" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
        <path d="M100 132 L108 146 L92 146 Z" fill="#2563EB" />
        <path d="M100 138 L104 145 L96 145 Z" fill="#DC2626" />

        {/* Left arm */}
        <path d="M72 126 C58 136 58 152 64 162" stroke="url(#bodyGrad)" strokeWidth="11" strokeLinecap="round" />
        <circle cx="64" cy="162" r="6" fill="#2563EB" />

        {/* Right arm waving */}
        <path d="M128 126 C144 135 152 142 154 134 C155 126 156 120 162 116" stroke="url(#bodyGrad)" strokeWidth="11" strokeLinecap="round" />
        <circle cx="163" cy="116" r="6" fill="#38BDF8" />

        {/* Neck */}
        <rect x="91" y="108" width="18" height="14" rx="4" fill="#64748B" />

        {/* Ears */}
        <rect x="38" y="58" width="14" height="30" rx="7" fill="url(#earBlue)" />
        <circle cx="45" cy="73" r="3.5" fill="#38BDF8" />
        <rect x="148" y="58" width="14" height="30" rx="7" fill="url(#earBlue)" />
        <circle cx="155" cy="73" r="3.5" fill="#38BDF8" />

        {/* Head */}
        <rect x="46" y="38" width="108" height="74" rx="36" fill="url(#bodyGrad)" stroke="#CBD5E1" strokeWidth="1.5" />
        <ellipse cx="78" cy="48" rx="22" ry="5" fill="#FFFFFF" opacity="0.8" />

        {/* Screen */}
        <rect x="58" y="52" width="84" height="48" rx="20" fill="url(#visorGrad)" stroke="#334155" strokeWidth="1.5" />
        <path d="M72 73 C72 65 84 65 84 73" stroke="url(#cyanGlow)" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <path d="M116 73 C116 65 128 65 128 73" stroke="url(#cyanGlow)" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <circle cx="70" cy="84" r="3" fill="#38BDF8" opacity="0.6" />
        <circle cx="130" cy="84" r="3" fill="#38BDF8" opacity="0.6" />
      </svg>
    </div>
  )
}

/**
 * India Gate & Indian Tricolor Wave Bottom Illustration
 */
export function IndiaGateWave({ className = "w-full" }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* India Gate Silhouette */}
      <svg viewBox="0 0 500 120" className="w-full h-auto opacity-30">
        <defs>
          <linearGradient id="monumentGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <circle cx="140" cy="85" r="12" fill="url(#monumentGrad)" />
        <circle cx="360" cy="85" r="12" fill="url(#monumentGrad)" />
        <rect x="133" y="85" width="14" height="25" fill="url(#monumentGrad)" />
        <rect x="353" y="85" width="14" height="25" fill="url(#monumentGrad)" />
        <rect x="210" y="45" width="80" height="7" rx="2" fill="url(#monumentGrad)" />
        <rect x="218" y="38" width="64" height="7" rx="1" fill="url(#monumentGrad)" />
        <rect x="214" y="52" width="22" height="55" fill="url(#monumentGrad)" />
        <rect x="264" y="52" width="22" height="55" fill="url(#monumentGrad)" />
        <path d="M236 76 C236 66 264 66 264 76 L264 107 L236 107 Z" fill="url(#monumentGrad)" />
        <rect x="200" y="107" width="100" height="6" rx="2" fill="url(#monumentGrad)" />
      </svg>

      {/* Tricolor Wave */}
      <svg viewBox="0 0 500 42" className="w-full h-8 block" preserveAspectRatio="none">
        <path d="M 0 24 Q 120 6 250 18 T 500 12 L 500 42 L 0 42 Z" fill="#FF9933" />
        <path d="M 0 29 Q 120 12 250 22 T 500 18 L 500 42 L 0 42 Z" fill="#FFFFFF" />
        <path d="M 0 34 Q 120 18 250 26 T 500 24 L 500 42 L 0 42 Z" fill="#138808" />
      </svg>
    </div>
  )
}

/**
 * Standards Hologram Shield Graphic
 */
export function StandardsShieldGraphic({ className = "w-40 h-40" }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="absolute w-32 h-32 bg-cyan-400/20 rounded-full blur-2xl" />
      <svg viewBox="0 0 200 200" className="w-full h-full relative z-10 drop-shadow-[0_8px_20px_rgba(6,182,212,0.35)]">
        <defs>
          <linearGradient id="pedestalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#1E40AF" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="docGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>

        <ellipse cx="100" cy="165" rx="60" ry="14" fill="url(#pedestalGrad)" stroke="#38BDF8" strokeWidth="2" />
        <ellipse cx="100" cy="158" rx="48" ry="10" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.5" />
        <ellipse cx="100" cy="152" rx="36" ry="7" fill="#0284C7" />

        <polygon points="70,152 130,152 150,60 50,60" fill="#38BDF8" opacity="0.12" />

        {/* Certificate Doc */}
        <rect x="62" y="55" width="58" height="74" rx="8" fill="url(#docGrad)" stroke="#BAE6FD" strokeWidth="1.5" />
        <line x1="72" y1="70" x2="108" y2="70" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        <line x1="72" y1="80" x2="102" y2="80" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        <line x1="72" y1="90" x2="98" y2="90" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        <line x1="72" y1="100" x2="88" y2="100" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />

        {/* Shield */}
        <g transform="translate(98, 82)">
          <path d="M 18 0 C 18 0 35 -6 35 15 C 35 32 20 44 18 46 C 16 44 1 32 1 15 C 1 -6 18 0 18 0 Z" fill="#10B981" stroke="#34D399" strokeWidth="2" />
          <path d="M 11 20 L 16 26 L 25 14" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      </svg>
    </div>
  )
}
