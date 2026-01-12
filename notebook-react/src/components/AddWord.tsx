import { useState } from 'react'
import { Word } from '../types'

interface Props {
  categories: string[]
  onAdd: (word: Omit<Word, 'id' | 'createdAt' | 'reviewLevel' | 'nextReview' | 'reviewCount'>) => void
  onAddCategory: (cat: string) => void
  onShowToast: (message: string) => void
}

export default function AddWord({ categories, onAdd, onAddCategory, onShowToast }: Props) {
  const [english, setEnglish] = useState('')
  const [example, setExample] = useState('')
  const [category, setCategory] = useState(categories[0] || '日常用语')
  const [newCategory, setNewCategory] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!english.trim()) return

    const finalCategory = newCategory.trim() || category
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      onAddCategory(newCategory.trim())
    }

    onAdd({ english: english.trim(), example: example.trim(), category: finalCategory })
    setEnglish('')
    setExample('')
    setNewCategory('')
    onShowToast('✅ 添加成功')
  }

  return (
    <div className="card">
      <h2>➕ 添加新词/语句</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>内容 *</label>
          <input
            type="text"
            value={english}
            onChange={e => setEnglish(e.target.value)}
            required
            placeholder="hello / How are you?"
          />
        </div>
        <div className="form-group">
          <label>例句（可选）</label>
          <textarea
            value={example}
            onChange={e => setExample(e.target.value)}
            placeholder="Hello, my name is Tom."
          />
        </div>
        <div className="form-group">
          <label>分类</label>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input
            type="text"
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
            placeholder="或输入新分类"
            style={{ marginTop: 8 }}
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>添加</button>
      </form>
    </div>
  )
}
