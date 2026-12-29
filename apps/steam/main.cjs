/** The desktop app: one window, the game in it, and its saves in a folder of their own that Steam can keep a copy of. */
const { app, BrowserWindow, ipcMain, Menu, net, protocol, session, shell } = require('electron')
const { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } = require('node:fs')
const { join, normalize, sep } = require('node:path')
const { pathToFileURL } = require('node:url')

const game = app.isPackaged ? join(__dirname, 'game') : join(__dirname, '..', '..', 'dist-desktop')
// STARMEND_HOME is for tests, which must never touch a real player's saves
if (process.env.STARMEND_HOME) app.setPath('userData', process.env.STARMEND_HOME)
const saves = () => join(app.getPath('userData'), 'saves'), SLOT = /^[a-z0-9._-]{1,40}$/
protocol.registerSchemesAsPrivileged([{ scheme: 'starmend', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }])
// the only thing that ever goes to the internet is the Hi Scores: no dictionaries, no browser parts
app.commandLine.appendSwitch('disable-component-update'); app.commandLine.appendSwitch('disable-background-networking')
if (!app.requestSingleInstanceLock()) app.quit()

let win = null
function open() {
  const at = join(app.getPath('userData'), 'window.json'); let was = {}
  try { was = JSON.parse(readFileSync(at, 'utf8')) } catch { /* the first time */ }
  win = new BrowserWindow({ width: was.width ?? 1360, height: was.height ?? 820, x: was.x, y: was.y, minWidth: 380, minHeight: 560, fullscreen: !!was.full, show: false, backgroundColor: '#0f0d0b', title: 'Starmend',
    webPreferences: { preload: join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false } })
  if (was.max) win.maximize()
  win.once('ready-to-show', () => win.show())
  win.on('close', () => { try { writeFileSync(at, JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized(), full: win.isFullScreen() })) } catch { /* only the size of a window */ } })
  win.on('closed', () => { win = null })
  // links open in the player's own browser, and the window never leaves the game
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) void shell.openExternal(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('starmend://game/')) e.preventDefault() })
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || (k.alt && k.key === 'Enter'))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault() } })
  void win.loadURL('starmend://game/index.html')
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } })
app.on('window-all-closed', () => app.quit())
const ours = (e) => e.senderFrame?.url.startsWith('starmend://game/')
app.whenReady().then(() => {
  session.defaultSession.setSpellCheckerEnabled(false); session.defaultSession.setSpellCheckerLanguages([])
  Menu.setApplicationMenu(null)
  mkdirSync(saves(), { recursive: true })
  protocol.handle('starmend', (r) => {
    const file = normalize(join(game, decodeURIComponent(new URL(r.url).pathname)))
    if (!file.startsWith(game + sep) || !existsSync(file)) return new Response('not here', { status: 404 })
    return net.fetch(pathToFileURL(file).toString())
  })
  ipcMain.on('saves', (e) => {
    const have = {}
    if (ours(e)) for (const f of readdirSync(saves())) if (f.endsWith('.sav')) try { have[f.slice(0, -4)] = readFileSync(join(saves(), f), 'utf8') } catch { /* the game falls back on an older one */ }
    e.returnValue = have
  })
  // written beside the old one and then swapped, so a power cut can never leave half a save
  // the game waits for the answer, so closing the window can never lose the last one
  ipcMain.on('keep', (e, slot, text) => {
    e.returnValue = false
    if (!ours(e) || typeof slot !== 'string' || !SLOT.test(slot)) return
    const at = join(saves(), `${slot}.sav`)
    try { if (text === null) rmSync(at, { force: true }); else { writeFileSync(`${at}.new`, String(text), { flush: true }); renameSync(`${at}.new`, at) } e.returnValue = true } catch { /* the game says so */ }
  })
  ipcMain.handle('full', (e, on) => { if (ours(e) && typeof on === 'boolean') win?.setFullScreen(on); return !!win?.isFullScreen() })
  open()
})
