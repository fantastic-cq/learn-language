export interface Word {
  id: number
  english: string
  example: string
  category: string
  createdAt: string
  reviewLevel: number
  nextReview: string
  reviewCount: number
}

export interface Article {
  id: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
  wordCount: number
}

export interface LanguageOption {
  name: string
  flag: string
}
