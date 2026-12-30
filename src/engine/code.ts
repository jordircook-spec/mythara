/** The private code that brings a hero back. */
// easy to say, write down and read back: one word, then letters and numbers that cannot be mistaken for each other
const WORDS = 'ACORN ANCHOR APPLE ARROW BADGER BARLEY BEACON BEETLE BELL BRAMBLE BREAD BRIDGE BUTTON CANDLE CARROT CASTLE CHERRY CLOVER COBBLE COMET COPPER DRAGON EMBER FALCON FEATHER FERN FIDDLE FOREST GARDEN GINGER GOBLIN HAMMER HARBOUR HAZEL HEDGE HONEY ISLAND JUNIPER KETTLE LADDER LANTERN LEMON LILY MAGPIE MAPLE MARBLE MEADOW MITTEN MOSS OTTER PEBBLE PEPPER PICKLE PUMPKIN QUILL RABBIT RIVER SADDLE TEAPOT THIMBLE THISTLE TURNIP WALNUT WILLOW'.split(' ')
const LETTERS = 'ACDEFGHJKMNPQRTUVWXY34679'
export function newCode(): string {
  const pick = (n: number) => { for (;;) { const x = crypto.getRandomValues(new Uint8Array(1))[0]; if (x < 256 - (256 % n)) return x % n } }
  const four = () => Array.from({ length: 4 }, () => LETTERS[pick(LETTERS.length)]).join('')
  return `${WORDS[pick(WORDS.length)]} ${four()} ${four()} ${four()}`
}
/** however it was typed, the code as it was given, or nothing if it cannot be one */
export function readCode(text: string): string | null {
  const t = text.toUpperCase().replace(/[^A-Z0-9]/g, ''), word = WORDS.find((w) => t.startsWith(w) && t.length === w.length + 12)
  if (!word) return null
  // the ones left out, for the ones they are mistaken for
  const rest = [...t.slice(word.length)].map((c) => ({ '0': 'D', O: 'D', '1': 'J', I: 'J', L: 'J', B: '3', '8': '3', S: '9', '5': '9', Z: '7', '2': '7' })[c] ?? c).join('')
  return [...rest].every((c) => LETTERS.includes(c)) ? `${word} ${rest.slice(0, 4)} ${rest.slice(4, 8)} ${rest.slice(8)}` : null
}
