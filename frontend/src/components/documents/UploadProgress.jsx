import React from 'react'
import { Loader2, CheckCircle2 } from 'lucide-react'

export default function UploadProgress({ progress = 0, statusText = 'Uploading document to secure BIS storage...' }) {
  const isComplete = progress >= 100

  return (
    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5 animate-in fade-in">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          {isComplete ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
          )}
          <span>{statusText}</span>
        </div>
        <span className="font-mono font-extrabold text-blue-600">{progress}%</span>
      </div>

      {/* Progress Bar Container */}
      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 rounded-full ${
            isComplete
              ? 'bg-emerald-500'
              : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500'
          }`}
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  )
}
