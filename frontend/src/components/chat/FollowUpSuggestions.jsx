/**
 * FollowUpSuggestions — Shows clickable follow-up chips after an AI response.
 */
import React, { useState, useEffect } from 'react'
import { Sparkles, ChevronRight } from 'lucide-react'
import assistantService from '../../services/assistantService'

export function FollowUpSuggestions({ messageId, onSelect }) {
  const [followups, setFollowups] = useState([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!messageId) return
    setLoaded(false)
    setFollowups([])
    const timer = setTimeout(() => {
      loadFollowUps()
    }, 1200) // slight delay so it doesn't feel instant
    return () => clearTimeout(timer)
  }, [messageId])

  const loadFollowUps = async () => {
    setLoading(true)
    try {
      const res = await assistantService.getFollowUps(messageId)
      if (res.success && res.followups && res.followups.length > 0) {
        setFollowups(res.followups)
      }
    } catch {
      // Silently fail — follow-ups are non-critical
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  if (!messageId || (loaded && followups.length === 0)) return null

  return (
    <div className="mt-3">
      <div className="flex items-center gap-1.5 mb-2 text-xs text-slate-500 font-medium">
        <Sparkles className="w-3.5 h-3.5 text-blue-500" />
        <span>Related questions</span>
      </div>
      {loading ? (
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-7 w-32 bg-slate-100 rounded-full animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {followups.map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSelect && onSelect(q)}
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-full border border-blue-200 transition cursor-pointer"
            >
              {q}
              <ChevronRight className="w-3 h-3 flex-shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default FollowUpSuggestions
