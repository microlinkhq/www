export const LANGUAGES = [
  { lang: 'nodejs', label: 'Node.js', shortLabel: 'Node' },
  { lang: 'python', label: 'Python', shortLabel: 'Python' },
  { lang: 'php', label: 'PHP', shortLabel: 'PHP' },
  { lang: 'ruby', label: 'Ruby', shortLabel: 'Ruby' },
  { lang: 'go', label: 'Go', shortLabel: 'Go' }
]

export const findLanguage = lang => LANGUAGES.find(item => item.lang === lang)
