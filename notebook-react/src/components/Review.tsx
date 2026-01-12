import { useState, useEffect } from 'react'
import { Word } from '../types'
import { REVIEW_INTERVALS } from '../utils/review'

interface Props {
  words: Word[]
  onReview: (id: number, quality: number) => void
}

export default function Review({ words, onReview }: Props) {
  const [queue, setQueue] = useState<Word[]>([])
  const [index, setIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  useEffect(() => {
    const now = new Date()
    const dueWords = words.filter(w => 
      new Date(w.nextReview) <= now && w.reviewLevel < REVIEW_INTERVALS.length
    ).sort(() => Math.random() - 0.5)
    setQueue(dueWords)
    setIndex(0)
    setIsFlipped(false)
  }, [words])

  const current = queue[index]

  const handleAnswer = (quality: number) => {
    if (current) {
      onReview(current.id, quality)
      setIndex(i => i + 1)
      setIsFlipped(false)
    }
  }

  const restart = () => {
    const now = new Date()
    const dueWords = words.filter(w => 
      new Date(w.nextReview) <= now && w.reviewLevel < REVIEW_INTERVALS.length
    ).sort(() => Math.random() - 0.5)
    setQueue(dueWords)
    setIndex(0)
    setIsFlipped(false)
  }

  if (queue.length === 0 || index >= queue.length) {
    return (
      <div className="card">
        <h2>🧠 艾宾浩斯复习</h2>
        <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
          <p style={{ fontSize: '3rem' }}>🎉</p>
          <p>{index > 0 ? '本轮复习完成！' : '太棒了！暂无需要复习的内容'}</p>
          {index > 0 && (
            <button className="btn btn-primary" style={{ marginTop: 15 }} onClick={restart}>
              再来一轮
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <h2>🧠 艾宾浩斯复习</h2>
      <div className="flashcard-inner" onClick={() => setIsFlipped(!isFlipped)}>
        {!isFlipped ? (
          <>
            <p style={{ fontSize: '1.8rem', marginBottom: 15 }}>{current.english}</p>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>{current.category}</p>
          </>
        ) : (
          <p style={{ fontSize: '1.3rem', fontStyle: 'italic' }}>{current.example || '(无例句)'}</p>
        )}
      </div>
      <p style={{ textAlign: 'center', color: '#888', margin: '15px 0' }}>点击卡片翻转</p>
      <div className="review-buttons">
        <button className="btn btn-danger" onClick={() => handleAnswer(0)}>😵 忘记了</button>
        <button className="btn btn-warning" onClick={() => handleAnswer(1)}>🤔 有点印象</button>
        <button className="btn btn-success" onClick={() => handleAnswer(2)}>😊 记住了</button>
      </div>
      <p style={{ textAlign: 'center', marginTop: 15, color: '#666' }}>{index + 1} / {queue.length}</p>
    </div>
  )
}
