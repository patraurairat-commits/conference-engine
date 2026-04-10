export type Tier = 'high' | 'medium' | 'low'

export type ScoredAttendee = {
  id: string
  name: string
  role: string
  company: string
  bio: string
  sourceUrl: string
  icpScore: number
  tier: Tier
  breakdown: {
    decisionMaker: string
    mepFirm: string
    firmSize: string
    location: string
  }
  matchedSignals: string[]
}

export type ScrapeResponse = {
  data: ScoredAttendee[]
  source: string
  count: number
}

export type OutreachRecord = {
  id: string
  leadId: string
  name: string
  title: string
  company: string
  message: string
  sentBy: string
  sentAt: string
  meetingBooked: boolean
  notes: string
}

export type IcpWeights = {
  decisionMaker: number
  mepFirm: number
  firmSize: number
  location: number
  highThreshold: number
  mediumThreshold: number
}

export type AppSettings = {
  templates: {
    decisionMaker: string
    directChampion: string
    indirectChampion: string
  }
  icpWeights: IcpWeights
}
