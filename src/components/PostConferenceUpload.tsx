import { useState, useRef } from 'react'
import { Upload, Loader2, AlertCircle, Calendar } from 'lucide-react'
import { uploadFile } from '../lib/api'
import type { ScoredAttendee, AppSettings, PostConferenceLead, PostConferenceTier } from '../lib/types'

type Props = {
  onResults: (leads: PostConferenceLead[], conferenceName: string) => void
  settings: AppSettings
}

export default function PostConferenceUpload({ onResults, settings }: Props) {
  const [conferenceName, setConferenceName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!conferenceName.trim()) {
      setError('Enter conference name first')
      return
    }
    setIsLoading(true)
    setError(null)
    setStatus(`Processing ${file.name}...`)
    try {
      const result = await uploadFile(file, settings.icpWeights)
      setStatus(`Found ${result.count} attendees. Scoring...`)
      // Convert ScoredAttendees to PostConferenceLeads with default tier
      const postLeads: PostConferenceLead[] = result.data.map((lead: ScoredAttendee) => ({
        ...lead,
        postTier: defaultTierFromScore(lead.icpScore) as PostConferenceTier,
        conferenceName: conferenceName.trim(),
        onSiteNotes: '',
      }))
      onResults(postLeads, conferenceName.trim())
      setStatus('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
      setStatus('')
    } finally {
      setIsLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-6">
      <div className="w-full max-w-lg space-y-6">
        {/* Title */}
        <div className="text-center">
          <h2
            className="text-lg font-semibold mb-1"
            style={{ color: '#e8f0ed', fontFamily: "'Michroma', sans-serif", letterSpacing: '0.08em' }}
          >
            Post-Conference
          </h2>
          <p className="text-xs" style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}>
            Upload your follow-up list to generate tiered outreach sequences
          </p>
        </div>

        {/* Cadence overview */}
        <div
          className="rounded-lg p-4 space-y-2"
          style={{ background: 'rgba(167, 139, 250, 0.06)', border: '1px solid rgba(167, 139, 250, 0.15)' }}
        >
          <p className="text-[10px] uppercase tracking-widest" style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}>
            Follow-up Cadence
          </p>
          <div className="space-y-1.5">
            {[
              { tier: 'Hot', desc: '5-8 leads — office hours / real pain conversation', stages: 'Day +1, +5, +12' },
              { tier: 'Warm', desc: '8-12 leads — good conversation, showed interest', stages: 'Day +1, +7' },
              { tier: 'Cold', desc: '10-20 leads — card drop, brief hallway exchange', stages: 'Day +2' },
            ].map((t) => (
              <div key={t.tier} className="flex items-start gap-2 text-xs">
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 mt-0.5"
                  style={{
                    background: t.tier === 'Hot' ? 'rgba(239, 68, 68, 0.15)' : t.tier === 'Warm' ? 'rgba(212, 165, 74, 0.15)' : 'rgba(107, 114, 128, 0.15)',
                    color: t.tier === 'Hot' ? '#f87171' : t.tier === 'Warm' ? '#d4a54a' : '#9ca3af',
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                >
                  {t.tier}
                </span>
                <div>
                  <span style={{ color: '#8a9a90' }}>{t.desc}</span>
                  <span className="ml-1.5" style={{ color: '#A78BFA' }}>{t.stages}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conference Name */}
        <div className="space-y-2">
          <label
            className="text-xs uppercase tracking-widest block"
            style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Conference Name
          </label>
          <div className="relative">
            <Calendar
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: '#6B5A8E' }}
            />
            <input
              type="text"
              value={conferenceName}
              onChange={(e) => setConferenceName(e.target.value)}
              placeholder="e.g. AEC Summit 2026"
              className="w-full h-10 pl-10 pr-3 rounded-md text-sm outline-none"
              style={{
                background: '#162020',
                border: '1px solid rgba(167, 139, 250, 0.2)',
                color: '#e8f0ed',
              }}
            />
          </div>
        </div>

        {/* File Upload */}
        <div
          className="rounded-lg p-6 text-center cursor-pointer transition-colors"
          style={{
            background: '#0f1717',
            border: `2px dashed ${conferenceName.trim() ? 'rgba(167, 139, 250, 0.3)' : '#1e2e2e'}`,
            opacity: conferenceName.trim() ? 1 : 0.5,
          }}
          onClick={() => conferenceName.trim() && fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }}
          onDrop={(e) => {
            e.preventDefault()
            e.stopPropagation()
            if (!conferenceName.trim()) { setError('Enter conference name first'); return }
            const file = e.dataTransfer.files[0]
            if (file && fileInputRef.current) {
              const dt = new DataTransfer()
              dt.items.add(file)
              fileInputRef.current.files = dt.files
              fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }))
            }
          }}
        >
          <Upload className="w-6 h-6 mx-auto mb-2" style={{ color: '#A78BFA' }} />
          <p className="text-sm" style={{ color: '#e8f0ed' }}>
            Drop your follow-up list here or click to browse
          </p>
          <p className="text-xs mt-1" style={{ color: '#6B5A8E' }}>
            CSV with columns: Name, Role, Company (optional: Bio)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        {/* Status */}
        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-2">
            <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#A78BFA' }} />
            <span className="text-xs" style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}>
              {status || 'Processing...'}
            </span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            className="flex items-start gap-2 p-3 rounded-md text-xs"
            style={{ background: 'rgba(196, 92, 92, 0.1)', border: '1px solid rgba(196, 92, 92, 0.3)', color: '#c45c5c' }}
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// Default tier suggestion based on ICP score
function defaultTierFromScore(score: number): PostConferenceTier {
  if (score >= 60) return 'hot'
  if (score >= 30) return 'warm'
  return 'cold'
}
