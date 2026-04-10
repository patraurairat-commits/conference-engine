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

  postConferenceTemplates: {
    hotDay1: `Subject: your [discipline] review from [conference name]

Hi [First Name],

Good meeting you yesterday. Here are the results from the drawing review we ran — [specific finding].

[Attach the review output.]

Worth a 20-minute call to walk through what a full project review looks like? Have a few slots Thursday/Friday if that works.

[your name]`,

    hotDay5: `Hi [First Name],

Circling back. Figured the review results might be worth sharing with your QA team — happy to package them however works.

Also just posted a short piece from the conference about [relevant topic]. Thought you'd find it relevant: [link].

Open to a call this week or next?`,

    hotDay12: `Hi [First Name],

Last note — don't want to clog your inbox. If timing's off, totally get it. Review results are yours whenever.

If it's easier, I can send a 2-minute Loom walking through what we found instead of a live call. Just say the word.

Either way, enjoyed the conversation at [conference name]. Hope [conversation reference] is going well.`,

    warmDay1: `Subject: good to meet you at [conference name]

Hi [First Name],

Enjoyed talking [context]. [One line about what you discussed — e.g. "sounds like the coord reviews on the data center project are brutal"].

Wanted to share how Syska Hennessy automated their drawing review — similar size and discipline to [Company]. [Link or attach.]

If it's relevant, happy to do a 15-minute walkthrough of what it'd look like for [Company]. Have a few slots Thursday or Friday if that works.`,

    warmDay7: `Hi [First Name],

Thought you might find this useful — [content piece description]. [Link.]

No pitch, just thought it was relevant to what we were discussing at [conference name].`,

    coldDay2: `Hi [First Name],

Quick intro — we met briefly at [conference name]. I'm with Structured AI, we use AI to automate drawing QA for engineering teams.

Here's a 90-second overview of what we do: [link]

If it's ever relevant to [Company], happy to chat. No rush.

[your name]`,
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
