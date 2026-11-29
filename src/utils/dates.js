const MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 }

const pad = n => String(n).padStart(2, '0')

export function keyFromDate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Parse any date string → YYYY-MM-DD (null if it can't be parsed)
// Handles: "3-MAY-26", "03-MAY-26", "03 May 2026", "03 Sept 2026", "2026-05-03"
export function toDateKey(dateStr) {
  if (!dateStr) return null
  const s = dateStr.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s

  // "3-MAY-26"
  const m1 = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{2})$/)
  if (m1) {
    const mon = MONTHS[m1[2].toUpperCase()]
    if (mon) return `${2000 + parseInt(m1[3])}-${pad(mon)}-${pad(m1[1])}`
  }

  // "03 May 2026" (some browsers write September as "Sept" in en-IN)
  const m2 = s.match(/^(\d{1,2})\s+([A-Za-z]{3,4})\s+(\d{4})$/)
  if (m2) {
    const mon = MONTHS[m2[2].slice(0, 3).toUpperCase()]
    if (mon) return `${m2[3]}-${pad(mon)}-${pad(m2[1])}`
  }

  const d = new Date(s)
  return isNaN(d) ? null : keyFromDate(d)
}

// YYYY-MM-DD → "25 Aug 2025"
export function formatDateKey(key) {
  if (!key) return ''
  const d = new Date(key + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
