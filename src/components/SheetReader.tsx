'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { loadOpenCV, detectCircles, isCircleFilled } from '@/lib/opencv'
import { detectGridLayout, matchCirclesToGrid, detectAnswers } from '@/lib/sheet-detector'

const CameraCapture = dynamic(() => import('./CameraCapture'), { ssr: false })

interface GabaritoOption {
  _id: string
  title: string
  answers: number[]
}

interface SheetResult {
  answers: (number | null)[]
  confidence: number
  loading: boolean
  error: string
}

export default function SheetReader() {
  const [keys, setKeys] = useState<GabaritoOption[]>([])
  const [selectedKeyId, setSelectedKeyId] = useState('')
  const [selectedKey, setSelectedKey] = useState<number[] | null>(null)
  const [result, setResult] = useState<SheetResult>({ answers: [], confidence: 0, loading: false, error: '' })
  const [studentName, setStudentName] = useState('')
  const [studentSeries, setStudentSeries] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/answer-key')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setKeys(data)
      })
      .catch(() => {})
  }, [])

  function handleSelectKey(id: string) {
    setSelectedKeyId(id)
    const key = keys.find((k) => k._id === id)
    setSelectedKey(key?.answers || null)
    setResult({ answers: [], confidence: 0, loading: false, error: '' })
  }

  async function processImage(imageData: ImageData) {
    setResult({ answers: [], confidence: 0, loading: true, error: '' })

    const TIMEOUT = 60000
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`Tempo excedido (${TIMEOUT / 1000}s). O OpenCV pode estar demorando para carregar.`)), TIMEOUT)
    )

    try {
      await Promise.race([loadOpenCV(), timeoutPromise])
      const circles = await detectCircles(imageData)

      if (circles.length < 10) {
        setResult({ answers: [], confidence: 0, loading: false, error: 'Poucos círculos detectados. Verifique a qualidade da imagem.' })
        return
      }

      const grid = detectGridLayout(circles)
      if (!grid) {
        setResult({ answers: [], confidence: 0, loading: false, error: 'Não foi possível identificar o layout do gabarito.' })
        return
      }

      const matrix = matchCirclesToGrid(circles, grid)
      const { answers, confidence } = detectAnswers(matrix, imageData, {
        isCircleFilled: (img, x, y, r) => isCircleFilled(img, x, y, r),
      })

      setResult({ answers, confidence, loading: false, error: '' })
    } catch (err) {
      setResult({
        answers: [],
        confidence: 0,
        loading: false,
        error: `Erro ao processar: ${err instanceof Error ? err.message : 'Erro desconhecido'}`,
      })
    }
  }

  function handleImageData(imageData: ImageData, file: File) {
    setImagePreview(URL.createObjectURL(file))
    processImage(imageData)
  }

  const letterLabels = ['A', 'B', 'C', 'D', 'E']

  function computeStats() {
    if (!selectedKey || !result.answers.length) return null
    let correct = 0
    let wrong = 0
    for (let i = 0; i < 60; i++) {
      const studentAnswer = result.answers[i]
      const expected = selectedKey[i]
      const isCorrect = studentAnswer !== null && studentAnswer === expected
      if (studentAnswer !== null) {
        if (isCorrect) correct++
        else wrong++
      }
    }
    const percentage = (correct / 60) * 100
    const grade = (correct / 60) * 10
    return { correct, wrong, percentage, grade }
  }

  async function saveResult() {
    if (!result.answers.length || !studentName) return
    const stats = computeStats()
    const score = stats?.correct ?? result.answers.filter((a) => a !== null).length
    try {
      await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          studentSeries,
          answerKeyId: selectedKeyId,
          answers: result.answers.map((a) => (a !== null ? a : -1)),
          score,
          totalQuestions: 60,
          schoolId: 'default',
        }),
      })
      alert('Resultado salvo com sucesso!')
    } catch {
      alert('Erro ao salvar resultado.')
    }
  }

  const stats = computeStats()

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <label className="mb-2 block text-sm font-medium text-gray-700">Selecione o Gabarito</label>
        {keys.length === 0 ? (
          <p className="text-sm text-yellow-700">
            Nenhum gabarito cadastrado. Crie um em <a href="/gabarito" className="font-medium underline">Gabaritos</a>.
          </p>
        ) : (
          <select
            value={selectedKeyId}
            onChange={(e) => handleSelectKey(e.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="">-- Selecione --</option>
            {keys.map((k) => (
              <option key={k._id} value={k._id}>{k.title}</option>
            ))}
          </select>
        )}
      </div>

      {selectedKey && (
        <>
          {imagePreview && (
            <div className="rounded-lg border bg-white p-4 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imagePreview} alt="Preview" className="max-h-96 rounded object-contain" />
            </div>
          )}

          <CameraCapture onCapture={handleImageData} />

          {result.loading && (
            <div className="flex items-center justify-center gap-3 rounded-lg bg-blue-50 p-6 text-blue-700">
              <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
              Processando imagem com OpenCV...
            </div>
          )}

          {result.error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{result.error}</div>
          )}

          {result.answers.length > 0 && !result.loading && (
            <div className="space-y-4">
              <div className="rounded-lg border bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold">Dados do Aluno</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Nome do aluno" className="rounded-md border px-3 py-2 text-sm" />
                  <input type="text" value={studentSeries} onChange={(e) => setStudentSeries(e.target.value)}
                    placeholder="Série/Turma" className="rounded-md border px-3 py-2 text-sm" />
                </div>
              </div>

              {stats && (
                <div className="rounded-lg border bg-white p-6 shadow-sm">
                  <h2 className="mb-4 text-lg font-semibold">Desempenho</h2>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-lg bg-green-50 p-4 text-center">
                      <p className="text-2xl font-bold text-green-700">{stats.correct}</p>
                      <p className="text-xs text-green-600">Acertos</p>
                    </div>
                    <div className="rounded-lg bg-red-50 p-4 text-center">
                      <p className="text-2xl font-bold text-red-700">{stats.wrong}</p>
                      <p className="text-xs text-red-600">Erros</p>
                    </div>
                    <div className="rounded-lg bg-blue-50 p-4 text-center">
                      <p className="text-2xl font-bold text-blue-700">{stats.percentage.toFixed(1)}%</p>
                      <p className="text-xs text-blue-600">Aproveitamento</p>
                    </div>
                    <div className="rounded-lg bg-purple-50 p-4 text-center">
                      <p className="text-2xl font-bold text-purple-700">{stats.grade.toFixed(1)}</p>
                      <p className="text-xs text-purple-600">Nota (0-10)</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-lg border bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Respostas</h2>
                  <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                    {result.answers.filter((a) => a !== null).length}/60 respondidas
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-sm sm:grid-cols-4">
                  {result.answers.map((answer, idx) => {
                    const expected = selectedKey?.[idx]
                    const isCorrect = answer !== null && expected !== undefined && answer === expected
                    const isWrong = answer !== null && expected !== undefined && answer !== expected
                    let bg = 'bg-gray-50 text-gray-400'
                    if (isCorrect) bg = 'bg-green-50 text-green-700'
                    else if (isWrong) bg = 'bg-red-50 text-red-700'
                    else if (answer !== null) bg = 'bg-blue-50 text-blue-700'
                    return (
                      <div key={idx} className={`flex items-center gap-2 rounded px-2 py-1 ${bg}`}>
                        <span className="font-medium text-gray-500">{idx + 1}.</span>
                        <span className="font-bold">{answer !== null ? letterLabels[answer] : '\u2014'}</span>
                        {expected !== undefined && (
                          <span className="ml-auto text-[10px] text-gray-400">{letterLabels[expected]}</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-blue-50 p-4">
                <span className="text-sm text-blue-800">Confiança: {(result.confidence * 100).toFixed(0)}%</span>
                <button onClick={saveResult} disabled={!studentName}
                  className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700 disabled:opacity-50">
                  Salvar Resultado
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
