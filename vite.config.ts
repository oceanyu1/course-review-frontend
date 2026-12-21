import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Variables with these prefixes are public: they end up in the site's code.
  // Never shorten this to TURNSTILE_, which would include the secret key.
  envPrefix: ['VITE_', 'TURNSTILE_SITE_KEY'],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})