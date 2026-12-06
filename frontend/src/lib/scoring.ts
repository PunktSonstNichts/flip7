import { DEFAULT_GAME_MODE, FLIP7_BONUS, type Game, type GameMode, type Round, type RoundEntry } from '../types'

export function gameModeOf(game?: Pick<Game, 'mode'> | null): GameMode {
  return game?.mode ?? DEFAULT_GAME_MODE
}

export type LegacyRoundEntryInput = Omit<RoundEntry, 'hasFactor' | 'score'> & {
  hasFactor?: boolean
  hasDouble?: boolean
  hasDivide?: boolean
  maluses?: number[]
  score?: number
}

export function emptyEntry(playerId: string): RoundEntry {
  return {
    playerId,
    busted: false,
    numberCards: [],
    bonuses: [],
    hasFactor: false,
    score: 0,
  }
}

export function normalizeEntry(
  entry: Omit<RoundEntry, 'score'> | RoundEntry | LegacyRoundEntryInput,
): RoundEntry {
  const legacy = entry as LegacyRoundEntryInput
  const rawBonuses =
    Array.isArray(legacy.bonuses) && legacy.bonuses.length > 0
      ? legacy.bonuses
      : Array.isArray(legacy.maluses)
        ? legacy.maluses
        : []

  return {
    playerId: legacy.playerId,
    busted: Boolean(legacy.busted),
    numberCards: [...new Set(legacy.numberCards ?? [])].sort((a, b) => a - b),
    bonuses: [...new Set(rawBonuses)].sort((a, b) => a - b),
    hasFactor: legacy.hasFactor ?? Boolean(legacy.hasDouble || legacy.hasDivide),
    score: typeof legacy.score === 'number' ? legacy.score : 0,
  }
}

export function hasFlip7(entry: Pick<RoundEntry, 'busted' | 'numberCards'>): boolean {
  return !entry.busted && new Set(entry.numberCards).size === 7
}

export function scoreEntry(
  entry: Omit<RoundEntry, 'score'> | RoundEntry | LegacyRoundEntryInput,
  mode: GameMode = DEFAULT_GAME_MODE,
): number {
  const normalized = normalizeEntry(entry)
  if (normalized.busted) return 0

  let total = normalized.numberCards.reduce((sum, value) => sum + value, 0)

  if (normalized.hasFactor) {
    total = mode === 'voll-fies' ? Math.floor(total / 2) : total * 2
  }

  const bonusSum = normalized.bonuses.reduce((sum, value) => sum + value, 0)
  total += mode === 'voll-fies' ? -bonusSum : bonusSum

  if (hasFlip7(normalized)) total += FLIP7_BONUS

  return mode === 'voll-fies' ? Math.max(0, total) : total
}

export function withScore(
  entry: Omit<RoundEntry, 'score'> | RoundEntry | LegacyRoundEntryInput,
  mode: GameMode = DEFAULT_GAME_MODE,
): RoundEntry {
  const normalized = normalizeEntry(entry)
  if (normalized.busted) {
    normalized.score = 0
    return normalized
  }
  normalized.score = scoreEntry(normalized, mode)
  return normalized
}

export function playerTotals(entriesByRound: RoundEntry[][]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const entries of entriesByRound) {
    for (const entry of entries) {
      totals[entry.playerId] = (totals[entry.playerId] ?? 0) + entry.score
    }
  }
  return totals
}

export function roundProjection(
  rounds: Round[],
  entries: RoundEntry[],
  editingRoundId?: string,
): { previous: Record<string, number>; projected: Record<string, number> } {
  const previous = playerTotals(
    rounds
      .filter((round) => round.id !== editingRoundId)
      .map((round) => round.entries),
  )
  const projected = { ...previous }
  for (const entry of entries) {
    projected[entry.playerId] = (projected[entry.playerId] ?? 0) + entry.score
  }
  return { previous, projected }
}

export function winnersFor(
  totals: Record<string, number>,
  targetScore: number,
): string[] {
  const reached = Object.entries(totals)
    .filter(([, score]) => score >= targetScore)
    .sort((a, b) => b[1] - a[1])
  if (reached.length === 0) return []
  const lead = reached[0][1]
  const tied = reached.filter(([, score]) => score === lead).map(([id]) => id)
  return tied.length === 1 ? tied : []
}
