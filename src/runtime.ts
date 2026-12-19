export async function python() {
  const local = new URL('../pyodide/', self.location.href)
  let url = local.href
  const ready = await fetch(new URL('ready', local))
    .then((r) => r.text())
    .catch(() => '')
  if (ready !== '0.27.7') url = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'
  const { loadPyodide } = await import(/* @vite-ignore */ url + 'pyodide.mjs')
  const py = await loadPyodide({ indexURL: url })
  await py.loadPackage('numpy')
  return py
}
