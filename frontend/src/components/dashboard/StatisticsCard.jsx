import React from 'react'
import { BookOpen, ShieldCheck, MessageSquare, FileText, ArrowRight } from 'lucide-react'

export default function StatisticsCard({ stats, onNavigate }) {
  const cards = [
    {
      id: 'standards',
      title: stats?.standards?.label || 'Indian Standards',
      count: stats?.standards?.display || '850+',
      icon: BookOpen,
      iconBg: 'bg-sky-100 text-sky-700',
      arrowBg: 'hover:bg-sky-50 text-sky-600',
      route: '/standards',
    },
    {
      id: 'services',
      title: stats?.services?.label || 'BIS Services',
      count: stats?.services?.display || '25+',
      icon: ShieldCheck,
      iconBg: 'bg-emerald-100 text-emerald-700',
      arrowBg: 'hover:bg-emerald-50 text-emerald-600',
      route: '/services',
    },
    {
      id: 'conversations',
      title: stats?.conversations?.label || 'AI Conversations',
      count: stats?.conversations?.display || '12',
      icon: MessageSquare,
      iconBg: 'bg-purple-100 text-purple-700',
      arrowBg: 'hover:bg-purple-50 text-purple-600',
      route: '/chat-history',
    },
    {
      id: 'documents',
      title: stats?.documents?.label || 'Documents',
      count: stats?.documents?.display || '320+',
      icon: FileText,
      iconBg: 'bg-amber-100 text-amber-700',
      arrowBg: 'hover:bg-amber-50 text-amber-600',
      route: '/documents',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const IconComponent = card.icon
        return (
          <div
            key={card.id}
            onClick={() => onNavigate && onNavigate(card.route, card.title)}
            className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)] hover:shadow-md hover:border-blue-200 transition-all flex items-center justify-between cursor-pointer group"
          >
            {/* Left: Icon Badge & Stat */}
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105`}
              >
                <IconComponent className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 tracking-tight leading-none">
                  {card.count}
                </div>
                <div className="text-xs font-semibold text-slate-500 mt-1">
                  {card.title}
                </div>
              </div>
            </div>

            {/* Right: Circular Action Arrow */}
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${card.arrowBg} group-hover:translate-x-0.5`}
            >
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        )
      })}
    </div>
  )
}
