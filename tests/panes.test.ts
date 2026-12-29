import { describe, expect, it } from 'vitest'
import { fresh, KINDS, lines, moves, near, settle, SIZE, swap, worth } from '../src/engine/panes'

const dice = (seed: number) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
describe('Stained Glass', () => {
  it('always starts with no rows made and at least one that can be', () => { for (let i = 1; i < 60; i++) { const g = fresh(dice(i)); expect(g).toHaveLength(SIZE * SIZE); expect(lines(g).cells.size).toBe(0); expect(moves(g).length).toBeGreaterThan(0) } })
  it('only calls panes neighbours when they touch, not across the edge of the window', () => { expect(near(0, 1)).toBe(true); expect(near(0, SIZE)).toBe(true); expect(near(SIZE - 1, SIZE)).toBe(false); expect(near(0, SIZE + 1)).toBe(false) })
  it('makes a row with every swap it offers', () => { const g = fresh(dice(9)); for (const [a, b] of moves(g)) expect(lines(swap(g, a, b)).cells.size).toBeGreaterThanOrEqual(3) })
  it('fills every gap from above and keeps the rest in order', () => {
    const g = fresh(dice(4)), [a, b] = moves(g)[0], was = swap(g, a, b), gone = lines(was).cells, { g: now, drop } = settle(was, gone, dice(5))
    expect(now.every((k) => k >= 0 && k < KINDS)).toBe(true); expect(drop.every((d) => d >= 0 && d <= SIZE)).toBe(true)
    for (let x = 0; x < SIZE; x++) { const left = [...Array(SIZE).keys()].map((y) => y * SIZE + x).filter((i) => !gone.has(i)).map((i) => was[i]), col = [...Array(SIZE).keys()].map((y) => now[y * SIZE + x]); expect(col.slice(SIZE - left.length)).toEqual(left) }
  })
  it('pays more for longer rows and for later falls', () => { expect(worth([4], 0)).toBeGreaterThan(worth([3], 0)); expect(worth([5], 0)).toBeGreaterThan(worth([4], 0)); expect(worth([3], 2)).toBeGreaterThan(worth([3], 0)) })
})
