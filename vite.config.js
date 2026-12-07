import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import netlifyFunctionsDev from './scripts/vite-functions.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), netlifyFunctionsDev()],
  build: {
    rolldownOptions: {
      output: {
        // Long-cached vendor chunk: changes only when dependencies change.
        advancedChunks: { groups: [{ name: 'vendor', test: /node_modules[\\/](react|react-dom|react-router|scheduler)/ }] },
      },
    },
  },
})
