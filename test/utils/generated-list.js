import fs from 'node:fs'

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'))

export const generatedList = ({ data, key, snapshot }) => {
  const committed = readJson(snapshot)

  if (!fs.existsSync(data)) {
    return { names: committed, source: snapshot, dropped: null }
  }

  const names = readJson(data).map(item => item[key])

  return {
    names,
    source: data,
    dropped: committed.filter(name => !names.includes(name))
  }
}
