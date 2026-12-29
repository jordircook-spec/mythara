/** Fills in the App Store page from apps/page.json, apps/store.json and promo/app-store: words, pictures, prices, purchases, age answers, the newest build
 *  and the tester list. Run it as often as you like: it changes only what is different, and never presses Submit.
 *  At GitHub: Actions, iPhone app, Run workflow, "fill in the store page".  Here: node apps/page.mjs look   (says what it would put, and needs no key)
 */
import { createHash, createPrivateKey, sign } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
const at = new URL('../', import.meta.url), read = (f) => JSON.parse(readFileSync(new URL(f, at), 'utf8')), store = read('apps/store.json'), page = read('apps/page.json')
const pictures = (d) => readdirSync(new URL(`promo/app-store/${d}/`, at)).filter((f) => f.endsWith('.jpg')).sort().map((f) => [f, readFileSync(new URL(`promo/app-store/${d}/${f}`, at))])
const words = { description: page.description.join('\n\n'), keywords: page.keywords, promotionalText: page.promo, supportUrl: store.links.help, marketingUrl: store.links.play }
const SHOTS = { APP_IPHONE_67: pictures('iphone'), APP_IPAD_PRO_3GEN_129: pictures('ipad') }, GAMES = { 'Role-Playing': 'GAMES_ROLE_PLAYING', Simulation: 'GAMES_SIMULATION' }

// Apple's own limits
const long = [['name', page.name, 30], ['subtitle', page.subtitle, 30], ['promo', page.promo, 170], ['keywords', page.keywords, 100], ['description', words.description, 4000], ['review', page.review, 4000], ...page.purchases.flatMap((p) => [[p.name, p.name, 30], [`about ${p.name}`, p.about, 45]])].filter(([, t, n]) => [...t].length > n)
if (long.length) { for (const [k, t, n] of long) console.log(`✗ ${k} is ${[...t].length} letters long, and Apple takes ${n}`); process.exit(1) }
if (process.argv[2] === 'look') {
  console.log(`${page.name}\n${page.subtitle}\n\n${page.promo}\n\n${words.description}\n\nkeywords: ${page.keywords}\nhelp: ${words.supportUrl}\nprivacy: ${store.links.privacy}\npictures: ${Object.entries(SHOTS).map(([k, l]) => `${l.length} ${k}`).join(', ')}`)
  for (const p of page.purchases) console.log(`${p.name}, £${p.price}, ${p.type}: ${p.about}`)
  console.log(page.age); process.exit()
}

const { KEY, KEY_ID, ISSUER, APPLE = 'https://api.appstoreconnect.apple.com' } = process.env, b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url')
let token = '', made = 0
function pass() {
  const now = Math.floor(Date.now() / 1000); if (now - made < 600) return token
  const t = `${b64({ alg: 'ES256', kid: KEY_ID.trim(), typ: 'JWT' })}.${b64({ iss: ISSUER.trim(), iat: now - 10, exp: now + 1000, aud: 'appstoreconnect-v1' })}`
  made = now; return token = `${t}.${sign('sha256', Buffer.from(t), { key: createPrivateKey(KEY), dsaEncoding: 'ieee-p1363' }).toString('base64url')}`
}
// this repository is public, and so is everything printed here: no addresses
const plain = (t) => String(t).replace(/[^\s"'<>]+@[^\s"'<>]+/g, '(an address)')
async function ask(how, path, data, more) {
  for (let go = 1; ; go++) {
    const r = await fetch(APPLE + path, { method: how, headers: { authorization: `Bearer ${pass()}`, ...(data && { 'content-type': 'application/json' }) }, body: data && JSON.stringify({ data, ...more }) })
    if ((r.status === 429 || r.status >= 500) && go < 5) { await new Promise((ok) => setTimeout(ok, go * (process.env.APPLE ? 1 : 4000))); continue }
    const t = await r.text(), j = t ? JSON.parse(t) : {}
    if (r.ok) return j
    throw Object.assign(new Error(plain((j.errors ?? [{ title: `Apple answered ${r.status}` }]).map((e) => e.detail ?? e.title).join(' '))), { status: r.status })
  }
}
const get = async (path) => (await ask('GET', path)).data, maybe = (path) => get(path).catch((e) => { if (e.status === 404) return null; throw e })
const link = (type, id) => ({ data: { type, id } }), all = (type, ids) => ({ data: ids.map((id) => ({ type, id })) })
const post = async (type, attributes, relationships, more, v = 'v1') => (await ask('POST', `/${v}/${type}`, { type, ...(attributes && { attributes }), relationships }, more)).data
/** changes only what is different, and says whether anything was */
async function put(what, want) {
  const now = what.attributes ?? {}, d = Object.fromEntries(Object.entries(want).filter(([k, v]) => v != null && now[k] !== v))
  if (!Object.keys(d).length) return 'already so'
  await ask('PATCH', `/v1/${what.type}/${what.id}`, { type: what.type, id: what.id, attributes: d }); return 'done'
}
let failed = 0
const step = async (what, go) => { try { console.log(`✓ ${what}: ${await go()}`) } catch (e) { failed++; console.log(`✗ ${what}: ${plain(e.message)}`) } }
async function upload(type, holder, [fileName, bytes]) {
  const { id, attributes } = await post(type, { fileName, fileSize: bytes.length }, holder)
  for (const o of attributes.uploadOperations) {
    const r = await fetch(o.url, { method: o.method, headers: Object.fromEntries(o.requestHeaders.map((h) => [h.name, h.value])), body: bytes.subarray(o.offset, o.offset + o.length) })
    if (!r.ok) throw new Error(`${fileName} would not go up (${r.status})`)
  }
  await ask('PATCH', `/v1/${type}/${id}`, { type, id, attributes: { uploaded: true, sourceFileChecksum: md5(bytes) } })
}
const md5 = (b) => createHash('md5').update(b).digest('hex'), OPEN = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY', 'READY_FOR_REVIEW']

const app = (await get(`/v1/apps?filter[bundleId]=${store.bundle}`).catch((e) => { console.log(e.status === 401 || /OSSL/.test(e.code) ? '✗ Apple did not accept the key. Look at the three secrets again: the key, its Key ID and the Issuer ID' : `✗ ${e.message}`); process.exit(1) }))[0]
if (!app) {
  // Apple offers only names that it knows on its New App page
  if (!(await get(`/v1/bundleIds?filter[identifier]=${store.bundle}`)).some((x) => x.attributes.identifier === store.bundle)) await ask('POST', '/v1/bundleIds', { type: 'bundleIds', attributes: { identifier: store.bundle, name: store.name, platform: 'IOS' } })
  console.log(`✓ Apple knows ${store.bundle} now.\n\nNext, only you can do this. At appstoreconnect.apple.com: Apps, +, New App\n  Platform: iOS\n  Name: ${page.name}\n  Primary language: English (U.K.)\n  Bundle ID: ${store.name}, ${store.bundle}\n  SKU: starmend\n  User access: Full Access\nThen run this again.`); process.exit()
}
const locale = app.attributes.primaryLocale, GB = 'GBR', places = (await get('/v1/territories?limit=200')).map((t) => t.id)

const info = (await get(`/v1/apps/${app.id}/appInfos`)).find((i) => OPEN.includes(i.attributes.state))
if (info) {
  await step('name, subtitle and privacy link', async () => {
    const want = { name: page.name, subtitle: page.subtitle, privacyPolicyUrl: store.links.privacy }, now = (await get(`/v1/appInfos/${info.id}/appInfoLocalizations`)).find((l) => l.attributes.locale === locale)
    return now ? put(now, want) : post('appInfoLocalizations', { locale, ...want }, { appInfo: link('appInfos', info.id) }).then(() => 'done')
  })
  await step(`category, ${page.category.join(' and ')}`, async () => {
    const [one, two] = page.category.map((c) => GAMES[c.replace('Games: ', '')])
    await ask('PATCH', `/v1/appInfos/${info.id}`, { type: 'appInfos', id: info.id, relationships: { primaryCategory: link('appCategories', 'GAMES'), primarySubcategoryOne: link('appCategories', one), primarySubcategoryTwo: link('appCategories', two) } }); return 'done'
  })
  await step('age questions', async () => {
    const it = await get(`/v1/appInfos/${info.id}/ageRatingDeclaration`), say = Object.fromEntries(Object.values(page.age).flatMap(Object.entries))
    // Apple has two sets of words for how often, and takes one of them
    const old = { INFREQUENT: 'INFREQUENT_OR_MILD', FREQUENT: 'FREQUENT_OR_INTENSE' }
    return put(it, say).catch(() => put(it, Object.fromEntries(Object.entries(say).map(([k, v]) => [k, old[v] ?? v]))))
  })
}
await step('says that everything in it is our own', () => put(app, { contentRightsDeclaration: 'DOES_NOT_USE_THIRD_PARTY_CONTENT' }))

let version = (await get(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=20`)).find((v) => OPEN.includes(v.attributes.appVersionState))
await step(`version ${store.version}, which waits for you to press Release`, async () => {
  const want = { versionString: store.version, releaseType: 'MANUAL' }
  if (version) return put(version, want)
  version = await post('appStoreVersions', { platform: 'IOS', ...want }, { app: link('apps', app.id) }); return 'done'
})
if (version) {
  let text
  await step('the words', async () => {
    text = (await get(`/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations`)).find((l) => l.attributes.locale === locale)
    if (text) return put(text, words)
    text = await post('appStoreVersionLocalizations', { locale, ...words }, { appStoreVersion: link('appStoreVersions', version.id) }); return 'done'
  })
  if (text) for (const [size, list] of Object.entries(SHOTS)) await step(`${list.length} pictures, ${size.includes('IPAD') ? 'iPad' : 'iPhone'}`, async () => {
    const set = (await get(`/v1/appStoreVersionLocalizations/${text.id}/appScreenshotSets`)).find((s) => s.attributes.screenshotDisplayType === size) ?? await post('appScreenshotSets', { screenshotDisplayType: size }, { appStoreVersionLocalization: link('appStoreVersionLocalizations', text.id) })
    const there = await get(`/v1/appScreenshotSets/${set.id}/appScreenshots`)
    if (there.map((s) => s.attributes.sourceFileChecksum).join() === list.map(([, b]) => md5(b)).join()) return 'already so'
    for (const s of there) await ask('DELETE', `/v1/appScreenshots/${s.id}`)
    for (const p of list) await upload('appScreenshots', { appScreenshotSet: link('appScreenshotSets', set.id) }, p)
    return 'done'
  })
  await step('a note for the person who checks it', async () => {
    const want = { notes: page.review, demoAccountRequired: false }, now = await maybe(`/v1/appStoreVersions/${version.id}/appStoreReviewDetail`)
    return now ? put(now, want) : post('appStoreReviewDetails', want, { appStoreVersion: link('appStoreVersions', version.id) }).then(() => 'done')
  })
  await step('the newest build', async () => {
    const [build] = await get(`/v1/builds?filter[app]=${app.id}&filter[preReleaseVersion.version]=${store.version}&filter[processingState]=VALID&filter[expired]=false&sort=-uploadedDate&limit=1`)
    if (!build) return 'none has arrived yet. Send one, wait for it, and run this again'
    await ask('PATCH', `/v1/appStoreVersions/${version.id}/relationships/build`, { type: 'builds', id: build.id }); return `number ${build.attributes.version}`
  })
}

/** the price Apple has in pounds that is this one */
async function price(points, want) { const p = (await get(points)).find((x) => Number(x.attributes.customerPrice) === want); if (!p) throw new Error(`Apple has no price of £${want}`); return p.id }
await step('free to download', async () => {
  if (await maybe(`/v1/apps/${app.id}/appPriceSchedule`)) return 'it has a price already, which is left alone'
  const point = await price(`/v1/apps/${app.id}/appPricePoints?filter[territory]=${GB}&limit=200`, 0), id = '${free}'
  await post('appPriceSchedules', null, { app: link('apps', app.id), baseTerritory: link('territories', GB), manualPrices: all('appPrices', [id]) }, { included: [{ type: 'appPrices', id, attributes: { startDate: null }, relationships: { appPricePoint: link('appPricePoints', point) } }] })
  return 'done'
})
await step('sold everywhere', async () => {
  if (await maybe(`/v1/apps/${app.id}/appAvailabilityV2`)) return 'the countries are chosen already, and left alone'
  await post('appAvailabilities', { availableInNewTerritories: true }, { app: link('apps', app.id), territoryAvailabilities: all('territoryAvailabilities', places.map((p) => `\${${p}}`)) },
    { included: places.map((p) => ({ type: 'territoryAvailabilities', id: `\${${p}}`, attributes: { available: true }, relationships: { territory: link('territories', p) } })) }, 'v2')
  return `${places.length} countries`
})

const sold = await get(`/v1/apps/${app.id}/inAppPurchasesV2?limit=50`)
for (const p of page.purchases) {
  let it = sold.find((x) => x.attributes.productId === p.id); const name = `${p.name}, £${p.price}`
  await step(name, async () => {
    if (it) return 'already there'
    it = await post('inAppPurchases', { name: p.name, productId: p.id, inAppPurchaseType: p.type === 'Consumable' ? 'CONSUMABLE' : 'NON_CONSUMABLE', reviewNote: 'More, then The Lamp.' }, { app: link('apps', app.id) }, undefined, 'v2'); return 'done'
  })
  if (!it) continue
  await step(`${p.name}: its words`, async () => {
    const now = (await get(`/v2/inAppPurchases/${it.id}/inAppPurchaseLocalizations`)).find((l) => l.attributes.locale === locale)
    return now ? put(now, { name: p.name, description: p.about }) : post('inAppPurchaseLocalizations', { locale, name: p.name, description: p.about }, { inAppPurchaseV2: link('inAppPurchases', it.id) }).then(() => 'done')
  })
  await step(`${p.name}: its price`, async () => {
    if (await maybe(`/v2/inAppPurchases/${it.id}/iapPriceSchedule`)) return 'it has one already, which is left alone'
    const point = await price(`/v2/inAppPurchases/${it.id}/pricePoints?filter[territory]=${GB}&limit=8000`, p.price), id = '${price}'
    await post('inAppPurchasePriceSchedules', null, { inAppPurchase: link('inAppPurchases', it.id), baseTerritory: link('territories', GB), manualPrices: all('inAppPurchasePrices', [id]) },
      { included: [{ type: 'inAppPurchasePrices', id, attributes: { startDate: null }, relationships: { inAppPurchaseV2: link('inAppPurchases', it.id), inAppPurchasePricePoint: link('inAppPurchasePricePoints', point) } }] }); return 'done'
  })
  await step(`${p.name}: where it is sold`, async () => {
    if (await maybe(`/v2/inAppPurchases/${it.id}/inAppPurchaseAvailability`)) return 'chosen already, and left alone'
    await post('inAppPurchaseAvailabilities', { availableInNewTerritories: true }, { inAppPurchase: link('inAppPurchases', it.id), availableTerritories: all('territories', places) }); return 'everywhere'
  })
  await step(`${p.name}: a picture of it for the checker`, async () => {
    if (await maybe(`/v2/inAppPurchases/${it.id}/appStoreReviewScreenshot`)) return 'already there'
    await upload('inAppPurchaseAppStoreReviewScreenshots', { inAppPurchaseV2: link('inAppPurchases', it.id) }, pictures('lamp')[0]); return 'done'
  })
}

await step('you, as the first tester', async () => {
  const group = (await get(`/v1/apps/${app.id}/betaGroups?limit=50`)).find((g) => g.attributes.isInternalGroup) ?? await post('betaGroups', { name: 'First players', isInternalGroup: true, hasAccessToAllBuilds: true }, { app: link('apps', app.id) })
  if ((await get(`/v1/betaTesters?filter[betaGroups]=${group.id}&limit=1`)).length) return 'already there'
  const [you] = await get('/v1/users?filter[roles]=ACCOUNT_HOLDER&limit=1'); if (!you) return 'add yourself in App Store Connect, under TestFlight'
  await post('betaTesters', { email: you.attributes.username, firstName: you.attributes.firstName, lastName: you.attributes.lastName }, { betaGroups: all('betaGroups', [group.id]) }); return 'done. Apple writes to you when a build is ready'
})

console.log(`\nOnly you can do these, at appstoreconnect.apple.com:
  App Privacy: the answers are in apps/page.json, under "privacy"
  On the version's page: Copyright (the year and your name), your own contact details for the checker, and the three purchases, ticked
  Business: the Paid Apps agreement, bank and tax, and the European "trader" question
  Then: Add for Review, Submit`)
if (failed) { console.log(`\n${failed} of these did not work. Nothing is broken: it is safe to run this again.`); process.exit(1) }
