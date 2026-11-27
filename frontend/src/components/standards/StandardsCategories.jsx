import React from 'react'
import {
  Zap,
  Wrench,
  Building2,
  FlaskConical,
  Apple,
  Laptop,
  Scissors,
  HeartPulse,
  Boxes,
  ShoppingBag,
  BookOpen,
} from 'lucide-react'

// Icon resolver for Lucide icons
const iconMap = {
  Zap,
  Wrench,
  Building2,
  FlaskConical,
  Apple,
  Laptop,
  Scissors,
  HeartPulse,
  Boxes,
  ShoppingBag,
  BookOpen,
}

export default function StandardsCategories({
  categories = [],
  selectedCategory,
  onSelectCategory,
  totalStandards,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Browse Standards by Category
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Classified across official Bureau of Indian Standards technical division councils.
          </p>
        </div>

        {selectedCategory && selectedCategory !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 underline self-start sm:self-auto cursor-pointer"
          >
            Show All Categories
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {categories.map((cat) => {
          const IconComponent = iconMap[cat.icon] || BookOpen
          const isSelected = selectedCategory === cat.name

          return (
            <button
              key={cat.id || cat.name}
              type="button"
              onClick={() => onSelectCategory(cat.name)}
              className={`p-4 rounded-2xl text-left border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20 scale-[1.02]'
                  : 'bg-white text-slate-800 border-slate-200/90 hover:border-blue-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>

                {cat.division_code && (
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {cat.division_code}
                  </span>
                )}
              </div>

              <div>
                <h3
                  className={`font-bold text-xs sm:text-sm leading-snug line-clamp-2 ${
                    isSelected ? 'text-white' : 'text-slate-900 group-hover:text-blue-600'
                  }`}
                >
                  {cat.name}
                </h3>
                <div
                  className={`mt-1 text-[11px] font-semibold ${
                    isSelected ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {cat.standards_count ?? 0} Standards
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
