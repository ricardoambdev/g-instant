# Log de Desenvolvimento - G Instant

## 2024-06-16 - Sessão 1: Criação do Projeto

### Objetivo
Criar a base do projeto G Instant, um sistema de correção de gabaritos usando Next.js, OpenCV.js e MongoDB Atlas.

### Ações Realizadas

1. **Inicialização do Next.js**
   - Projeto criado com Next.js 16.2.9 (App Router, TypeScript, Tailwind CSS)
   - Dependências instaladas: `@react-pdf/renderer`, `mongodb`, `mongoose`, `lucide-react`

2. **Estrutura de Diretórios**
   ```
   src/
     app/           - Páginas (home, gerar, corrigir, resultados, config)
     components/    - Componentes React (SheetGenerator, CameraCapture, SheetReader)
     lib/           - Lógica compartilhada
       models/      - Modelos MongoDB (School, Sheet)
   docs/            - Documentação
   ```

3. **Camada de Dados (MongoDB)**
   - `src/lib/mongodb.ts` - Conexão lazy com MongoDB Atlas
   - `src/lib/models/School.ts` - CRUD de configurações da escola
   - `src/lib/models/Sheet.ts` - CRUD de provas corrigidas
   - API Routes: `/api/schools`, `/api/sheets`

4. **Gerador de Gabarito PDF**
   - 60 questões em 3 colunas de 20
   - 5 opções (A-E) por questão
   - Cabeçalho com logo, nome do aluno e série
   - Download via `@react-pdf/renderer`

5. **Leitor de Gabarito (OpenCV.js)**
   - `src/lib/opencv.ts` - Carregamento dinâmico do OpenCV.js via CDN
   - Algoritmo: HoughCircles para detecção de círculos
   - Análise de preenchimento por pixels escuros
   - `src/lib/sheet-detector.ts` - Mapeamento círculos -> grade 60x5

6. **Interface**
   - Câmera (MediaDevices API, modo environment)
   - Upload de arquivo
   - Preview da imagem e resultados por questão
   - Página de resultados com histórico

### Próximos Passos
- Configurar MongoDB Atlas e testar conexão
- Testar leitura de gabarito com imagens reais
- Deploy no Vercel
- Refinamentos baseados em testes
