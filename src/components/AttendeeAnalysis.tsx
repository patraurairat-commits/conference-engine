import { useState, useRef } from 'react'
import { Link2, Upload, Loader2, AlertCircle } from 'lucide-react'
import { scrapeConference, uploadFile } from '../lib/api'
import type { ScoredAttendee, AppSettings } from '../lib/types'

type Props = {
  onResults: (leads: ScoredAttendee[], source: string) => void
  settings: AppSettings
}

export default function AttendeeAnalysis({ onResults, settings }: Props) {
  const [url, setUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleScrape = async () => {
    if (!url.trim()) return
    setIsLoading(true)
    setError(null)
    setStatus('Scraping conference page...')
    try {
      const result = await scrapeConference(url.trim(), settings.icpWeights)
      setStatus(`Found ${result.count} attendees. Scoring...`)
      onResults(result.data, result.source)
      setStatus('')
      setUrl('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scraping failed')
      setStatus('')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsLoading(true)
    setError(null)
    setStatus(`Processing ${file.name}...`)
    try {
      const result = await uploadFile(file, settings.icpWeights)
      setStatus(`Found ${result.count} attendees. Scoring...`)
      onResults(result.data, result.source)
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
            Attendee Analysis
          </h2>
          <p className="text-xs" style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}>
            Drop in a conference link or upload a CSV to generate a scored lead list
          </p>
        </div>

        {/* URL Input */}
        <div className="space-y-2">
          <label
            className="text-xs uppercase tracking-widest block"
            style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Conference URL
          </label>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Link2
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: '#4a6a6e' }}
              />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleScrape()}
                placeholder="https://conference-website.com"
                disabled={isLoading}
                className="w-full h-10 pl-10 pr-3 rounded-md text-sm outline-none"
                style={{
                  background: '#162020',
                  border: '1px solid #1e2e2e',
                  color: '#e8f0ed',
                }}
              />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px" style={{ background: '#1e2e2e' }} />
          <span
            className="text-xs"
            style={{ color: '#4a6a6e', fontFamily: "'IBM Plex Mono', monospace" }}
          >
            OR
          </span>
          <div className="flex-1 h-px" style={{ background: '#1e2e2e' }} />
        </div>

        {/* File Upload */}
        <div
          className="rounded-lg p-6 text-center cursor-pointer transition-colors"
          style={{
            background: '#0f1717',
            border: '2px dashed #1e2e2e',
          }}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }}
          onDrop={(e) => {
            e.preventDefault()
            e.stopPropagation()
            const file = e.dataTransfer.files[0]
            if (file && fileInputRef.current) {
              const dt = new DataTransfer()
              dt.items.add(file)
              fileInputRef.current.files = dt.files
              fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }))
            }
          }}
        >
          <Upload className="w-6 h-6 mx-auto mb-2" style={{ color: '#4a6a6e' }} />
          <p className="text-sm" style={{ color: '#e8f0ed' }}>
            Drop a file here or click to browse
          </p>
          <p className="text-xs mt-1" style={{ color: '#4a6a6e' }}>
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

        {/* Generate Button */}
        <button
          onClick={handleScrape}
          disabled={isLoading || !url.trim()}
          className="w-full h-11 rounded-md text-sm font-medium transition-all"
          style={{
            background: isLoading ? 'rgba(53, 79, 82, 0.3)' : (!url.trim() ? 'rgba(53, 79, 82, 0.15)' : '#354F52'),
            color: isLoading || !url.trim() ? '#4a6a6e' : '#e8f0ed',
            border: 'none',
            fontFamily: "'IBM Plex Mono', monospace",
            cursor: isLoading || !url.trim() ? 'not-allowed' : 'pointer',
            letterSpacing: '0.04em',
          }}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {status || 'Processing...'}
            </span>
          ) : (
            'Generate Lead List →'
          )}
        </button>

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
