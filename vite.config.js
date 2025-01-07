import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  let HOST_SERVER_URL = 'https://127.0.0.1:8000'
  if (env.CLIENT_DOCKERIZED === 'true') {
    HOST_SERVER_URL = 'https://server:8000'
    console.log(`Running in DOCKER, setting server url to "${HOST_SERVER_URL}"`)
  }

  return {
    plugins: [vue(), vueDevTools()],
    resolve: {
      alias: {
        '@': resolve(__dirname, './src')
      }
    },
    server: {
      host: '0.0.0.0',
      port: 8081,
      strictPort: true,
      cors: false,
      proxy: {
        '/api': {
          target: HOST_SERVER_URL,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    },
    warmup: {
      clientFiles: ['./src/components/*.vue']
    }
  }
})
