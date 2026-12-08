import { connectDatabase, createApp } from './app'

const requestedPort = Number(process.env.PORT)
const PORT = Number.isFinite(requestedPort) && requestedPort > 0 ? requestedPort : 4100

async function main() {
  const connection = await connectDatabase()
  console.log(`[server] connected to MongoDB database "${connection.connection.name}"`)

  const app = createApp()
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`[server] TRIMORA API listening on http://127.0.0.1:${PORT}`)
  })
}

main().catch((error) => {
  console.error('[server] failed to start:', error instanceof Error ? error.message : error)
  process.exit(1)
})
