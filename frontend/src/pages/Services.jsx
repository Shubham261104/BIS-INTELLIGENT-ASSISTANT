import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '../components/Icons'

const servicesData = [
  {
    icon: '🛡️',
    title: 'Product Certification Scheme (ISI Mark)',
    category: 'Industry & Manufacturing',
    desc: 'Empowers domestic and global manufacturers to use the iconic ISI mark on compliant industrial and consumer goods, guaranteeing compliance with Indian Standards.',
    points: ['Factory audits & periodic quality inspections', 'Mandatory for cement, steel, electronics, infant foods', 'Simplifies public procurement tenders'],
  },
  {
    icon: '💍',
    title: 'Hallmarking Scheme for Gold & Silver',
    category: 'Consumer Protection',
    desc: 'Authenticates the purity and fineness of precious metal jewellery through certified Assaying and Hallmarking Centres (AHCs), protecting consumers from adulteration.',
    points: ['Mandatory 6-digit HUID (Hallmark Unique ID)', 'Guarantees 14k, 18k, 20k, 22k, 24k purity', 'Consumer verification via BIS Care App'],
  },
  {
    icon: '💻',
    title: 'Compulsory Registration Scheme (CRS)',
    category: 'Electronics & IT Sector',
    desc: 'Self-declaration of conformity for specified electronic and IT goods under Ministry of Electronics and Information Technology (MeitY) orders.',
    points: ['Laptops, mobile phones, power adapters, LED lighting', 'Testing conducted in BIS-recognized laboratories', 'Fast-track online registration portal'],
  },
  {
    icon: '🌐',
    title: 'Foreign Manufacturers Certification (FMCS)',
    category: 'International Trade & Imports',
    desc: 'Grants BIS certification licenses to overseas manufacturers exporting regulated goods into the Republic of India.',
    points: ['Overseas plant inspection by BIS officers', 'Nominated Authorized Indian Representative (AIR)', 'Ensures imported goods adhere to IS norms'],
  },
  {
    icon: '🧪',
    title: 'Laboratory Testing & Calibration',
    category: 'Scientific Testing',
    desc: 'Central network of 8 regional BIS laboratories and hundreds of recognized commercial testing facilities performing physical, chemical, and microbiological checks.',
    points: ['Conformity verification for license grant', 'Market surveillance sample analysis', 'Third-party commercial sample testing'],
  },
  {
    icon: '🎓',
    title: 'National Institute of Training (NITS)',
    category: 'Capacity Building',
    desc: 'Premier national training facility imparting technical capacity on standardisation, quality control systems, statistical process control, and laboratory management.',
    points: ['Training for industry quality managers', 'Lead auditor certification programs', 'Bespoke programs for MSMEs and startups'],
  },
]

export default function Services() {
  return (
    <div className="w-full bg-slate-50 min-h-screen py-10 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="badge badge-success mb-2.5">Government Certification &amp; Schemes</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            BIS Services for Industry &amp; Consumers
          </h1>
          <p className="mt-2 text-slate-600 text-sm sm:text-base leading-relaxed">
            From product licensing and hallmark purity verification to international manufacturer conformity, explore core BIS statutory services.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {servicesData.map((svc, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-2xl">
                    {svc.icon}
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded-md">
                    {svc.category}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2 leading-snug">
                  {svc.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {svc.desc}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  {svc.points.map((pt, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-between"
                >
                  <span>Query AI Assistant regarding this service</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
