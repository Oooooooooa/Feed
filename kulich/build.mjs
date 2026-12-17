import {cpSync, readFileSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {build} from 'vite'
import ts from 'typescript'

const docs = resolve(import.meta.dirname, '../public/prototype/docs')
const base = '/prototype/docs/kulich/'
await build({
  configFile: false,
  // Read only the local TS configuration. Feed's Angular references are unrelated to S01.
  oxc: false,
  base,
  publicDir: resolve(docs, 'kulich'),
  plugins: [{
    name: 'kulich-typescript',
    enforce: 'pre',
    transform(code, id) {
      if (id.endsWith('.tsx') || id.endsWith('.ts')) {
        return ts.transpileModule(code, {fileName: id, compilerOptions: {
          target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX
        }}).outputText
      }
    }
  }],
  build: {
    outDir: resolve(docs, 'kulich'),
    emptyOutDir: false,
    copyPublicDir: false,
    rolldownOptions: {
      tsconfig: false,
      input: 'src/feed.tsx',
      output: {entryFileNames: 's01.js', assetFileNames: 's01.[ext]'}
    }
  }
})

// Share the exact hook elements used by New. Angular supplies the operation rows.
const desktop = readFileSync(resolve(docs, 'desktop-20260521d.html'), 'utf8')
function fragment(start, end) {
  const offset = desktop.indexOf(start)
  const stop = desktop.indexOf(end, offset)
  if (offset < 0 || stop < 0) throw new Error('Missing Feed markup: ' + start)
  return desktop.slice(offset, stop).trim()
}
const template = readFileSync('kulich.html', 'utf8')
writeFileSync(resolve(docs, 'kulich.html'), template
  .replace('<!-- operations -->', fragment('<section class="home-card home-operations"', '<section class="home-day"')
    .replace('<section ', '<section data-payment-columns="counterparty account date type signatures purpose status amount" data-payments-directions data-payments-title data-amount-fields ')
    .replace(/\.\/operations-feed\/main\.js(?:\?[^"]*)?/, './operations-feed/kulich.js?v=9'))
  .replace('<!-- settings -->', fragment('<aside class="display-settings-bar"', '<div class="prototype-mode-switch" role="group" aria-label="Структура меню"')
    .replace('Вариант 2</button>', 'Вариант 2</button>\n          <button class="prototype-mode-pill" type="button" data-operations-feed-option="statuses" aria-pressed="false">Вариант 3</button>')))

cpSync('kulich-start.html', resolve(docs, 'kulich-start.html'))
cpSync('previews', resolve(docs, 'kulich/previews'), {recursive: true})
