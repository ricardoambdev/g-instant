import { NextResponse } from 'next/server'
import { getSchool, upsertSchool } from '@/lib/models/School'

export async function GET() {
  try {
    const school = await getSchool()
    return NextResponse.json(school || {})
  } catch {
    return NextResponse.json({ error: 'Failed to fetch school' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    await upsertSchool(data)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to save school' }, { status: 500 })
  }
}
