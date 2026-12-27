import fs from 'node:fs'
import vm from 'node:vm'
import { transform } from 'sucrase'

export const evaluate = (file, resolve, globals = {}) => {
  const { code } = transform(fs.readFileSync(file, 'utf8'), {
    transforms: ['jsx', 'imports'],
    production: true
  })
  const exports = {}
  vm.compileFunction(code, ['exports', 'require', ...Object.keys(globals)])(
    exports,
    resolve,
    ...Object.values(globals)
  )
  return exports
}
