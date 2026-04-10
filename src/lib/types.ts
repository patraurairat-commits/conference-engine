export type Tier = 'high' | 'medium' | 'low'
export type PostConferenceTier = 'hot' | 'warm' | 'cold'
export type FollowUpStage = 'day1' | 'day2' | 'day5' | 'day7' | 'day12'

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
  // Post-conference fields
  isPostConference?: boolean
  postTier?: PostConferenceTier
  followUpStage?: string
}

export type PostConferenceLead = ScoredAttendee & {
  postTier: PostConferenceTier
  conferenceName: string
  onSiteNotes: string
}

export type IcpWeights = {
  decisionMaker: number
  mepFirm: number
  firmSize: number
  location: number
  highThreshold: number
  mediumThreshold: number
}

export type PostConferenceTemplates = {
  hotDay1: string
  hotDay5: string
  hotDay12: string
  warmDay1: string
  warmDay7: string
  coldDay2: string
}

export type AppSettings = {
  templates: {
    decisionMaker: string
    directChampion: string
    indirectChampion: string
  }
  postConferenceTemplates: PostConferenceTemplates
  icpWeights: IcpWeights
}
