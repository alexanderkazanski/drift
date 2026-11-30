import type { Soundscape } from './sounds'

// Rule-based sleep coaching. Deterministic, honest — advice keys off what
// actually happened: completion, time of night, streak, recent quality.

export type Coaching = {
  headline: string
  lines: string[]
}

export function coachSession(
  s: Soundscape,
  opts: {
    minutes: number
    targetMinutes: number
    completed: boolean
    startedHour: number // local hour the session began
    streak: number
    weeklyNights: number
    recentQuality: number | null // avg of last few sleep logs
  },
): Coaching {
  const { minutes, completed, startedHour, streak, weeklyNights, recentQuality } = opts
  const lines: string[] = []
  const late = startedHour >= 1 && startedHour < 5

  if (completed)
    lines.push('Full timer plus the fade — the sound got quieter as you went under, not off all at once.')
  else if (minutes < 10)
    lines.push(
      'Short listen — if sleep came fast that is the goal, but give it 20+ minutes to mask noise through your lightest sleep.',
    )
  else
    lines.push('Stopped early — still counts. A shorter timer tomorrow might match your real fall-asleep time better.')

  if (late)
    lines.push(
      'That was a very late start. Same soundscape at the same time each night works better than a perfect soundscape at random hours.',
    )

  if (recentQuality !== null) {
    if (recentQuality >= 4)
      lines.push('Your recent sleep ratings are strong — whatever you are doing, keep the routine identical.')
    else if (recentQuality <= 2.5)
      lines.push(
        'Recent ratings are low. Sound masks noise but cannot fix schedule — try anchoring wake time first, bedtime follows.',
      )
  }

  if (s.id === 'ocean' || s.id === 'wind')
    lines.push('Swell sounds pace your breathing without you trying — about ten seconds per wave is close to sleep breathing.')
  else if (s.id === 'brown')
    lines.push('Deep noise is the strongest masker you have — good pick for noisy rooms or thin walls.')
  else if (s.id === 'forest')
    lines.push('Natural scenes work best when volume is barely audible — you want to notice it only if you listen for it.')

  if (streak >= 3)
    lines.push(`${streak} nights in a row. The cue itself is becoming the trigger — that is the whole mechanism.`)
  else if (weeklyNights >= 3)
    lines.push('Several nights this week — the routine is forming.')

  if (lines.length === 0) lines.push('Logged. Same time tomorrow keeps the rhythm.')

  const headline = completed
    ? 'Sound faded, night logged'
    : minutes < 10
      ? 'Quick drift — logged'
      : 'Session ended — logged'

  return { headline, lines }
}
