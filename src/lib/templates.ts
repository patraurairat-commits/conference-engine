import type { ScoredAttendee, AppSettings } from './types'

// Fill placeholders in a template string
function fillTemplate(template: string, lead: ScoredAttendee): string {
  return template
    .replace(/\[First Name\]/g, lead.name.split(' ')[0])
    .replace(/\[Name\]/g, lead.name)
    .replace(/\[Company\]/g, lead.company || '[Company]')
    .replace(/\[Role\]/g, lead.role || '[role]')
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
