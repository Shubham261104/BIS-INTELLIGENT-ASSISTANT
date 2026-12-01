import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import chatService from '../services/chatService'
import { ChatSidebar } from '../components/chat/ChatSidebar'
import { WelcomeBanner } from '../components/chat/WelcomeBanner'
import { SuggestedQuestions } from '../components/chat/SuggestedQuestions'
import { UserMessage } from '../components/chat/UserMessage'
import { AIResponseCard } from '../components/chat/AIResponseCard'
import { ChatInput } from '../components/chat/ChatInput'
import { ChatHistoryDrawer } from '../components/chat/ChatHistoryDrawer'
import { QuickLinksModal } from '../components/chat/QuickLinksModal'
import { DocumentViewerModal } from '../components/chat/DocumentViewerModal'
import { RobotAvatar } from '../components/chat/BISMascot'
import { ChevronDown, RefreshCw, AlertCircle, Menu, X, ArrowLeft, Download } from 'lucide-react'
import assistantService from '../services/assistantService'

export default function ChatPage() {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [conversations, setConversations] = useState([])
  const [activeConversationId, setActiveConversationId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [language, setLanguage] = useState('en')
  const [error, setError] = useState(null)

  // Modals state
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [isQuickLinksOpen, setIsQuickLinksOpen] = useState(false)
  const [viewerSource, setViewerSource] = useState(null)
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false)
  const [exporting, setExporting] = useState(false)

  // Language dropdown in top header
  const [topLangMenuOpen, setTopLangMenuOpen] = useState(false)

  const messagesEndRef = useRef(null)

  const scrollToBottom = (behavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior })
  }

  const [handledAutoPrompt, setHandledAutoPrompt] = useState(false)

  useEffect(() => {
    if (location.state?.openConversationId) {
      loadConversation(location.state.openConversationId)
    } else if (location.state?.autoPrompt && !handledAutoPrompt) {
      setHandledAutoPrompt(true)
      handleNewChat()
      handleSendMessage(location.state.autoPrompt)
    } else {
      loadConversations()
    }
  }, [location.state])

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading])

  const loadConversations = async () => {
    try {
      const res = await chatService.getConversations()
      if (res.success && res.conversations) {
        setConversations(res.conversations)
        if (res.conversations.length > 0 && !activeConversationId) {
          // Load most recent conversation
          await loadConversation(res.conversations[0].id)
        }
      }
    } catch (err) {
      console.error('Failed to load conversations:', err)
    } finally {
      setInitialLoading(false)
    }
  }

  const loadConversation = async (convId) => {
    setLoading(true)
    setError(null)
    try {
      const res = await chatService.getConversation(convId)
      if (res.success && res.conversation) {
        setActiveConversationId(convId)
        setMessages(res.conversation.messages || [])
        setLanguage(res.conversation.language || 'en')
      }
    } catch (err) {
      console.error(`Failed to load conversation ${convId}:`, err)
      setError('Could not retrieve conversation history.')
    } finally {
      setLoading(false)
    }
  }

  const handleNewChat = () => {
    setActiveConversationId(null)
    setMessages([])
    setError(null)
    setSidebarMobileOpen(false)
  }

  const handleSendMessage = async (questionText) => {
    if (!questionText.trim()) return

    // Immediately add optimistic user message to the UI
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: questionText,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, tempUserMsg])
    setLoading(true)
    setError(null)

    try {
      const res = await chatService.askQuestion(questionText, activeConversationId, language)
      if (res.success) {
        setActiveConversationId(res.conversation_id)
        // Replace temp message with server messages
        setMessages((prev) => {
          const filtered = prev.filter((m) => m.id !== tempUserMsg.id)
          return [...filtered, res.user_message, res.assistant_message]
        })
        // Refresh conversations list in background
        chatService.getConversations().then((cRes) => {
          if (cRes.success && cRes.conversations) {
            setConversations(cRes.conversations)
          }
        })
      } else {
        setError(res.message || 'Failed to get an answer.')
      }
    } catch (err) {
      console.error('Chat error:', err)
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to connect to BIS AI Reasoning Engine. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleFeedback = async (messageId, rating) => {
    try {
      await chatService.sendFeedback(messageId, rating)
    } catch (err) {
      console.error('Feedback failed:', err)
    }
  }

  const handleRenameConversation = async (convId, newTitle) => {
    try {
      await chatService.renameConversation(convId, newTitle)
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, title: newTitle } : c))
      )
    } catch (err) {
      console.error('Rename failed:', err)
    }
  }

  const handleDeleteConversation = async (convId) => {
    try {
      await chatService.deleteConversation(convId)
      setConversations((prev) => prev.filter((c) => c.id !== convId))
      if (activeConversationId === convId) {
        handleNewChat()
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const handleExportConversation = async (format = 'pdf') => {
    if (!activeConversationId) return
    setExporting(true)
    try {
      await assistantService.exportConversation(activeConversationId, format)
    } catch (err) {
      console.error('Export failed:', err)
      alert('Export failed. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  const userInitial = user?.full_name ? user.full_name[0].toUpperCase() : 'S'

  return (
    <div className="h-screen max-h-screen h-[100dvh] max-h-[100dvh] bg-[#022A68] lg:bg-[#F0F5FD] flex flex-col font-sans overflow-hidden select-text">
      {/* Outer Shell strictly following the reference image layout */}
      <div className="flex-1 flex w-full relative overflow-hidden h-full min-h-0">
        {/* Mobile Sidebar Backdrop */}
        {sidebarMobileOpen && (
          <div
            onClick={() => setSidebarMobileOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          />
        )}

        {/* ── Left Royal Blue Brand Sidebar ── */}
        <div
          className={`fixed inset-y-0 left-0 z-50 transform lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out h-full ${
            sidebarMobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <ChatSidebar
            onNewChat={handleNewChat}
            onOpenHistory={() => {
              setIsHistoryOpen(true)
              setSidebarMobileOpen(false)
            }}
            onOpenQuickLinks={() => {
              setIsQuickLinksOpen(true)
              setSidebarMobileOpen(false)
            }}
            onSelectCategory={(query) => {
              handleSendMessage(query)
              setSidebarMobileOpen(false)
            }}
            className="h-full"
          />
        </div>

        {/* ── Right Large Curved White Workspace Canvas ── */}
        <main className="flex-1 flex flex-col bg-white lg:rounded-l-[32px] shadow-2xl relative overflow-hidden min-w-0 h-full border-l border-blue-100/60">
          {/* Top Bar inside Workspace */}
          <header className="h-14 sm:h-15 px-4 sm:px-8 border-b border-slate-100 flex items-center justify-between flex-shrink-0 z-10 bg-white/90 backdrop-blur-md">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setSidebarMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link
                to="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
            </div>

            {/* Top Right Controls: Language Selector & User Initial Avatar */}
            <div className="flex items-center gap-2.5">
              {/* Language Selector Pill */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setTopLangMenuOpen(!topLangMenuOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm border border-slate-200 transition cursor-pointer"
                >
                  <span>{language === 'hi' ? 'हिंदी' : 'English'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {topLangMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-36 bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-50 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setLanguage('en')
                        setTopLangMenuOpen(false)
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
                        setLanguage('hi')
                        setTopLangMenuOpen(false)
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

              {/* User Avatar Initial */}
              <Link
                to="/profile"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0B57D0] text-white font-bold text-xs sm:text-sm flex items-center justify-center shadow-md hover:ring-2 hover:ring-blue-400 transition"
                title={user?.full_name || 'User Profile'}
              >
                {userInitial}
              </Link>

              {/* Export Button */}
              {activeConversationId && (
                <div className="relative group">
                  <button
                    type="button"
                    disabled={exporting}
                    title="Export conversation"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-700 flex items-center justify-center transition"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-32 bg-white rounded-xl shadow-xl border border-slate-200 p-1 z-50 hidden group-hover:block text-xs">
                    <button
                      type="button"
                      onClick={() => handleExportConversation('pdf')}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-700"
                    >
                      Export as PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportConversation('txt')}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-700"
                    >
                      Export as Text
                    </button>
                  </div>
                </div>
              )}
            </div>
          </header>

          {/* Messages & Content Scroll Area */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-3.5 sm:py-5 space-y-4 sm:space-y-5 min-h-0">
            <div className="max-w-4xl mx-auto space-y-4 sm:space-y-5">
              {/* Show Welcome Banner and Suggestions when conversation is clean */}
              {messages.length === 0 && (
                <div className="space-y-3 sm:space-y-4 pt-1">
                  <WelcomeBanner />
                  <SuggestedQuestions onSelectQuestion={handleSendMessage} />
                </div>
              )}

              {/* Chronological Messages Stream */}
              {messages.map((msg, index) =>
                msg.role === 'user' ? (
                  <UserMessage key={msg.id || index} content={msg.content} user={user} />
                ) : (
                  <AIResponseCard
                    key={msg.id || index}
                    message={msg}
                    onFeedback={handleFeedback}
                    onViewDocument={(source) => setViewerSource(source)}
                    onFollowUpSelect={(q) => handleSendMessage(q)}
                    language={language}
                  />
                )
              )}

              {/* Loading AI State */}
              {loading && (
                <div className="flex items-start gap-3 sm:gap-4 max-w-4xl animate-in fade-in duration-200">
                  <RobotAvatar className="w-8 h-8 sm:w-9 sm:h-9 mt-1 animate-bounce" />
                  <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm flex items-center gap-3 text-xs sm:text-sm text-slate-600 font-medium">
                    <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                    <span>Searching official BIS reference documents and formulating grounded answer...</span>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs sm:text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Bottom Chat Input Fixed Area */}
          <div className="px-4 sm:px-8 pb-3 sm:pb-3.5 pt-1 bg-gradient-to-t from-white via-white/95 to-transparent flex-shrink-0">
            <div className="max-w-4xl mx-auto">
              <ChatInput
                onSendMessage={handleSendMessage}
                loading={loading}
                language={language}
                onLanguageChange={(l) => setLanguage(l)}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <ChatHistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={loadConversation}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
      />

      <QuickLinksModal
        isOpen={isQuickLinksOpen}
        onClose={() => setIsQuickLinksOpen(false)}
      />

      <DocumentViewerModal
        isOpen={Boolean(viewerSource)}
        source={viewerSource}
        onClose={() => setViewerSource(null)}
      />
    </div>
  )
}
