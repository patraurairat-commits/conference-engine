import { useState } from 'react'
import { ChevronDown, Users, ExternalLink, Link2, UserCheck, Building2, Scale, MapPin, Send, MessageSquare } from 'lucide-react'
import type { ScoredAttendee, Tier, OutreachRecord, AppSettings } from '../lib/types'
import { pickTemplate } from '../lib/templates'

type Props = {
  leads: ScoredAttendee[]
  source: string
  onSendOutreach: (record: OutreachRecord) => void
  onUndoOutreach: (id: string) => void
  settings: AppSettings
}

const tierColors: Record<Tier, { bg: string; color: string; label: string }> = {
  high: { bg: 'rgba(184, 207, 196, 0.12)', color: '#B8CFC4', label: 'HIGH' },
  medium: { bg: 'rgba(212, 165, 74, 0.12)', color: '#d4a54a', label: 'MED' },
  low: { bg: 'rgba(74, 106, 110, 0.12)', color: '#4a6a6e', label: 'LOW' },
}

// Build a LinkedIn search URL from a person's name + company
function linkedInSearchUrl(name: string, company: string) {
  const query = [name, company].filter(Boolean).join(' ')
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(query)}`
}

export default function LeadList({ leads, source, onSendOutreach, onUndoOutreach, settings }: Props) {
  const [filter, setFilter] = useState<'all' | Tier>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 p-6">
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(53, 79, 82, 0.15)', border: '1px solid #1e2e2e' }}
        >
          <Users className="w-5 h-5" style={{ color: '#4a6a6e' }} />
        </div>
        <p className="text-sm" style={{ color: '#e8f0ed' }}>No leads generated yet</p>
        <p className="text-xs max-w-[240px] text-center" style={{ color: '#4a6a6e' }}>
          Go to Attendee Analysis and paste a conference URL or upload a CSV to generate your ranked lead list.
        </p>
      </div>
    )
  }

  const filtered = filter === 'all' ? leads : leads.filter((l) => l.tier === filter)
  const highCount = leads.filter((l) => l.tier === 'high').length
  const medCount = leads.filter((l) => l.tier === 'medium').length
  const lowCount = leads.filter((l) => l.tier === 'low').length

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Stats bar */}
      <div
        className="flex items-center gap-3 px-5 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid #1e2e2e' }}
      >
        <div className="flex gap-2 overflow-x-auto">
          {[
            { label: 'Total', value: leads.length, color: '#e8f0ed' },
            { label: 'High', value: highCount, color: '#B8CFC4' },
            { label: 'Medium', value: medCount, color: '#d4a54a' },
            { label: 'Low', value: lowCount, color: '#4a6a6e' },
          ].map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-center px-3 py-1.5 rounded-md"
              style={{ background: '#0f1717', border: '1px solid #1e2e2e', minWidth: 56 }}
            >
              <span
                className="text-base font-bold"
                style={{ fontFamily: "'IBM Plex Mono', monospace", color: s.color }}
              >
                {s.value}
              </span>
              <span
                className="text-[10px]"
                style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>
        <div className="flex-1" />
        <span className="text-[10px] hidden sm:block" style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}>
          Source: {source}
        </span>
      </div>

      {/* Filters */}
      <div className="flex gap-2 px-5 py-2.5 flex-shrink-0 overflow-x-auto">
        {(['all', 'high', 'medium', 'low'] as const).map((f) => {
          const active = filter === f
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1 rounded-full text-xs"
              style={{
                background: active ? 'rgba(53, 79, 82, 0.25)' : 'transparent',
                border: `1px solid ${active ? '#354F52' : '#1e2e2e'}`,
                color: active ? '#B8CFC4' : '#4a6a6e',
                fontFamily: "'IBM Plex Mono', monospace",
                cursor: 'pointer',
                letterSpacing: '0.04em',
              }}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          )
        })}
      </div>

      {/* Lead cards */}
      <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-2">
        {filtered.map((lead) => {
          const t = tierColors[lead.tier]
          const expanded = expandedId === lead.id
          return (
            <div
              key={lead.id}
              className="rounded-lg overflow-hidden"
              style={{ background: '#0f1717', border: '1px solid #1e2e2e' }}
            >
              {/* Card header */}
              <div
                className="flex items-center gap-3 px-4 py-3 cursor-pointer"
                onClick={() => setExpandedId(expanded ? null : lead.id)}
              >
                {/* Score */}
                <div
                  className="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0"
                  style={{ background: t.bg, border: `1px solid ${t.color}33` }}
                >
                  <span
                    className="text-sm font-bold"
                    style={{ fontFamily: "'IBM Plex Mono', monospace", color: t.color }}
                  >
                    {lead.icpScore}
                  </span>
                </div>

                {/* Name + role */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: '#e8f0ed' }}>
                    {lead.name}
                  </p>
                  <p className="text-xs truncate" style={{ color: '#4a6a6e' }}>
                    {[lead.role, lead.company].filter(Boolean).join(' · ') || 'No details'}
                  </p>
                </div>

                {/* Tier badge */}
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded flex-shrink-0"
                  style={{
                    background: t.bg,
                    color: t.color,
                    fontFamily: "'IBM Plex Mono', monospace",
                    letterSpacing: '0.08em',
                  }}
                >
                  {t.label}
                </span>

                <ChevronDown
                  className="w-4 h-4 flex-shrink-0 transition-transform duration-200"
                  style={{
                    color: '#4a6a6e',
                    transform: expanded ? 'rotate(180deg)' : 'rotate(0)',
                  }}
                />
              </div>

              {/* Expanded detail */}
              {expanded && (
                <div className="px-4 pb-4 pt-0 space-y-3" style={{ borderTop: '1px solid #1e2e2e' }}>
                  {/* ── Information Breakdown ── */}
                  <div className="pt-3 space-y-2">
                    <p
                      className="text-[10px] uppercase tracking-widest mb-1"
                      style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      Information Breakdown
                    </p>

                    <BreakdownRow
                      icon={<UserCheck className="w-3.5 h-3.5" />}
                      label="Decision Maker?"
                      value={lead.breakdown.decisionMaker}
                      highlight={lead.breakdown.decisionMaker.startsWith('Yes')}
                    />
                    <BreakdownRow
                      icon={<Building2 className="w-3.5 h-3.5" />}
                      label="MEP Firm?"
                      value={lead.breakdown.mepFirm}
                      highlight={lead.breakdown.mepFirm.startsWith('Yes')}
                    />
                    <BreakdownRow
                      icon={<Scale className="w-3.5 h-3.5" />}
                      label="Firm Size"
                      value={lead.breakdown.firmSize}
                      highlight={!lead.breakdown.firmSize.includes('Unknown') && !lead.breakdown.firmSize.includes('Not enough')}
                    />
                    <BreakdownRow
                      icon={<MapPin className="w-3.5 h-3.5" />}
                      label="Location"
                      value={lead.breakdown.location}
                      highlight={lead.breakdown.location !== 'Not specified'}
                    />
                  </div>

                  {/* ICP Score summary */}
                  <div
                    className="flex items-center justify-between px-3 py-2.5 rounded-md"
                    style={{ background: t.bg, border: `1px solid ${t.color}22` }}
                  >
                    <span
                      className="text-xs font-medium"
                      style={{ color: '#e8f0ed', fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      ICP Score
                    </span>
                    <span
                      className="text-lg font-bold"
                      style={{ fontFamily: "'IBM Plex Mono', monospace", color: t.color }}
                    >
                      {lead.icpScore}
                    </span>
                  </div>

                  {/* Matched signals */}
                  {lead.matchedSignals.length > 0 && (
                    <div>
                      <p
                        className="text-[10px] uppercase tracking-widest mb-2"
                        style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        Matched Signals
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {lead.matchedSignals.map((s, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-1 rounded"
                            style={{
                              background: 'rgba(53, 79, 82, 0.2)',
                              border: '1px solid #354F52',
                              color: '#B8CFC4',
                              fontFamily: "'IBM Plex Mono', monospace",
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Bio */}
                  {lead.bio && (
                    <div>
                      <p
                        className="text-[10px] uppercase tracking-widest mb-1"
                        style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        Bio
                      </p>
                      <p className="text-xs leading-relaxed" style={{ color: '#8a9a90' }}>
                        {lead.bio}
                      </p>
                    </div>
                  )}

                  {/* Links */}
                  <div className="flex items-center gap-3 pt-1">
                    <a
                      href={linkedInSearchUrl(lead.name, lead.company)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md transition-colors"
                      style={{
                        background: 'rgba(10, 102, 194, 0.1)',
                        border: '1px solid rgba(10, 102, 194, 0.25)',
                        color: '#5ba3a8',
                      }}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      Find on LinkedIn
                    </a>
                    {lead.sourceUrl && lead.sourceUrl.startsWith('http') && (
                      <a
                        href={lead.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs"
                        style={{ color: '#4a6a6e' }}
                      >
                        <ExternalLink className="w-3 h-3" />
                        Source
                      </a>
                    )}
                  </div>

                  {/* Outreach generator */}
                  <OutreachPanel lead={lead} onSend={onSendOutreach} onUndo={onUndoOutreach} settings={settings} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Single row in the information breakdown
function BreakdownRow({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode
  label: string
  value: string
  highlight: boolean
}) {
  return (
    <div
      className="flex items-start gap-2.5 px-3 py-2 rounded-md"
      style={{ background: '#0a0f0f' }}
    >
      <div className="flex-shrink-0 mt-0.5" style={{ color: highlight ? '#B8CFC4' : '#4a6a6e' }}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className="text-[10px] uppercase tracking-wider"
          style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {label}
        </p>
        <p
          className="text-xs mt-0.5"
          style={{ color: highlight ? '#e8f0ed' : '#4a6a6e' }}
        >
          {value}
        </p>
      </div>
    </div>
  )
}

// Outreach panel — generate message, edit, mark as sent
function OutreachPanel({
  lead,
  onSend,
  onUndo,
  settings,
}: {
  lead: ScoredAttendee
  onSend: (record: OutreachRecord) => void
  onUndo: (id: string) => void
  settings: AppSettings
}) {
  const [showMessage, setShowMessage] = useState(false)
  const [message, setMessage] = useState('')
  const [templateLabel, setTemplateLabel] = useState('')
  const [showSentForm, setShowSentForm] = useState(false)
  const [sentBy, setSentBy] = useState('')
  const [isSent, setIsSent] = useState(false)
  const [lastRecordId, setLastRecordId] = useState('')

  const handleGenerate = () => {
    const tpl = pickTemplate(lead, settings)
    setMessage(tpl.message)
    setTemplateLabel(tpl.label)
    setShowMessage(true)
    setShowSentForm(false)
    setIsSent(false)
  }

  const handleMarkSent = () => {
    if (!sentBy.trim()) return
    const id = crypto.randomUUID()
    onSend({
      id,
      leadId: lead.id,
      name: lead.name,
      title: [lead.role, lead.company].filter(Boolean).join(' · '),
      company: lead.company,
      message,
      sentBy: sentBy.trim(),
      sentAt: new Date().toISOString(),
      meetingBooked: false,
      notes: '',
    })
    setLastRecordId(id)
    setIsSent(true)
    setShowSentForm(false)
  }

  const handleUndo = () => {
    onUndo(lastRecordId)
    setIsSent(false)
    setShowMessage(true)
    setShowSentForm(false)
  }

  if (isSent) {
    return (
      <div
        className="flex items-center justify-between p-3 rounded-md mt-2"
        style={{ background: 'rgba(184, 207, 196, 0.08)', border: '1px solid rgba(184, 207, 196, 0.2)' }}
      >
        <div className="flex items-center gap-2">
          <Send className="w-3.5 h-3.5" style={{ color: '#B8CFC4' }} />
          <span className="text-xs" style={{ color: '#B8CFC4', fontFamily: "'IBM Plex Mono', monospace" }}>
            Outreach logged
          </span>
        </div>
        <button
          onClick={handleUndo}
          className="text-xs px-2 py-1 rounded"
          style={{
            background: 'transparent',
            border: '1px solid #1e2e2e',
            color: '#4a6a6e',
            cursor: 'pointer',
            fontFamily: "'IBM Plex Mono', monospace",
          }}
        >
          Undo
        </button>
      </div>
    )
  }

  if (!showMessage) {
    return (
      <button
        onClick={handleGenerate}
        className="w-full h-9 rounded-md text-xs font-medium flex items-center justify-center gap-2 mt-1"
        style={{
          background: '#354F52',
          border: 'none',
          color: '#e8f0ed',
          fontFamily: "'IBM Plex Mono', monospace",
          cursor: 'pointer',
          letterSpacing: '0.04em',
        }}
      >
        <MessageSquare className="w-3.5 h-3.5" />
        Generate Outreach
      </button>
    )
  }

  return (
    <div className="mt-2 space-y-2">
      {/* Template label */}
      <div className="flex items-center justify-between">
        <span
          className="text-[10px] uppercase tracking-widest"
          style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {templateLabel} Template
        </span>
        <button
          onClick={() => { setShowMessage(false); setMessage('') }}
          className="text-[10px] px-2 py-0.5 rounded"
          style={{ color: '#4a6a6e', background: 'transparent', border: '1px solid #1e2e2e', cursor: 'pointer' }}
        >
          Close
        </button>
      </div>

      {/* Editable message */}
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={12}
        className="w-full text-xs leading-relaxed px-3 py-2.5 rounded-md outline-none resize-y"
        style={{
          background: '#0a0f0f',
          border: '1px solid #1e2e2e',
          color: '#e8f0ed',
          fontFamily: "'IBM Plex Sans', sans-serif",
        }}
      />

      {/* Message sent? */}
      {!showSentForm ? (
        <button
          onClick={() => setShowSentForm(true)}
          className="w-full h-9 rounded-md text-xs font-medium flex items-center justify-center gap-2"
          style={{
            background: 'rgba(184, 207, 196, 0.1)',
            border: '1px solid rgba(184, 207, 196, 0.25)',
            color: '#B8CFC4',
            fontFamily: "'IBM Plex Mono', monospace",
            cursor: 'pointer',
          }}
        >
          <Send className="w-3.5 h-3.5" />
          Message sent?
        </button>
      ) : (
        <div className="flex gap-2">
          <input
            type="text"
            value={sentBy}
            onChange={(e) => setSentBy(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleMarkSent()}
            placeholder="Sent by (your name)"
            autoFocus
            className="flex-1 h-9 px-3 text-xs rounded-md outline-none"
            style={{
              background: '#162020',
              border: '1px solid #1e2e2e',
              color: '#e8f0ed',
            }}
          />
          <button
            onClick={handleMarkSent}
            disabled={!sentBy.trim()}
            className="h-9 px-4 rounded-md text-xs font-medium"
            style={{
              background: sentBy.trim() ? '#354F52' : 'rgba(53, 79, 82, 0.2)',
              border: 'none',
              color: sentBy.trim() ? '#e8f0ed' : '#4a6a6e',
              fontFamily: "'IBM Plex Mono', monospace",
              cursor: sentBy.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            Log it →
          </button>
        </div>
      )}
    </div>
  )
}
