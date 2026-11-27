import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MailIcon, CheckIcon } from '../components/Icons'

const standardsData = [
  {
    code: 'IS 10500:2012',
    title: 'Drinking Water Specification',
    category: 'Chemical & Food',
    status: 'Mandatory',
    desc: 'Prescribes physical, chemical, and microbiological requirements and test limits for safe drinking water in India.',
  },
  {
    code: 'IS 1786:2008',
    title: 'High Strength Deformed Steel Bars and Wires',
    category: 'Civil & Construction',
    status: 'Mandatory',
    desc: 'Covers physical, chemical and strength specifications for steel re-bars used in reinforced concrete structures.',
  },
  {
    code: 'IS 1293:2019',
    title: 'Plugs and Socket-Outlets of Rated Voltage up to 250V',
    category: 'Electrotechnical',
    status: 'Mandatory',
    desc: 'Safety specifications, pin dimensions, insulation resistance, and mechanical requirements for electrical plugs and sockets.',
  },
  {
    code: 'IS 15530:2004',
    title: 'Safety and Health in Ship Construction and Repair',
    category: 'Production & Marine',
    status: 'Voluntary',
    desc: 'Operational safety recommendations, hazard mitigation, and protective standards for naval dockyards and repair ports.',
  },
  {
    code: 'IS/ISO 9001:2015',
    title: 'Quality Management Systems — Requirements',
    category: 'Management Systems',
    status: 'Certification',
    desc: 'National adoption of international standard defining requirements for an effective, repeatable quality management system.',
  },
  {
    code: 'IS 16046:2018',
    title: 'Secondary Cells and Batteries Containing Alkaline',
    category: 'Electronics & IT (CRS)',
    status: 'Mandatory',
    desc: 'Safety tests for lithium-ion and portable rechargeable batteries under the Compulsory Registration Scheme.',
  },
]

export default function Standards() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const categories = ['All', 'Chemical & Food', 'Civil & Construction', 'Electrotechnical', 'Electronics & IT (CRS)']

  const filtered = standardsData.filter((item) => {
    const matchesSearch =
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCat = selectedCategory === 'All' || item.category.includes(selectedCategory)
    return matchesSearch && matchesCat
  })

  return (
    <div className="w-full bg-slate-50 min-h-screen py-10 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="badge badge-success mb-2.5">Official Standards Catalog</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Indian Standards Repository (IS)
          </h1>
          <p className="mt-2 text-slate-600 text-sm sm:text-base leading-relaxed">
            Search published Indian Standards, mandatory technical regulations (QCOs), and test specifications established by the Bureau of Indian Standards.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="w-full md:w-96 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by IS code or keywords (e.g. Water, Steel, 1293)..."
              className="w-full h-10 pl-3.5 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Standards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((std, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                    {std.code}
                  </span>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                      std.status === 'Mandatory'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {std.status}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-2 leading-snug">
                  {std.title}
                </h3>
                <p className="text-xs text-slate-500 mb-2 font-medium">Domain: {std.category}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{std.desc}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">National Standard</span>
                <Link
                  to="/login"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Ask AI Details →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-500 text-sm">No standards match your search query.</p>
          </div>
        )}
      </div>
    </div>
  )
}
