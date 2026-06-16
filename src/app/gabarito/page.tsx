'use client'

import { useEffect, useRef, useState } from 'react'

const LABELS = ['A', 'B', 'C', 'D', 'E']

interface Gabarito {
  _id: string
  title: string
  answers: number[]
}

export default function GabaritoPage() {
  const [keys, setKeys] = useState<Gabarito[]>([])
  const [editingId, setEditingId] = useState('')
  const [title, setTitle] = useState('')
  const [answers, setAnswers] = useState<number[]>(Array(60).fill(0))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const formRef = useRef<HTMLDivElement>(null)

  function loadKeys() {
    fetch('/api/answer-key')
      .then((r) => r.json())
      .then(setKeys)
      .catch(() => {})
  }

  useEffect(loadKeys, [])

  function startNew() {
    setEditingId('')
    setTitle('')
    setAnswers(Array(60).fill(0))
    setMessage('')
    formRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function startEdit(key: Gabarito) {
    setEditingId(key._id)
    setTitle(key.title)
    setAnswers([...key.answers])
    setMessage('')
    formRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  async function handleSave() {
    setSaving(true)
    setMessage('')
    try {
      const body = editingId ? { id: editingId, title, answers } : { title, answers }
      const res = await fetch('/api/answer-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (res.ok) {
        setMessage('Gabarito salvo com sucesso!')
        loadKeys()
      } else {
        setMessage(`Erro: ${data.error || 'Erro ao salvar'}`)
      }
    } catch (e) {
      setMessage(`Erro: ${e instanceof Error ? e.message : 'desconhecido'}`)
    }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (typeof window !== 'undefined' && !window.confirm('Excluir este gabarito?')) return
    await fetch(`/api/answer-key?id=${id}`, { method: 'DELETE' })
    if (editingId === id) { setEditingId(''); setTitle(''); setAnswers(Array(60).fill(0)) }
    loadKeys()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gabaritos</h1>
          <p className="text-sm text-gray-500">Crie e gerencie gabaritos de provas.</p>
        </div>
        <button type="button" onClick={startNew}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white active:bg-blue-800">
          + Novo
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          {keys.length === 0 && (
            <p className="rounded-lg border-2 border-dashed p-8 text-center text-sm text-gray-400">
              Nenhum gabarito ainda. Toque em &quot;+ Novo&quot;.
            </p>
          )}
          {keys.map((key) => (
            <div key={key._id} className="rounded-lg border bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{key.title}</h3>
                  <p className="text-xs text-gray-400">{key.answers.length} questões</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => startEdit(key)}
                    className="text-sm text-blue-600 active:text-blue-800">Editar</button>
                  <button type="button" onClick={() => handleDelete(key._id)}
                    className="text-sm text-red-600 active:text-red-800">Excluir</button>
                </div>
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-gray-500">Ver respostas</summary>
                <div className="mt-1 flex flex-wrap gap-1">
                  {key.answers.map((a, i) => (
                    <span key={i} className="text-[10px] text-gray-600">{i + 1}={LABELS[a]}</span>
                  ))}
                </div>
              </details>
            </div>
          ))}
        </div>

        <div ref={formRef} className="rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">{editingId ? 'Editar' : 'Novo'} Gabarito</h2>
          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium text-gray-700">Título</label>
            <input type="text" value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Prova 3º Ano - Matemática"
              className="w-full rounded-md border px-3 py-2 text-sm" />
          </div>
          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {answers.map((answer, idx) => (
              <div key={idx} className="flex items-center gap-1 rounded border px-1.5 py-1 text-xs sm:px-2 sm:text-sm">
                <span className="text-gray-400">{idx + 1}</span>
                <select value={answer}
                  onChange={(e) => {
                    const next = [...answers]
                    next[idx] = Number(e.target.value)
                    setAnswers(next)
                  }}
                  className="flex-1 border-none bg-transparent font-medium outline-none">
                  {LABELS.map((l, i) => <option key={i} value={i}>{l}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={handleSave} disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-2 text-white active:bg-blue-800 disabled:opacity-50">
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(''); setTitle(''); setAnswers(Array(60).fill(0)) }}
                className="rounded-lg border px-4 py-2 text-sm text-gray-600 active:bg-gray-100">Cancelar</button>
            )}
          </div>
          {message && (
            <p className={`mt-3 text-sm ${message.includes('sucesso') ? 'text-green-600' : 'text-red-600'}`}>{message}</p>
          )}
        </div>
      </div>
    </div>
  )
}
