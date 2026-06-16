export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-8 text-center sm:gap-12 sm:py-16">
      <div className="space-y-3 sm:space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          G Instant
        </h1>
        <p className="mx-auto max-w-2xl px-2 text-base text-gray-600 sm:text-lg">
          Sistema inteligente de correção de gabaritos. Gere gabaritos
          padronizados, leia marcações com a câmera do celular ou scanner,
          e acompanhe os resultados em tempo real.
        </p>
      </div>

      <div className="grid w-full gap-4 sm:grid-cols-3 sm:gap-6">
        <a
          href="/gerar"
          className="block rounded-xl border bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-3 text-3xl sm:mb-4 sm:text-4xl">📄</div>
          <h2 className="mb-1 text-base font-semibold sm:mb-2 sm:text-lg">Gerar Gabarito</h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            Crie gabaritos padrão com 60 questões e 5 opções para imprimir.
          </p>
        </a>

        <a
          href="/corrigir"
          className="block rounded-xl border bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-3 text-3xl sm:mb-4 sm:text-4xl">📸</div>
          <h2 className="mb-1 text-base font-semibold sm:mb-2 sm:text-lg">Corrigir Prova</h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            Fotografe ou envie a imagem do gabarito para correção automática.
          </p>
        </a>

        <a
          href="/resultados"
          className="block rounded-xl border bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-3 text-3xl sm:mb-4 sm:text-4xl">📊</div>
          <h2 className="mb-1 text-base font-semibold sm:mb-2 sm:text-lg">Resultados</h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            Visualize o histórico de provas corrigidas e estatísticas.
          </p>
        </a>
      </div>

      <div className="w-full rounded-lg bg-blue-50 p-4 text-left text-xs text-blue-800 sm:p-6 sm:text-sm">
        <strong>💡 Como funciona:</strong>
        <ol className="mt-2 list-decimal space-y-1 pl-4 sm:pl-5">
          <li>Configure os dados da escola em <strong>Configurações</strong></li>
          <li>Gere o gabarito PDF e imprima</li>
          <li>Distribua para os alunos preencherem</li>
          <li>Fotografe o gabarito preenchido ou envie a imagem escaneada</li>
          <li>O sistema corrige automaticamente usando OpenCV</li>
        </ol>
      </div>
    </div>
  );
}
