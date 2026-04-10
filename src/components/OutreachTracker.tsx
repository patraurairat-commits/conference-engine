import { useState } from 'react'
import { Send, Check, X, Trash2 } from 'lucide-react'
import type { OutreachRecord } from '../lib/types'

type Props = {
  records: OutreachRecord[]
  onToggleMeeting: (id: string) => void
  onRemove: (id: string) => void
  onUpdateNotes: (id: string, notes: string) => void
}

export default function OutreachTracker({ records, onToggleMeeting, onRemove, onUpdateNotes }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const preRecords = records.filter((r) => !r.isPostConference)
  const postRecords = records.filter((r) => r.isPostConference)
  const hasAny = records.length > 0

  if (!hasAny) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 p-6">
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(53, 79, 82, 0.15)', border: '1px solid #1e2e2e' }}
        >
          <Send className="w-5 h-5" style={{ color: '#4a6a6e' }} />
        </div>
        <p className="text-sm" style={{ color: '#e8f0ed' }}>No outreach sent yet</p>
        <p className="text-xs max-w-[260px] text-center" style={{ color: '#4a6a6e' }}>
          Generate outreach messages from the Lead List tab and mark them as sent to track them here.
        </p>
      </div>
    )
  }

  const preBoostedCount = preRecords.filter((r) => r.meetingBooked).length
  const postBookedCount = postRecords.filter((r) => r.meetingBooked).length

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {/* ── Initial Outreach Section ── */}
        {preRecords.length > 0 && (
          <>
            {/* Green section header */}
            <div
              className="flex items-center gap-3 px-5 py-3"
              style={{ borderBottom: '1px solid rgba(184, 207, 196, 0.2)' }}
            >
              <div
                className="h-5 w-1 rounded-full"
                style={{ background: '#B8CFC4' }}
              />
              <span
                className="text-xs uppercase tracking-widest"
                style={{ color: '#B8CFC4', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.12em' }}
              >
                Initial Outreach
              </span>
            </div>

            {/* Stats */}
            <div
              className="flex items-center gap-3 px-5 py-3 flex-shrink-0"
              style={{ borderBottom: '1px solid #1e2e2e' }}
            >
              <div className="flex gap-2">
                {[
                  { label: 'Sent', value: preRecords.length, color: '#B8CFC4' },
                  { label: 'Meetings', value: preBoostedCount, color: '#d4a54a' },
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

            {/* Table header */}
            <div
              className="hidden md:grid gap-3 px-5 py-2 text-[10px] uppercase tracking-widest flex-shrink-0 items-center"
              style={{
                color: '#4a6a6e',
                fontFamily: "'IBM Plex Mono', monospace",
                gridTemplateColumns: '1fr 1fr 80px 90px 80px 36px',
                borderBottom: '1px solid #1e2e2e',
              }}
            >
              <span>Name</span>
              <span>Title</span>
              <span>Sent By</span>
              <span>Message Sent?</span>
              <span>Meeting Booked?</span>
              <span></span>
            </div>

            {/* Pre-conference rows */}
            {preRecords.map((record) => (
              <OutreachRow
                key={record.id}
                record={record}
                expanded={expandedId === record.id}
                onToggle={() => setExpandedId(expandedId === record.id ? null : record.id)}
                onToggleMeeting={onToggleMeeting}
                onRemove={onRemove}
                onUpdateNotes={onUpdateNotes}
              />
            ))}
          </>
        )}

        {/* ── Post-Conference Section ── */}
        {postRecords.length > 0 && (
          <>
            {/* Purple section header */}
            <div
              className="flex items-center gap-3 px-5 py-3"
              style={{ borderBottom: '1px solid rgba(167, 139, 250, 0.2)', borderTop: preRecords.length > 0 ? '2px solid rgba(167, 139, 250, 0.15)' : 'none' }}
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
            </div>

            {/* Post stats */}
            <div
              className="flex items-center gap-3 px-5 py-3 flex-shrink-0"
              style={{ borderBottom: '1px solid #1e2e2e' }}
            >
              <div className="flex gap-2">
                {[
                  { label: 'Sent', value: postRecords.length, color: '#A78BFA' },
                  { label: 'Meetings', value: postBookedCount, color: '#d4a54a' },
                ].map((s) => (
                  <div
                    key={`post-${s.label}`}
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

            {/* Post table header */}
            <div
              className="hidden md:grid gap-3 px-5 py-2 text-[10px] uppercase tracking-widest flex-shrink-0 items-center"
              style={{
                color: '#6B5A8E',
                fontFamily: "'IBM Plex Mono', monospace",
                gridTemplateColumns: '1fr 1fr 70px 80px 90px 80px 36px',
                borderBottom: '1px solid rgba(167, 139, 250, 0.1)',
              }}
            >
              <span>Name</span>
              <span>Title</span>
              <span>Stage</span>
              <span>Sent By</span>
              <span>Message Sent?</span>
              <span>Meeting Booked?</span>
              <span></span>
            </div>

            {/* Post-conference rows */}
            {postRecords.map((record) => (
              <PostOutreachRow
                key={record.id}
                record={record}
                expanded={expandedId === record.id}
                onToggle={() => setExpandedId(expandedId === record.id ? null : record.id)}
                onToggleMeeting={onToggleMeeting}
                onRemove={onRemove}
                onUpdateNotes={onUpdateNotes}
              />
            ))}
          </>
        )}
      </div>
    </div>
  )
}

// Pre-conference row (original)
function OutreachRow({
  record,
  expanded,
  onToggle,
  onToggleMeeting,
  onRemove,
  onUpdateNotes,
}: {
  record: OutreachRecord
  expanded: boolean
  onToggle: () => void
  onToggleMeeting: (id: string) => void
  onRemove: (id: string) => void
  onUpdateNotes: (id: string, notes: string) => void
}) {
  return (
    <div style={{ borderBottom: '1px solid #1e2e2e' }}>
      <div
        className="grid gap-3 px-5 py-3 items-center cursor-pointer"
        style={{ gridTemplateColumns: '1fr 1fr 80px 90px 80px 36px' }}
        onClick={onToggle}
      >
        <div className="min-w-0">
          <p className="text-sm truncate" style={{ color: '#e8f0ed' }}>{record.name}</p>
          <p className="text-[11px] truncate md:hidden" style={{ color: '#4a6a6e' }}>{record.title}</p>
        </div>
        <p className="text-xs truncate hidden md:block" style={{ color: '#4a6a6e' }}>{record.title}</p>
        <p className="text-xs truncate hidden md:block" style={{ color: '#4a6a6e' }}>{record.sentBy}</p>
        <div className="hidden md:flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5" style={{ color: '#B8CFC4' }} />
          <span className="text-[11px]" style={{ color: '#B8CFC4', fontFamily: "'IBM Plex Mono', monospace" }}>
            {new Date(record.sentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onToggleMeeting(record.id) }}
          className="flex items-center justify-center gap-1.5 h-8 px-2 rounded-md transition-colors"
          style={{
            background: record.meetingBooked ? 'rgba(184, 207, 196, 0.15)' : 'rgba(30, 46, 46, 0.3)',
            border: `1px solid ${record.meetingBooked ? '#B8CFC4' : '#1e2e2e'}`,
            cursor: 'pointer',
          }}
        >
          {record.meetingBooked ? (
            <Check className="w-3.5 h-3.5" style={{ color: '#B8CFC4' }} />
          ) : (
            <X className="w-3.5 h-3.5" style={{ color: '#4a6a6e' }} />
          )}
          <span
            className="text-[10px] hidden lg:inline"
            style={{ color: record.meetingBooked ? '#B8CFC4' : '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {record.meetingBooked ? 'Yes' : 'No'}
          </span>
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(record.id) }}
          className="flex items-center justify-center w-8 h-8 rounded-md"
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#4a6a6e' }}
          title="Remove"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {expanded && (
        <ExpandedDetails record={record} onUpdateNotes={onUpdateNotes} />
      )}
    </div>
  )
}

// Post-conference row (with stage badge)
function PostOutreachRow({
  record,
  expanded,
  onToggle,
  onToggleMeeting,
  onRemove,
  onUpdateNotes,
}: {
  record: OutreachRecord
  expanded: boolean
  onToggle: () => void
  onToggleMeeting: (id: string) => void
  onRemove: (id: string) => void
  onUpdateNotes: (id: string, notes: string) => void
}) {
  const tierColor = record.postTier === 'hot' ? '#f87171' : record.postTier === 'warm' ? '#d4a54a' : '#9ca3af'

  return (
    <div style={{ borderBottom: '1px solid rgba(167, 139, 250, 0.08)' }}>
      <div
        className="grid gap-3 px-5 py-3 items-center cursor-pointer"
        style={{ gridTemplateColumns: '1fr 1fr 70px 80px 90px 80px 36px' }}
        onClick={onToggle}
      >
        <div className="min-w-0">
          <p className="text-sm truncate" style={{ color: '#e8f0ed' }}>{record.name}</p>
          <p className="text-[11px] truncate md:hidden" style={{ color: '#4a6a6e' }}>{record.title}</p>
        </div>
        <p className="text-xs truncate hidden md:block" style={{ color: '#4a6a6e' }}>{record.title}</p>
        {/* Stage + tier badge */}
        <div className="hidden md:flex flex-col gap-0.5">
          <span
            className="text-[9px] font-bold px-1.5 py-0.5 rounded w-fit"
            style={{
              background: `${tierColor}1a`,
              color: tierColor,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: '0.04em',
            }}
          >
            {record.followUpStage || ''}
          </span>
        </div>
        <p className="text-xs truncate hidden md:block" style={{ color: '#6B5A8E' }}>{record.sentBy}</p>
        <div className="hidden md:flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5" style={{ color: '#A78BFA' }} />
          <span className="text-[11px]" style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}>
            {new Date(record.sentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onToggleMeeting(record.id) }}
          className="flex items-center justify-center gap-1.5 h-8 px-2 rounded-md transition-colors"
          style={{
            background: record.meetingBooked ? 'rgba(167, 139, 250, 0.15)' : 'rgba(30, 46, 46, 0.3)',
            border: `1px solid ${record.meetingBooked ? '#A78BFA' : '#1e2e2e'}`,
            cursor: 'pointer',
          }}
        >
          {record.meetingBooked ? (
            <Check className="w-3.5 h-3.5" style={{ color: '#A78BFA' }} />
          ) : (
            <X className="w-3.5 h-3.5" style={{ color: '#4a6a6e' }} />
          )}
          <span
            className="text-[10px] hidden lg:inline"
            style={{ color: record.meetingBooked ? '#A78BFA' : '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {record.meetingBooked ? 'Yes' : 'No'}
          </span>
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(record.id) }}
          className="flex items-center justify-center w-8 h-8 rounded-md"
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#6B5A8E' }}
          title="Remove"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {expanded && (
        <ExpandedDetails record={record} onUpdateNotes={onUpdateNotes} isPost />
      )}
    </div>
  )
}

// Shared expanded details
function ExpandedDetails({
  record,
  onUpdateNotes,
  isPost = false,
}: {
  record: OutreachRecord
  onUpdateNotes: (id: string, notes: string) => void
  isPost?: boolean
}) {
  const accent = isPost ? '#A78BFA' : '#4a6a6e'
  const borderColor = isPost ? 'rgba(167, 139, 250, 0.1)' : '#1e2e2e'

  return (
    <div className="px-5 pb-4 space-y-3" style={{ borderTop: `1px solid ${borderColor}` }}>
      <div className="pt-3">
        <p
          className="text-[10px] uppercase tracking-widest mb-1.5"
          style={{ color: accent, fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Notes
        </p>
        <textarea
          value={record.notes}
          onChange={(e) => onUpdateNotes(record.id, e.target.value)}
          placeholder="Meeting date, special interests, publications, follow-up actions..."
          rows={3}
          className="w-full text-xs leading-relaxed px-3 py-2 rounded-md outline-none resize-y"
          style={{
            background: '#0a0f0f',
            border: `1px solid ${borderColor}`,
            color: '#e8f0ed',
            fontFamily: "'IBM Plex Sans', sans-serif",
          }}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      <div>
        <p
          className="text-[10px] uppercase tracking-widest mb-1.5"
          style={{ color: accent, fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Message Sent
        </p>
        <pre
          className="text-xs leading-relaxed whitespace-pre-wrap"
          style={{
            color: '#8a9a90',
            fontFamily: "'IBM Plex Sans', sans-serif",
            background: '#0a0f0f',
            padding: 12,
            borderRadius: 6,
            border: `1px solid ${borderColor}`,
          }}
        >
          {record.message}
        </pre>
      </div>
    </div>
  )
}
