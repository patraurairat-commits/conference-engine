import type { ScoredAttendee, AppSettings, PostConferenceLead, PostConferenceTier, FollowUpStage } from './types'

// Fill placeholders in a template string
function fillTemplate(template: string, lead: ScoredAttendee): string {
  return template
    .replace(/\[First Name\]/g, lead.name.split(' ')[0])
    .replace(/\[Name\]/g, lead.name)
    .replace(/\[Company\]/g, lead.company || '[Company]')
    .replace(/\[Role\]/g, lead.role || '[role]')
}

function fillPostTemplate(template: string, lead: PostConferenceLead): string {
  return template
    .replace(/\[First Name\]/g, lead.name.split(' ')[0])
    .replace(/\[Name\]/g, lead.name)
    .replace(/\[Company\]/g, lead.company || '[Company]')
    .replace(/\[Role\]/g, lead.role || '[role]')
    .replace(/\[conference name\]/g, lead.conferenceName || '[conference name]')
}

export function pickTemplate(
  lead: ScoredAttendee,
  settings: AppSettings
): { label: string; message: string } {
  const dm = lead.breakdown.decisionMaker
  if (dm.startsWith('Yes — strong') || dm.includes('C-Suite')) {
    return {
      label: 'Decision Maker',
      message: fillTemplate(settings.templates.decisionMaker, lead),
    }
  }
  if (dm.startsWith('Yes') || dm.startsWith('Likely')) {
    return {
      label: 'Direct Champion',
      message: fillTemplate(settings.templates.directChampion, lead),
    }
  }
  return {
    label: 'Indirect Champion',
    message: fillTemplate(settings.templates.indirectChampion, lead),
  }
}

// Stages available per post-conference tier
export const POST_CONFERENCE_STAGES: Record<PostConferenceTier, { stage: FollowUpStage; label: string }[]> = {
  hot: [
    { stage: 'day1', label: 'Day +1' },
    { stage: 'day5', label: 'Day +5' },
    { stage: 'day12', label: 'Day +12' },
  ],
  warm: [
    { stage: 'day1', label: 'Day +1' },
    { stage: 'day7', label: 'Day +7' },
  ],
  cold: [
    { stage: 'day2', label: 'Day +2' },
  ],
}

// Template key for a given tier + stage
const STAGE_TEMPLATE_KEY: Record<string, keyof AppSettings['postConferenceTemplates']> = {
  'hot-day1': 'hotDay1',
  'hot-day5': 'hotDay5',
  'hot-day12': 'hotDay12',
  'warm-day1': 'warmDay1',
  'warm-day7': 'warmDay7',
  'cold-day2': 'coldDay2',
}

export function pickPostTemplate(
  lead: PostConferenceLead,
  stage: FollowUpStage,
  settings: AppSettings
): { label: string; message: string } {
  const key = STAGE_TEMPLATE_KEY[`${lead.postTier}-${stage}`]
  const stageInfo = POST_CONFERENCE_STAGES[lead.postTier].find((s) => s.stage === stage)
  const template = settings.postConferenceTemplates[key]
  return {
    label: `${lead.postTier.charAt(0).toUpperCase() + lead.postTier.slice(1)} — ${stageInfo?.label || stage}`,
    message: fillPostTemplate(template, lead),
  }
}
