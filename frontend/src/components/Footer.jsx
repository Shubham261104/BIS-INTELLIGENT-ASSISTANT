import { Link } from 'react-router-dom'
import { BISLogoMark } from './Icons'

function Footer() {
  return (
    <footer className="w-full bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-800 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <BISLogoMark className="w-8 h-8 flex-shrink-0" />
            <div>
              <div className="text-white font-bold text-sm">Bureau of Indian Standards</div>
              <div className="text-[11px] text-slate-400">AI-Powered Intelligent Assistant for Industries &amp; Consumers</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <Link to="/" className="text-slate-300 hover:text-white transition">Home</Link>
            <Link to="/standards" className="text-slate-300 hover:text-white transition">Standards</Link>
            <Link to="/services" className="text-slate-300 hover:text-white transition">Services</Link>
            <Link to="/about" className="text-slate-300 hover:text-white transition">About</Link>
            <Link to="/login" className="text-slate-300 hover:text-white transition">Login</Link>
            <Link to="/register" className="text-slate-300 hover:text-white transition">Register</Link>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} Bureau of Indian Standards (BIS). All rights reserved.</p>
          <p className="text-slate-400">Trusted • Reliable • Digital Standards Information</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
