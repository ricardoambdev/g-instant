import { NextResponse } from 'next/server'
import { saveSheet, getSheets } from '@/lib/models/Sheet'

export async function GET() {
  try {
    const sheets = await getSheets()
    return NextResponse.json(sheets)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch sheets' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const result = await saveSheet(data)
    return NextResponse.json({ success: true, id: result.insertedId })
  } catch {
    return NextResponse.json({ error: 'Failed to save sheet' }, { status: 500 })
  }
}
