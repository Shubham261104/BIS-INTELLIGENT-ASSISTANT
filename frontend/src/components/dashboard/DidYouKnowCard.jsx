import React from 'react'
import { Info } from 'lucide-react'
import { BISLogoMark } from '../Icons'

export default function DidYouKnowCard({ fact }) {
  return (
    <div className="bg-gradient-to-br from-[#EBF3FE] via-[#F4F9FF] to-white rounded-3xl p-6 border border-blue-100 shadow-[0_4px_16px_rgba(2,82,180,0.04)] relative overflow-hidden flex items-start justify-between gap-4">
      {/* Background Watermark BIS Logo */}
      <div className="absolute -right-6 -bottom-6 w-32 h-32 opacity-10 pointer-events-none select-none">
        <BISLogoMark className="w-full h-full text-blue-900" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
            <Info className="w-3.5 h-3.5" />
          </div>
          <h3 className="font-extrabold text-sm text-slate-900 tracking-tight">
            {fact?.title || 'Did You Know?'}
          </h3>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed font-medium max-w-sm mt-1">
          {fact?.content ||
            'BIS ensures quality, safety and reliability of products and services in India.'}
        </p>
      </div>
    </div>
  )
}
