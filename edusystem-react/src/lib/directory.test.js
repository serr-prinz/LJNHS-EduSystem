import { describe, expect, it } from 'vitest'
import { gradeLabel, gradeOrder } from './directory'

describe('gradeLabel', () => {
  it('prefixes "Grade " unless the value already starts with grade', () => {
    expect(gradeLabel(7)).toBe('Grade 7')
    expect(gradeLabel('7')).toBe('Grade 7')
    expect(gradeLabel('Grade 8')).toBe('Grade 8')
    expect(gradeLabel('grade 9')).toBe('grade 9')
  })
})

describe('gradeOrder', () => {
  it('extracts the numeric grade for sorting', () => {
    expect(gradeOrder('Grade 7')).toBe(7)
    expect(gradeOrder(11)).toBe(11)
    expect(gradeOrder('Grade 10')).toBe(10)
  })

  it('returns 99 for non-numeric or missing grades', () => {
    expect(gradeOrder('Senior High')).toBe(99)
    expect(gradeOrder('')).toBe(99)
    expect(gradeOrder(undefined)).toBe(99)
    expect(gradeOrder(null)).toBe(99)
  })
})
