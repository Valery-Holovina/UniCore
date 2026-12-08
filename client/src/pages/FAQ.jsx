import { useState } from 'react'
import { useTranslation } from 'react-i18next'

const faqData = [
  { id: 1, category: 'account' },
  { id: 2, category: 'account' },
  { id: 3, category: 'account' },
  { id: 4, category: 'account' },
  { id: 5, category: 'account' },
  { id: 6, category: 'timetable' },
  { id: 7, category: 'timetable' },
  { id: 8, category: 'grades' },
  { id: 9, category: 'grades' },
  { id: 10, category: 'grades' },
  { id: 11, category: 'announcements' },
  { id: 12, category: 'announcements' },
  { id: 13, category: 'announcements' },
  { id: 14, category: 'achievements' },
  { id: 15, category: 'achievements' },
  { id: 16, category: 'general' },
  { id: 17, category: 'general' },
  { id: 18, category: 'general' }
]

const categoryIds = [
  'account',
  'timetable',
  'grades',
  'announcements',
  'achievements',
  'general'
]

function FAQ() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [openIds, setOpenIds] = useState(new Set())

  const filtered = faqData.filter((item) => {
    const question = t(`faq.items.${item.id}.question`)
    const answer = t(`faq.items.${item.id}.answer`)
    const matchesSearch =
      question.toLowerCase().includes(search.toLowerCase()) ||
      answer.toLowerCase().includes(search.toLowerCase())
    const matchesCategory =
      category === 'all' || item.category === category
    return matchesSearch && matchesCategory
  })

  const toggleOpen = (id) => {
    const newSet = new Set(openIds)
    if (newSet.has(id)) newSet.delete(id)
    else newSet.add(id)
    setOpenIds(newSet)
  }

  return (
    <div className="faq-page">
      <div className="faq-header">
        <div>
          <span className="faq-eyebrow">{t('faq.eyebrow')}</span>
          <h1>{t('faq.title')}</h1>
          <p>{t('faq.description')}</p>
        </div>
        <input
          type="text"
          placeholder={t('faq.searchPlaceholder')}
          className="faq-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="faq-filters">
        <button
          key="all"
          type="button"
          className={`faq-chip ${category === 'all' ? 'active' : ''}`}
          aria-pressed={category === 'all'}
          onClick={() => setCategory('all')}
        >
          {t('faq.all')}
        </button>
        {categoryIds.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`faq-chip ${cat === category ? 'active' : ''}`}
            aria-pressed={cat === category}
            onClick={() => setCategory(cat)}
          >
            {t(`faq.categories.${cat}`)}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className="faq-empty">{t('faq.empty')}</div>
      ) : (
        <div className="faq-list">
          {filtered.map((item) => (
            <div key={item.id} className="faq-item">
              <button
                type="button"
                className="faq-question"
                aria-expanded={openIds.has(item.id)}
                onClick={() => toggleOpen(item.id)}
              >
                {t(`faq.items.${item.id}.question`)}
              </button>
              {openIds.has(item.id) && (
                <div className="faq-answer">
                  {t(`faq.items.${item.id}.answer`)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default FAQ
