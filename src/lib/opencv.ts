// eslint-disable-next-line @typescript-eslint/no-explicit-any
let OpenCV: any = null

const OPENCV_URL = 'https://docs.opencv.org/4.9.0/opencv.js'
const LOAD_TIMEOUT = 45000

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function loadScript(url: string): Promise<any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((window as any).cv) return (window as any).cv

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = url
    script.async = true

    const timeout = setTimeout(() => {
      script.onload = null
      script.onerror = null
      reject(new Error(`Tempo excedido ao carregar OpenCV.js (${LOAD_TIMEOUT / 1000}s)`))
    }, LOAD_TIMEOUT)

    script.onload = () => {
      const waitForInit = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((window as any).cv) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const cv = (window as any).cv
          if (cv.Mat) {
            clearTimeout(timeout)
            resolve(cv)
            return
          }
          if (cv.onRuntimeInitialized) {
            const orig = cv.onRuntimeInitialized
            cv.onRuntimeInitialized = () => {
              clearTimeout(timeout)
              if (orig) orig()
              resolve(cv)
            }
            return
          }
        }
        setTimeout(waitForInit, 200)
      }
      waitForInit()
    }

    script.onerror = () => {
      clearTimeout(timeout)
      reject(new Error(`Falha ao baixar OpenCV.js. Verifique sua conexão.`))
    }

    document.head.appendChild(script)
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function loadOpenCV(): Promise<any> {
  if (OpenCV) return OpenCV

  try {
    OpenCV = await loadScript(OPENCV_URL)
    return OpenCV
  } catch (e) {
    OpenCV = null
    throw e
  }
}

export async function detectCircles(imageData: ImageData) {
  const cv = await loadOpenCV()

  const src = cv.matFromImageData(imageData)
  const gray = new cv.Mat()
  const circles = new cv.Mat()

  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY)
  cv.GaussianBlur(gray, gray, new cv.Size(9, 9), 2, 2)
  cv.HoughCircles(gray, circles, cv.HOUGH_GRADIENT, 1, gray.rows / 8, 100, 30, 10, 50)

  const result: { x: number; y: number; radius: number }[] = []
  for (let i = 0; i < circles.cols; i++) {
    const x = circles.data32F[i * 3]
    const y = circles.data32F[i * 3 + 1]
    const radius = circles.data32F[i * 3 + 2]
    result.push({ x, y, radius })
  }

  src.delete()
  gray.delete()
  circles.delete()

  return result
}

export function isCircleFilled(
  imageData: ImageData,
  cx: number,
  cy: number,
  radius: number,
  threshold = 0.4
): boolean {
  const pixels = imageData.data
  const width = imageData.width
  let darkPixels = 0
  let totalPixels = 0

  const r2 = radius * radius
  const startX = Math.max(0, Math.floor(cx - radius))
  const endX = Math.min(width - 1, Math.ceil(cx + radius))
  const startY = Math.max(0, Math.floor(cy - radius))
  const endY = Math.min(imageData.height - 1, Math.ceil(cy + radius))

  for (let y = startY; y <= endY; y++) {
    for (let x = startX; x <= endX; x++) {
      const dx = x - cx
      const dy = y - cy
      if (dx * dx + dy * dy <= r2) {
        const idx = (y * width + x) * 4
        const brightness = (pixels[idx] + pixels[idx + 1] + pixels[idx + 2]) / 3
        if (brightness < 128) {
          darkPixels++
        }
        totalPixels++
      }
    }
  }

  return totalPixels > 0 && darkPixels / totalPixels > threshold
}
