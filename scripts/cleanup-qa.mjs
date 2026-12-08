import mongoose from 'mongoose'

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB || 'trimora'
if (!uri) {
  console.error('MONGODB_URI missing')
  process.exit(1)
}

await mongoose.connect(uri, { dbName })
const db = mongoose.connection.db
const orders = await db.collection('orders').find({
  $or: [
    { email: 'qa-check@trimora.test' },
    { email: 'x@x.com', name: 'x', created_at: { $gte: new Date(Date.now() - 3600000) } },
  ],
}).toArray()
const orderIds = orders.map((o) => String(o._id))

// Stock is normalised to the known starting value for the QA product rather
// than incremented, because earlier cleanup passes may already have restored
// it. Only touched when QA orders actually exist.
if (orders.length) await db.collection('products').updateOne({ slug: 'pour-over-carafe' }, { $set: { stock: 24 } })

if (orderIds.length) {
  await db.collection('orderitems').deleteMany({ order_id: { $in: orderIds } })
  await db.collection('trackingevents').deleteMany({ order_id: { $in: orderIds } })
  await db.collection('paymentevents').deleteMany({ order_id: { $in: orderIds } }).catch(() => null)
  await db.collection('orders').deleteMany({ _id: { $in: orders.map((o) => o._id) } })
  await db.collection('notifications').deleteMany({ order_id: { $in: orderIds } })
  await db.collection('activities').deleteMany({ target: { $in: orders.map((o) => o.reference) } })
}
console.log(`Removed ${orders.length} QA orders and restored stock.`)
await mongoose.disconnect()
