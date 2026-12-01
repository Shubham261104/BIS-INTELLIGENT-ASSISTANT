import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  MapPin, ChevronRight, ArrowLeft, CheckCircle2, Circle,
  FileText, ExternalLink, AlertCircle, Loader2
} from 'lucide-react'
import assistantService from '../services/assistantService'

const GUIDE_STEPS_META = [
  { icon: '🏷️', label: 'Select Service' },
  { icon: '✅', label: 'Eligibility' },
  { icon: '📄', label: 'Documents' },
  { icon: '🔄', label: 'Application Process' },
  { icon: '🔬', label: 'Testing & Inspection' },
  { icon: '💰', label: 'Fees & Timelines' },
  { icon: '🌐', label: 'Official Resource' },
]

export default function BISApplicationGuidePage() {
  const navigate = useNavigate()
  const [services, setServices] = useState([])
  const [selectedService, setSelectedService] = useState(null)
  const [guideData, setGuideData] = useState(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState([])
  const [loadingServices, setLoadingServices] = useState(true)
  const [loadingGuide, setLoadingGuide] = useState(false)
  const [savingProgress, setSavingProgress] = useState(false)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    setLoadingServices(true)
    try {
      const res = await assistantService.getGuideServices()
      if (res.success) setServices(res.services || [])
    } catch {
      setError('Failed to load BIS services.')
    } finally {
      setLoadingServices(false)
    }
  }

  const handleSelectService = async (service) => {
    setSelectedService(service)
    setLoadingGuide(true)
    setError(null)
    setGuideData(null)
    try {
      const res = await assistantService.getGuideDetail(service.id)
      if (res.success) {
        setGuideData(res)
        setCurrentStep(res.current_step || 1)
        const completed = res.guide_steps
          .filter((s) => s.is_complete)
          .map((s) => s.step)
        setCompletedSteps(completed)
      }
    } catch {
      setError('Failed to load guide details.')
    } finally {
      setLoadingGuide(false)
    }
  }

  const handleStepChange = async (step) => {
    setCurrentStep(step)
    // Mark all previous steps as complete
    const newCompleted = Array.from(new Set([...completedSteps, step - 1 <= 0 ? [] : step - 1].flat()))
      .filter((s) => s >= 1 && s < step)
    setCompletedSteps(newCompleted)

    setSavingProgress(true)
    try {
      await assistantService.saveGuideProgress(selectedService.id, step, newCompleted)
    } catch {
      // Non-critical
    } finally {
      setSavingProgress(false)
    }
  }

  const handleMarkComplete = async (step) => {
    const newCompleted = Array.from(new Set([...completedSteps, step]))
    setCompletedSteps(newCompleted)
    setSavingProgress(true)
    try {
      await assistantService.saveGuideProgress(selectedService.id, currentStep, newCompleted)
    } catch {
      // Non-critical
    } finally {
      setSavingProgress(false)
    }
  }

  const filteredServices = services.filter((s) =>
    !searchQuery ||
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const currentStepData = guideData?.guide_steps?.find((s) => s.step === currentStep)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF4FF] to-[#F5F8FF] font-sans">
      {/* Header */}
      <div className="bg-[#022A68] text-white px-6 py-4 flex items-center gap-4 shadow-lg">
        <Link
          to="/chat"
          className="flex items-center gap-1.5 text-blue-200 hover:text-white transition text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Chat</span>
        </Link>
        <div className="flex items-center gap-2 ml-2">
          <MapPin className="w-5 h-5 text-blue-300" />
          <h1 className="text-lg font-bold">BIS Application Guide</h1>
        </div>
        <span className="ml-auto text-xs text-blue-300 italic">
          Informational guide only — not an official submission system
        </span>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">

        {/* Left — Service List */}
        <div className="w-72 flex-shrink-0 space-y-3">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
            <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <span>🏛️</span> Select BIS Service
            </h2>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 mb-3"
            />

            {loadingServices ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-10 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : filteredServices.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No services found.</p>
            ) : (
              <div className="space-y-1 max-h-[60vh] overflow-y-auto">
                {filteredServices.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => handleSelectService(svc)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition flex items-center gap-2 ${
                      selectedService?.id === svc.id
                        ? 'bg-[#0B57D0] text-white font-semibold'
                        : 'hover:bg-blue-50 text-slate-700'
                    }`}
                  >
                    <span className="truncate">{svc.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 ml-auto flex-shrink-0 opacity-70" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — Guide Content */}
        <div className="flex-1 min-w-0 space-y-4">
          {!selectedService && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 text-center space-y-3">
              <div className="text-5xl">🏛️</div>
              <h3 className="text-lg font-bold text-slate-700">BIS Application Guide</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto">
                Select a BIS service from the left panel to get a step-by-step informational guide.
              </p>
            </div>
          )}

          {loadingGuide && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">Loading guide...</p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {guideData && !loadingGuide && (
            <>
              {/* Service Info */}
              <div className="bg-[#022A68] text-white rounded-2xl p-5 shadow">
                <h2 className="font-bold text-lg">{guideData.service.name}</h2>
                <p className="text-blue-200 text-sm mt-1 line-clamp-2">{guideData.service.description}</p>
                <span className="inline-block mt-2 text-xs bg-blue-900 text-blue-200 px-2.5 py-0.5 rounded-full">
                  {guideData.service.category}
                </span>
              </div>

              {/* Step Progress Indicator */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {GUIDE_STEPS_META.map((meta, idx) => {
                    const stepNum = idx + 1
                    const isDone = completedSteps.includes(stepNum)
                    const isActive = currentStep === stepNum
                    return (
                      <React.Fragment key={stepNum}>
                        <button
                          type="button"
                          onClick={() => handleStepChange(stepNum)}
                          className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl min-w-[60px] transition text-xs ${
                            isActive
                              ? 'bg-[#0B57D0] text-white'
                              : isDone
                              ? 'text-green-700 bg-green-50'
                              : 'text-slate-400 hover:bg-slate-50'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <span className="text-sm">{meta.icon}</span>
                          )}
                          <span className="text-[10px] font-medium text-center leading-tight">{meta.label}</span>
                        </button>
                        {idx < GUIDE_STEPS_META.length - 1 && (
                          <div className={`h-0.5 flex-1 min-w-[8px] ${isDone ? 'bg-green-300' : 'bg-slate-200'}`} />
                        )}
                      </React.Fragment>
                    )
                  })}
                </div>
              </div>

              {/* Current Step Content */}
              {currentStepData && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-xs text-blue-600 font-semibold uppercase tracking-wide">
                        Step {currentStepData.step} of {guideData.guide_steps.length}
                      </span>
                      <h3 className="text-lg font-bold text-slate-800 mt-0.5">
                        {currentStepData.title}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">{currentStepData.description}</p>
                    </div>
                    {completedSteps.includes(currentStepData.step) && (
                      <span className="flex items-center gap-1 text-xs text-green-600 font-semibold bg-green-50 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Complete
                      </span>
                    )}
                  </div>

                  <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap border-t border-slate-100 pt-4">
                    {currentStepData.content}
                  </div>

                  {currentStepData.official_link && (
                    <a
                      href={currentStepData.official_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-[#0B57D0] text-white text-sm font-semibold rounded-xl hover:bg-[#0842A0] transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Visit BIS Official Portal
                    </a>
                  )}

                  {/* Navigation */}
                  <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-100">
                    {currentStep > 1 && (
                      <button
                        type="button"
                        onClick={() => handleStepChange(currentStep - 1)}
                        className="px-4 py-2 text-sm border border-slate-200 rounded-xl hover:bg-slate-50 transition text-slate-600"
                      >
                        ← Previous
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleMarkComplete(currentStep)}
                      disabled={completedSteps.includes(currentStep)}
                      className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${
                        completedSteps.includes(currentStep)
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {completedSteps.includes(currentStep) ? '✓ Marked Complete' : 'Mark as Complete'}
                    </button>
                    {currentStep < 7 && (
                      <button
                        type="button"
                        onClick={() => handleStepChange(currentStep + 1)}
                        className="ml-auto px-4 py-2 text-sm bg-[#0B57D0] text-white font-semibold rounded-xl hover:bg-[#0842A0] transition"
                      >
                        Next →
                      </button>
                    )}
                    {savingProgress && (
                      <span className="text-xs text-slate-400 flex items-center gap-1 ml-2">
                        <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Related Documents */}
              {guideData.related_documents && guideData.related_documents.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                  <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-500" />
                    Related BIS Documents
                  </h4>
                  <div className="space-y-2">
                    {guideData.related_documents.map((doc) => (
                      <Link
                        key={doc.id}
                        to={`/documents/${doc.id}`}
                        className="flex items-center gap-2 text-xs text-blue-700 hover:text-blue-900 hover:underline"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {doc.title || doc.original_file_name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800">
                <strong>⚠️ Important Disclaimer:</strong> This is an informational guide only. The BIS Application Guide
                does not submit applications or guarantee approvals. All information is based on publicly available BIS
                documentation. Always verify eligibility and requirements directly with the{' '}
                <a href="https://www.bis.gov.in" target="_blank" rel="noopener noreferrer" className="underline">
                  official BIS portal
                </a>{' '}
                before proceeding.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
