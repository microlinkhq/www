import fs from 'node:fs'
import path from 'node:path'

const readJson = file => JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'))

export const generatedList = ({ data, key, snapshot }) => {
  const committed = readJson(snapshot)

  if (!fs.existsSync(path.resolve(data))) {
    return { names: committed, source: snapshot, dropped: null }
  }

  const names = readJson(data).map(item => item[key])

  return {
    names,
    source: data,
    dropped: committed.filter(name => !names.includes(name))
  }
}
