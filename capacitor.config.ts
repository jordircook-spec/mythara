import type { CapacitorConfig } from '@capacitor/cli'

/** the iPhone app: npm run ios */
const config: CapacitorConfig = {
  appId: 'com.starmendgame.app',
  appName: 'Starmend',
  // TRY=1 is the copy the build machine plays with: see src/shell/try.ts
  webDir: process.env.TRY ? 'dist-try' : 'dist-phone',
  backgroundColor: '#0f0d0b',
  plugins: { SystemBars: { style: 'DARK' } },
  ios: { path: 'apps/ios', contentInset: 'never' },
}
export default config
