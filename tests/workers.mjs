import { Worker } from 'node:worker_threads'
import { once } from 'node:events'
import { readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { createModel, defaults, predict, validRun } from '../src/engine.ts'

const dir = 'dist/assets/'
function start(name) {
  const file = readdirSync(dir).find(
    (f) => f.startsWith(name + '.worker-') && f.endsWith('.js'),
  )
  assert(file, 'Build first')
  const url = pathToFileURL(dir + file).href
  return new Worker(
    new URL(
      'data:text/javascript,' +
        encodeURIComponent(`
 import {parentPort} from 'node:worker_threads'
 import {readFile} from 'node:fs/promises'
 globalThis.self=globalThis
 globalThis.postMessage=x=>parentPort.postMessage(x)
 globalThis.fetch=async url=>new Response(await readFile(new URL(url)))
 await import('${url}')
 parentPort.on('message',data=>self.onmessage({data}))
 `),
    ),
  )
}
async function request(worker, run, action) {
  const next = once(worker, 'message')
  worker.postMessage({ run, action })
  const [data] = await next
  assert(!data.error, data.error)
  assert(validRun(data.run))
  return data
}
let worker = start('train')
try {
  const config = { ...defaults, optimizer: 'Adam', rate: 0.003 }
  const init = {
    model: createModel(config),
    config,
    name: 'test',
    history: [],
    step: 0,
  }
  const state = await request(worker, init, 'inspect')
  const batch = await request(worker, state.run, 'step')
  assert.equal(batch.run.step, 1)
  assert.deepEqual(batch.previous, init.model)
  const saved = JSON.parse(JSON.stringify(batch.run))
  const epoch = await request(worker, batch.run, 'epoch')
  assert.equal(epoch.run.step, 39)
  worker.postMessage({ run: epoch.run, action: 'epoch' })
  await worker.terminate()
  worker = start('train')
  const recovered = await request(worker, saved, 'epoch')
  assert.deepEqual(recovered.run, epoch.run)
  const metrics = await request(worker, recovered.run, 'test')
  assert.equal(metrics.test.length, 2)
  assert.deepEqual(metrics.run, epoch.run)
  assert.deepEqual(
    predict(metrics.run.model, metrics.validation[0].slice(0, 64)),
    predict(epoch.run.model, epoch.validation[0].slice(0, 64)),
  )
  console.log('Production training worker passed in a Node worker adapter')
} finally {
  await worker.terminate()
}
