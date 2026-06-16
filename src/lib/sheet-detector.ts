const QUESTIONS = 60
const OPTIONS = 5

interface CircleData {
  x: number
  y: number
  radius: number
}

interface GridLayout {
  cols: number
  rows: number
  marginX: number
  marginY: number
  cellW: number
  cellH: number
}

export function detectGridLayout(
  circles: CircleData[]
): GridLayout | null {
  if (circles.length < 10) return null

  const sorted = [...circles].sort((a, b) => a.y - b.y)
  const rows = QUESTIONS
  const cols = OPTIONS

  const topY = sorted[0].y
  const bottomY = sorted[sorted.length - 1].y
  const cellH = (bottomY - topY) / (rows - 1)

  const row0 = sorted.filter((c) => Math.abs(c.y - topY) < cellH * 0.5)
  const leftX = Math.min(...row0.map((c) => c.x))
  const rightX = Math.max(...row0.map((c) => c.x))
  const cellW = (rightX - leftX) / (cols - 1)

  return { cols, rows, marginX: leftX, marginY: topY, cellW, cellH }
}

export function matchCirclesToGrid(
  circles: CircleData[],
  grid: GridLayout
): (CircleData | null)[][] {
  const matrix: (CircleData | null)[][] = Array.from({ length: grid.rows }, () =>
    Array(grid.cols).fill(null)
  )

  for (const circle of circles) {
    const col = Math.round((circle.x - grid.marginX) / grid.cellW)
    const row = Math.round((circle.y - grid.marginY) / grid.cellH)
    if (col >= 0 && col < grid.cols && row >= 0 && row < grid.rows) {
      if (!matrix[row][col] || circle.radius > matrix[row][col]!.radius) {
        matrix[row][col] = circle
      }
    }
  }

  return matrix
}

export function detectAnswers(
  matrix: (CircleData | null)[][],
  imageData: ImageData,
  { isCircleFilled }: { isCircleFilled: (img: ImageData, x: number, y: number, r: number) => boolean }
): { answers: (number | null)[]; confidence: number } {
  const answers: (number | null)[] = []
  let detectedCount = 0

  for (let row = 0; row < matrix.length; row++) {
    let selected: number | null = null
    let maxDarkness = 0

    for (let col = 0; col < matrix[row].length; col++) {
      const circle = matrix[row][col]
      if (!circle) continue

      const filled = isCircleFilled(imageData, circle.x, circle.y, circle.radius)
      if (filled && circle.radius > maxDarkness) {
        maxDarkness = circle.radius
        selected = col
      }
    }

    answers.push(selected)
    if (selected !== null) detectedCount++
  }

  return { answers, confidence: detectedCount / QUESTIONS }
}
