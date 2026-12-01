import React from 'react'
import { User } from 'lucide-react'

export function UserMessage({ content, user }) {
  const initial = user?.full_name ? user.full_name[0].toUpperCase() : 'U'

  return (
    <div className="flex items-start justify-end gap-2.5 sm:gap-3 max-w-3xl ml-auto animate-in fade-in duration-200">
      {/* Message Bubble */}
      <div className="bg-[#0B57D0] text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl rounded-tr-xs text-xs sm:text-sm font-medium shadow-xs leading-relaxed max-w-xl whitespace-pre-wrap">
        {content}
      </div>

      {/* User Avatar Circle */}
      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0B57D0] text-white flex items-center justify-center font-bold text-xs shadow-xs flex-shrink-0 mt-0.5">
        <User className="w-4 h-4 text-white" />
      </div>
    </div>
  )
}

export default UserMessage
