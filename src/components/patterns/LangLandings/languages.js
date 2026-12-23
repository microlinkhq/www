export const LANGUAGES = [
  {
    lang: 'nodejs',
    label: 'Node.js',
    shortLabel: 'Node',
    packageNoun: 'package'
  },
  {
    lang: 'python',
    label: 'Python',
    shortLabel: 'Python',
    packageNoun: 'package'
  },
  { lang: 'php', label: 'PHP', shortLabel: 'PHP', packageNoun: 'package' },
  { lang: 'ruby', label: 'Ruby', shortLabel: 'Ruby', packageNoun: 'gem' },
  { lang: 'go', label: 'Go', shortLabel: 'Go', packageNoun: 'module' }
]

export const findLanguage = lang => LANGUAGES.find(item => item.lang === lang)
