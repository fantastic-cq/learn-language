import { useState } from 'react'
import { LanguageOption } from '../types'

const LANGUAGES: LanguageOption[] = [
  { name: '英语', flag: '🇬🇧' },
  { name: '日语', flag: '🇯🇵' },
  { name: '韩语', flag: '🇰🇷' },
  { name: '法语', flag: '🇫🇷' },
  { name: '德语', flag: '🇩🇪' },
  { name: '西班牙语', flag: '🇪🇸' },
]

interface Props {
  onSelect: (lang: string, flag: string) => void
}

export default function LanguageSelector({ onSelect }: Props) {
  const [customLang, setCustomLang] = useState('')

  return (
    <div className="language-selector">
      <div className="language-card">
        <h1>📚 选择学习语言</h1>
        <p style={{ color: '#666', marginBottom: 30 }}>选择你想要学习的语言</p>
        <div className="language-options">
          {LANGUAGES.map(lang => (
            <button
              key={lang.name}
              className="language-option"
              onClick={() => onSelect(lang.name, lang.flag)}
            >
              <span className="lang-flag">{lang.flag}</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>
        <div style={{ marginTop: 20 }}>
          <input
            type="text"
            value={customLang}
            onChange={e => setCustomLang(e.target.value)}
            placeholder="或输入其他语言..."
            style={{ padding: 12, border: '2px solid #e0e0e0', borderRadius: 8, width: 200 }}
          />
          <button
            className="btn btn-primary"
            style={{ marginLeft: 10 }}
            onClick={() => customLang && onSelect(customLang, '📖')}
          >
            确定
          </button>
        </div>
      </div>
    </div>
  )
}
