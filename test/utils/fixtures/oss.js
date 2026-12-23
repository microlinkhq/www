const repo = (name, stars, language = 'JavaScript') => ({
  name,
  stars,
  language,
  description: `What ${name} does`,
  url: `https://github.com/microlinkhq/${name}`
})

const NAMED = [
  repo('metascraper', 2761, 'HTML'),
  repo('browserless', 1834),
  repo('unavatar', 1602)
]

const OTHERS = Array.from({ length: 52 }, (_, index) =>
  repo(`repo-${index}`, 1)
)

export default [...NAMED, ...OTHERS]
