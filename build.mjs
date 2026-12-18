import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const bundle = await build({
  entryPoints: ['src/main.ts', 'src/styles/main.css'],
  outdir: 'dist',
  bundle: true,
  minify: true,
  target: 'es2022',
  loader: { '.woff2': 'dataurl' },
  write: false,
})
const code = extension => bundle.outputFiles.find(f => f.path.endsWith(extension)).text
const licenses = await Promise.all(['@fontsource-variable/space-grotesk', '@fontsource/ibm-plex-mono']
  .map(name => readFile('node_modules/' + name + '/LICENSE', 'utf8')))
const page = (await readFile('src/index.html', 'utf8'))
  .replace('<!-- styles -->', () => '<style>' + code('.css') + '</style>')
  .replace('<!-- script -->', () => '<script>' + code('.js') + '</script>')
  .replace('<!-- fonts -->', () => '<!-- Font licenses\n' + licenses.join('\n') + '\n-->')
await mkdir('dist', { recursive: true })
await writeFile('dist/outward.html', page)
console.log('Built dist/outward.html')
