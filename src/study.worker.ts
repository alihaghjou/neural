import csv from './digits.csv?url'
import { compare } from './studies'
self.onmessage = async ({
  data: { index, seed },
}: MessageEvent<{ index: number; seed: number }>) => {
  try {
    const res = await fetch(csv)
    if (!res.ok) throw Error('Cannot load digit dataset')
    postMessage({ results: compare(index, seed, await res.text()) })
  } catch (e) {
    postMessage({ error: String(e) })
  }
}
