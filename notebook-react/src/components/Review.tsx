import { useState, useEffect, useCallback } from 'react'
import { Word } from '../types'
import { REVIEW_INTERVALS } from '../utils/review'

interface Props {
  words: Word[]
  onReview: (id: number, quality: number) => void
}

type ReviewMode = 'due' | 'all'

export default function Review({ words, onReview }: Props) {
  const [queue, setQueue] = useState<Word[]>([])
  const [index, setIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [mode, setMode] = useState<ReviewMode>('due')

  const loadQueue = useCallback((reviewMode: ReviewMode) => {
    let reviewWords: Word[]
    if (reviewMode === 'due') {
      const now = new Date()
      reviewWords = words.filter(w => 
        new Date(w.nextReview) <= now && w.reviewLevel < REVIEW_INTERVALS.length
      )
    } else {
      reviewWords = [...words]
    }
    setQueue(reviewWords.sort(() => Math.random() - 0.5))
    setIndex(0)
    setIsFlipped(false)
  }, [words])

  useEffect(() => {
    loadQueue(mode)
  }, [words, mode, loadQueue])

  const current = queue[index]

  const handleAnswer = useCallback((quality: number) => {
    if (current) {
      if (mode === 'due') {
        onReview(current.id, quality)
      }
      setIndex(i => i + 1)
      setIsFlipped(false)
    }
  }, [current, onReview, mode])

  // 快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!current || index >= queue.length) return
      
      switch (e.key) {
        case '1':
          handleAnswer(0)
          break
        case '2':
          handleAnswer(1)
          break
        case '3':
          handleAnswer(2)
          break
        case ' ':
        case 'Enter':
          e.preventDefault()
          setIsFlipped(f => !f)
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [current, index, queue.length, handleAnswer])

  const switchMode = (newMode: ReviewMode) => {
    setMode(newMode)
  }

  if (queue.length === 0 || index >= queue.length) {
    return (
      <div className="card">
        <h2>🧠 艾宾浩斯复习</h2>
        <div className="review-mode-tabs">
          <button className={mode === 'due' ? 'active' : ''} onClick={() => switchMode('due')}>待复习</button>
          <button className={mode === 'all' ? 'active' : ''} onClick={() => switchMode('all')}>全部复习</button>
        </div>
        <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
          <p style={{ fontSize: '3rem' }}>🎉</p>
          <p>{index > 0 ? '本轮复习完成！' : (mode === 'due' ? '暂无待复习内容' : '暂无单词')}</p>
          {index > 0 && (
            <button className="btn btn-primary" style={{ marginTop: 15 }} onClick={() => loadQueue(mode)}>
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
      <div className="review-mode-tabs">
        <button className={mode === 'due' ? 'active' : ''} onClick={() => switchMode('due')}>待复习</button>
        <button className={mode === 'all' ? 'active' : ''} onClick={() => switchMode('all')}>全部复习</button>
      </div>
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
        <button className="btn btn-danger" onClick={() => handleAnswer(0)}>😵 忘记了 (1)</button>
        <button className="btn btn-warning" onClick={() => handleAnswer(1)}>🤔 有点印象 (2)</button>
        <button className="btn btn-success" onClick={() => handleAnswer(2)}>😊 记住了 (3)</button>
      </div>
      <p style={{ textAlign: 'center', marginTop: 15, color: '#666' }}>{index + 1} / {queue.length}</p>
      <p style={{ textAlign: 'center', marginTop: 10, color: '#888', fontSize: '0.85rem' }}>
        💡 快捷键: 空格翻转 | 1-忘记 | 2-印象 | 3-记住
      </p>
    </div>
  )
}
