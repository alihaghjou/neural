import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const base = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'
const dir = 'public/pyodide/'
await mkdir(dir, { recursive: true })
async function get(file, hash) {
  if (!/^[\w.+-]+$/.test(file)) throw Error('Invalid filename')
  const response = await fetch(base + file)
  if (!response.ok) throw Error(file + ' ' + response.status)
  const data = Buffer.from(await response.arrayBuffer())
  if (hash && createHash('sha256').update(data).digest('hex') !== hash)
    throw Error('Checksum mismatch for ' + file)
  await writeFile(dir + file, data)
  console.log(file)
}
await get('pyodide-lock.json')
await rm(dir + 'ready', { force: true })
const { packages } = JSON.parse(
  await readFile(dir + 'pyodide-lock.json', 'utf8'),
)
const queue = new Set(['numpy'])
for (const name of queue) {
  const pkg = packages[name]
  await get(pkg.file_name, pkg.sha256)
  for (const dep of pkg.depends) queue.add(dep)
}
for (const file of [
  'pyodide.mjs',
  'pyodide.asm.js',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
])
  await get(file)
await writeFile(dir + 'ready', '0.27.7')
