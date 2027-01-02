import { render } from 'preact'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/cinzel/latin-700.css'
import '@fontsource/cinzel-decorative/latin-700.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-ext-400.css'
import '@fontsource/alegreya-sans/latin-500.css'
import '@fontsource/alegreya-sans/latin-ext-500.css'
import '@fontsource/alegreya-sans/latin-700.css'
import '@fontsource/alegreya-sans/latin-ext-700.css'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya/latin-ext-700.css'
import './ui/look.css'
import './ui/style.css'
import './ui/places.css'
import './ui/builds.css'
import './ui/together.css'
import './ui/callers.css'
import './ui/raids.css'
import './ui/remember.css'
import './ui/fight.css'
import { App } from './ui/app'
import { hold } from './ui/homescreen'
import { keep } from './ui/offline'
import { app, boot, start } from './ui/store'

const go = () => { start(); void boot() }
const none = () => { /* the game itself still opens */ }
if (__PHONE__) void import('./shell/phone').then((m) => m.ready()).catch(none).then(go)
else if (__DESK__) void import('./shell/desktop').then((m) => m.ready()).catch(none).then(go)
else go()
const root = document.getElementById('app')!
const wait = setInterval(() => { if (!app.ready) return; clearInterval(wait); root.textContent = ''; render(<App />, root); hold() }, 16)
keep()
