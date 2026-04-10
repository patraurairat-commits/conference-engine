import { useState, useEffect, useCallback } from 'react'
import AttendeeAnalysis from './components/AttendeeAnalysis'
import LeadList from './components/LeadList'
import OutreachTracker from './components/OutreachTracker'
import Settings from './components/Settings'
import PostConferenceUpload from './components/PostConferenceUpload'
import PostConferenceLeadList from './components/PostConferenceLeadList'
import type { ScoredAttendee, OutreachRecord, AppSettings, PostConferenceLead } from './lib/types'
import { DEFAULT_SETTINGS } from './lib/defaults'

const STORAGE_KEYS = {
  leads: 'structured_leads',
  source: 'structured_source',
  outreach: 'structured_outreach',
  settings: 'structured_settings',
  tab: 'structured_tab',
  postLeads: 'structured_post_leads',
  postConferenceName: 'structured_post_conf_name',
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const tabs = [
  { id: 'analysis', label: 'Attendee Analysis', shortLabel: 'Analysis' },
  { id: 'leads', label: 'Lead List', shortLabel: 'Leads' },
  { id: 'outreach', label: 'Outreach', shortLabel: 'Outreach' },
  { id: 'post-conference', label: 'Post-Conference', shortLabel: 'Post-Conf' },
  { id: 'settings', label: 'Template Settings', shortLabel: 'Templates' },
]

function App() {
  const [activeTab, setActiveTab] = useState(() => loadFromStorage(STORAGE_KEYS.tab, 'analysis'))
  const [leads, setLeads] = useState<ScoredAttendee[]>(() => loadFromStorage(STORAGE_KEYS.leads, []))
  const [source, setSource] = useState(() => loadFromStorage(STORAGE_KEYS.source, ''))
  const [outreach, setOutreach] = useState<OutreachRecord[]>(() => loadFromStorage(STORAGE_KEYS.outreach, []))
  const [settings, setSettings] = useState<AppSettings>(() => {
    const stored = loadFromStorage<AppSettings | null>(STORAGE_KEYS.settings, null)
    if (stored && !stored.postConferenceTemplates) {
      return { ...stored, postConferenceTemplates: structuredClone(DEFAULT_SETTINGS.postConferenceTemplates) }
    }
    return stored || structuredClone(DEFAULT_SETTINGS)
  })
  const [postLeads, setPostLeads] = useState<PostConferenceLead[]>(() => loadFromStorage(STORAGE_KEYS.postLeads, []))
  const [postConferenceName, setPostConferenceName] = useState(() => loadFromStorage(STORAGE_KEYS.postConferenceName, ''))

  // Persist everything to localStorage on change
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(leads)) }, [leads])
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.source, JSON.stringify(source)) }, [source])
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.outreach, JSON.stringify(outreach)) }, [outreach])
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings)) }, [settings])
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.tab, JSON.stringify(activeTab)) }, [activeTab])
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.postLeads, JSON.stringify(postLeads)) }, [postLeads])
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.postConferenceName, JSON.stringify(postConferenceName)) }, [postConferenceName])

  const handleResults = useCallback((newLeads: ScoredAttendee[], newSource: string) => {
    setLeads(newLeads)
    setSource(newSource)
    setActiveTab('leads')
  }, [])

  const handleSendOutreach = useCallback((record: OutreachRecord) => {
    setOutreach((prev) => [record, ...prev])
  }, [])

  const handleUndoOutreach = useCallback((id: string) => {
    setOutreach((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const handleToggleMeeting = useCallback((id: string) => {
    setOutreach((prev) =>
      prev.map((r) => (r.id === id ? { ...r, meetingBooked: !r.meetingBooked } : r))
    )
  }, [])

  const handleUpdateNotes = useCallback((id: string, notes: string) => {
    setOutreach((prev) =>
      prev.map((r) => (r.id === id ? { ...r, notes } : r))
    )
  }, [])

  // Post-conference handlers
  const handlePostResults = useCallback((newLeads: PostConferenceLead[], confName: string) => {
    setPostLeads(newLeads)
    setPostConferenceName(confName)
    setActiveTab('leads')
  }, [])

  const handleUpdatePostLead = useCallback((id: string, updates: Partial<PostConferenceLead>) => {
    setPostLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updates } : l))
    )
  }, [])

  const handlePostSendOutreach = useCallback((record: OutreachRecord) => {
    setOutreach((prev) => [record, ...prev])
    setActiveTab('outreach')
  }, [])

  return (
    <div className="flex flex-col h-screen dot-grid" style={{ background: '#0a0f0f' }}>
      {/* Header */}
      <header
        className="flex items-center px-6 py-4 border-b"
        style={{ background: '#0f1717', borderColor: '#1e2e2e' }}
      >
        <div className="flex items-center gap-3">
          <svg width="32" height="32" viewBox="0 0 100 100" fill="none">
            <path
              d="M10 10 L10 90 L50 90 L50 80 L20 80 L20 20 L80 20 L80 50 L90 50 L90 10 Z"
              fill="#B8CFC4"
            />
            <path
              d="M30 35 L30 45 L60 45 L60 55 L30 55 L30 75 L70 75 L70 65 L40 65 L40 55 L70 55 L70 35 Z"
              fill="#B8CFC4"
            />
          </svg>
          <div>
            <div
              className="text-sm uppercase"
              style={{
                fontFamily: "'Michroma', sans-serif",
                color: '#e8f0ed',
                letterSpacing: '0.18em',
              }}
            >
              Structured
            </div>
            <div
              className="text-xs"
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                color: '#4a6a6e',
              }}
            >
              Conference Optimisation
            </div>
          </div>
        </div>
      </header>

      {/* Tab Bar */}
      <div
        className="flex items-center gap-1 px-4 sm:px-6 pt-3 pb-0 overflow-x-auto"
        style={{ borderBottom: '1px solid #1e2e2e' }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          const isPost = tab.id === 'post-conference'
          const count =
            tab.id === 'leads' ? leads.length + postLeads.length :
            tab.id === 'outreach' ? outreach.length : 0
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative px-3 sm:px-4 py-2.5 text-xs sm:text-sm transition-colors outline-none flex-shrink-0"
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                color: isActive ? (isPost ? '#A78BFA' : '#e8f0ed') : (isPost ? '#6B5A8E' : '#4a6a6e'),
                background: 'transparent',
                border: 'none',
                letterSpacing: '0.03em',
                cursor: 'pointer',
              }}
            >
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
              {isActive && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] rounded-t-full"
                  style={{ background: isPost ? '#A78BFA' : '#B8CFC4' }}
                />
              )}
              {count > 0 && (
                <span
                  className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] font-bold px-1"
                  style={{
                    background: 'rgba(53, 79, 82, 0.4)',
                    color: '#B8CFC4',
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'analysis' && (
          <AttendeeAnalysis onResults={handleResults} settings={settings} />
        )}
        {activeTab === 'leads' && (
          <div className="h-full overflow-y-auto">
            {leads.length === 0 && postLeads.length === 0 ? (
              <LeadList
                leads={leads}
                source={source}
                onSendOutreach={handleSendOutreach}
                onUndoOutreach={handleUndoOutreach}
                settings={settings}
              />
            ) : (
              <>
                {leads.length > 0 && (
                  <LeadList
                    leads={leads}
                    source={source}
                    onSendOutreach={handleSendOutreach}
                    onUndoOutreach={handleUndoOutreach}
                    settings={settings}
                  />
                )}
                <PostConferenceLeadList
                  leads={postLeads}
                  conferenceName={postConferenceName}
                  onUpdateLead={handleUpdatePostLead}
                  onSendOutreach={handlePostSendOutreach}
                  onUndoOutreach={handleUndoOutreach}
                  settings={settings}
                />
              </>
            )}
          </div>
        )}
        {activeTab === 'outreach' && (
          <OutreachTracker
            records={outreach}
            onToggleMeeting={handleToggleMeeting}
            onRemove={handleUndoOutreach}
            onUpdateNotes={handleUpdateNotes}
          />
        )}
        {activeTab === 'post-conference' && (
          <PostConferenceUpload onResults={handlePostResults} settings={settings} />
        )}
        {activeTab === 'settings' && (
          <Settings settings={settings} onSave={setSettings} />
        )}
      </div>
    </div>
  )
}

export default App
