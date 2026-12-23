import { describe, expect, it } from 'vitest'
import { METRIC_DEFS, buildChanges, labelFor, summarizeSections } from './metrics.js'

describe('METRIC_DEFS', () => {
  it('exports the exact 10 metric entries', () => {
    expect(METRIC_DEFS).toHaveProperty('enrollee')
    expect(METRIC_DEFS).toHaveProperty('transferredIn')
    expect(METRIC_DEFS).toHaveProperty('transferredOut')
    expect(METRIC_DEFS).toHaveProperty('balikAral')
    expect(METRIC_DEFS).toHaveProperty('repeaters')
    expect(METRIC_DEFS).toHaveProperty('retained')
    expect(METRIC_DEFS).toHaveProperty('sardos')
    expect(METRIC_DEFS).toHaveProperty('teachers')
    expect(METRIC_DEFS).toHaveProperty('nonTeaching')
    expect(METRIC_DEFS).toHaveProperty('staff')
  })
})

describe('buildChanges', () => {
  it('returns an object keyed by metric with { from, to } for only changed keys', () => {
    const baseline = { enrollee: 100, teachers: 20 }
    const newValues = { enrollee: 150, teachers: 20, sardos: 5 }

    const changes = buildChanges(newValues, baseline)

    expect(changes).toEqual({
      enrollee: { from: 100, to: 150 },
      sardos: { from: 0, to: 5 },
    })
  })

  it('returns empty object when no changes', () => {
    const baseline = { enrollee: 100 }
    const newValues = { enrollee: 100 }

    expect(buildChanges(newValues, baseline)).toEqual({})
  })
})

describe('labelFor', () => {
  it('returns the human-readable label for a metric', () => {
    expect(labelFor('enrollee')).toBe('Enrollees')
    expect(labelFor('teachers')).toBe('Teachers')
  })

  it('returns SARDOs with proper casing', () => {
    expect(labelFor('sardos')).toBe('SARDOs')
  })
})

describe('summarizeSections', () => {
  it('dedupes two same-name rows from different payloads into one with merged advisers and max counts', () => {
    const sections = [
      { grade: 'Grade 10', sectionName: 'A', adviserNames: ['Juan'], male: 25, female: 28 },
      { grade: 'grade 10', sectionName: 'a', adviserNames: ['Maria'], male: 30, female: 22 },
      { grade: 'Grade 11', sectionName: 'B', adviserNames: ['Pedro'], male: 20, female: 23 },
    ]

    const result = summarizeSections(sections)

    expect(result).toHaveLength(2)
    expect(result[0]).toEqual({
      grade: 'Grade 10',
      sectionName: 'A',
      adviserNames: ['Juan', 'Maria'],
      male: 30,
      female: 28,
    })
    expect(result[1]).toEqual({
      grade: 'Grade 11',
      sectionName: 'B',
      adviserNames: ['Pedro'],
      male: 20,
      female: 23,
    })
  })
})