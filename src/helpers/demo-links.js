import demoLinks from '../../data/demo-links'

const demoLinksById = new Map(demoLinks.map(item => [item.id, item]))
const demoLinksByUrl = new Map(demoLinks.map(item => [item.data.url, item]))

export const findDemoLinkById = id => demoLinksById.get(id)

export const findDemoLinkByVariations = variations => {
  for (const url of variations) {
    const found = demoLinksByUrl.get(url)
    if (found) return found
  }
  return undefined
}

export { demoLinks }
