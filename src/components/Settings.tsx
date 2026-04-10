import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { AppSettings } from '../lib/types'
import { DEFAULT_SETTINGS } from '../lib/defaults'

type Props = {
  settings: AppSettings
  onSave: (settings: AppSettings) => void
}

export default function Settings({ settings, onSave }: Props) {
  const [local, setLocal] = useState<AppSettings>(structuredClone(settings))
  const [saved, setSaved] = useState(false)
  const [activeSection, setActiveSection] = useState<'templates' | 'scoring' | 'post-templates'>('templates')

  const handleSave = () => {
    onSave(local)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    const fresh = structuredClone(DEFAULT_SETTINGS)
    setLocal(fresh)
    onSave(fresh)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Section toggle */}
      <div className="flex gap-2 px-5 py-3 flex-shrink-0" style={{ borderBottom: '1px solid #1e2e2e' }}>
        {([
          { id: 'scoring' as const, label: 'ICP Scoring', isPost: false },
          { id: 'templates' as const, label: 'Message Templates', isPost: false },
          { id: 'post-templates' as const, label: 'Post-Conference', isPost: true },
        ]).map((s) => {
          const active = activeSection === s.id
          return (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className="px-3 py-1 rounded-full text-xs"
              style={{
                background: active
                  ? (s.isPost ? 'rgba(167, 139, 250, 0.15)' : 'rgba(53, 79, 82, 0.25)')
                  : 'transparent',
                border: `1px solid ${active ? (s.isPost ? 'rgba(167, 139, 250, 0.4)' : '#354F52') : '#1e2e2e'}`,
                color: active ? (s.isPost ? '#A78BFA' : '#B8CFC4') : (s.isPost ? '#6B5A8E' : '#4a6a6e'),
                fontFamily: "'IBM Plex Mono', monospace",
                cursor: 'pointer',
                letterSpacing: '0.04em',
              }}
            >
              {s.label}
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {activeSection === 'scoring' && (
          <ScoringSettings
            weights={local.icpWeights}
            onChange={(w) => setLocal({ ...local, icpWeights: w })}
          />
        )}
        {activeSection === 'templates' && (
          <TemplateSettings
            templates={local.templates}
            onChange={(t) => setLocal({ ...local, templates: t })}
          />
        )}
        {activeSection === 'post-templates' && (
          <PostConferenceTemplateSettings
            templates={local.postConferenceTemplates}
            onChange={(t) => setLocal({ ...local, postConferenceTemplates: t })}
          />
        )}
      </div>

      {/* Bottom bar */}
      <div
        className="flex items-center gap-3 px-5 py-3 flex-shrink-0"
        style={{ borderTop: '1px solid #1e2e2e' }}
      >
        <button
          onClick={handleSave}
          className="h-9 px-5 rounded-md text-xs font-medium"
          style={{
            background: saved ? 'rgba(184, 207, 196, 0.15)' : '#354F52',
            border: 'none',
            color: saved ? '#B8CFC4' : '#e8f0ed',
            fontFamily: "'IBM Plex Mono', monospace",
            cursor: 'pointer',
          }}
        >
          {saved ? '✓ Saved' : 'Save Settings'}
        </button>
        <button
          onClick={handleReset}
          className="h-9 px-3 rounded-md text-xs flex items-center gap-1.5"
          style={{
            background: 'transparent',
            border: '1px solid #1e2e2e',
            color: '#4a6a6e',
            fontFamily: "'IBM Plex Mono', monospace",
            cursor: 'pointer',
          }}
        >
          <RotateCcw className="w-3 h-3" />
          Reset to defaults
        </button>
      </div>
    </div>
  )
}

// ── ICP Scoring Settings ────────────────────────────────

function ScoringSettings({
  weights,
  onChange,
}: {
  weights: AppSettings['icpWeights']
  onChange: (w: AppSettings['icpWeights']) => void
}) {
  const update = (key: keyof typeof weights, val: number) => {
    onChange({ ...weights, [key]: val })
  }

  return (
    <div className="space-y-5">
      <div>
        <h3
          className="text-xs uppercase tracking-widest mb-1"
          style={{ color: '#B8CFC4', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          ICP Scoring Weights
        </h3>
        <p className="text-xs" style={{ color: '#4a6a6e' }}>
          Each category has a max score. The total is normalized to 0–100.
        </p>
      </div>

      <div className="space-y-3">
        <WeightSlider
          label="Decision Maker"
          description="C-suite, managers, technical/digital/innovation leads. Higher = more weight on seniority."
          value={weights.decisionMaker}
          onChange={(v) => update('decisionMaker', v)}
        />
        <WeightSlider
          label="MEP Firm"
          description="Mechanical, Electrical, Plumbing firms score highest. Other AEC firms score partially."
          value={weights.mepFirm}
          onChange={(v) => update('mepFirm', v)}
        />
        <WeightSlider
          label="Firm Size"
          description="Points for known large firms (AECOM, Gensler, etc.) and indicators like 'global' or 'national'."
          value={weights.firmSize}
          onChange={(v) => update('firmSize', v)}
        />
        <WeightSlider
          label="Location"
          description="Points for detected cities, states, or countries mentioned in the bio."
          value={weights.location}
          onChange={(v) => update('location', v)}
        />
      </div>

      <div style={{ borderTop: '1px solid #1e2e2e', paddingTop: 16 }}>
        <h3
          className="text-xs uppercase tracking-widest mb-3"
          style={{ color: '#B8CFC4', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Tier Thresholds
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <ThresholdInput
            label="High Tier (≥)"
            value={weights.highThreshold}
            color="#B8CFC4"
            onChange={(v) => update('highThreshold', v)}
          />
          <ThresholdInput
            label="Medium Tier (≥)"
            value={weights.mediumThreshold}
            color="#d4a54a"
            onChange={(v) => update('mediumThreshold', v)}
          />
        </div>
        <p className="text-[11px] mt-2" style={{ color: '#4a6a6e' }}>
          Leads below the Medium threshold are marked as Low.
        </p>
      </div>

      {/* Current formula summary */}
      <div
        className="p-4 rounded-lg"
        style={{ background: '#0f1717', border: '1px solid #1e2e2e' }}
      >
        <h4
          className="text-[10px] uppercase tracking-widest mb-2"
          style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Current Formula
        </h4>
        <pre
          className="text-xs leading-relaxed"
          style={{ color: '#8a9a90', fontFamily: "'IBM Plex Mono', monospace" }}
        >
{`ICP Score = (
  Decision Maker  [0–${weights.decisionMaker}]
+ MEP Firm        [0–${weights.mepFirm}]
+ Firm Size       [0–${weights.firmSize}]
+ Location        [0–${weights.location}]
) → normalized to 0–100

HIGH   = score ≥ ${weights.highThreshold}
MEDIUM = score ≥ ${weights.mediumThreshold}
LOW    = score < ${weights.mediumThreshold}`}
        </pre>
      </div>
    </div>
  )
}

function WeightSlider({
  label,
  description,
  value,
  onChange,
}: {
  label: string
  description: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div
      className="p-3 rounded-md"
      style={{ background: '#0a0f0f' }}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium" style={{ color: '#e8f0ed' }}>
          {label}
        </span>
        <span
          className="text-sm font-bold"
          style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#B8CFC4' }}
        >
          {value}
        </span>
      </div>
      <p className="text-[11px] mb-2" style={{ color: '#4a6a6e' }}>
        {description}
      </p>
      <input
        type="range"
        min={0}
        max={50}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
        style={{ accentColor: '#354F52' }}
      />
    </div>
  )
}

function ThresholdInput({
  label,
  value,
  color,
  onChange,
}: {
  label: string
  value: number
  color: string
  onChange: (v: number) => void
}) {
  return (
    <div className="flex items-center gap-2 p-2 rounded-md" style={{ background: '#0a0f0f' }}>
      <span className="text-xs flex-1" style={{ color: '#4a6a6e' }}>{label}</span>
      <input
        type="number"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-14 h-7 text-center text-sm font-bold rounded outline-none"
        style={{
          background: '#162020',
          border: '1px solid #1e2e2e',
          color,
          fontFamily: "'IBM Plex Mono', monospace",
        }}
      />
    </div>
  )
}

// ── Template Settings ────────────────────────────────────

function TemplateSettings({
  templates,
  onChange,
}: {
  templates: AppSettings['templates']
  onChange: (t: AppSettings['templates']) => void
}) {
  const update = (key: keyof typeof templates, val: string) => {
    onChange({ ...templates, [key]: val })
  }

  return (
    <div className="space-y-5">
      <div>
        <h3
          className="text-xs uppercase tracking-widest mb-1"
          style={{ color: '#B8CFC4', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Outreach Templates
        </h3>
        <p className="text-xs" style={{ color: '#4a6a6e' }}>
          Use placeholders: <code style={{ color: '#5ba3a8' }}>[First Name]</code>{' '}
          <code style={{ color: '#5ba3a8' }}>[Company]</code>{' '}
          <code style={{ color: '#5ba3a8' }}>[Role]</code>{' '}
          <code style={{ color: '#5ba3a8' }}>[recent news]</code>
        </p>
      </div>

      <TemplateEditor
        label="Decision Maker"
        description="Used for strong decision makers — C-suite, VPs, senior directors."
        value={templates.decisionMaker}
        onChange={(v) => update('decisionMaker', v)}
      />
      <TemplateEditor
        label="Direct Champion"
        description="Used for mid-level decision makers — directors, managers, senior ICs with influence."
        value={templates.directChampion}
        onChange={(v) => update('directChampion', v)}
      />
      <TemplateEditor
        label="Indirect Champion"
        description="Used for ICs and connectors — architects, engineers, consultants."
        value={templates.indirectChampion}
        onChange={(v) => update('indirectChampion', v)}
      />
    </div>
  )
}

function TemplateEditor({
  label,
  description,
  value,
  onChange,
  isPost = false,
}: {
  label: string
  description: string
  value: string
  onChange: (v: string) => void
  isPost?: boolean
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span
          className="text-xs font-medium px-2 py-0.5 rounded"
          style={{
            background: isPost ? 'rgba(167, 139, 250, 0.12)' : 'rgba(53, 79, 82, 0.2)',
            border: `1px solid ${isPost ? 'rgba(167, 139, 250, 0.3)' : '#354F52'}`,
            color: isPost ? '#A78BFA' : '#B8CFC4',
            fontFamily: "'IBM Plex Mono', monospace",
          }}
        >
          {label}
        </span>
      </div>
      <p className="text-[11px] mb-1.5" style={{ color: isPost ? '#6B5A8E' : '#4a6a6e' }}>
        {description}
      </p>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={10}
        className="w-full text-xs leading-relaxed px-3 py-2.5 rounded-md outline-none resize-y"
        style={{
          background: '#0a0f0f',
          border: `1px solid ${isPost ? 'rgba(167, 139, 250, 0.12)' : '#1e2e2e'}`,
          color: '#e8f0ed',
          fontFamily: "'IBM Plex Sans', sans-serif",
        }}
      />
    </div>
  )
}

// ── Post-Conference Template Settings ────────────────────

function PostConferenceTemplateSettings({
  templates,
  onChange,
}: {
  templates: AppSettings['postConferenceTemplates']
  onChange: (t: AppSettings['postConferenceTemplates']) => void
}) {
  const update = (key: keyof typeof templates, val: string) => {
    onChange({ ...templates, [key]: val })
  }

  return (
    <div className="space-y-5">
      <div>
        <h3
          className="text-xs uppercase tracking-widest mb-1"
          style={{ color: '#A78BFA', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Post-Conference Follow-up Templates
        </h3>
        <p className="text-xs" style={{ color: '#6B5A8E' }}>
          Placeholders: <code style={{ color: '#A78BFA' }}>[First Name]</code>{' '}
          <code style={{ color: '#A78BFA' }}>[Company]</code>{' '}
          <code style={{ color: '#A78BFA' }}>[conference name]</code>{' '}
          <code style={{ color: '#A78BFA' }}>[specific finding]</code>{' '}
          <code style={{ color: '#A78BFA' }}>[link]</code>
        </p>
      </div>

      {/* Hot lead section */}
      <div
        className="p-3 rounded-lg space-y-4"
        style={{ background: 'rgba(239, 68, 68, 0.04)', border: '1px solid rgba(239, 68, 68, 0.1)' }}
      >
        <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: '#f87171', fontFamily: "'IBM Plex Mono', monospace" }}>
          Hot Leads — Office hours / real pain conversation
        </p>
        <TemplateEditor
          label="Hot — Day +1"
          description="Reference the specific finding from the office hours review. Attach review output."
          value={templates.hotDay1}
          onChange={(v) => update('hotDay1', v)}
          isPost
        />
        <TemplateEditor
          label="Hot — Day +5"
          description="Circle back, suggest sharing with QA team, link to conference content piece."
          value={templates.hotDay5}
          onChange={(v) => update('hotDay5', v)}
          isPost
        />
        <TemplateEditor
          label="Hot — Day +12"
          description="Last note. Offer Loom walkthrough instead of live call. Reference actual conversation."
          value={templates.hotDay12}
          onChange={(v) => update('hotDay12', v)}
          isPost
        />
      </div>

      {/* Warm lead section */}
      <div
        className="p-3 rounded-lg space-y-4"
        style={{ background: 'rgba(212, 165, 74, 0.04)', border: '1px solid rgba(212, 165, 74, 0.1)' }}
      >
        <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: '#d4a54a', fontFamily: "'IBM Plex Mono', monospace" }}>
          Warm Leads — Good conversation, showed interest
        </p>
        <TemplateEditor
          label="Warm — Day +1"
          description="Personal email referencing the conversation. Share relevant case study."
          value={templates.warmDay1}
          onChange={(v) => update('warmDay1', v)}
          isPost
        />
        <TemplateEditor
          label="Warm — Day +7"
          description="Content piece follow-up. No pitch, just relevant content."
          value={templates.warmDay7}
          onChange={(v) => update('warmDay7', v)}
          isPost
        />
      </div>

      {/* Cold lead section */}
      <div
        className="p-3 rounded-lg space-y-4"
        style={{ background: 'rgba(107, 114, 128, 0.04)', border: '1px solid rgba(107, 114, 128, 0.1)' }}
      >
        <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: '#9ca3af', fontFamily: "'IBM Plex Mono', monospace" }}>
          Cold Leads — Card drop, brief hallway exchange
        </p>
        <TemplateEditor
          label="Cold — Day +2"
          description="Brief intro to product, 90-second overview link. No hard ask."
          value={templates.coldDay2}
          onChange={(v) => update('coldDay2', v)}
          isPost
        />
      </div>
    </div>
  )
}
