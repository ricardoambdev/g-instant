'use client'

import { useEffect, useState } from 'react'
import { PDFDownloadLink, Document, Page, View, Text, StyleSheet, Image } from '@react-pdf/renderer'
import { SchoolConfig } from '@/lib/types'

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontFamily: 'Helvetica',
    fontSize: 9,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#2563eb',
  },
  logo: {
    width: 160,
    height: 60,
    objectFit: 'contain',
  },
  headerInfo: {
    flex: 1,
  },
  schoolName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 20,
  },
  formLine: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    height: 24,
    marginTop: 4,
  },
  formLabel: {
    fontSize: 8,
    color: '#666',
    marginBottom: 2,
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
    paddingVertical: 2,
  },
  questionNumber: {
    width: 20,
    fontSize: 8,
    textAlign: 'right',
    paddingRight: 4,
    color: '#333',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  optionCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  optionText: {
    fontSize: 6,
    color: '#333',
  },
  footer: {
    position: 'absolute',
    bottom: 15,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7,
    color: '#999',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 5,
  },
})

function QuestionRow({ number }: { number: number }) {
  return (
    <View style={styles.questionRow}>
      <Text style={styles.questionNumber}>{number}</Text>
      <View style={styles.optionsRow}>
        {['A', 'B', 'C', 'D', 'E'].map((letter) => (
          <View key={letter} style={styles.optionCircle}>
            <Text style={styles.optionText}>{letter}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

function GabaritoDocument({ config }: { config: SchoolConfig }) {
  const questionsPerColumn = 20
  const questions = Array.from({ length: 60 }, (_, i) => i + 1)

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {config.logoUrl ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <Image style={styles.logo} src={config.logoUrl} />
          ) : (
            <View style={[styles.logo, { borderWidth: 1, borderColor: '#ddd', borderRadius: 4, alignItems: 'center', justifyContent: 'center' }]}>
              <Text style={{ fontSize: 8, color: '#ccc' }}>Logo</Text>
            </View>
          )}
          <View style={styles.headerInfo}>
            <Text style={styles.schoolName}>{config.name || 'Nome da Escola'}</Text>
            <View style={{ flexDirection: 'row', gap: 24, marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.formLabel}>Aluno(a):</Text>
                <View style={styles.formLine} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.formLabel}>Série/Turma:</Text>
                <View style={styles.formLine} />
              </View>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
          {[0, 1, 2].map((col) => (
            <View key={col} style={{ flex: 1 }}>
              <Text style={{ fontSize: 8, fontWeight: 'bold', marginBottom: 4, color: '#2563eb', textAlign: 'center' }}>
                Questões {col * questionsPerColumn + 1} a {(col + 1) * questionsPerColumn}
              </Text>
              {questions.slice(col * questionsPerColumn, (col + 1) * questionsPerColumn).map((q) => (
                <QuestionRow key={q} number={q} />
              ))}
            </View>
          ))}
        </View>

        <View style={{ marginTop: 10, padding: 8, backgroundColor: '#f0f4ff', borderRadius: 4 }}>
          <Text style={{ fontSize: 7, color: '#2563eb', textAlign: 'center' }}>
            Instruções: Preencha completamente o círculo da resposta escolhida. Não raspe. Use caneta preta ou azul.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>G Instant - Gerado em {new Date().toLocaleDateString('pt-BR')}</Text>
          <Text>60 questões · 5 opções (A-E)</Text>
        </View>
      </Page>
    </Document>
  )
}

export default function SheetGenerator() {
  const [config, setConfig] = useState<SchoolConfig>({
    name: '',
    logoUrl: '',
    primaryColor: '#2563eb',
    series: '',
  })

  useEffect(() => {
    fetch('/api/schools')
      .then((res) => res.json())
      .then((data) => {
        if (data.name || data.logoUrl) {
          setConfig((prev) => ({ ...prev, name: data.name || '', logoUrl: data.logoUrl || '' }))
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Configurar Gabarito</h2>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nome da Escola</label>
            <input
              type="text"
              value={config.name}
              onChange={(e) => setConfig({ ...config, name: e.target.value })}
              placeholder="Escola Municipal"
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Logo</label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const reader = new FileReader()
                reader.onload = () => setConfig({ ...config, logoUrl: reader.result as string })
                reader.readAsDataURL(file)
              }}
              className="w-full rounded-md border px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
            />
            {config.logoUrl && (
              <div className="mt-2 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={config.logoUrl} alt="Preview" className="h-12 w-12 rounded border object-contain" />
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, logoUrl: '' })}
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
        <PDFDownloadLink
          document={<GabaritoDocument config={config} />}
          fileName="gabarito-60-questoes.pdf"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
        >
          {({ loading }) => (loading ? 'Gerando PDF...' : '📥 Baixar Gabarito PDF')}
        </PDFDownloadLink>
        <p className="mt-2 text-xs text-gray-500">
          O PDF será gerado com 60 questões, 5 opções (A-E), espaço para nome do aluno, série e logo da escola.
        </p>
      </div>
    </div>
  )
}
