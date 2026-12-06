import { describe, expect, it } from 'vitest'
import type { Round } from '../types'
import {
  emptyEntry,
  gameModeOf,
  hasFlip7,
  normalizeEntry,
  roundProjection,
  scoreEntry,
  winnersFor,
  withScore,
} from './scoring'

describe('scoreEntry', () => {
  it('scores 0 when busted, even with cards', () => {
    expect(
      scoreEntry({
        ...emptyEntry('p1'),
        busted: true,
        numberCards: [12, 11, 10],
        hasFactor: true,
        bonuses: [10],
      }),
    ).toBe(0)
  })

  it('sums number cards, then doubles, then adds bonuses', () => {
    expect(
      scoreEntry({
        ...emptyEntry('p1'),
        numberCards: [1, 2, 3],
        hasFactor: true,
        bonuses: [4, 10],
      }),
    ).toBe(26)
  })

  it('does not let x2 double bonuses or the Flip 7 bonus', () => {
    expect(
      scoreEntry({
        ...emptyEntry('p1'),
        numberCards: [0, 1, 2, 3, 4, 5, 6],
        hasFactor: true,
        bonuses: [10],
      }),
    ).toBe(21 * 2 + 10 + 15)
  })

  it('adds +15 only for exactly seven unique number cards', () => {
    expect(
      scoreEntry({
        ...emptyEntry('p1'),
        numberCards: [1, 2, 3, 4, 5, 6],
      }),
    ).toBe(21)
    expect(
      scoreEntry({
        ...emptyEntry('p1'),
        numberCards: [1, 2, 3, 4, 5, 6, 7],
      }),
    ).toBe(28 + 15)
  })

  it('deduplicates number cards before scoring', () => {
    expect(withScore({ ...emptyEntry('p1'), numberCards: [5, 5, 7] }).score).toBe(12)
  })
})

describe('scoreEntry in voll-fies mode', () => {
  it('supports number card 13', () => {
    expect(
      scoreEntry(
        {
          ...emptyEntry('p1'),
          numberCards: [10, 13],
        },
        'voll-fies',
      ),
    ).toBe(23)
  })

  it('divides only number cards by 2 rounded down, then subtracts bonuses', () => {
    expect(
      scoreEntry(
        {
          ...emptyEntry('p1'),
          numberCards: [13, 10], // 23 -> floor(23/2) = 11 -> 11 - 6 = 5
          hasFactor: true,
          bonuses: [2, 4],
        },
        'voll-fies',
      ),
    ).toBe(5)
  })

  it('does not divide the Flip 7 bonus by 2 and keeps +15', () => {
    expect(
      scoreEntry(
        {
          ...emptyEntry('p1'),
          numberCards: [1, 2, 3, 4, 5, 6, 13], // sum 34 -> floor(34/2) = 17 - 10 + 15 = 22
          hasFactor: true,
          bonuses: [10],
        },
        'voll-fies',
      ),
    ).toBe(22)
  })

  it('clamps negative round totals to 0', () => {
    expect(
      scoreEntry(
        {
          ...emptyEntry('p1'),
          numberCards: [3],
          hasFactor: true, // floor(3/2) = 1
          bonuses: [6, 8], // 1 - 14 -> 0
        },
        'voll-fies',
      ),
    ).toBe(0)
  })

  it('scores 0 when busted in voll-fies mode', () => {
    expect(
      scoreEntry(
        {
          ...emptyEntry('p1'),
          busted: true,
          numberCards: [13, 12],
          bonuses: [10],
          hasFactor: true,
        },
        'voll-fies',
      ),
    ).toBe(0)
  })

  it('deduplicates bonus cards and defaults missing game mode to regular', () => {
    expect(gameModeOf(undefined)).toBe('regular')
    expect(gameModeOf({ mode: undefined })).toBe('regular')
    expect(gameModeOf({ mode: 'voll-fies' })).toBe('voll-fies')
    expect(
      withScore(
        {
          ...emptyEntry('p1'),
          numberCards: [13],
          bonuses: [4, 4, 2],
        },
        'voll-fies',
      ).score,
    ).toBe(7)
  })
})

describe('legacy entry normalization', () => {
  it('migrates legacy maluses and hasDivide into bonuses and hasFactor', () => {
    const normalized = normalizeEntry({
      playerId: 'p1',
      busted: false,
      numberCards: [13, 10],
      bonuses: [],
      hasDouble: false,
      maluses: [4, 2],
      hasDivide: true,
      score: 5,
    })

    expect(normalized).toEqual({
      playerId: 'p1',
      busted: false,
      numberCards: [10, 13],
      bonuses: [2, 4],
      hasFactor: true,
      score: 5,
    })
    expect(scoreEntry(normalized, 'voll-fies')).toBe(5)
  })

  it('migrates legacy hasDouble into hasFactor', () => {
    const normalized = withScore({
      playerId: 'p1',
      busted: false,
      numberCards: [2, 3],
      bonuses: [4],
      hasDouble: true,
    })

    expect(normalized).toEqual({
      playerId: 'p1',
      busted: false,
      numberCards: [2, 3],
      bonuses: [4],
      hasFactor: true,
      score: 14,
    })
  })
})

describe('hasFlip7', () => {
  it('is true only for seven unique number cards that did not bust', () => {
    expect(hasFlip7({ ...emptyEntry('p1'), numberCards: [1, 2, 3, 4, 5, 6] })).toBe(false)
    expect(hasFlip7({ ...emptyEntry('p1'), numberCards: [1, 2, 3, 4, 5, 6, 7] })).toBe(true)
    expect(
      hasFlip7({ ...emptyEntry('p1'), busted: true, numberCards: [1, 2, 3, 4, 5, 6, 7] }),
    ).toBe(false)
  })
})

describe('roundProjection', () => {
  const rounds: Round[] = [
    {
      id: 'r1',
      number: 1,
      entries: [
        { ...emptyEntry('ada'), score: 12 },
        { ...emptyEntry('ben'), score: 20 },
      ],
    },
    {
      id: 'r2',
      number: 2,
      entries: [
        { ...emptyEntry('ada'), score: 8 },
        { ...emptyEntry('ben'), score: 4 },
      ],
    },
  ]

  it('adds a new draft round to all saved totals', () => {
    const result = roundProjection(rounds, [
      { ...emptyEntry('ada'), score: 10 },
      { ...emptyEntry('ben'), score: 2 },
    ])

    expect(result.previous).toEqual({ ada: 20, ben: 24 })
    expect(result.projected).toEqual({ ada: 30, ben: 26 })
  })

  it('excludes the saved round when previewing an edit', () => {
    const result = roundProjection(
      rounds,
      [
        { ...emptyEntry('ada'), score: 15 },
        { ...emptyEntry('ben'), score: 0 },
      ],
      'r2',
    )

    expect(result.previous).toEqual({ ada: 12, ben: 20 })
    expect(result.projected).toEqual({ ada: 27, ben: 20 })
  })
})

describe('winnersFor', () => {
  it('returns a single winner at or over the target', () => {
    expect(winnersFor({ a: 210, b: 180 }, 200)).toEqual(['a'])
  })

  it('returns no winner on a tie over the target', () => {
    expect(winnersFor({ a: 210, b: 210 }, 200)).toEqual([])
  })
})
