'use client'

import { lazy, Suspense, useState, useEffect } from 'react'

const SheetGenerator = lazy(() => import('@/components/SheetGenerator'))

function Fallback() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
    </div>
  )
}

export default function GerarPage() {
  const [show, setShow] = useState(false)
  useEffect(() => { setShow(true) }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gerar Gabarito</h1>
        <p className="text-sm text-gray-500">
          Configure e baixe o gabarito padrão com 60 questões e 5 opções (A-E).
        </p>
      </div>
      {show ? (
        <Suspense fallback={<Fallback />}>
          <SheetGenerator />
        </Suspense>
      ) : (
        <Fallback />
      )}
    </div>
  )
}
