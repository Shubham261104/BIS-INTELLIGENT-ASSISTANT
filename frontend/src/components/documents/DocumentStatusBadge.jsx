import React from 'react'
import { CheckCircle2, Clock, Loader2, AlertCircle, UploadCloud, ScanLine } from 'lucide-react'

export default function DocumentStatusBadge({ status, className = '' }) {
  const norm = (status || '').toUpperCase()

  let badgeConfig = {
    label: 'Pending Processing',
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
  }

  if (norm === 'PROCESSED') {
    badgeConfig = {
      label: 'Processed',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
    }
  } else if (norm === 'PROCESSING') {
    badgeConfig = {
      label: 'Processing...',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Loader2,
      spin: true,
    }
  } else if (norm === 'FAILED') {
    badgeConfig = {
      label: 'Processing Failed',
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: AlertCircle,
    }
  } else if (norm === 'UPLOADED') {
    badgeConfig = {
      label: 'Uploaded',
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: UploadCloud,
    }
  } else if (norm === 'REQUIRES_OCR') {
    badgeConfig = {
      label: 'Requires OCR',
      bg: 'bg-purple-50 text-purple-700 border-purple-200',
      icon: ScanLine,
    }
  }

  const Icon = badgeConfig.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${badgeConfig.bg} ${className}`}
    >
      <Icon className={`w-3 h-3 ${badgeConfig.spin ? 'animate-spin' : ''}`} />
      <span>{badgeConfig.label}</span>
    </span>
  )
}
