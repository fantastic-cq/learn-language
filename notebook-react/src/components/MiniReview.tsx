import { useState, useEffect } from 'react'
import { Word } from '../types'
import { REVIEW_INTERVALS } from '../utils/review'

interface Props {
  words: Word[]
  onReview: (id: number, quality: number) => void
}

export default function MiniReview({ words, onReview }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [queue, setQueue] = useState<Word[]>([])
  const [index, setIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  const now = new Date()
  const dueCount = words.filter(w => 
    new Date(w.nextReview) <= now && w.reviewLevel < REVIEW_INTERVALS.length
  ).length

  const openReview = () => {
    const dueWords = words.filter(w => 
      new Date(w.nextReview) <= now && w.reviewLevel < REVIEW_INTERVALS.length
    ).sort(() => Math.random() - 0.5)
    setQueue(dueWords)
    setIndex(0)
    setIsFlipped(false)
    setIsOpen(true)
    setIsMinimized(false)
  }

  const handleAnswer = (quality: number) => {
    const current = queue[index]
    if (current) {
      onReview(current.id, quality)
      setIndex(i => i + 1)
      setIsFlipped(false)
    }
  }

  const current = queue[index]

  if (!isOpen) {
    return (
      <button 
        className={`mini-review-fab ${dueCount > 0 ? 'has-due' : ''}`}
        onClick={openReview}
        title={dueCount > 0 ? `${dueCount} 个待复习` : '暂无待复习'}
      >
        🧠
      </button>
    )
  }

  return (
    <div className={`mini-review ${isMinimized ? 'minimized' : ''}`}>
      <div className="mini-review-header">
        <span>🧠 快速复习</span>
        <div>
          <button className="mini-btn" onClick={() => setIsMinimized(!isMinimized)}>−</button>
          <button className="mini-btn" onClick={() => setIsOpen(false)}>×</button>
        </div>
      </div>
      <div className="mini-review-body">
        {queue.length === 0 || index >= queue.length ? (
          <div style={{ textAlign: 'center', padding: 20, color: '#666' }}>
            <p>🎉 {index > 0 ? '本轮完成！' : '暂无待复习'}</p>
            {index > 0 && (
              <button className="btn btn-primary" style={{ marginTop: 10, padding: '8px 16px' }} onClick={openReview}>
                再来一轮
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="mini-card-content" onClick={() => setIsFlipped(!isFlipped)}>
              <p className={isFlipped ? 'mini-back' : 'mini-front'}>
                {isFlipped ? (current.example || '(无例句)') : current.english}
              </p>
            </div>
            <p style={{ textAlign: 'center', color: '#888', fontSize: '0.75rem', margin: '8px 0' }}>点击翻转</p>
            <div className="mini-buttons">
              <button onClick={() => handleAnswer(0)} style={{ background: '#f44336' }}>😵</button>
              <button onClick={() => handleAnswer(1)} style={{ background: '#ff9800' }}>🤔</button>
              <button onClick={() => handleAnswer(2)} style={{ background: '#4CAF50' }}>😊</button>
            </div>
            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#888', marginTop: 8 }}>
              {index + 1} / {queue.length}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
