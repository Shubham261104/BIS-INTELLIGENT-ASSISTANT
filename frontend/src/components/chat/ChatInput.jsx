import React, { useState } from 'react'
import { Paperclip, Send, ChevronDown } from 'lucide-react'
import { VoiceButton } from './VoiceButton'

export function ChatInput({
  onSendMessage,
  loading = false,
  language = 'en',
  onLanguageChange,
}) {
  const [text, setText] = useState('')
  const [langMenuOpen, setLangMenuOpen] = useState(false)

  const handleSubmit = (e) => {
    if (e) e.preventDefault()
    if (!text.trim() || loading) return
    onSendMessage(text.trim())
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  // Voice transcript handler — fills the text area so user can review before sending
  const handleVoiceTranscript = (transcript) => {
    setText(transcript)
  }

  return (
    <div className="w-full space-y-2 select-none">
      <form
        onSubmit={handleSubmit}
        className="relative bg-white rounded-2xl sm:rounded-full border border-slate-200/90 shadow-sm p-1.5 sm:p-2 flex items-center gap-2 focus-within:ring-2 focus-within:ring-blue-500/30 focus-within:border-blue-500 transition"
      >
        {/* Paperclip Icon */}
        <button
          type="button"
          className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition cursor-pointer flex-shrink-0"
          title="Attach reference file"
          onClick={() => alert('Document attachment is available via Document Library Upload (Step 6).')}
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Microphone / Voice Input Button */}
        <VoiceButton
          language={language}
          disabled={loading}
          onTranscript={handleVoiceTranscript}
        />

        {/* Input Text Box */}
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your question here..."
          className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm text-slate-800 placeholder-slate-400 py-1.5 px-2 resize-none max-h-24 overflow-y-auto leading-relaxed"
        />

        {/* Language Selector Dropdown Pill */}
        <div className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition border border-slate-200 cursor-pointer"
          >
            <span>{language === 'hi' ? 'हिंदी' : 'English'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {langMenuOpen && (
            <div className="absolute right-0 bottom-full mb-2 w-32 bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-50 text-xs">
              <button
                type="button"
                onClick={() => {
                  onLanguageChange('en')
                  setLangMenuOpen(false)
                }}
                className={`w-full text-left px-3 py-2 rounded-xl transition ${
                  language === 'en' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => {
                  onLanguageChange('hi')
                  setLangMenuOpen(false)
                }}
                className={`w-full text-left px-3 py-2 rounded-xl transition ${
                  language === 'hi' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                }`}
              >
                हिंदी (Hindi)
              </button>
            </div>
          )}
        </div>

        {/* Royal Blue Send Button */}
        <button
          type="submit"
          disabled={!text.trim() || loading}
          className="w-10 h-10 rounded-xl sm:rounded-2xl bg-[#0B57D0] hover:bg-[#0842A0] disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center transition shadow-md shadow-blue-900/20 cursor-pointer flex-shrink-0"
        >
          <Send className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} />
        </button>
      </form>

      {/* Footer Text */}
      <div className="text-center text-[10px] sm:text-[11px] text-slate-400 font-medium tracking-tight">
        Powered by <strong className="text-slate-600">BIS Intelligent Assistant</strong> | Based on authentic BIS documents
      </div>
    </div>
  )
}

export default ChatInput
