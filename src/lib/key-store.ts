const STORAGE_KEY = 'g-instant:keys'

export interface StoredKey {
  id: string
  title: string
  answers: number[]
  questionsCount: number
  optionsCount: number
  createdAt: string
  updatedAt: string
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function loadAll(): StoredKey[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function saveAll(keys: StoredKey[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(keys))
}

export function listKeys(): StoredKey[] {
  return loadAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getKey(id: string): StoredKey | undefined {
  return loadAll().find((k) => k.id === id)
}

export function createKey(title: string, answers: number[], questionsCount: number, optionsCount: number): StoredKey {
  const now = new Date().toISOString()
  const key: StoredKey = { id: generateId(), title, answers, questionsCount, optionsCount, createdAt: now, updatedAt: now }
  const all = loadAll()
  all.push(key)
  saveAll(all)
  return key
}

export function updateKey(id: string, title: string, answers: number[], questionsCount: number, optionsCount: number) {
  const all = loadAll()
  const idx = all.findIndex((k) => k.id === id)
  if (idx === -1) return
  all[idx] = { ...all[idx], title, answers, questionsCount, optionsCount, updatedAt: new Date().toISOString() }
  saveAll(all)
}

export function deleteKey(id: string) {
  saveAll(loadAll().filter((k) => k.id !== id))
}
