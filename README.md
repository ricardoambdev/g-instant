# G Instant

Sistema de correção de gabaritos com leitura automática usando visão computacional.

## Funcionalidades

- **Gerar Gabarito PDF** — Layout A4 com 60 questões, 5 opções (A-E), espaço para nome do aluno, série e logotipo da escola
- **Corrigir com Câmera** — Fotografe o gabarito preenchido diretamente pela câmera do celular
- **Upload de Imagem** — Envie imagens escaneadas para correção
- **Correção Automática** — OpenCV.js detecta e interpreta as marcações circulares
- **Histórico de Resultados** — Provas corrigidas salvas no MongoDB Atlas
- **Configurações** — Personalize nome da escola, série e logotipo

## Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 16 (App Router, Tailwind CSS) |
| Visão | OpenCV.js (processamento 100% client-side) |
| Banco | MongoDB Atlas (gratuito) |
| PDF | @react-pdf/renderer |
| Deploy | Vercel (gratuito) |

## Arquitetura

O processamento das imagens ocorre **no navegador do usuário** via OpenCV.js, eliminando custos de servidor. O MongoDB Atlas armazena apenas os resultados das correções e configurações.

```
Usuário → Câmera/Upload → OpenCV.js (browser) → Resultados → MongoDB Atlas
```

## Como Usar

### 1. Configurar MongoDB Atlas

1. Crie uma conta em [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Crie um cluster gratuito (M0)
3. Obtenha a string de conexão
4. Crie o arquivo `.env.local`:

```
MONGODB_URI="mongodb+srv://usuario:senha@cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority"
```

### 2. Desenvolvimento Local

```bash
npm install
npm run dev
```

### 3. Deploy no Vercel

```bash
npm i -g vercel
vercel
```

Adicione a variável de ambiente `MONGODB_URI` no Vercel.

## Estrutura do Projeto

```
src/
  app/
    page.tsx             # Home
    gerar/page.tsx       # Gerar gabarito PDF
    corrigir/page.tsx    # Corrigir prova (câmera/upload)
    resultados/page.tsx  # Histórico de resultados
    config/page.tsx      # Configurações da escola
    api/
      schools/route.ts   # API de escolas
      sheets/route.ts    # API de provas
  components/
    SheetGenerator.tsx   # Gerador de PDF do gabarito
    CameraCapture.tsx    # Componente de câmera
    SheetReader.tsx      # Leitor/processador de gabarito
  lib/
    mongodb.ts           # Conexão MongoDB
    opencv.ts            # Loader e funções OpenCV
    sheet-detector.ts    # Detecção de marcações no grid
    types.ts             # Tipos compartilhados
    models/
      School.ts          # Modelo Escola
      Sheet.ts           # Modelo Prova
docs/
  log.md                 # Log de desenvolvimento
```

## Licença

MIT
