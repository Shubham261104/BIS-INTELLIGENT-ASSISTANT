import React from 'react'

export function SuggestedQuestions({ onSelectQuestion }) {
  const suggestions = [
    'What is BIS certification?',
    'How can I apply for ISI mark?',
    'What is the importance of Hallmarking?',
  ]

  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-1">
      {suggestions.map((q, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => onSelectQuestion(q)}
          className="px-4 py-2 rounded-full bg-[#EAF2FC] hover:bg-[#D6E6F9] text-slate-700 hover:text-blue-900 text-xs sm:text-sm font-semibold transition border border-blue-200/60 shadow-xs cursor-pointer"
        >
          {q}
        </button>
      ))}
    </div>
  )
}

export default SuggestedQuestions
