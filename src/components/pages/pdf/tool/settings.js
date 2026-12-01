export const PDF_SETTINGS = [
  {
    name: 'adblock',
    label: 'Block ads and banners',
    hint: 'Removes all the ads and cookie banners before generating the PDF'
  },
  {
    name: 'cache',
    label: 'Use cache',
    hint: 'Uses the cached PDF if available, otherwise generates a new one'
  },
  {
    name: 'waitForLoad',
    label: 'Wait for full load',
    hint: 'Adds extra time for lazy images, animations, and dynamic content to finish loading. Produces more complete PDFs but takes longer.'
  }
]
