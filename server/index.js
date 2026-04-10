import express from 'express'
import cors from 'cors'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import { scrapeConference, parseCSV } from './scraper.js'
import { scoreAndRank } from './scorer.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })

app.use(cors())
app.use(express.json())

// POST /api/scrape — Scrape a conference URL for speakers
app.post('/api/scrape', async (req, res) => {
  try {
    const { url, weights } = req.body
    if (!url) return res.status(400).json({ error: 'URL is required' })

    console.log(`[api] Scraping conference: ${url}`)
    const attendees = await scrapeConference(url)
    const ranked = scoreAndRank(attendees, weights || undefined)

    res.json({ data: ranked, source: url, count: ranked.length })
  } catch (err) {
    console.error('[api] Scrape error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// POST /api/upload — Upload a CSV file
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

    const { mimetype, originalname, buffer } = req.file
    console.log(`[api] Processing upload: ${originalname} (${mimetype})`)

    if (!mimetype.includes('csv') && !originalname.endsWith('.csv')) {
      return res.status(400).json({ error: 'Please upload a CSV file. Tip: compile attendee names into a spreadsheet with columns: Name, Role, Company' })
    }

    const csvText = buffer.toString('utf-8')
    const attendees = parseCSV(csvText)

    let weights
    try { weights = req.body.weights ? JSON.parse(req.body.weights) : undefined } catch {}
    const ranked = scoreAndRank(attendees, weights)
    res.json({ data: ranked, source: originalname, count: ranked.length })
  } catch (err) {
    console.error('[api] Upload error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// In production, serve the built frontend
const clientDist = path.join(__dirname, '..', 'dist')
app.use(express.static(clientDist))
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'))
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`[server] Running on http://localhost:${PORT}`)
})
