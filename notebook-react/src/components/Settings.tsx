import { useState } from 'react'
import { Word, Article } from '../types'

interface Props {
  isOpen: boolean
  onClose: () => void
  words: Word[]
  articles: Article[]
  categories: string[]
  onImport: (data: { words?: Word[], articles?: Article[], categories?: string[] }) => void
  onClear: () => void
  onAddCategory: (cat: string) => void
  onDeleteCategory: (cat: string) => void
}

export default function Settings({ isOpen, onClose, words, articles, categories, onImport, onClear, onAddCategory, onDeleteCategory }: Props) {
  const [newCategory, setNewCategory] = useState('')

  if (!isOpen) return null

  const handleAddCategory = () => {
    const trimmed = newCategory.trim()
    if (!trimmed) return
    if (categories.includes(trimmed)) {
      alert('该分类已存在！')
      return
    }
    onAddCategory(trimmed)
    setNewCategory('')
  }

  const exportData = () => {
    const data = {
      words,
      articles,
      categories,
      exportedAt: new Date().toISOString()
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `language-notebook-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string)
        if (data.words || data.articles) {
          const merge = confirm('是否合并数据？\n确定=合并，取消=覆盖')
          onImport({ ...data, merge })
          alert('导入成功！')
        }
      } catch {
        alert('导入失败：文件格式错误')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleClear = () => {
    if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
      if (confirm('再次确认：真的要删除所有数据吗？')) {
        onClear()
        alert('数据已清空')
      }
    }
  }

  const handleDeleteCategory = (cat: string) => {
    if (words.some(w => w.category === cat)) {
      alert('该分类下还有单词，无法删除！')
      return
    }
    if (confirm(`确定删除分类"${cat}"吗？`)) {
      onDeleteCategory(cat)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⚙️ 数据管理</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
          <button className="btn btn-primary" onClick={exportData}>📤 导出数据</button>
          <label className="btn btn-info" style={{ cursor: 'pointer' }}>
            📥 导入数据
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={importData} />
          </label>
          <button className="btn btn-danger" onClick={handleClear}>🗑️ 清空数据</button>
        </div>
        <h3 style={{ margin: '20px 0 10px' }}>分类管理</h3>
        <div style={{ display: 'flex', gap: 10, marginBottom: 15 }}>
          <input
            type="text"
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
            placeholder="输入新分类名称"
            style={{ flex: 1, padding: '8px 12px', border: '1px solid #ddd', borderRadius: 5 }}
            onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
          />
          <button onClick={handleAddCategory} style={{ background: '#4CAF50', color: 'white', border: 'none', padding: '8px 16px', borderRadius: 5, cursor: 'pointer' }}>添加</button>
        </div>
        {categories.map(c => (
          <div key={c} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, background: '#f5f5f5', borderRadius: 5, marginBottom: 5 }}>
            <span>{c}</span>
            <button onClick={() => handleDeleteCategory(c)} style={{ background: '#f44336', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 3, cursor: 'pointer' }}>删除</button>
          </div>
        ))}
      </div>
    </div>
  )
}
