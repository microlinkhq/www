let lastPage = null
let lastText = null

const sameCountries = (kind, a, b) => !kind.hasCountries || `${a}` === `${b}`

export const rememberPage = result => {
  lastPage = result
}

export const recallPage = (kind, pageUrl, countries) =>
  lastPage?.pageUrl === pageUrl &&
  sameCountries(kind, lastPage.countries, countries)
    ? lastPage
    : null

export const rememberText = read => {
  lastText = read
}

export const recallText = () => lastText
