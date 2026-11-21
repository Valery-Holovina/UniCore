import { useState } from 'react'

const faqData = [
  { id: 1, category: 'Account and access', question: 'How do I create an account?', answer: 'Accounts are created by invitation only: a manager sends an invitation email, and the link in it lets you set your password.' },
  { id: 2, category: 'Account and access', question: 'I forgot my password. What should I do?', answer: 'On the login page click "Forgot password?", enter your email and follow the link sent to you.' },
  { id: 3, category: 'Account and access', question: 'Why was I logged out automatically?', answer: 'Sessions last one hour; logging out on one device ends all active sessions. Sign in again to continue.' },
  { id: 4, category: 'Account and access', question: 'How do I change my name?', answer: 'You can edit your name on the Profile page. Other fields are not editable.' },
  { id: 5, category: 'Account and access', question: "Why can't I change my email or role?", answer: 'Email and role are managed by a manager.' },
  { id: 6, category: 'Timetable', question: 'Where can I find my class schedule?', answer: 'The Timetable page shows your schedule.' },
  { id: 7, category: 'Timetable', question: 'Why is my timetable empty?', answer: 'You are probably not assigned to a group yet; contact a manager.' },
  { id: 8, category: 'Grades', question: 'Where can I see my grades?', answer: 'The Grades page lists all your grades.' },
  { id: 9, category: 'Grades', question: 'What is the grading scale?', answer: 'Grades are given on a 1 to 12 scale. A grade of 12 is the top mark and 10 or higher counts as a good result.' },
  { id: 10, category: 'Grades', question: 'I think one of my grades is wrong. What should I do?', answer: 'Contact the teacher who gave the grade.' },
  { id: 11, category: 'Announcements and notifications', question: 'Where can I read university announcements?', answer: 'The Announcements page.' },
  { id: 12, category: 'Announcements and notifications', question: 'What is the difference between announcements and notifications?', answer: 'Announcements are published by managers for specific roles; notifications are personal alerts shown with an unread badge.' },
  { id: 13, category: 'Announcements and notifications', question: 'How do I mark a notification as read?', answer: 'Use the Mark as read button on the Notifications page.' },
  { id: 14, category: 'Achievements', question: 'What are achievements and how do I earn them?', answer: 'Achievements are milestones you earn by using the portal: logging in regularly, getting top marks, keeping good grade streaks, reading notifications, and finishing weeks, months or years with strong results.' },
  { id: 15, category: 'Achievements', question: 'I did everything but my achievement has not appeared. Why?', answer: 'Achievements are evaluated when you log in and when grades are updated; try signing in again.' },
  { id: 16, category: 'General', question: 'What can each role do in UniCore?', answer: 'Students can view grades, timetable and announcements; teachers can manage courses and grades; managers can create users, publish announcements and configure the system.' },
  { id: 17, category: 'General', question: 'Can I use UniCore on my phone?', answer: 'Yes, it works in any modern mobile browser.' },
  { id: 18, category: 'General', question: 'Who do I contact if something does not work?', answer: 'Contact your university administration or a manager.' }
]

function FAQ() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [openIds, setOpenIds] = useState(new Set())

  const categories = ['All', ...Array.from(new Set(faqData.map((d) => d.category)))]

  const filtered = faqData.filter((item) => {
    const matchesSearch =
      item.question.toLowerCase().includes(search.toLowerCase()) ||
      item.answer.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'All' || item.category === category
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
          <span className="faq-eyebrow">HELP CENTER</span>
          <h1>Frequently asked questions</h1>
          <p>Find quick answers about using UniCore.</p>
        </div>
        <input
          type="text"
          placeholder="Search…"
          className="faq-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="faq-filters">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`faq-chip ${cat === category ? 'active' : ''}`}
            aria-pressed={cat === category}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className="faq-empty">No questions match your search.</div>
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
                {item.question}
              </button>
              {openIds.has(item.id) && (
                <div className="faq-answer">
                  {item.answer}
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
