import React from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

export function LoadingSkeleton() {
  return (
    <div className="w-full space-y-6 animate-pulse">
      {/* Banner Skeleton */}
      <div className="h-48 sm:h-56 bg-slate-200/80 rounded-3xl w-full" />

      {/* 4 Stats Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-slate-200/80 rounded-2xl p-4 flex items-center justify-between" />
        ))}
      </div>

      {/* Content Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="h-64 bg-slate-200/80 rounded-2xl" />
          <div className="h-44 bg-slate-200/80 rounded-2xl" />
        </div>
        <div className="lg:col-span-4 space-y-6">
          <div className="h-64 bg-slate-200/80 rounded-2xl" />
          <div className="h-44 bg-slate-200/80 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="w-full p-8 bg-red-50/80 border border-red-200 rounded-2xl text-center flex flex-col items-center justify-center my-6">
      <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-3">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-red-900 mb-1">Failed to load dashboard data</h3>
      <p className="text-xs text-red-600 max-w-md mb-4 leading-relaxed">
        {message || 'An unexpected error occurred while communicating with the BIS Assistant backend.'}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title = 'No Activity Recorded', description = 'There are currently no records available in this section.', icon: Icon }) {
  return (
    <div className="p-8 text-center flex flex-col items-center justify-center text-slate-400">
      {Icon && <Icon className="w-8 h-8 mb-2 opacity-60" />}
      <p className="text-xs font-semibold text-slate-600">{title}</p>
      <p className="text-[11px] text-slate-400 mt-0.5">{description}</p>
    </div>
  )
}
