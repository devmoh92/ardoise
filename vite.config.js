import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function jsonStoragePlugin() {
  const dataDir = path.resolve('data')

  const getFile = (collection) => {
    const safe = String(collection || 'default').replace(/[^a-zA-Z0-9_-]/g, '')
    return path.join(dataDir, `${safe || 'default'}.json`)
  }

  const readCollection = (collection) => {
    const file = getFile(collection)
    if (!fs.existsSync(file)) return []
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch {
      return []
    }
  }

  const writeCollection = (collection, items) => {
    fs.mkdirSync(dataDir, { recursive: true })
    fs.writeFileSync(getFile(collection), JSON.stringify(items, null, 2), 'utf8')
  }

  return {
    name: 'json-storage',
    configureServer(server) {
      server.middlewares.use('/actions', (req, res, next) => {
        if (req.method !== 'POST') return next()
        let body = ''
        req.on('data', (chunk) => { body += chunk })
        req.on('end', () => {
          res.setHeader('Content-Type', 'application/json')
          try {
            const { action, args = {} } = JSON.parse(body || '{}')
            const collection = args.collection || 'default'

            if (action === 'records.list') {
              res.end(JSON.stringify({ data: { records: readCollection(collection) } }))
              return
            }

            if (action === 'records.create') {
              const items = readCollection(collection)
              const record = {
                id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                value: args.value,
                createdAt: new Date().toISOString(),
              }
              writeCollection(collection, [record, ...items])
              res.end(JSON.stringify({ data: record }))
              return
            }

            res.statusCode = 400
            res.end(JSON.stringify({ error: 'Action non supportée' }))
          } catch (err) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: err.message || 'Erreur serveur' }))
          }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), jsonStoragePlugin()],
})
