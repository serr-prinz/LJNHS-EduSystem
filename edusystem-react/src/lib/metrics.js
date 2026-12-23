export const METRIC_DEFS = {
  enrollee: 'Enrollees',
  transferredIn: 'Transferred In',
  transferredOut: 'Transferred Out',
  balikAral: 'Balik-Aral',
  repeaters: 'Repeaters',
  retained: 'Retained',
  sardos: 'SARDOs',
  teachers: 'Teachers',
  nonTeaching: 'Non-Teaching',
  staff: 'Staff',
}

export function buildChanges(newValues, baseline) {
  const changes = {}
  for (const [key, newValue] of Object.entries(newValues)) {
    const from = Number(baseline[key] ?? 0)
    if (from !== newValue) {
      changes[key] = { from, to: newValue }
    }
  }
  return changes
}

export function labelFor(metric) {
  return METRIC_DEFS[metric] || metric
}

export function summarizeSections(sections) {
  const deduped = new Map()

  for (const section of sections) {
    const key = `${section.grade.toLowerCase()}|${section.sectionName.toLowerCase()}`
    if (deduped.has(key)) {
      const existing = deduped.get(key)
      existing.adviserNames = [...new Set([...existing.adviserNames, ...section.adviserNames])]
      existing.male = Math.max(existing.male, section.male)
      existing.female = Math.max(existing.female, section.female)
    } else {
      deduped.set(key, {
        grade: section.grade,
        sectionName: section.sectionName,
        adviserNames: [...section.adviserNames],
        male: section.male,
        female: section.female,
      })
    }
  }

  return Array.from(deduped.values())
}