import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
for (const f of ['public/vs/loader.js', 'src/digits.csv', 'src/starter.json'])
  if (!existsSync(f)) throw Error('Missing ' + f)
console.log('Node', process.version, process.platform, process.arch)
console.log(
  'Chromium',
  existsSync(process.env.CHROME_BIN || chromium.executablePath())
    ? 'installed (launch checked by npm run browser)'
    : 'run npm run browser:install',
)
console.log(
  'Python assets',
  existsSync('public/pyodide/ready')
    ? 'local'
    : 'CDN · npm run python:setup for offline use',
)
