// Simplified ICP Scoring Engine
// 4 categories:
// 1. Decision Maker? (C-suite, managers, technical/digital/innovation leads)
// 2. MEP Firm? (mechanical, electrical, plumbing)
// 3. Firm Size?
// 4. Location?

// ── 1. DECISION MAKER ──────────────────────────────────
// Is this person a decision maker? Especially good if technical, digital, or innovation.

function assessDecisionMaker(text) {
  const checks = [
    // Top tier — technical/digital/innovation leads (best fit)
    { pattern: /\b(vdc|virtual design)\s*(and|&)?\s*(construction)?\s*(manager|lead|director)/i, label: 'VDC Lead', points: 30 },
    { pattern: /\bbim\s*(manager|lead|director)/i, label: 'BIM Lead', points: 30 },
    { pattern: /\binnovation\s*(lead|director|manager|head)/i, label: 'Innovation Lead', points: 28 },
    { pattern: /\bdesign\s*tech(nology)?\s*(lead|director|manager)/i, label: 'Design Technology Lead', points: 28 },
    { pattern: /\bdigital\s*(lead|director|manager|transformation)/i, label: 'Digital Lead', points: 28 },
    { pattern: /\btechnical\s*director/i, label: 'Technical Director', points: 25 },

    // C-suite
    { pattern: /\b(ceo|cto|coo|cfo|chief)\b/i, label: 'C-Suite', points: 25 },
    { pattern: /\bvp\b|vice\s*president/i, label: 'VP', points: 22 },

    // Directors & managers
    { pattern: /\bdirector\s*(of)?\s*engineering/i, label: 'Director of Engineering', points: 22 },
    { pattern: /\bdirector\s*(of)?\s*(design\s*)?quality/i, label: 'Director of Quality', points: 20 },
    { pattern: /\bdirector\s*(of)?\s*construction/i, label: 'Director of Construction', points: 18 },
    { pattern: /\bdirector\b/i, label: 'Director', points: 15 },
    { pattern: /\bmanager\b/i, label: 'Manager', points: 12 },
    { pattern: /\bhead\s+of\b/i, label: 'Head of', points: 15 },
    { pattern: /\bprincipal/i, label: 'Principal', points: 12 },
    { pattern: /\bsenior\s*(associate|engineer|architect)/i, label: 'Senior', points: 10 },

    // Technical roles (not decision makers but relevant)
    { pattern: /\bqa\s*\/?\s*qc/i, label: 'QA/QC', points: 8 },
    { pattern: /\bquality\s*(assurance|management|control)/i, label: 'Quality', points: 8 },
    { pattern: /\bproject\s*architect/i, label: 'Project Architect', points: 6 },
    { pattern: /\barchitect\b/i, label: 'Architect', points: 4 },
    { pattern: /\bengineer\b/i, label: 'Engineer', points: 4 },
  ]

  let score = 0
  const matched = []
  for (const { pattern, label, points } of checks) {
    if (pattern.test(text)) {
      score = Math.max(score, points) // take highest match, not cumulative
      matched.push(label)
    }
  }

  let verdict = 'Unknown'
  if (score >= 25) verdict = 'Yes — strong decision maker'
  else if (score >= 15) verdict = 'Yes — decision maker'
  else if (score >= 8) verdict = 'Likely — technical influence'
  else if (score >= 4) verdict = 'Possible — individual contributor'
  else verdict = 'Unknown'

  return { score, verdict, matched }
}

// ── 2. MEP FIRM ─────────────────────────────────────────

function assessMEPFirm(text) {
  const checks = [
    { pattern: /\bmep\b/i, label: 'MEP', points: 30 },
    { pattern: /\bmechanical\b/i, label: 'Mechanical', points: 20 },
    { pattern: /\belectrical\b/i, label: 'Electrical', points: 20 },
    { pattern: /\bplumbing\b/i, label: 'Plumbing', points: 20 },
    { pattern: /\bmulti[\s-]?discipline/i, label: 'Multi-discipline', points: 15 },
    { pattern: /\b(hvac|fire\s*protection)\b/i, label: 'HVAC/Fire Protection', points: 15 },
    // Other AEC types (still relevant, lower score)
    { pattern: /\bstructural\b/i, label: 'Structural', points: 10 },
    { pattern: /\bcivil\b/i, label: 'Civil', points: 10 },
    { pattern: /\b(general\s*contractor|gc)\b/i, label: 'GC', points: 8 },
    { pattern: /\b(aec|a\/e\/c|design[\s-]build)\b/i, label: 'AEC', points: 8 },
    { pattern: /\barchitect(ure|ural)?\s*(firm|practice|studio)/i, label: 'Architecture firm', points: 8 },
    { pattern: /\bconstruction\b/i, label: 'Construction', points: 5 },
    { pattern: /\bengineering\b/i, label: 'Engineering', points: 5 },
  ]

  let score = 0
  const matched = []
  for (const { pattern, label, points } of checks) {
    if (pattern.test(text)) {
      score += points
      matched.push(label)
    }
  }
  score = Math.min(30, score) // cap at 30

  let verdict = 'Unknown'
  if (matched.some(m => ['MEP', 'Mechanical', 'Electrical', 'Plumbing', 'HVAC/Fire Protection'].includes(m))) {
    verdict = 'Yes — MEP firm'
  } else if (score >= 10) {
    verdict = 'AEC firm (not MEP)'
  } else if (score >= 5) {
    verdict = 'Likely AEC-adjacent'
  } else {
    verdict = 'Unknown'
  }

  return { score, verdict, matched }
}

// ── 3. FIRM SIZE ─────────────────────────────────────────

function assessFirmSize(text) {
  // Try to detect firm size from bio/company mentions
  const checks = [
    { pattern: /\b(\d{1,3}),?(\d{3})\+?\s*(employee|person|people|staff)/i, extract: true },
    { pattern: /\b(\d{2,5})\+?\s*(employee|person|people|staff)/i, extract: true },
    { pattern: /\bglobal\b/i, label: 'Global firm', points: 15 },
    { pattern: /\bnation(al|wide)\b/i, label: 'National firm', points: 12 },
    { pattern: /\bfirmwide\b/i, label: 'Firmwide role', points: 10 },
    { pattern: /\bregion(al)?\b/i, label: 'Regional', points: 8 },
  ]

  // Known large AEC firms
  const knownLarge = [
    { pattern: /\baecom\b/i, label: 'AECOM (~50,000)', points: 20 },
    { pattern: /\bgensler\b/i, label: 'Gensler (~6,000)', points: 18 },
    { pattern: /\bperkins\s*&?\s*will/i, label: 'Perkins&Will (~2,500)', points: 16 },
    { pattern: /\bjacobs\b/i, label: 'Jacobs (~60,000)', points: 20 },
    { pattern: /\bwsp\b/i, label: 'WSP (~67,000)', points: 20 },
    { pattern: /\bhdr\b/i, label: 'HDR (~13,000)', points: 18 },
    { pattern: /\bstantec\b/i, label: 'Stantec (~28,000)', points: 18 },
    { pattern: /\bskanska\b/i, label: 'Skanska (~28,000)', points: 18 },
    { pattern: /\bryan\s*companies/i, label: 'Ryan Companies (~2,000)', points: 15 },
  ]

  let score = 0
  const matched = []

  for (const { pattern, label, points } of knownLarge) {
    if (pattern.test(text)) {
      score = Math.max(score, points)
      matched.push(label)
    }
  }

  for (const check of checks) {
    if (check.extract) continue
    if (check.pattern.test(text)) {
      score = Math.max(score, check.points)
      matched.push(check.label)
    }
  }

  let verdict = 'Unknown'
  if (matched.length > 0) {
    if (score >= 16) verdict = 'Large firm (1,000+)'
    else if (score >= 10) verdict = 'Mid-size firm'
    else verdict = matched[0]
  } else {
    verdict = 'Not enough info'
  }

  return { score: Math.min(20, score), verdict, matched }
}

// ── 4. LOCATION ──────────────────────────────────────────

function assessLocation(text) {
  const usLocations = [
    { pattern: /\bminneapolis\b/i, label: 'Minneapolis, MN' },
    { pattern: /\bchicago\b/i, label: 'Chicago, IL' },
    { pattern: /\bnew\s*york\b/i, label: 'New York' },
    { pattern: /\bsan\s*francisco\b/i, label: 'San Francisco, CA' },
    { pattern: /\blos\s*angeles\b/i, label: 'Los Angeles, CA' },
    { pattern: /\bhouston\b/i, label: 'Houston, TX' },
    { pattern: /\bdallas\b/i, label: 'Dallas, TX' },
    { pattern: /\bdenver\b/i, label: 'Denver, CO' },
    { pattern: /\bseattle\b/i, label: 'Seattle, WA' },
    { pattern: /\bboston\b/i, label: 'Boston, MA' },
    { pattern: /\batlanta\b/i, label: 'Atlanta, GA' },
    { pattern: /\bphiladelphia\b/i, label: 'Philadelphia, PA' },
    { pattern: /\bcambridge\b/i, label: 'Cambridge, MA' },
    { pattern: /\bcolorado\b/i, label: 'Colorado' },
    { pattern: /\bminnesota\b/i, label: 'Minnesota' },
    { pattern: /\btexas\b/i, label: 'Texas' },
    { pattern: /\bcalifornia\b/i, label: 'California' },
    { pattern: /\bnorth\s*america\b/i, label: 'North America' },
    { pattern: /\bunited\s*states\b/i, label: 'United States' },
  ]

  const intlLocations = [
    { pattern: /\bargentina\b/i, label: 'Argentina' },
    { pattern: /\becuador\b/i, label: 'Ecuador' },
    { pattern: /\bglobal\b/i, label: 'Global' },
  ]

  const matched = []
  for (const { pattern, label } of [...usLocations, ...intlLocations]) {
    if (pattern.test(text)) {
      matched.push(label)
    }
  }

  // Check for state abbreviations in role/company context
  const stateMatch = text.match(/\blicensed?\s+(?:in|across)\s+(\d+)\s+states/i)
  if (stateMatch) {
    matched.push(`Licensed in ${stateMatch[1]} states`)
  }

  const verdict = matched.length > 0 ? matched.join(', ') : 'Not specified'
  const score = Math.min(20, matched.length * 5)

  return { score, verdict, matched }
}

// ── MAIN SCORING FUNCTION ────────────────────────────────

// Default weights — overridden by settings passed from frontend
const DEFAULT_WEIGHTS = {
  decisionMaker: 30,
  mepFirm: 30,
  firmSize: 20,
  location: 20,
  highThreshold: 60,
  mediumThreshold: 30,
}

export function scoreAttendee(attendee, weights = DEFAULT_WEIGHTS) {
  const fullText = [attendee.name, attendee.role, attendee.company, attendee.bio]
    .filter(Boolean)
    .join(' ')

  const decisionMaker = assessDecisionMaker(fullText)
  const mepFirm = assessMEPFirm(fullText)
  const firmSize = assessFirmSize(fullText)
  const location = assessLocation(fullText)

  // Scale each category's raw score to fit the configured max weight
  const scaledDM = Math.min(weights.decisionMaker, Math.round((decisionMaker.score / 30) * weights.decisionMaker))
  const scaledMEP = Math.min(weights.mepFirm, Math.round((mepFirm.score / 30) * weights.mepFirm))
  const scaledSize = Math.min(weights.firmSize, Math.round((firmSize.score / 20) * weights.firmSize))
  const scaledLoc = Math.min(weights.location, Math.round((location.score / 20) * weights.location))

  const maxPossible = weights.decisionMaker + weights.mepFirm + weights.firmSize + weights.location
  const rawScore = scaledDM + scaledMEP + scaledSize + scaledLoc
  const normalizedScore = Math.min(100, Math.round((rawScore / maxPossible) * 100))

  const allSignals = [
    ...decisionMaker.matched,
    ...mepFirm.matched,
    ...firmSize.matched,
    ...location.matched,
  ]

  return {
    ...attendee,
    icpScore: normalizedScore,
    breakdown: {
      decisionMaker: decisionMaker.verdict,
      mepFirm: mepFirm.verdict,
      firmSize: firmSize.verdict,
      location: location.verdict,
    },
    matchedSignals: allSignals,
    tier:
      normalizedScore >= weights.highThreshold ? 'high' :
      normalizedScore >= weights.mediumThreshold ? 'medium' : 'low',
  }
}

export function scoreAndRank(attendees, weights = DEFAULT_WEIGHTS) {
  return attendees
    .map(a => scoreAttendee(a, weights))
    .sort((a, b) => b.icpScore - a.icpScore)
}
