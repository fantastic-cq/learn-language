import { useState } from 'react'
import { Word } from '../types'
import { getNextReviewText, REVIEW_INTERVALS } from '../utils/review'

interface Props {
  words: Word[]
  categories: string[]
  onEdit: (id: number) => void
  onDelete: (id: number) => void
}

export default function WordList({ words, categories, onEdit, onDelete }: Props) {
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')

  const filtered = words.filter(w => {
    const matchSearch = !search || w.english.toLowerCase().includes(search.toLowerCase())
    const matchCat = !filterCategory || w.category === filterCategory
    return matchSearch && matchCat
  })

  const now = new Date()

  return (
    <div className="card">
      <h2>📋 单词列表</h2>
      <div className="form-group">
        <input
          type="text"
          placeholder="搜索单词..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <div className="form-group">
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          <option value="">全部分类</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        {filtered.length === 0 ? (
          <div className="empty-state">📭 暂无单词，快去添加吧！</div>
        ) : (
          filtered.map(w => {
            const isDue = new Date(w.nextReview) <= now
            const isMastered = w.reviewLevel >= REVIEW_INTERVALS.length
            return (
              <div key={w.id} className={`word-item ${isDue ? 'due' : ''} ${isMastered ? 'mastered' : ''}`}>
                <div className="word-content">
                  <h3>{w.english}</h3>
                  {w.example && <p style={{ fontStyle: 'italic', color: '#888' }}>{w.example}</p>}
                  <div className="word-meta">
                    <span className="tag category">{w.category}</span>
                  </div>
                  <p className={`next-review ${isDue ? 'due' : ''}`}>
                    {isMastered ? '✅ 已掌握' : getNextReviewText(w.nextReview)}
                  </p>
                </div>
                <div className="word-actions">
                  <button onClick={() => onEdit(w.id)} style={{ background: '#2196F3', color: 'white' }}>编辑</button>
                  <button onClick={() => onDelete(w.id)} style={{ background: '#f44336', color: 'white' }}>删除</button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
