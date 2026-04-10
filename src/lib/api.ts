import type { ScrapeResponse, IcpWeights } from './types'

const API_BASE = '/api'

export async function scrapeConference(url: string, weights?: IcpWeights): Promise<ScrapeResponse> {
  const res = await fetch(`${API_BASE}/scrape`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, weights }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  return res.json()
}

export async function uploadFile(file: File, weights?: IcpWeights): Promise<ScrapeResponse> {
  const formData = new FormData()
  formData.append('file', file)
  if (weights) formData.append('weights', JSON.stringify(weights))
  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Upload failed' }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  return res.json()
}
