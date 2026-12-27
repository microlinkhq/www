const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

export const countryName = code => regionNames.of(code)
