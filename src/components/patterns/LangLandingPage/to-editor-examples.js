export const toEditorExamples = (examples, { highlightByLabel = false } = {}) =>
  examples.reduce(
    (acc, { label, code }) => {
      acc.languages[label] = code.source
      acc.aliases[label] = highlightByLabel ? label : code.language
      return acc
    },
    { languages: {}, aliases: {} }
  )
