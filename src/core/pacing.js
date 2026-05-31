export const PRESETS = { slow: 200, normal: 300, fast: 450 }

export function baseDelay(wpm) {
  return 60000 / wpm
}

export function delayFor(token, wpm) {
  let delay = baseDelay(wpm)
  if (/[.!?]$/.test(token)) {
    delay *= 2
  } else if (/[,;:]$/.test(token)) {
    delay *= 1.5
  }
  if (token.length > 8) {
    delay *= 1.2
  }
  return delay
}
