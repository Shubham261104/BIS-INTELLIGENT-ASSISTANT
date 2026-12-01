/**
 * useVoice — Browser Speech Recognition + Text-to-Speech hook
 * Uses Web Speech API (SpeechRecognition + SpeechSynthesis).
 * No third-party speech service required.
 */
import { useState, useRef, useCallback, useEffect } from 'react'

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition || null

export function useVoice({ language = 'en', onTranscript }) {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState(null)
  const [supported, setSupported] = useState({
    recognition: Boolean(SpeechRecognition),
    synthesis: typeof window !== 'undefined' && 'speechSynthesis' in window,
  })

  const recognitionRef = useRef(null)
  const utteranceRef = useRef(null)

  // ── Speech Recognition ─────────────────────────────────────────────────
  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in your browser. Try Chrome or Edge.')
      return
    }

    setError(null)
    setTranscript('')

    const recognition = new SpeechRecognition()
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)

    recognition.onresult = (event) => {
      let final = ''
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          final += result[0].transcript
        } else {
          interim += result[0].transcript
        }
      }
      const combined = final || interim
      setTranscript(combined)
      if (final && onTranscript) {
        onTranscript(final.trim())
      }
    }

    recognition.onerror = (event) => {
      setIsListening(false)
      switch (event.error) {
        case 'not-allowed':
        case 'permission-denied':
          setError('Microphone access denied. Please allow microphone permission in browser settings.')
          break
        case 'no-speech':
          setError('No speech detected. Please try again.')
          break
        case 'network':
          setError('Network error during speech recognition. Please check your connection.')
          break
        default:
          setError(`Speech recognition error: ${event.error}`)
      }
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch (err) {
      setError('Could not start speech recognition: ' + err.message)
      setIsListening(false)
    }
  }, [language, onTranscript])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
  }, [])

  // ── Text-to-Speech ─────────────────────────────────────────────────────
  const speak = useCallback((text, lang = 'en') => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    utterance.rate = 0.95
    utterance.pitch = 1.0
    utterance.volume = 1.0

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [])

  const pauseSpeech = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.pause()
  }, [])

  const resumeSpeech = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.resume()
  }, [])

  const stopSpeech = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort()
      if (window.speechSynthesis) window.speechSynthesis.cancel()
    }
  }, [])

  return {
    isListening,
    isSpeaking,
    transcript,
    error,
    supported,
    startListening,
    stopListening,
    speak,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    setTranscript,
    clearError: () => setError(null),
  }
}

export default useVoice
