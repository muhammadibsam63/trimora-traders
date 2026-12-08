// Build used by Vercel: static SPA only. The Cloudflare worker output is not
// part of this deployment, so the cloudflare() plugin is intentionally left out.
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { 'lucide-react': '/src/app/components/fontawesome-icons.tsx' } },
  build: { outDir: 'dist/client', emptyOutDir: true },
})
