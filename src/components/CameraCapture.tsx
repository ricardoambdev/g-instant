'use client'

import { useRef, useState, useCallback } from 'react'

interface CameraCaptureProps {
  onCapture: (imageData: ImageData, file: File) => void
}

export default function CameraCapture({ onCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [mode, setMode] = useState<'choice' | 'camera' | 'file'>('choice')
  const [error, setError] = useState('')

  const startCamera = useCallback(async () => {
    setError('')
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      })
      setStream(s)
      setMode('camera')
      if (videoRef.current) {
        videoRef.current.srcObject = s
      }
    } catch {
      setError('Não foi possível acessar a câmera. Verifique as permissões.')
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      setStream(null)
    }
    setMode('choice')
  }, [stream])

  const captureFrame = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0)
    canvas.toBlob((blob) => {
      if (!blob) return
      const file = new File([blob], `gabarito-${Date.now()}.png`, { type: 'image/png' })
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      onCapture(imageData, file)
      stopCamera()
    }, 'image/png')
  }, [onCapture, stopCamera])

  const handleFileUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      const img = new Image()
      img.onload = () => {
        const canvas = canvasRef.current
        if (!canvas) return
        canvas.width = img.naturalWidth
        canvas.height = img.naturalHeight
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.drawImage(img, 0, 0)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        onCapture(imageData, file)
      }
      img.src = URL.createObjectURL(file)
    },
    [onCapture]
  )

  return (
    <div className="space-y-4">
      {mode === 'choice' && (
        <div className="flex gap-4">
          <button
            onClick={startCamera}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center transition hover:border-blue-400 hover:bg-blue-50"
          >
            <span className="text-3xl">📷</span>
            <div>
              <p className="font-semibold text-gray-700">Usar Câmera</p>
              <p className="text-sm text-gray-500">Fotografe o gabarito agora</p>
            </div>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center transition hover:border-blue-400 hover:bg-blue-50"
          >
            <span className="text-3xl">📂</span>
            <div>
              <p className="font-semibold text-gray-700">Enviar Arquivo</p>
              <p className="text-sm text-gray-500">Imagem escaneada ou foto</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </button>
        </div>
      )}

      {mode === 'camera' && (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-lg bg-black">
            <video ref={videoRef} autoPlay playsInline className="w-full" />
          </div>
          <div className="flex justify-center gap-4">
            <button
              onClick={captureFrame}
              className="rounded-lg bg-green-600 px-8 py-3 text-white hover:bg-green-700"
            >
              📸 Capturar
            </button>
            <button
              onClick={stopCamera}
              className="rounded-lg bg-gray-500 px-6 py-3 text-white hover:bg-gray-600"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
