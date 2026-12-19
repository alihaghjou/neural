import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { resolve, sep } from 'node:path'

const browser = await chromium.launch(
  process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {},
)
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  const root = resolve('dist')
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.hostname !== 'neuron.local') return route.abort()
    const path = resolve(
      root,
      '.' + (url.pathname === '/' ? '/index.html' : url.pathname),
    )
    if (!path.startsWith(root + sep)) return route.abort()
    if (!existsSync(path)) return route.fulfill({ status: 404, body: '' })
    if (path.endsWith('ready')) await new Promise((r) => setTimeout(r, 300))
    await route.fulfill({ path })
  })
  const goto = (hash) => page.goto('https://neuron.local/#' + hash)
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).click()
  const screenshots = [
    'dashboard',
    'path',
    'lesson/0',
    'lesson/1',
    'lesson/2',
    'lesson/3',
    'lesson/4',
    'lesson/5',
    'lesson/6',
    'playground',
    'math',
    'python',
    'training',
    'history',
    'map',
    'projects',
    'glossary',
    'notes',
    'settings',
  ]
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 940 })
    for (const hash of screenshots) {
      await goto(hash)
      await page.locator('main').waitFor()
      await page.waitForFunction(
        () =>
          !document
            .querySelector('main')
            ?.textContent.includes('Loading workspace'),
      )
      await page.waitForTimeout(350)
      if (width < 961 && hash.startsWith('lesson/')) await click('Visualize')
      if (hash === 'lesson/4') {
        await page
          .locator('.trace')
          .getByRole('button', { name: 'Next', exact: true })
          .click()
        await page
          .locator('.trace')
          .getByText('2. Weight each signal')
          .waitFor()
      }
      if (hash === 'projects') await page.locator('canvas').first().waitFor()
      await page.screenshot({
        path: 'screenshots/' + width + '-' + hash.replace('/', '-') + '.png',
        fullPage: true,
      })
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        hash + ' overflows at ' + width,
      )
    }
  }
  await goto('dashboard')
  await page.getByText('Continue learning').click()
  await page.getByLabel('Answer', { exact: true }).fill('-1')
  await click('Check answer')
  await page.getByText('Correct. -1').waitFor()
  await page.reload()
  await page.getByRole('button', { name: /✓ Rules/ }).waitFor()
  await goto('lesson/1/2')
  await click('Guided Learning')
  for (let i = 0; i < 9; i++) await click('Next')
  await page.getByText('Implement the neuron →').waitFor()
  await goto('training')
  await click('One epoch')
  await page.getByText(/Epochs completed 1/).waitFor()
  await click('Save checkpoint')
  await goto('history')
  await page.getByText('Restore checkpoint →').click()
  await page.getByText(/Epochs completed 1/).waitFor()
  await goto('python')
  await click('Run code')
  await click('Stop')
  await page.getByText('Stopped', { exact: true }).waitFor()
  if (existsSync('dist/pyodide/ready')) {
    for (let i = 0; i < 35; i++) {
      await goto('python/' + i)
      await page.locator('.monaco-editor').first().waitFor()
      await click('Reveal solution')
      await click('Run tests')
      await page
        .getByText(/Tests passed/)
        .first()
        .waitFor({ timeout: 95000 })
    }
  } else
    console.warn(
      'Skipped browser Python parity. Run npm run python:setup before building.',
    )
  await goto('projects')
  const pending = page.waitForEvent('download')
  await click('Export standalone HTML')
  const html = await readFile(await (await pending).path(), 'utf8')
  await page.goto('about:blank')
  await page.setContent(html)
  await page.locator('button').click()
  assert.equal((await page.locator('pre').textContent()).split('\n').length, 10)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('https://neuron.local/')
  await page.reload()
  await page.getByText('Continue learning').waitFor()
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
