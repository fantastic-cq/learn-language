import { useState } from 'react'
import { Article } from '../types'

interface Props {
  articles: Article[]
  onSave: (title: string, content: string, editId?: number) => void
  onDelete: (id: number) => void
  onShowToast: (message: string) => void
}

export default function Writing({ articles, onSave, onDelete, onShowToast }: Props) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewArticle, setViewArticle] = useState<Article | null>(null)

  const wordCount = content.trim() ? content.trim().split(/\s+/).filter(w => w.length > 0).length : 0

  const handleSave = () => {
    if (!title.trim() || !content.trim()) {
      onShowToast('⚠️ 请填写标题和内容')
      return
    }
    onSave(title.trim(), content.trim(), editingId || undefined)
    setTitle('')
    setContent('')
    setEditingId(null)
    onShowToast('✅ 保存成功')
  }

  const handleEdit = (article: Article) => {
    setTitle(article.title)
    setContent(article.content)
    setEditingId(article.id)
  }

  const handleClear = () => {
    setTitle('')
    setContent('')
    setEditingId(null)
  }

  return (
    <div className="card">
      <h2>✍️ 写作</h2>
      <div className="form-group">
        <label>文章标题</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="My Day / A Letter to..."
        />
      </div>
      <div className="form-group">
        <label>文章内容</label>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          style={{ minHeight: 200 }}
          placeholder="Start writing your article here..."
        />
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={handleSave}>💾 保存文章</button>
        <button className="btn btn-warning" onClick={handleClear}>🗑️ 清空</button>
      </div>
      <p style={{ marginTop: 10, color: '#888', fontSize: '0.9rem' }}>字数统计: {wordCount} 词</p>

      <hr style={{ margin: '30px 0', border: 'none', borderTop: '1px solid #e0e0e0' }} />

      <h3 style={{ marginBottom: 15 }}>📚 我的文章</h3>
      {articles.length === 0 ? (
        <div className="empty-state">📭 暂无文章，开始写作吧！</div>
      ) : (
        articles.map(a => (
          <div key={a.id} className="article-item">
            <div className="article-content">
              <h3>{a.title}</h3>
              <p className="article-preview">{a.content.substring(0, 100)}{a.content.length > 100 ? '...' : ''}</p>
              <div className="article-meta">
                <span>📝 {a.wordCount} 词</span>
                <span>📅 {new Date(a.createdAt).toLocaleDateString('zh-CN')}</span>
              </div>
            </div>
            <div className="word-actions">
              <button onClick={() => setViewArticle(a)} style={{ background: '#4CAF50', color: 'white' }}>查看</button>
              <button onClick={() => handleEdit(a)} style={{ background: '#2196F3', color: 'white' }}>编辑</button>
              <button onClick={() => onDelete(a.id)} style={{ background: '#f44336', color: 'white' }}>删除</button>
            </div>
          </div>
        ))
      )}

      {viewArticle && (
        <div className="modal-overlay" onClick={() => setViewArticle(null)}>
          <div className="modal-content article-modal-content" onClick={e => e.stopPropagation()}>
            <h2>{viewArticle.title}</h2>
            <p className="article-date">📅 {new Date(viewArticle.createdAt).toLocaleDateString('zh-CN')} · {viewArticle.wordCount} 词</p>
            <div className="article-body">{viewArticle.content}</div>
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => setViewArticle(null)}>关闭</button>
          </div>
        </div>
      )}
    </div>
  )
}
