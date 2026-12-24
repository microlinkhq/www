import fs from 'node:fs'
import path from 'node:path'

const readJson = file =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), file), 'utf8'))

export const generatedList = ({ data, key, snapshot }) =>
  fs.existsSync(path.join(process.cwd(), data))
    ? readJson(data).map(item => item[key])
    : readJson(snapshot)
