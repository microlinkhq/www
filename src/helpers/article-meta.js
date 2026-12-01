const isValidDate = date => date && !isNaN(new Date(date).getTime())

const getIdentity = ({ title, isDocPage, siteName, activeRouteName }) => {
  if (!isDocPage) return { name: 'Microlink Blog', title }
  if (activeRouteName === 'Guides') {
    return { name: 'Microlink Guides', title: title || '' }
  }
  return {
    name: 'Microlink Docs',
    title: `${siteName} ${activeRouteName}: ${title || ''}`
  }
}

const getDates = ({ date, lastEdited }) => {
  const publishedDate = isValidDate(date) ? date : undefined
  return {
    publishedDate,
    modifiedDate: isValidDate(lastEdited) ? lastEdited : publishedDate
  }
}

const getAuthorNames = (authorKeys, authorNodes) => {
  const authorsByKey = new Map(
    (authorNodes || []).map(author => [author.key, author.name])
  )
  return (authorKeys || []).flatMap(key => authorsByKey.get(key) || [])
}

export const getArticleMeta = ({
  pageFrontmatter,
  description,
  isDocPage,
  isBlogPage,
  lastEdited,
  siteName,
  activeRouteName,
  authorNodes
}) => ({
  ...pageFrontmatter,
  description,
  ...getIdentity({
    title: pageFrontmatter.title,
    isDocPage,
    siteName,
    activeRouteName
  }),
  ...getDates({ date: pageFrontmatter.date, lastEdited }),
  schemaType: isBlogPage ? 'Article' : 'TechArticle',
  authors: isBlogPage
    ? getAuthorNames(pageFrontmatter.authors, authorNodes)
    : undefined
})
