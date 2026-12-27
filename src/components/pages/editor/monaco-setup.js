import { defineMonacoTheme } from './monaco-theme'
import {
  GOOGLE_TYPES,
  MICROLINK_TYPES,
  MQL_TYPES,
  PUPPETEER_CORE_TYPES
} from './monaco-types'

export const setupMonaco = monaco => {
  defineMonacoTheme(monaco)
  const compilerOptions = {
    target: monaco.languages.typescript.ScriptTarget.ESNext,
    allowJs: true,
    allowNonTsExtensions: true,
    allowSyntheticDefaultImports: true,
    esModuleInterop: true,
    module: monaco.languages.typescript.ModuleKind.ESNext,
    moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    lib: ['esnext', 'dom']
  }
  const extras = [
    [MICROLINK_TYPES, 'ts:filename/microlink.io.d.ts'],
    [GOOGLE_TYPES, 'ts:filename/google.d.ts'],
    [MQL_TYPES, 'ts:filename/mql.d.ts'],
    [PUPPETEER_CORE_TYPES, 'ts:filename/puppeteer-core.d.ts'],
    [
      'declare const Buffer: { concat(chunks: Uint8Array[]): { toString(encoding: string): string } }',
      'ts:filename/buffer.d.ts'
    ]
  ]
  for (const defaults of [
    monaco.languages.typescript.javascriptDefaults,
    monaco.languages.typescript.typescriptDefaults
  ]) {
    defaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false
    })
    defaults.setEagerModelSync(true)
    defaults.setCompilerOptions(compilerOptions)
    for (const [source, path] of extras) defaults.addExtraLib(source, path)
  }
}
