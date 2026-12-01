import React from 'react'
import { Link } from 'react-router-dom'
import { Plus, History, Zap, CheckCircle2, Bookmark, MapPin, Sparkles } from 'lucide-react'
import { BISLogoMark } from '../Icons'
import { BISMascot } from './BISMascot'

export function ChatSidebar({
  onNewChat,
  onOpenHistory,
  onOpenQuickLinks,
  onSelectCategory,
  onExportConversation,
  activeConversationId,
  className = '',
}) {
  const askAboutTopics = [
    { id: 'standards', label: 'Indian Standards', query: 'What are Indian Standards (IS) and how are they developed?' },
    { id: 'services', label: 'BIS Services', query: 'What are the core schemes and conformity assessment services offered by BIS?' },
    { id: 'certification', label: 'Certification Process', query: 'How can an industry or manufacturer apply for BIS ISI mark certification?' },
    { id: 'hallmarking', label: 'Hallmarking', query: 'What is the importance of Hallmarking on gold and silver jewellery?' },
    { id: 'crs', label: 'And more...', query: 'What is Compulsory Registration Scheme (CRS) for electronic goods?' },
  ]

  return (
    <aside
      className={`w-64 sm:w-72 lg:w-76 xl:w-80 bg-gradient-to-b from-[#022A68] via-[#023E8A] to-[#012557] text-white p-3.5 sm:p-4 lg:p-5 flex flex-col justify-between flex-shrink-0 select-none shadow-2xl overflow-y-auto ${className}`}
    >
      {/* Top Branding */}
      <div className="space-y-2.5 sm:space-y-3">
        <div className="flex items-center gap-2.5">
          <BISLogoMark className="w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0 shadow-md" />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black tracking-tight leading-tight text-white truncate">
              BIS Intelligent Assistant
            </h2>
            <p className="text-[10px] sm:text-[11px] text-blue-200/80 font-medium leading-tight mt-0.5 truncate">
              Your smart guide to Standards &amp; Services
            </p>
          </div>
        </div>

        {/* Mascot Centerpiece */}
        <div className="py-0.5 sm:py-1 flex justify-center">
          <BISMascot className="w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36" />
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-0.5">
          {/* New Chat Button */}
          <button
            type="button"
            onClick={onNewChat}
            className="w-full h-9 sm:h-10 px-3.5 bg-[#0B57D0] hover:bg-[#0842A0] text-white rounded-xl text-xs sm:text-sm font-bold transition shadow-md shadow-blue-900/30 flex items-center justify-center gap-2 cursor-pointer border border-blue-400/30"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>

          {/* Chat History Button */}
          <button
            type="button"
            onClick={onOpenHistory}
            className="w-full h-9 sm:h-10 px-3.5 bg-white/10 hover:bg-white/15 text-blue-100 rounded-xl text-xs sm:text-sm font-semibold transition border border-white/10 flex items-center gap-2.5 cursor-pointer"
          >
            <History className="w-4 h-4 text-sky-300" />
            <span>Chat History</span>
          </button>

          {/* Quick Links Button */}
          <button
            type="button"
            onClick={onOpenQuickLinks}
            className="w-full h-9 sm:h-10 px-3.5 bg-white/10 hover:bg-white/15 text-blue-100 rounded-xl text-xs sm:text-sm font-semibold transition border border-white/10 flex items-center gap-2.5 cursor-pointer"
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>Quick Links</span>
          </button>

          {/* ── Step 10 New Navigation Links ── */}

          {/* Saved Answers */}
          <Link
            to="/saved-answers"
            className="w-full h-9 sm:h-10 px-3.5 bg-white/10 hover:bg-white/15 text-blue-100 rounded-xl text-xs sm:text-sm font-semibold transition border border-white/10 flex items-center gap-2.5 cursor-pointer"
          >
            <Bookmark className="w-4 h-4 text-yellow-300" />
            <span>Saved Answers</span>
          </Link>

          {/* BIS Application Guide */}
          <Link
            to="/bis-guide"
            className="w-full h-9 sm:h-10 px-3.5 bg-white/10 hover:bg-white/15 text-blue-100 rounded-xl text-xs sm:text-sm font-semibold transition border border-white/10 flex items-center gap-2.5 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-green-300" />
            <span>Application Guide</span>
          </Link>

          {/* Personalized Recommendations */}
          <Link
            to="/recommendations"
            className="w-full h-9 sm:h-10 px-3.5 bg-white/10 hover:bg-white/15 text-blue-100 rounded-xl text-xs sm:text-sm font-semibold transition border border-white/10 flex items-center gap-2.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-purple-300" />
            <span>Recommendations</span>
          </Link>
        </div>
      </div>

      {/* Bottom "Ask about:" Card */}
      <div className="mt-3 pt-2.5 border-t border-white/10">
        <div className="bg-white/10 rounded-xl p-3 border border-white/10 backdrop-blur-sm space-y-1.5">
          <h3 className="text-[11px] font-black text-white uppercase tracking-wider">
            Ask about:
          </h3>
          <ul className="space-y-1">
            {askAboutTopics.map((topic) => (
              <li key={topic.id}>
                <button
                  type="button"
                  onClick={() => onSelectCategory && onSelectCategory(topic.query)}
                  className="w-full flex items-center gap-2 text-[11px] sm:text-xs font-medium text-blue-100/90 hover:text-white transition text-left cursor-pointer group py-0.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="truncate">{topic.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}

export default ChatSidebar
