import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI || ''
const options = {}

let client: MongoClient
let clientPromise: Promise<MongoClient> | null = null

function getClient() {
  if (clientPromise) return clientPromise

  if (!uri && process.env.NODE_ENV === 'development') {
    client = new MongoClient('mongodb://localhost:27017/g-instant')
    clientPromise = client.connect()
  } else if (!uri) {
    throw new Error('Please define MONGODB_URI environment variable')
  } else {
    client = new MongoClient(uri, options)
    clientPromise = client.connect()
  }

  return clientPromise!
}

export async function connectToDatabase() {
  const c = await getClient()
  const db = c.db('g-instant')
  return { client: c, db }
}
