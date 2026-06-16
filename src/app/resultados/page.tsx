'use client'

import { useEffect, useState } from 'react'

interface AnswerSheet {
  _id: string
  studentName: string
  studentSeries: string
  answers: number[]
  score: number
  totalQuestions: number
  answerKeyId?: string
  createdAt: string
}

interface Gabarito {
  _id: string
  title: string
  answers: number[]
}

function fetchWithTimeout(url: string, ms = 8000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(timer))
}

export default function ResultadosPage() {
  const [sheets, setSheets] = useState<AnswerSheet[]>([])
  const [keys, setKeys] = useState<Gabarito[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    Promise.allSettled([
      fetchWithTimeout('/api/sheets').then((r) => r.json()),
      fetchWithTimeout('/api/answer-key').then((r) => r.json()),
    ]).then(([sheetsRes, keysRes]) => {
      if (cancelled) return
      if (sheetsRes.status === 'fulfilled' && Array.isArray(sheetsRes.value)) {
        setSheets(sheetsRes.value)
      }
      if (keysRes.status === 'fulfilled' && Array.isArray(keysRes.value)) {
        setKeys(keysRes.value)
      }
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  const letterLabels = ['A', 'B', 'C', 'D', 'E']

  function getKeyById(id?: string) {
    return keys.find((k) => k._id === id)
  }

  function computeStats(answers: number[], key?: Gabarito) {
    if (!key) return null
    let correct = 0
    let wrong = 0
    for (let i = 0; i < 60; i++) {
      if (answers[i] === key.answers[i]) correct++
      else if (answers[i] >= 0) wrong++
    }
    return { correct, wrong, percentage: (correct / 60) * 100, grade: (correct / 60) * 10 }
  }

  if (loading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Resultados</h1>
          <p className="text-sm text-gray-500">Histórico de provas corrigidas.</p>
        </div>
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Resultados</h1>
        <p className="text-sm text-gray-500">Histórico de provas corrigidas.</p>
      </div>

      {!keys.length && (
        <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
          Nenhum gabarito cadastrado. Crie em <a href="/gabarito" className="font-medium underline">Gabaritos</a>.
        </div>
      )}

      {sheets.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed p-12 text-center text-gray-400">
          <p className="text-lg">Nenhuma prova corrigida ainda.</p>
          <p className="text-sm">Vá em &quot;Corrigir&quot; para começar.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sheets.map((sheet) => {
            const key = getKeyById(sheet.answerKeyId)
            const stats = computeStats(sheet.answers, key)
            return (
              <div key={sheet._id} className="rounded-lg border bg-white p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{sheet.studentName || 'Sem nome'}</h3>
                    <p className="text-sm text-gray-500">
                      {sheet.studentSeries || 'Sem série'} &middot;{' '}
                      {new Date(sheet.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                    {key && <p className="text-xs text-gray-400">Gabarito: {key.title}</p>}
                  </div>
                  {stats ? (
                    <div className="flex gap-4 text-center">
                      <div>
                        <p className="text-sm font-bold text-green-600">{stats.correct}</p>
                        <p className="text-[10px] text-gray-400">Acertos</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-red-600">{stats.wrong}</p>
                        <p className="text-[10px] text-gray-400">Erros</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-blue-600">{stats.percentage.toFixed(0)}%</p>
                        <p className="text-[10px] text-gray-400">Aprov.</p>
                      </div>
                      <div className="border-l pl-4">
                        <p className="text-lg font-bold text-purple-700">{stats.grade.toFixed(1)}</p>
                        <p className="text-[10px] text-gray-400">Nota</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-right">
                      <span className="text-2xl font-bold text-blue-600">{sheet.score}</span>
                      <span className="text-gray-400">/{sheet.totalQuestions}</span>
                    </div>
                  )}
                </div>
                <details className="group">
                  <summary className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-800">
                    Ver respostas
                  </summary>
                  <div className="mt-2 grid grid-cols-5 gap-1 text-sm">
                    {sheet.answers.map((answer, idx) => {
                      const expected = key?.answers?.[idx]
                      const isCorrect = answer >= 0 && expected !== undefined && answer === expected
                      const isWrong = answer >= 0 && expected !== undefined && answer !== expected
                      let bg = 'bg-gray-50 text-gray-400'
                      if (isCorrect) bg = 'bg-green-50 text-green-700'
                      else if (isWrong) bg = 'bg-red-50 text-red-700'
                      else if (answer >= 0) bg = 'bg-blue-50 text-blue-700'
                      return (
                        <div key={idx} className={`flex items-center gap-1 rounded px-1.5 py-0.5 ${bg}`}>
                          <span className="text-[10px] text-gray-400">{idx + 1}</span>
                          <span className="text-xs font-bold">
                            {answer >= 0 ? letterLabels[answer] : '\u2014'}
                          </span>
                          {expected !== undefined && (
                            <span className="text-[10px] text-gray-400">{letterLabels[expected]}</span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </details>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
