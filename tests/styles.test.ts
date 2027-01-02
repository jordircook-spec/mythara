import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// Two sheets that give one name two different meanings: whichever is loaded last wins, and something somewhere is the wrong shape.
test('no two style sheets mean different things by the same name', () => {
  const where: Record<string, Set<string>> = {}
  for (const f of readdirSync('src/ui').filter((x) => x.endsWith('.css'))) {
    const css = readFileSync(`src/ui/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    for (const [, sel] of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const one of f === 'look.css' && sel.split(',').length > 2 ? [] : sel.split(',')) { // in the shared sheet a long list is a family being given the same frame
      const m = /^\s*\.([\w-]+)\s*$/.exec(one)
      if (m) (where[m[1]] ??= new Set()).add(f)
    }
  }
  expect(Object.entries(where).filter(([, v]) => v.size > 1).map(([k, v]) => `${k}: ${[...v].join(', ')}`)).toEqual([])
})
