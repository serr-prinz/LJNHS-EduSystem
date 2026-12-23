export function gradeLabel(grade) {
  const text = String(grade ?? '')
  return /^grade/i.test(text) ? text : `Grade ${text}`
}

export function gradeOrder(grade) {
  const digits = String(grade ?? '').replace(/[^0-9.]/g, '')
  if (!digits) return 99
  const num = Number(digits)
  return Number.isNaN(num) ? 99 : num
}
