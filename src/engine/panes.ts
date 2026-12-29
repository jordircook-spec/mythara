/** Stained Glass: the rules of the swapping game, kept apart from its picture so that they can be tested. */
export const SIZE = 7, KINDS = 6, SWAPS = 20
export type Grid = number[]
type Rnd = () => number
const at = (x: number, y: number) => y * SIZE + x
/** every pane that is part of a row of three or more */
export function lines(g: Grid): { cells: Set<number>; runs: number[] } {
  const cells = new Set<number>(), runs: number[] = []
  const scan = (cell: (i: number, j: number) => number) => {
    for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE;) {
      let n = 1
      const k = g[cell(i, j)]
      while (j + n < SIZE && g[cell(i, j + n)] === k) n++
      if (n >= 3 && k >= 0) { runs.push(n); for (let q = 0; q < n; q++) cells.add(cell(i, j + q)) }
      j += n
    }
  }
  scan((y, x) => at(x, y))
  scan((x, y) => at(x, y))
  return { cells, runs }
}
export const near = (a: number, b: number) => { const dx = Math.abs((a % SIZE) - (b % SIZE)), dy = Math.abs(Math.floor(a / SIZE) - Math.floor(b / SIZE)); return dx + dy === 1 }
export const swap = (g: Grid, a: number, b: number): Grid => { const n = [...g]; n[a] = g[b]; n[b] = g[a]; return n }
export function moves(g: Grid): [number, number][] {
  const l: [number, number][] = []
  for (let i = 0; i < g.length; i++) for (const j of [i + 1, i + SIZE]) if (j < g.length && near(i, j) && lines(swap(g, i, j)).cells.size) l.push([i, j])
  return l
}
/** a window with no rows made yet, and at least one that can be */
export function fresh(r: Rnd = Math.random): Grid {
  for (;;) {
    const g: Grid = []
    for (let i = 0; i < SIZE * SIZE; i++) {
      let k: number
      do k = Math.floor(r() * KINDS)
      while ((i % SIZE > 1 && g[i - 1] === k && g[i - 2] === k) || (i >= SIZE * 2 && g[i - SIZE] === k && g[i - SIZE * 2] === k))
      g.push(k)
    }
    if (moves(g).length) return g
  }
}
/** what a set of rows is worth; each fall after the first is worth more */
export const worth = (runs: number[], fall: number) => runs.reduce((t, n) => t + (n === 3 ? 30 : n === 4 ? 70 : 140), 0) * (1 + fall * 0.5)
/** takes the rows out, lets the rest drop, and fills in from the top; `drop` says how far each pane fell */
export function settle(g: Grid, gone: Set<number>, r: Rnd = Math.random): { g: Grid; drop: number[] } {
  const n: Grid = new Array(g.length).fill(0), drop: number[] = new Array(g.length).fill(0)
  for (let x = 0; x < SIZE; x++) {
    let y = SIZE - 1
    for (let q = SIZE - 1; q >= 0; q--) if (!gone.has(at(x, q))) { n[at(x, y)] = g[at(x, q)]; drop[at(x, y)] = y - q; y-- }
    const fell = y + 1
    for (; y >= 0; y--) { n[at(x, y)] = Math.floor(r() * KINDS); drop[at(x, y)] = fell }
  }
  return { g: n, drop }
}
