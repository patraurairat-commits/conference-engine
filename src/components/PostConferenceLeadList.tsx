import { useState } from 'react'
import { ChevronDown, ExternalLink, Link2, Send, MessageSquare, Flame, Sun, Snowflake } from 'lucide-react'
import type { PostConferenceLead, PostConferenceTier, FollowUpStage, OutreachRecord, AppSettings } from '../lib/types'
import { pickPostTemplate, POST_CONFERENCE_STAGES } from '../lib/templates'

type Props = {
  leads: PostConferenceLead[]
  conferenceName: string
  onUpdateLead: (id: string, updates: Partial<PostConferenceLead>) => void
  onSendOutreach: (record: OutreachRecord) => void
  onUndoOutreach: (id: string) => void
  settings: AppSettings
}

const tierConfig: Record<PostConferenceTier, { bg: string; color: string; label: string; icon: typeof Flame }> = {
  hot: { bg: 'rgba(239, 68, 68, 0.12)', color: '#f87171', label: 'HOT', icon: Flame },
  warm: { bg: 'rgba(212, 165, 74, 0.12)', color: '#d4a54a', label: 'WARM', icon: Sun },
  cold: { bg: 'rgba(107, 114, 128, 0.12)', color: '#9ca3af', label: 'COLD', icon: Snowflake },
}

function linkedInSearchUrl(name: string, company: string) {
  const query = [name, company].filter(Boolean).join(' ')
  return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(query)}`
}

export default function PostConferenceLeadList({
  leads,
  conferenceName,
  onUpdateLead,
  onSendOutreach,
  onUndoOutreach,
  settings,
}: Props) {
  const [filter, setFilter] = useState<'all' | PostConferenceTier>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  if (leads.length === 0) return null

  const filtered = filter === 'all' ? leads : leads.filter((l) => l.postTier === filter)
  const hotCount = leads.filter((l) => l.postTier === 'hot').length
  const warmCount = leads.filter((l) => l.postTier === 'warm').length
  const coldCount = leads.filter((l) => l.postTier === 'cold').length

  return (
    <div className="flex flex-col">
      {/* Section header */}
      <div
        className="flex items-center gap-3 px-5 py-3"
        style={{ borderBottom: '1px solid rgba(167, 139, 250, 0.2)' }}
      >
        <div
          className="h-5 w-1 rounded-full"
          style={{ background: '#A78BFA' }}
        />
        <span
          className="text-xs uppercase tracking-widest"
          style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.12em' }}
        >
          Post-Conference
        </span>
        <span className="text-[10px]" style={{ color: '#6B5A8E', fontFamily: "'IBM Plex Mono', monospace" }}>
          {conferenceName}
        </span>
      </div>

      {/* Stats */}
      <div
        className="flex items-center gap-3 px-5 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid #1e2e2e' }}
      >
        <div className="flex gap-2 overflow-x-auto">
          {[
            { label: 'Total', value: leads.length, color: '#A78BFA' },
            { label: 'Hot', value: hotCount, color: '#f87171' },
            { label: 'Warm', value: warmCount, color: '#d4a54a' },
            { label: 'Cold', value: coldCount, color: '#9ca3af' },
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
      </div>

      {/* Filters */}
      <div className="flex gap-2 px-5 py-2.5 overflow-x-auto">
        {(['all', 'hot', 'warm', 'cold'] as const).map((f) => {
          const active = filter === f
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1 rounded-full text-xs"
              style={{
                background: active ? 'rgba(167, 139, 250, 0.15)' : 'transparent',
                border: `1px solid ${active ? 'rgba(167, 139, 250, 0.4)' : '#1e2e2e'}`,
                color: active ? '#A78BFA' : '#4a6a6e',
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
      <div className="px-5 pb-5 space-y-2">
        {filtered.map((lead) => {
          const tc = tierConfig[lead.postTier]
          const expanded = expandedId === lead.id
          return (
            <div
              key={lead.id}
              className="rounded-lg overflow-hidden"
              style={{ background: '#0f1717', border: '1px solid rgba(167, 139, 250, 0.1)' }}
            >
              {/* Card header */}
              <div
                className="flex items-center gap-3 px-4 py-3 cursor-pointer"
                onClick={() => setExpandedId(expanded ? null : lead.id)}
              >
                {/* Score */}
                <div
                  className="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0"
                  style={{ background: tc.bg, border: `1px solid ${tc.color}33` }}
                >
                  <span
                    className="text-sm font-bold"
                    style={{ fontFamily: "'IBM Plex Mono', monospace", color: tc.color }}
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

                {/* Tier selector */}
                <div className="flex gap-1 flex-shrink-0">
                  {(['hot', 'warm', 'cold'] as const).map((t) => {
                    const cfg = tierConfig[t]
                    const active = lead.postTier === t
                    return (
                      <button
                        key={t}
                        onClick={(e) => {
                          e.stopPropagation()
                          onUpdateLead(lead.id, { postTier: t })
                        }}
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded transition-all"
                        style={{
                          background: active ? cfg.bg : 'transparent',
                          border: `1px solid ${active ? cfg.color + '55' : '#1e2e2e'}`,
                          color: active ? cfg.color : '#4a6a6e',
                          fontFamily: "'IBM Plex Mono', monospace",
                          letterSpacing: '0.06em',
                          cursor: 'pointer',
                          opacity: active ? 1 : 0.5,
                        }}
                      >
                        {cfg.label}
                      </button>
                    )
                  })}
                </div>

                <ChevronDown
                  className="w-4 h-4 flex-shrink-0 transition-transform duration-200"
                  style={{
                    color: '#6B5A8E',
                    transform: expanded ? 'rotate(180deg)' : 'rotate(0)',
                  }}
                />
              </div>

              {/* Expanded detail */}
              {expanded && (
                <div className="px-4 pb-4 pt-0 space-y-3" style={{ borderTop: '1px solid rgba(167, 139, 250, 0.1)' }}>
                  {/* On-site notes */}
                  <div className="pt-3">
                    <p
                      className="text-[10px] uppercase tracking-widest mb-1.5"
                      style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      On-Site Notes
                    </p>
                    <textarea
                      value={lead.onSiteNotes}
                      onChange={(e) => onUpdateLead(lead.id, { onSiteNotes: e.target.value })}
                      placeholder="What happened at the conference? Office hours review? Pain conversation? Card drop? Be specific — your Day +1 email depends on these notes."
                      rows={3}
                      className="w-full text-xs leading-relaxed px-3 py-2 rounded-md outline-none resize-y"
                      style={{
                        background: '#0a0f0f',
                        border: '1px solid rgba(167, 139, 250, 0.15)',
                        color: '#e8f0ed',
                        fontFamily: "'IBM Plex Sans', sans-serif",
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>

                  {/* ICP breakdown */}
                  <div
                    className="flex items-center justify-between px-3 py-2.5 rounded-md"
                    style={{ background: tc.bg, border: `1px solid ${tc.color}22` }}
                  >
                    <span
                      className="text-xs font-medium"
                      style={{ color: '#e8f0ed', fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      ICP Score
                    </span>
                    <span
                      className="text-lg font-bold"
                      style={{ fontFamily: "'IBM Plex Mono', monospace", color: tc.color }}
                    >
                      {lead.icpScore}
                    </span>
                  </div>

                  {/* Matched signals */}
                  {lead.matchedSignals.length > 0 && (
                    <div>
                      <p
                        className="text-[10px] uppercase tracking-widest mb-2"
                        style={{ color: '#6B5A8E', fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        Matched Signals
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {lead.matchedSignals.map((s, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-1 rounded"
                            style={{
                              background: 'rgba(167, 139, 250, 0.1)',
                              border: '1px solid rgba(167, 139, 250, 0.25)',
                              color: '#A78BFA',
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
                        style={{ color: '#6B5A8E', fontFamily: "'IBM Plex Mono', monospace" }}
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

                  {/* Follow-up outreach generator */}
                  <PostOutreachPanel
                    lead={lead}
                    onSend={onSendOutreach}
                    onUndo={onUndoOutreach}
                    settings={settings}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Post-conference outreach panel with stage selection
function PostOutreachPanel({
  lead,
  onSend,
  onUndo,
  settings,
}: {
  lead: PostConferenceLead
  onSend: (record: OutreachRecord) => void
  onUndo: (id: string) => void
  settings: AppSettings
}) {
  const [selectedStage, setSelectedStage] = useState<FollowUpStage | null>(null)
  const [showMessage, setShowMessage] = useState(false)
  const [message, setMessage] = useState('')
  const [templateLabel, setTemplateLabel] = useState('')
  const [showSentForm, setShowSentForm] = useState(false)
  const [sentBy, setSentBy] = useState('')
  const [isSent, setIsSent] = useState(false)
  const [lastRecordId, setLastRecordId] = useState('')

  const stages = POST_CONFERENCE_STAGES[lead.postTier]

  const handleGenerate = (stage: FollowUpStage) => {
    setSelectedStage(stage)
    const tpl = pickPostTemplate(lead, stage, settings)
    setMessage(tpl.message)
    setTemplateLabel(tpl.label)
    setShowMessage(true)
    setShowSentForm(false)
    setIsSent(false)
  }

  const handleMarkSent = () => {
    if (!sentBy.trim() || !selectedStage) return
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
      isPostConference: true,
      postTier: lead.postTier,
      followUpStage: templateLabel,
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
        style={{ background: 'rgba(167, 139, 250, 0.08)', border: '1px solid rgba(167, 139, 250, 0.2)' }}
      >
        <div className="flex items-center gap-2">
          <Send className="w-3.5 h-3.5" style={{ color: '#A78BFA' }} />
          <span className="text-xs" style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}>
            Follow-up logged — {templateLabel}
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
      <div className="mt-2 space-y-2">
        <p
          className="text-[10px] uppercase tracking-widest"
          style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Generate Follow-up
        </p>
        <div className="flex gap-2 flex-wrap">
          {stages.map((s) => (
            <button
              key={s.stage}
              onClick={() => handleGenerate(s.stage)}
              className="h-9 px-4 rounded-md text-xs font-medium flex items-center gap-2"
              style={{
                background: 'rgba(167, 139, 250, 0.12)',
                border: '1px solid rgba(167, 139, 250, 0.25)',
                color: '#A78BFA',
                fontFamily: "'IBM Plex Mono', monospace",
                cursor: 'pointer',
                letterSpacing: '0.04em',
              }}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {s.label}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mt-2 space-y-2">
      {/* Template label */}
      <div className="flex items-center justify-between">
        <span
          className="text-[10px] uppercase tracking-widest"
          style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {templateLabel} Template
        </span>
        <button
          onClick={() => { setShowMessage(false); setMessage(''); setSelectedStage(null) }}
          className="text-[10px] px-2 py-0.5 rounded"
          style={{ color: '#6B5A8E', background: 'transparent', border: '1px solid rgba(167, 139, 250, 0.2)', cursor: 'pointer' }}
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
          border: '1px solid rgba(167, 139, 250, 0.15)',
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
            background: 'rgba(167, 139, 250, 0.1)',
            border: '1px solid rgba(167, 139, 250, 0.25)',
            color: '#A78BFA',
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
              border: '1px solid rgba(167, 139, 250, 0.2)',
              color: '#e8f0ed',
            }}
          />
          <button
            onClick={handleMarkSent}
            disabled={!sentBy.trim()}
            className="h-9 px-4 rounded-md text-xs font-medium"
            style={{
              background: sentBy.trim() ? 'rgba(167, 139, 250, 0.25)' : 'rgba(167, 139, 250, 0.08)',
              border: 'none',
              color: sentBy.trim() ? '#A78BFA' : '#6B5A8E',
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
