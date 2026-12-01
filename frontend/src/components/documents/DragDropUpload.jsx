import React, { useState, useRef } from 'react'
import { UploadCloud, FileText, X, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function DragDropUpload({
  file,
  onFileSelect,
  onFileRemove,
  error = null,
  disabled = false,
}) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [localError, setLocalError] = useState(null)
  const fileInputRef = useRef(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) setIsDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }

  const validateFile = (selected) => {
    setLocalError(null)
    if (!selected) return false

    // Check extension
    if (!selected.name.toLowerCase().endsWith('.pdf') && selected.type !== 'application/pdf') {
      setLocalError('Invalid file format. Please upload a PDF (.pdf) file only.')
      return false
    }

    // Check size (50MB)
    const maxBytes = 50 * 1024 * 1024
    if (selected.size > maxBytes) {
      setLocalError('File size exceeds the 50 MB maximum limit.')
      return false
    }

    if (selected.size === 0) {
      setLocalError('The selected file is empty (0 bytes).')
      return false
    }

    return true
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    if (disabled) return

    const dropped = e.dataTransfer.files?.[0]
    if (dropped && validateFile(dropped)) {
      onFileSelect(dropped)
    }
  }

  const handleInputChange = (e) => {
    const selected = e.target.files?.[0]
    if (selected && validateFile(selected)) {
      onFileSelect(selected)
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const displayError = error || localError

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      {!file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-8 sm:p-10 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 relative ${
            isDragOver
              ? 'border-blue-500 bg-blue-50/70 scale-[1.01]'
              : 'border-slate-300 hover:border-blue-400 bg-slate-50/60 hover:bg-blue-50/30'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-xs">
            <UploadCloud className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <p className="text-sm sm:text-base font-bold text-slate-800">
              Drag and drop your Indian Standard or BIS PDF document here
            </p>
            <p className="text-xs text-slate-500 font-medium">
              or <span className="text-blue-600 font-bold underline">browse files</span> from your computer
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-500 mt-2">
            <span>Supported: PDF files up to 50 MB</span>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-blue-50/80 border-2 border-blue-200 rounded-2xl flex items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-red-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <FileText className="w-6 h-6 text-red-50" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm text-slate-900 truncate">
                {file.name}
              </div>
              <div className="text-xs text-slate-500 font-medium flex items-center gap-2 mt-0.5">
                <span>{formatFileSize(file.size)}</span>
                <span>•</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Valid PDF Ready</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onFileRemove}
            disabled={disabled}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            title="Remove file"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {displayError && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-800 font-semibold animate-in fade-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          <span>{displayError}</span>
        </div>
      )}
    </div>
  )
}
