import { connectToDatabase } from '../mongodb'
import { ObjectId } from 'mongodb'

export interface Sheet {
  _id?: ObjectId
  studentName: string
  studentSeries: string
  answers: number[]
  score: number
  totalQuestions: number
  schoolId: string
  answerKeyId?: string
  imageData?: string
  createdAt: Date
}

export async function saveSheet(sheet: Omit<Sheet, '_id' | 'createdAt'>) {
  const { db } = await connectToDatabase()
  const sheets = db.collection<Sheet>('sheets')
  return sheets.insertOne({ ...sheet, createdAt: new Date() })
}

export async function getSheets(limit = 50) {
  const { db } = await connectToDatabase()
  const sheets = db.collection<Sheet>('sheets')
  return sheets.find().sort({ createdAt: -1 }).limit(limit).toArray()
}

export async function getSheetById(id: string) {
  const { db } = await connectToDatabase()
  const sheets = db.collection<Sheet>('sheets')
  return sheets.findOne({ _id: new ObjectId(id) })
}
