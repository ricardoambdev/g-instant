import { connectToDatabase } from '../mongodb'
import { ObjectId } from 'mongodb'

export interface School {
  _id?: ObjectId
  name: string
  logoUrl: string
  primaryColor: string
  series: string[]
  createdAt: Date
  updatedAt: Date
}

export async function getSchool() {
  const { db } = await connectToDatabase()
  const schools = db.collection<School>('schools')
  return schools.findOne()
}

export async function upsertSchool(data: Partial<School>) {
  const { db } = await connectToDatabase()
  const schools = db.collection<School>('schools')
  const existing = await schools.findOne()
  if (existing) {
    return schools.updateOne({ _id: existing._id }, { $set: { ...data, updatedAt: new Date() } })
  }
  return schools.insertOne({ ...data, createdAt: new Date(), updatedAt: new Date() } as School)
}
