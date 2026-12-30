/** A copy of a hero online, under a code only the player has. The hero is locked with the code before leaving the device: the database can neither read it nor say whose it is. */
import { call, server } from './online'
export { newCode, readCode } from './code'
import { pack, unpack } from './save'
import type { Save } from './state'

/** the code, the copy this device last agreed with, the moment in the game it stood at, and the device that made it */
export interface Vault { code: string; ver: number; at: number; by: string }
export type Kept = { ok: true; ver: number } | { ok: false; why: 'newer' | 'gone' | 'full' | 'wait' | 'too big' | 'unreadable'; ver?: number }

const bytes = (s: string) => new TextEncoder().encode(s)
const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s) }
const un64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const through = async (u: Uint8Array, by: GenericTransformStream) => new Uint8Array(await new Response(new Blob([u as BlobPart]).stream().pipeThrough(by)).arrayBuffer())
const known = new Map<string, Promise<{ find: string; key: CryptoKey }>>()
/** where to look, and what opens it, both worked out slowly from the code so that guessing is hopeless */
const keys = (code: string) => {
  let k = known.get(code)
  if (!k) known.set(code, k = (async () => {
    const from = await crypto.subtle.importKey('raw', bytes(code), 'PBKDF2', false, ['deriveBits'])
    const out = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes('starmend hero'), iterations: 150_000 }, from, 512))
    return { find: Array.from(out.subarray(0, 32), (b) => b.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', out.subarray(32), 'AES-GCM', false, ['encrypt', 'decrypt']) }
  })())
  return k
}
/** `2` is squeezed small, `1` is not, for browsers that cannot */
export async function lock(code: string, s: Save): Promise<string> {
  const { key } = await keys(code), small = typeof CompressionStream === 'function', body = bytes(pack(s)), iv = crypto.getRandomValues(new Uint8Array(12))
  const shut = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, (small ? await through(body, new CompressionStream('gzip')) : body) as BufferSource)), all = new Uint8Array(12 + shut.length)
  all.set(iv); all.set(shut, 12)
  return (small ? '2' : '1') + b64(all)
}
export async function unlock(code: string, text: string): Promise<Save | null> {
  try {
    const { key } = await keys(code), all = un64(text.slice(1))
    let body: Uint8Array = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.subarray(0, 12) }, key, all.subarray(12)))
    if (text[0] === '2') body = await through(body, new DecompressionStream('gzip'))
    return unpack(new TextDecoder().decode(body))
  } catch { return null }
}

/** whether this copy of the game could keep one at all */
export const canKeep = () => !!server() && !!globalThis.crypto?.subtle
let has = false
/** whether the database has been given backups.sql yet */
export async function hasVault(): Promise<boolean> { if (!has) try { await call('read_backup', { find: '0'.repeat(64) }); has = true } catch (e) { if ((e as Error).message !== '404') throw e } return has }

export async function keep(v: Vault, s: Save, last = false): Promise<Kept> { const { find } = await keys(v.code); return call<Kept>('keep_backup', { find, seen: v.ver, sent: await lock(v.code, s) }, last) }
/** the copy under a code: nothing if there is none, `same` when it is the one already seen, `shut` if it is damaged or from a newer game */
export async function fetchCopy(code: string, seen = 0): Promise<{ ver: number; at: number; save?: Save; same?: true; shut?: true } | null> {
  const r = await call<{ ver: number; at: number; data?: string } | null>('read_backup', { find: (await keys(code)).find, seen })
  if (!r) return null
  if (!r.data) return { ver: r.ver, at: r.at, same: true }
  const save = await unlock(code, r.data)
  return save ? { ver: r.ver, at: r.at, save } : { ver: r.ver, at: r.at, shut: true }
}
export const dropCopy = async (code: string) => { await call('drop_backup', { find: (await keys(code)).find }) }
