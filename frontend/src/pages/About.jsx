import { Link } from 'react-router-dom'
import { BISLogoMark } from '../components/Icons'

export default function About() {
  return (
    <div className="w-full bg-slate-50 min-h-screen py-10 animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-sm">
          
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-slate-200 text-center sm:text-left">
            <BISLogoMark className="w-20 h-20 flex-shrink-0 drop-shadow-md" />
            <div>
              <span className="badge badge-success mb-2">National Standards Body of India</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Bureau of Indian Standards (BIS)
              </h1>
              <p className="text-sm font-semibold text-blue-700 mt-0.5">
                भारतीय मानक ब्यूरो • Established under the BIS Act, 2016
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Department of Consumer Affairs • Ministry of Consumer Affairs, Food &amp; Public Distribution, Govt. of India
              </p>
            </div>
          </div>

          {/* Body Content */}
          <div className="mt-8 space-y-6 text-sm text-slate-700 leading-relaxed">
            <p>
              The <strong className="text-slate-900">Bureau of Indian Standards (BIS)</strong> is the statutory National Standard Body of India. Through standardisation, product certification, hallmarking, and conformity assessment, BIS plays an instrumental role in ensuring that goods and services conform to the highest national benchmarks of quality, safety, and reliability.
            </p>

            {/* Mission & AI Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 my-6">
              <div className="p-5 bg-blue-50/60 rounded-2xl border border-blue-100">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm mb-3">
                  🎯
                </div>
                <h3 className="font-bold text-slate-900 text-base mb-1.5">National Mandate</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Harmonious development of the activities of standardisation, marking, and quality certification of goods and attending to connected matters across national and international forums (ISO/IEC).
                </p>
              </div>

              <div className="p-5 bg-sky-50/60 rounded-2xl border border-sky-100">
                <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-sm mb-3">
                  🤖
                </div>
                <h3 className="font-bold text-slate-900 text-base mb-1.5">Intelligent Assistant Initiative</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Leveraging modern artificial intelligence and bilingual conversational models to democratize access to technical Indian Standards, enabling MSMEs, startups, and citizens to effortlessly understand compliance.
                </p>
              </div>
            </div>

            <h3 className="text-lg font-bold text-slate-900 pt-2">Key Areas of Operation</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 pt-1">
              <li className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                <span>Formulation of Indian Standards across 15 Divisions</span>
              </li>
              <li className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                <span>Product Certification Scheme (ISI Mark Licensing)</span>
              </li>
              <li className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                <span>Compulsory Registration Scheme for Electronics &amp; IT</span>
              </li>
              <li className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                <span>Mandatory Gold &amp; Silver Hallmarking (HUID)</span>
              </li>
              <li className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                <span>Laboratory Testing &amp; Technical Calibration Services</span>
              </li>
              <li className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                <span>Consumer Outreach, Awareness &amp; Quality Clubs</span>
              </li>
            </ul>
          </div>

          {/* Footer Controls */}
          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap gap-4 items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">
              National Standards Body • Government of India
            </span>
            <div className="flex gap-3">
              <Link to="/register" className="btn btn-primary text-xs py-2 px-4">
                Create Account →
              </Link>
              <Link to="/login" className="btn btn-secondary text-xs py-2 px-4">
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
