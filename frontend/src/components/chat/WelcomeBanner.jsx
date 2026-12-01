import React from 'react'
import { IndiaGateBannerIllustration } from './IndiaGateBannerIllustration'

export function WelcomeBanner() {
  return (
    <div className="bg-gradient-to-r from-[#EBF3FC] via-[#EEF5FE] to-[#DFEDFB] rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 border border-blue-100/80 shadow-xs relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Left Content */}
      <div className="space-y-1 sm:space-y-1.5 max-w-xl z-10">
        <div className="flex items-center gap-1.5 text-slate-800 font-extrabold text-sm sm:text-base">
          <span>Namaste!</span>
          <span className="text-lg">🙏</span>
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
          How can I help you today?
        </h1>

        <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed pt-0.5">
          Ask me anything about Indian Standards, BIS services, or regulatory requirements.
        </p>
      </div>

      {/* Right Landmark Skyline Illustration */}
      <div className="flex-shrink-0 flex justify-end z-0 self-end sm:self-center">
        <IndiaGateBannerIllustration className="w-48 sm:w-60 lg:w-72 h-20 sm:h-24 lg:h-28" />
      </div>
    </div>
  )
}

export default WelcomeBanner
