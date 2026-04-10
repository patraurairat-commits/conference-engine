import type { AppSettings } from './types'

export const DEFAULT_SETTINGS: AppSettings = {
  templates: {
    decisionMaker: `Hi [First Name],

Really excited to see you're joining the conference this year. What [Company] has been doing on [recent news] has genuinely caught our attention at Structured, we're working in the same space, using AI to automate drawing QA so engineering teams can focus on design work instead of manual reviews.

Would love to grab a coffee if you have 15 minutes, your perspective on where the industry is headed would mean a lot to us.

We're also running a short series of floor interviews with senior engineering leaders at the conference, and within our community your name has come up more than once as someone whose perspective people want to hear. Happy to keep it to a few minutes if that works better.

Either way, super excited to hear from you.
Omer, Structured AI`,

    directChampion: `Hi [First Name],

Really excited to see you're joining the conference this year. The work [Company] has been doing on [recent news] has genuinely caught our attention at Structured AI.

We're Structured AI, a YC backed startup that acts as an extension of QC teams, helping engineering teams move from reactive firefighting to predictive quality control. We're putting together a short interview series at the conference, war stories from the people doing [Role] day to day. Your perspective would mean a lot and our audience would love to hear it straight from someone at [Company].

If you have a few minutes on the floor we'd love to sit down. Nothing formal, just a conversation.
Super excited to hear from you.
Omer, Structured AI`,

    indirectChampion: `Hi [First Name],

Really excited to see you're joining the conference this year. What [Company] has been doing on [recent news] has genuinely caught our attention at Structured AI.

We're running an exclusive live demo at the conference for a small group of [Role]s, showing how AI acts as an extension of QC teams so projects stay predictive rather than reactive. Spots are limited and we'd love to have you there.

If you're interested let me know and I'll send over the details.
Super excited to hear from you.
Omer, Structured AI`,
  },

  icpWeights: {
    decisionMaker: 30,  // max points for decision maker category
    mepFirm: 30,        // max points for MEP firm category
    firmSize: 20,        // max points for firm size category
    location: 20,        // max points for location category
    highThreshold: 60,   // score >= this = HIGH tier
    mediumThreshold: 30, // score >= this = MEDIUM tier (below = LOW)
  },
}
