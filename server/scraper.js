import * as cheerio from 'cheerio'

// Scrapes a conference website for speaker/attendee information.
// Strategy:
// 1. Fetch the main page
// 2. Find speaker page links (common patterns: /speakers/, /speaker/*)
// 3. Extract name, role, company, bio from each speaker page

export async function scrapeConference(url) {
  console.log(`[scraper] Fetching main page: ${url}`)
  const mainHtml = await fetchPage(url)
  const $ = cheerio.load(mainHtml)

  // Collect speaker page URLs
  const speakerUrls = new Set()
  const baseUrl = new URL(url).origin

  // Look for links to individual speaker pages
  $('a[href*="speaker"]').each((_, el) => {
    const href = $(el).attr('href')
    if (href && href.includes('/speaker/') && !href.endsWith('/speakers/')) {
      const fullUrl = href.startsWith('http') ? href : `${baseUrl}${href}`
      speakerUrls.add(fullUrl)
    }
  })

  // Also check for a /speakers/ page if we didn't find individual links
  if (speakerUrls.size === 0) {
    const speakersPageUrl = `${baseUrl}/speakers/`
    console.log(`[scraper] No individual speaker links found, trying ${speakersPageUrl}`)
    try {
      const speakersHtml = await fetchPage(speakersPageUrl)
      const $s = cheerio.load(speakersHtml)
      $s('a[href*="speaker/"]').each((_, el) => {
        const href = $s(el).attr('href')
        if (href && !href.endsWith('/speakers/')) {
          const fullUrl = href.startsWith('http') ? href : `${baseUrl}${href}`
          speakerUrls.add(fullUrl)
        }
      })
    } catch (e) {
      console.log(`[scraper] No /speakers/ page found`)
    }
  }

  // Also try to extract speakers directly from the main page
  // (some sites list everyone on the homepage)
  const inlineSpeakers = extractSpeakersFromPage($, baseUrl)

  console.log(`[scraper] Found ${speakerUrls.size} speaker page URLs, ${inlineSpeakers.length} inline speakers`)

  // Fetch each individual speaker page for detailed info
  const speakers = []
  for (const speakerUrl of speakerUrls) {
    try {
      const speaker = await scrapeSpeakerPage(speakerUrl)
      if (speaker) speakers.push(speaker)
    } catch (e) {
      console.log(`[scraper] Failed to scrape ${speakerUrl}: ${e.message}`)
    }
  }

  // Merge: prefer detailed speaker page data, fall back to inline
  const merged = mergeSpeakers(speakers, inlineSpeakers)

  if (merged.length === 0) {
    throw new Error('No speakers found on this page. Try uploading a CSV or PDF instead.')
  }

  return merged
}

async function scrapeSpeakerPage(url) {
  console.log(`[scraper] Fetching speaker page: ${url}`)
  const html = await fetchPage(url)
  const $ = cheerio.load(html)

  // Try multiple strategies to extract speaker info

  // Strategy 1: og:description meta tag (very common)
  const ogDesc = $('meta[property="og:description"]').attr('content') || ''
  const ogTitle = $('meta[property="og:title"]').attr('content') || ''

  // Strategy 2: Schema.org structured data
  const schemaName = $('meta[itemprop="name"]').first().attr('content') || ''

  // Strategy 3: Page title (usually "Name - Conference")
  const pageTitle = $('title').text().split(/[-–|]/).map(s => s.trim())[0] || ''

  // Strategy 4: Main heading
  const h1 = $('h1').first().text().trim()
  const h2 = $('.fl-post-title, .speaker-name, .entry-title').first().text().trim()

  // Strategy 5: Look for role/company in common patterns
  const bodyText = $('body').text()

  // Determine name
  const name = h2 || h1 || pageTitle || schemaName || ''
  if (!name) return null

  // Parse bio for role and company
  const bio = ogDesc || $('meta[name="description"]').attr('content') || ''
  const { role, company } = extractRoleAndCompany(bio, name)

  // Sanity check: if company looks like a bio fragment (too long or starts lowercase), clear it
  let cleanCompany = company || ''
  if (cleanCompany.length > 40 || (cleanCompany && /^[a-z]/.test(cleanCompany))) {
    cleanCompany = ''
  }
  cleanCompany = cleanCompany.replace(/^the\s+/i, '')

  // Trim role to just the title (remove bio-like trailing text)
  let cleanRole = role || ''
  if (cleanRole.length > 50) {
    const titleEnd = cleanRole.match(/([\w\s/&-]+?(?:Architect|Engineer|Director|Manager|Lead|Associate|Consultant|Professional|Assurance))/i)
    if (titleEnd) cleanRole = titleEnd[1]
  }

  return {
    id: crypto.randomUUID(),
    name: cleanText(name),
    role: cleanText(cleanRole),
    company: cleanText(cleanCompany),
    bio: cleanText(bio),
    sourceUrl: url,
  }
}

function extractSpeakersFromPage($, baseUrl) {
  const speakers = []

  // Look for schema.org Person data
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).html())
      if (data['@type'] === 'Person' || (Array.isArray(data) && data.some(d => d['@type'] === 'Person'))) {
        const people = Array.isArray(data) ? data.filter(d => d['@type'] === 'Person') : [data]
        for (const p of people) {
          speakers.push({
            id: crypto.randomUUID(),
            name: p.name || '',
            role: p.jobTitle || '',
            company: p.worksFor?.name || '',
            bio: p.description || '',
            sourceUrl: baseUrl,
          })
        }
      }
    } catch {}
  })

  // Look for common speaker card patterns
  $('.speaker, .speaker-card, [class*="speaker"]').each((_, el) => {
    const name = $(el).find('h2, h3, h4, .name, .speaker-name').first().text().trim()
    const role = $(el).find('.title, .role, .position, .speaker-title').first().text().trim()
    const company = $(el).find('.company, .organization, .speaker-company').first().text().trim()
    if (name) {
      speakers.push({
        id: crypto.randomUUID(),
        name: cleanText(name),
        role: cleanText(role),
        company: cleanText(company),
        bio: '',
        sourceUrl: baseUrl,
      })
    }
  })

  return speakers
}

function extractRoleAndCompany(bio, name) {
  if (!bio) return { role: '', company: '' }

  const firstName = name.split(' ')[0]
  const fullName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  // Strategy 1: "Name is a [Role] at [Company]" — most common pattern
  // e.g. "Denise is a mechanical engineer with... As the Director of Quality for AECOM North America"
  // e.g. "A Senior Associate and Technical Director at Perkins&Will"
  const atMatch = bio.match(
    /(?:^A |the |a |an )?((?:Senior |Chief |Lead |Principal |Director |VP |Manager |Head |Project |Technical |Licensed )[\w\s&/]+?)(?:\s+(?:at|for|with)\s+)([\w\s&'.]+?)(?:\.|,|where|based|\band\b)/i
  )
  if (atMatch) {
    return { role: cleanText(atMatch[1]), company: cleanText(atMatch[2]) }
  }

  // Strategy 2: Look for "As the [Role] for/at [Company]" deeper in the bio
  // e.g. "As the Director of Quality for AECOM North America"
  const deepAtMatch = bio.match(
    /(?:As the |as the )([\w\s/&]+?(?:Director|Manager|Lead|VP|Head|Chief)[\w\s/&]*?)(?:\s+(?:at|for|with)\s+)((?:[A-Z][\w&'.]+(?:\s+(?:[A-Z][\w&'.]*|of|the|and|&))*))(?:\s|,|\.)/
  )
  if (deepAtMatch) {
    return { role: cleanText(deepAtMatch[1]), company: cleanText(deepAtMatch[2]) }
  }

  // Strategy 2b: "[FirstName] is a/the [Role] at/for [ProperNounCompany]"
  // Only match if what follows "at/for/with" starts with a capital letter (proper noun = company)
  const nameRoleMatch = bio.match(
    new RegExp(`(?:${firstName}|He|She|They)\\s+(?:is|serves as)\\s+(?:a |an |the )?(.+?)\\s+(?:at|for)\\s+((?:[A-Z][\\w&'.]+(?:\\s+(?:[A-Z][\\w&'.]*|of|the|and|&))*))`, 'i')
  )
  if (nameRoleMatch) {
    let role = cleanText(nameRoleMatch[1])
    let company = cleanText(nameRoleMatch[2])
    // Trim long role text to the core title
    const roleCore = role.match(/([\w\s/&-]+?(?:architect|engineer|director|manager|lead|associate|consultant|professional))/i)
    if (roleCore) role = cleanText(roleCore[1])
    return { role, company }
  }

  // Strategy 2c: "[FirstName] is a [role-keyword]" (no company found)
  const nameRoleOnly = bio.match(
    new RegExp(`(?:${firstName}|He|She|They)\\s+(?:is|serves as)\\s+(?:a |an |the )?((?:[\\w\\s/&-]+?(?:architect|engineer|director|manager|lead|associate|consultant|professional)))`, 'i')
  )
  if (nameRoleOnly) {
    return { role: cleanText(nameRoleOnly[1]), company: '' }
  }

  // Strategy 3: Look for "Director of X" or similar title anywhere
  const titleMatch = bio.match(/((?:Senior |Chief |Lead |Principal |Director |VP |Manager |Head |Project |Technical |Licensed )[\w\s/&]+?(?:Architect|Engineer|Director|Manager|Lead|Associate|Consultant|Professional))/i)
  if (titleMatch) {
    // Try to find company after "at/for/with"
    const afterTitle = bio.slice(bio.indexOf(titleMatch[0]) + titleMatch[0].length)
    const compMatch = afterTitle.match(/\s+(?:at|for|with)\s+([\w\s&'.]+?)(?:\.|,|where)/i)
    return { role: cleanText(titleMatch[1]), company: compMatch ? cleanText(compMatch[1]) : '' }
  }

  // Strategy 4: Just grab role-like words
  const anyRole = bio.match(/\b(architect|engineer|director|manager|consultant|lead)\b/i)
  if (anyRole) {
    return { role: anyRole[0], company: '' }
  }

  return { role: '', company: '' }
}

function mergeSpeakers(detailed, inline) {
  if (detailed.length > 0) return detailed
  return inline
}

function cleanText(text) {
  return (text || '').replace(/\s+/g, ' ').replace(/&amp;/g, '&').trim()
}

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      'Accept': 'text/html,application/xhtml+xml',
    },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`)
  return res.text()
}

// Parse CSV text into attendees
export function parseCSV(csvText) {
  const lines = csvText.trim().split('\n')
  if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row')

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''))

  // Find relevant columns by fuzzy matching
  const nameCol = headers.findIndex(h => /^(name|full\s*name|speaker|attendee)/.test(h))
  const roleCol = headers.findIndex(h => /^(role|title|job\s*title|position)/.test(h))
  const companyCol = headers.findIndex(h => /^(company|org|organization|firm|employer)/.test(h))
  const bioCol = headers.findIndex(h => /^(bio|about|description|summary)/.test(h))

  if (nameCol === -1) {
    throw new Error('CSV must have a "Name" column. Found columns: ' + headers.join(', '))
  }

  const attendees = []
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i])
    const name = values[nameCol]?.trim()
    if (!name) continue

    attendees.push({
      id: crypto.randomUUID(),
      name,
      role: roleCol >= 0 ? values[roleCol]?.trim() || '' : '',
      company: companyCol >= 0 ? values[companyCol]?.trim() || '' : '',
      bio: bioCol >= 0 ? values[bioCol]?.trim() || '' : '',
      sourceUrl: 'csv-upload',
    })
  }

  return attendees
}

function parseCSVLine(line) {
  const values = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      values.push(current)
      current = ''
    } else {
      current += char
    }
  }
  values.push(current)
  return values
}
