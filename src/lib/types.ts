export interface SchoolConfig {
  name: string
  logoUrl: string
  primaryColor: string
  series: string
}

export interface AnswerSheet {
  _id: string
  schoolId: string
  studentName: string
  studentSeries: string
  answers: number[]
  questionsCount: number
  optionsCount: number
  score: number
  totalQuestions: number
  imageUrl?: string
  createdAt: string
}
