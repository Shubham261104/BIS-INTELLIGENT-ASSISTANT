import React from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  Gem,
  Cpu,
  Layers,
  FlaskConical,
  Users,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Eye,
  Building2,
  Smartphone,
  AlertCircle,
  GraduationCap,
  Leaf,
  Sun,
  Globe,
  UtensilsCrossed,
  Microscope,
} from 'lucide-react'

// Icon mapping dictionary
const ICON_MAP = {
  Award,
  Gem,
  Cpu,
  Layers,
  FlaskConical,
  Users,
  ShieldCheck,
  Building2,
  Smartphone,
  AlertCircle,
  GraduationCap,
  Leaf,
  Sun,
  Globe,
  UtensilsCrossed,
  Microscope,
}

export default function ServiceCard({ service }) {
  if (!service) return null

  const IconComponent = ICON_MAP[service.icon] || ShieldCheck

  const getAudienceBadge = (audience) => {
    switch (audience) {
      case 'Consumers':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'Manufacturers':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'Importers':
        return 'bg-purple-50 text-purple-700 border-purple-200'
      case 'Businesses':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      case 'Students':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200'
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200'
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.03)] hover:shadow-lg hover:border-blue-300 transition-all duration-200 flex flex-col justify-between p-5 group">
      <div>
        {/* Top Header: Category & Verification */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-50/80 border border-blue-100 text-blue-900 font-bold text-[11px] truncate max-w-[200px]">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0" />
            <span className="truncate">{service.category}</span>
          </div>

          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getAudienceBadge(
              service.target_audience
            )}`}
          >
            {service.target_audience}
          </span>
        </div>

        {/* Icon & Title */}
        <div className="flex items-start gap-3 mt-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <IconComponent className="w-5 h-5 text-sky-200" />
          </div>

          <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
            {service.name}
          </h3>
        </div>

        {/* Short Description */}
        <p className="mt-3 text-xs text-slate-500 leading-relaxed line-clamp-3">
          {service.short_description || 'Official Bureau of Indian Standards service.'}
        </p>
      </div>

      {/* Card Footer: Metadata & Actions */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-3">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="text-[10.5px]">Official BIS Service</span>
          </span>

          {service.view_count !== undefined && (
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Eye className="w-3 h-3" />
              <span>{service.view_count} views</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/services/${service.id}`}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-600 text-slate-700 hover:text-white font-bold text-xs border border-slate-200 hover:border-blue-600 transition-all shadow-xs group/btn"
          >
            <span>Learn More</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
          </Link>

          {service.official_source_url && (
            <a
              href={service.official_source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors"
              title="Visit Official BIS Portal"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
