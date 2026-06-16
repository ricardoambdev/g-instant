import { connectToDatabase } from '../mongodb'
import { ObjectId } from 'mongodb'

export interface AnswerKey {
  _id?: ObjectId
  title: string
  answers: number[]
  createdAt: Date
  updatedAt: Date
}

export async function listAnswerKeys() {
  const { db } = await connectToDatabase()
  return db.collection<AnswerKey>('answerKeys').find().sort({ createdAt: -1 }).toArray()
}

export async function getAnswerKeyById(id: string) {
  const { db } = await connectToDatabase()
  return db.collection<AnswerKey>('answerKeys').findOne({ _id: new ObjectId(id) })
}

export async function createAnswerKey(title: string, answers: number[]) {
  const { db } = await connectToDatabase()
  return db.collection<AnswerKey>('answerKeys').insertOne({
    title,
    answers,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
}

export async function updateAnswerKey(id: string, title: string, answers: number[]) {
  const { db } = await connectToDatabase()
  return db.collection<AnswerKey>('answerKeys').updateOne(
    { _id: new ObjectId(id) },
    { $set: { title, answers, updatedAt: new Date() } }
  )
}

export async function deleteAnswerKey(id: string) {
  const { db } = await connectToDatabase()
  return db.collection<AnswerKey>('answerKeys').deleteOne({ _id: new ObjectId(id) })
}
