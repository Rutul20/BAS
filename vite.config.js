import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The live deploy stops here until the real phone number and email are in place
if (process.env.GITHUB_PAGES && readFileSync('src/data/contact.ts', 'utf8').includes('PLACEHOLDER')) {
  throw new Error('src/data/contact.ts still has placeholder contact details. Add the real phone number and email first.')
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || (process.env.GITHUB_PAGES ? '/BAS/' : '/'),
})
