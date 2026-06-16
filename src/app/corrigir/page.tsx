import SheetReader from '@/components/SheetReader'

export default function CorrigirPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Corrigir Prova</h1>
        <p className="text-sm text-gray-500">
          Fotografe o gabarito preenchido com a câmera ou envie uma imagem escaneada.
          O OpenCV irá detectar e corrigir automaticamente as respostas.
        </p>
      </div>
      <SheetReader />
    </div>
  )
}
