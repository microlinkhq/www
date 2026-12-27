export const scrapingHref = pageUrl =>
  `/scraping?${new URLSearchParams({ url: pageUrl })}`
