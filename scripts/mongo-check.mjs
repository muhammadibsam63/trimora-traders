// Connectivity probe: prints status only, never the connection string.
import mongoose from 'mongoose'

const uri = process.env.MONGODB_URI
if (!uri) {
  console.log('FAILED no MONGODB_URI')
  process.exit(1)
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
  const ping = await mongoose.connection.db.admin().ping()
  console.log(`CONNECTED db=${mongoose.connection.name} host=${mongoose.connection.host} ping=${ping.ok}`)
  const collections = await mongoose.connection.db.listCollections().toArray()
  console.log('COLLECTIONS', collections.map((c) => c.name).join(', ') || '(empty)')
  await mongoose.disconnect()
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.log('FAILED', message.replace(/mongodb(\+srv)?:\/\/\S+/g, '<redacted-uri>'))
  process.exit(1)
}
