import { useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTheme } from './hooks/useTheme'
import { Word, Article } from './types'
import { calculateNextReview, REVIEW_INTERVALS } from './utils/review'
import LanguageSelector from './components/LanguageSelector'
import WordList from './components/WordList'
import AddWord from './components/AddWord'
import Review from './components/Review'
import Writing from './components/Writing'
import MiniReview from './components/MiniReview'
import Settings from './components/Settings'
import Toast from './components/Toast'

const DEFAULT_CATEGORIES = ['日常用语', '工作', '旅游', '学术', '其他']

export default function App() {
  const [language, setLanguage] = useLocalStorage('studyLanguage', '')
  const [, setFlag] = useLocalStorage('studyFlag', '🇬🇧')
  const [words, setWords] = useLocalStorage<Word[]>('languageWords', [])
  const [articles, setArticles] = useLocalStorage<Article[]>('languageArticles', [])
  const [categories, setCategories] = useLocalStorage('categories', DEFAULT_CATEGORIES)
  
  const [activeTab, setActiveTab] = useState('list')
  const [showSettings, setShowSettings] = useState(false)
  const { isDark, toggleTheme } = useTheme()
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (message: string) => setToast(message)

  // Stats
  const now = new Date()
  const dueCount = words.filter(w => new Date(w.nextReview) <= now && w.reviewLevel < REVIEW_INTERVALS.length).length
  const masteredCount = words.filter(w => w.reviewLevel >= REVIEW_INTERVALS.length).length

  // Language selection
  const handleSelectLanguage = (lang: string, flag: string) => {
    setLanguage(lang)
    setFlag(flag)
  }

  // Word operations
  const addWord = (data: Omit<Word, 'id' | 'createdAt' | 'reviewLevel' | 'nextReview' | 'reviewCount'>) => {
    const word: Word = {
      ...data,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      reviewLevel: 0,
      nextReview: new Date().toISOString(),
      reviewCount: 0
    }
    setWords(prev => [...prev, word])
    setActiveTab('list')
  }

  const editWord = (id: number) => {
    const word = words.find(w => w.id === id)
    if (!word) return
    const newEnglish = prompt('内容:', word.english)
    if (newEnglish === null) return
    setWords(prev => prev.map(w => w.id === id ? { ...w, english: newEnglish || w.english } : w))
  }

  const deleteWord = (id: number) => {
    if (confirm('确定删除这个单词吗？')) {
      setWords(prev => prev.filter(w => w.id !== id))
    }
  }

  const handleReview = (id: number, quality: number) => {
    setWords(prev => prev.map(w => {
      if (w.id !== id) return w
      let newLevel = w.reviewLevel
      if (quality === 0) newLevel = 0
      else if (quality === 2) newLevel = Math.min(w.reviewLevel + 1, REVIEW_INTERVALS.length)
      return {
        ...w,
        reviewLevel: newLevel,
        nextReview: calculateNextReview(newLevel),
        reviewCount: w.reviewCount + 1
      }
    }))
  }

  // Article operations
  const saveArticle = (title: string, content: string, editId?: number) => {
    const wordCount = content.split(/\s+/).filter(w => w.length > 0).length
    if (editId) {
      setArticles(prev => prev.map(a => a.id === editId ? { ...a, title, content, wordCount, updatedAt: new Date().toISOString() } : a))
    } else {
      const article: Article = { id: Date.now(), title, content, wordCount, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      setArticles(prev => [article, ...prev])
    }
  }

  const deleteArticle = (id: number) => {
    if (confirm('确定删除这篇文章吗？')) {
      setArticles(prev => prev.filter(a => a.id !== id))
    }
  }

  // Category operations
  const addCategory = (cat: string) => {
    if (!categories.includes(cat)) {
      setCategories(prev => [...prev, cat])
    }
  }

  const deleteCategory = (cat: string) => {
    setCategories(prev => prev.filter(c => c !== cat))
  }

  // Data operations
  const handleImport = (data: { words?: Word[], articles?: Article[], categories?: string[] }) => {
    if (data.words) setWords(data.words)
    if (data.articles) setArticles(data.articles)
    if (data.categories) setCategories([...new Set([...categories, ...data.categories])])
  }

  const handleClear = () => {
    setWords([])
    setArticles([])
  }

  if (!language) {
    return <LanguageSelector onSelect={handleSelectLanguage} />
  }

  return (
    <div className="container">
      <header>
        <h1>📚 我的{language}笔记本</h1>
        <p>基于艾宾浩斯遗忘曲线的智能复习系统</p>
        <div className="header-buttons">
          <button className="theme-toggle" onClick={toggleTheme}>{isDark ? '☀️' : '🌙'}</button>
          <button className="header-btn" onClick={() => setShowSettings(true)}>⚙️ 设置</button>
          <button className="header-btn" onClick={() => setLanguage('')}>🌐 切换语言</button>
        </div>
        <div className="stats">
          <span className="stat-item">📝 总词数: {words.length}</span>
          <span className="stat-item">🔥 今日待复习: {dueCount}</span>
          <span className="stat-item">✅ 已掌握: {masteredCount}</span>
        </div>
      </header>

      <div className="tabs">
        {['list', 'add', 'review', 'writing'].map(tab => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'list' && '📋 单词列表'}
            {tab === 'add' && '➕ 添加新词'}
            {tab === 'review' && '🧠 开始复习'}
            {tab === 'writing' && '✍️ 写文章'}
          </button>
        ))}
      </div>

      {activeTab === 'list' && <WordList words={words} categories={categories} onEdit={editWord} onDelete={deleteWord} />}
      {activeTab === 'add' && <AddWord categories={categories} onAdd={addWord} onAddCategory={addCategory} onShowToast={showToast} />}
      {activeTab === 'review' && <Review words={words} onReview={handleReview} />}
      {activeTab === 'writing' && <Writing articles={articles} onSave={saveArticle} onDelete={deleteArticle} onShowToast={showToast} />}

      <MiniReview words={words} onReview={handleReview} />

      <Settings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        words={words}
        articles={articles}
        categories={categories}
        onImport={handleImport}
        onClear={handleClear}
        onAddCategory={addCategory}
        onDeleteCategory={deleteCategory}
      />
    </div>
  )
}
