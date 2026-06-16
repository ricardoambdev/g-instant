import { NextResponse } from 'next/server'
import { listAnswerKeys, getAnswerKeyById, createAnswerKey, updateAnswerKey, deleteAnswerKey } from '@/lib/models/AnswerKey'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (id) {
      const key = await getAnswerKeyById(id)
      return NextResponse.json(key || { error: 'Gabarito não encontrado' }, { status: key ? 200 : 404 })
    }
    const keys = await listAnswerKeys()
    return NextResponse.json(keys)
  } catch {
    return NextResponse.json({ error: 'Erro ao buscar gabaritos' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { id, title, answers } = await request.json()
    if (!answers || !Array.isArray(answers) || answers.length !== 60) {
      return NextResponse.json({ error: 'Gabarito deve ter exatamente 60 respostas' }, { status: 400 })
    }
    if (id) {
      await updateAnswerKey(id, title || 'Sem título', answers)
    } else {
      await createAnswerKey(title || 'Sem título', answers)
    }
    return NextResponse.json({ success: true })
  } catch (e) {
    return NextResponse.json({ error: `Erro ao salvar: ${e instanceof Error ? e.message : 'desconhecido'}` }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 })
    await deleteAnswerKey(id)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Erro ao excluir' }, { status: 500 })
  }
}
