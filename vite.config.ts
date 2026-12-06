import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import { viteSingleFile } from 'vite-plugin-singlefile'
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'

function getRepoPrefix(fallbackName: string): string {
  if (process.env.GITHUB_REPOSITORY) {
    return process.env.GITHUB_REPOSITORY.replace(/[^a-zA-Z0-9-_]/g, '-')
  }
  try {
    const remoteUrl = execSync('git config --get remote.origin.url', { encoding: 'utf-8' }).trim()
    const match = remoteUrl.match(/github\.com[:/]([^/]+)\/([^/.]+)(?:\.git)?$/)
    if (match) {
      return `${match[1]}-${match[2]}`
    }
  } catch {
    // fallback if git CLI is unavailable
  }
  return fallbackName.replace(/[^a-zA-Z0-9-_]/g, '-')
}

const pkgPath = path.resolve(__dirname, 'package.json')
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'))
const repoPrefix = getRepoPrefix(pkg.name)
const appVersion = process.env.APP_VERSION || pkg.version

const faviconPath = path.resolve(__dirname, 'public/favicon.svg')
const faviconSvg = fs.existsSync(faviconPath) ? fs.readFileSync(faviconPath, 'utf-8') : ''
const faviconBase64 = Buffer.from(faviconSvg).toString('base64')

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
    __REPO_PREFIX__: JSON.stringify(repoPrefix),
    __FAVICON_BASE64__: JSON.stringify(faviconBase64),
  },

  plugins: [
    react(),
    tailwindcss(),
    nodePolyfills({
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
    }),
    viteSingleFile({ removeViteModuleLoader: true }),
  ],
  build: {
    // Everything must live inside the single HTML file: the inlined fonts are
    // larger than Vite's 4 KB default, so keep a limit above any asset we ship.
    assetsInlineLimit: 500_000,
  },
})


