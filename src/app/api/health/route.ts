import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'

export async function GET() {
  try {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), 5000)
    )
    await Promise.race([connectToDatabase(), timeout])
    return NextResponse.json({ server: true, db: true })
  } catch {
    return NextResponse.json({ server: true, db: false })
  }
}
