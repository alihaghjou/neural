import { python } from './runtime'
import { setup, serializeParams } from './exercises'
import { defaults, samples, split } from './engine'
import csv from './digits.csv?url'
self.onmessage = async ({
  data: { code, tests, project },
}: MessageEvent<{ code: string; tests: string; project: boolean }>) => {
  let output = ''
  try {
    const py = await python()
    py.setStdout({
      batched: (s: string) => {
        if (output.length < 16000) output += s.slice(0, 2000) + '\n'
      },
    })
    const rows = split(
      samples(defaults, await (await fetch(csv)).text()),
      defaults,
    )
    py.globals.set('training', rows.train)
    py.globals.set('validation', rows.val)
    py.runPython(setup)
    await py.runPythonAsync(code)
    if (tests) py.runPython(tests)
    const variables = py.runPython(
      `"\\n".join(k+" "+str(np.shape(v))+" = "+repr(v)[:300] for k,v in list(globals().items()) if not k.startswith("_") and isinstance(v,(float,int,np.number,np.ndarray,tuple)) and k not in ["X_train","X_val","y_train","y_val"])[:4000]`,
    )
    const plot = JSON.parse(
      py.runPython(
        `__import__('json').dumps(np.asarray(result).flatten()[:100].tolist() if isinstance(globals().get("result"),np.ndarray) else [])`,
      ),
    )
    const model = project ? JSON.parse(py.runPython(serializeParams)) : null
    const probabilities = model
      ? JSON.parse(
          py.runPython(`W,b,V,c=params
logits = np.maximum(0,X_val[0]@W+b)@V+c
exp_scores = np.exp(logits-logits.max())
json.dumps((exp_scores/exp_scores.sum()).tolist())`),
        )
      : null
    postMessage({
      output,
      variables,
      plot,
      model,
      probabilities,
      input: rows.val[0].slice(0, -1),
    })
  } catch (e) {
    postMessage({ output, error: String(e) })
  }
}
