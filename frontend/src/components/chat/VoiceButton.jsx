/**
 * VoiceButton — Microphone input button with visual feedback.
 * Uses useVoice hook internally.
 */
import React, { useState, useEffect } from 'react'
import { Mic, MicOff, Volume2, VolumeX, Square } from 'lucide-react'
import { useVoice } from '../../hooks/useVoice'

export function VoiceButton({ language = 'en', onTranscript, disabled = false }) {
  const {
    isListening,
    isSpeaking,
    error,
    supported,
    startListening,
    stopListening,
    stopSpeech,
    clearError,
  } = useVoice({ language, onTranscript })

  const [showError, setShowError] = useState(false)

  useEffect(() => {
    if (error) {
      setShowError(true)
      const t = setTimeout(() => setShowError(false), 4000)
      return () => clearTimeout(t)
    }
  }, [error])

  const handleMicClick = () => {
    clearError()
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  if (!supported.recognition) {
    return (
      <button
        type="button"
        disabled
        title="Speech recognition not supported in this browser. Use Chrome or Edge."
        className="p-2 text-slate-300 rounded-full cursor-not-allowed flex-shrink-0"
      >
        <MicOff className="w-5 h-5" />
      </button>
    )
  }

  return (
    <div className="relative flex-shrink-0">
      {/* Mic Button */}
      <button
        type="button"
        onClick={handleMicClick}
        disabled={disabled}
        title={isListening ? 'Stop listening' : 'Start voice input'}
        className={`p-2 rounded-full transition flex-shrink-0 ${
          isListening
            ? 'bg-red-100 text-red-600 animate-pulse ring-2 ring-red-400'
            : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
        } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {isListening ? <Mic className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
      </button>

      {/* Error Tooltip */}
      {showError && error && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl px-3 py-2 z-50 shadow-lg text-center">
          {error}
        </div>
      )}

      {/* Listening Indicator */}
      {isListening && (
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
      )}
    </div>
  )
}

/**
 * SpeakButton — Plays back AI response text using TTS.
 */
export function SpeakButton({ text = '', language = 'en' }) {
  const { isSpeaking, supported, speak, stopSpeech, pauseSpeech } = useVoice({ language })
  const [paused, setPaused] = useState(false)

  if (!supported.synthesis || !text) return null

  const handlePlay = () => {
    if (isSpeaking) {
      stopSpeech()
    } else {
      setPaused(false)
      speak(text, language)
    }
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      title={isSpeaking ? 'Stop reading' : 'Read aloud'}
      className={`p-1.5 rounded-lg transition ${
        isSpeaking
          ? 'text-blue-600 bg-blue-50'
          : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
      }`}
    >
      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
    </button>
  )
}

export default VoiceButton
