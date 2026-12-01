/**
 * BookmarkButton — Toggle bookmark for an AI message.
 */
import React, { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import assistantService from '../../services/assistantService'

export function BookmarkButton({ message, savedAnswerId = null, onBookmarked, onRemoved }) {
  const [savedId, setSavedId] = useState(savedAnswerId)
  const [loading, setLoading] = useState(false)

  const isBookmarked = Boolean(savedId)

  const handleToggle = async () => {
    if (loading) return
    setLoading(true)
    try {
      if (isBookmarked) {
        await assistantService.removeBookmarkByMessageId(message.id)
        setSavedId(null)
        onRemoved && onRemoved(message.id)
      } else {
        const res = await assistantService.bookmarkMessage(message.id)
        if (res.success) {
          setSavedId(res.saved_answer?.id || true)
          onBookmarked && onBookmarked(res.saved_answer)
        }
      }
    } catch (err) {
      console.error('Bookmark toggle failed:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      title={isBookmarked ? 'Remove bookmark' : 'Save this answer'}
      className={`p-1.5 rounded-lg transition ${
        isBookmarked
          ? 'text-blue-600 bg-blue-50'
          : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
      } ${loading ? 'opacity-50 cursor-wait' : 'cursor-pointer'}`}
    >
      {isBookmarked
        ? <BookmarkCheck className="w-4 h-4" />
        : <Bookmark className="w-4 h-4" />
      }
    </button>
  )
}

export default BookmarkButton
