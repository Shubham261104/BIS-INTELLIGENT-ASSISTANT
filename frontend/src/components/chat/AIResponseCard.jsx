import React, { useState } from 'react'
import {
  CheckCircle2, ThumbsUp, ThumbsDown, Copy, Check,
  FileText, ArrowRight, AlertTriangle,
} from 'lucide-react'
import { RobotAvatar } from './BISMascot'
import { BookmarkButton } from './BookmarkButton'
import { SpeakButton } from './VoiceButton'
import { FollowUpSuggestions } from './FollowUpSuggestions'

export function AIResponseCard({
  message,
  onFeedback,
  onViewDocument,
  onRegenerate,
  onFollowUpSelect,
  language = 'en',
}) {
  const [copied, setCopied] = useState(false)
  const [feedbackRating, setFeedbackRating] = useState(message.feedback?.rating || null)

  const handleCopy = () => {
    const textToCopy = `${message.summary ? message.summary + '\n\n' : ''}${message.content}`
    navigator.clipboard.writeText(textToCopy)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRate = async (rating) => {
    setFeedbackRating(rating)
    if (onFeedback) {
      await onFeedback(message.id, rating)
    }
  }

  const formatTime = (isoString) => {
    if (!isoString) return ''
    try {
      const d = new Date(isoString)
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  const summary = message.summary || ''
  const keyPoints = Array.isArray(message.key_points) ? message.key_points : []
  const sources = Array.isArray(message.sources) ? message.sources : []

  // Only show follow-ups for successful responses with real message IDs
  const showFollowUps = message.response_status !== 'FAILED' && message.id && !String(message.id).startsWith('temp')

  return (
    <div className="flex items-start gap-2.5 sm:gap-3.5 max-w-4xl animate-in fade-in duration-200">
      {/* Robot Mascot Avatar */}
      <RobotAvatar className="w-8 h-8 sm:w-9 sm:h-9 mt-0.5" />

      {/* Main AI Response Card */}
      <div className="flex-1 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-xs space-y-3 sm:space-y-3.5">
        {/* Top Header Row: Summary + Action Buttons */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed">
              {summary || message.content}
            </div>
          </div>

          {/* Action Buttons: Like, Dislike, Copy, Speak, Bookmark */}
          <div className="flex items-center gap-1 flex-shrink-0 text-slate-400">
            <button
              type="button"
              onClick={() => handleRate('LIKE')}
              className={`p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer ${
                feedbackRating === 'LIKE' ? 'text-blue-600 bg-blue-50' : ''
              }`}
              title="Helpful response"
            >
              <ThumbsUp className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleRate('DISLIKE')}
              className={`p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer ${
                feedbackRating === 'DISLIKE' ? 'text-rose-600 bg-rose-50' : ''
              }`}
              title="Not helpful"
            >
              <ThumbsDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              title="Copy to clipboard"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>

            {/* Text-to-Speech */}
            <SpeakButton
              text={message.content}
              language={language}
            />

            {/* Bookmark / Save */}
            {message.id && !String(message.id).startsWith('temp') && (
              <BookmarkButton message={message} />
            )}
          </div>
        </div>

        {/* Detailed Content (if different from summary) */}
        {summary && message.content && summary !== message.content && (
          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-7 whitespace-pre-wrap">
            {message.content.replace(summary, '').trim()}
          </div>
        )}

        {/* Key Points Section with Green Checkmarks */}
        {keyPoints.length > 0 && (
          <div className="pl-7 space-y-2 pt-1">
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
              Key Points:
            </h4>
            <ul className="space-y-1.5">
              {keyPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Sources Citation Card */}
        {sources.length > 0 && (
          <div className="pl-7 space-y-2 pt-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Sources:
            </span>
            <div className="space-y-2">
              {sources.map((src, i) => (
                <div
                  key={i}
                  className="bg-[#F0F6FD] rounded-2xl p-3 sm:p-3.5 border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 font-medium text-slate-800">
                    <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span className="font-bold text-blue-900 truncate">
                      {src.file_name || src.document_title}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600">
                      Page {src.page_start}{src.page_end !== src.page_start ? `–${src.page_end}` : ''}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onViewDocument && onViewDocument(src)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200 shadow-2xs transition cursor-pointer self-start sm:self-auto"
                  >
                    <span>View Document</span>
                    <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fallback / Insufficient Information Alert */}
        {message.response_status === 'NO_CONTEXT' && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              Official notice: The response above is based strictly on available uploaded BIS documents. For items outside current records, consult the official BIS portal.
            </span>
          </div>
        )}

        {/* Follow-Up Suggestions */}
        {showFollowUps && (
          <div className="pl-7">
            <FollowUpSuggestions
              messageId={message.id}
              onSelect={onFollowUpSelect}
            />
          </div>
        )}

        {/* Bottom Timestamp */}
        <div className="flex items-center justify-end text-[10px] sm:text-[11px] text-slate-400 font-medium pt-1">
          <span>{formatTime(message.created_at)}</span>
        </div>
      </div>
    </div>
  )
}

export default AIResponseCard
