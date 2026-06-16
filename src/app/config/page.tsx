'use client'

import { useEffect, useState } from 'react'

export default function ConfigPage() {
  const [schoolName, setSchoolName] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState({ server: false, db: false, checking: true })

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    fetch('/api/health', { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => { clearTimeout(timer); setStatus({ server: data.server, db: data.db, checking: false }) })
      .catch(() => { clearTimeout(timer); setStatus({ server: false, db: false, checking: false }) })
  }, [])

  useEffect(() => {
    fetch('/api/schools')
      .then((res) => res.json())
      .then((data) => {
        if (data.name) {
          setSchoolName(data.name)
          setLogoUrl(data.logoUrl || '')
        }
      })
      .catch(() => {})
  }, [])

  async function handleSave() {
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch('/api/schools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: schoolName, logoUrl }),
      })
      if (res.ok) {
        setMessage('Configurações salvas com sucesso!')
      } else {
        setMessage('Erro ao salvar.')
      }
    } catch {
      setMessage('Erro de conexão.')
    }
    setSaving(false)
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-sm text-gray-500">
          Configure os dados da escola para personalizar os gabaritos.
        </p>
      </div>

      <div className="space-y-6">
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Nome da Escola</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Escola Municipal"
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Logo da Escola</label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  const reader = new FileReader()
                  reader.onload = () => setLogoUrl(reader.result as string)
                  reader.readAsDataURL(file)
                }}
                className="w-full rounded-md border px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
              />
              {logoUrl && (
                <div className="mt-2 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logoUrl} alt="Preview" className="h-16 w-16 rounded border object-contain" />
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Remover
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-medium text-gray-700">Status do Sistema</h3>
          {status.checking ? (
            <p className="text-sm text-gray-400">Verificando...</p>
          ) : (
            <div className="flex gap-8">
              <div className="flex items-center gap-2">
                <span className={`inline-block size-2.5 rounded-full ${status.server ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm text-gray-600">Servidor {status.server ? 'OK' : 'Offline'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-block size-2.5 rounded-full ${status.db ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm text-gray-600">Banco {status.db ? 'Conectado' : 'Desconectado'}</span>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-blue-600 px-6 py-2 text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Salvando...' : 'Salvar Configurações'}
        </button>

        {message && (
          <p className={`text-sm ${message.includes('sucesso') ? 'text-green-600' : 'text-red-600'}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  )
}
