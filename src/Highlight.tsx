import Editor, { loader } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { useEffect, useState } from 'react'
loader.config({ paths: { vs: new URL('./vs', document.baseURI).href } })
export default function Highlight({
  code,
  line,
}: {
  code: string
  line: number
}) {
  const [instance, set] = useState<editor.IStandaloneCodeEditor>()
  useEffect(() => {
    if (!instance) return
    const marks = instance.createDecorationsCollection([
      {
        range: {
          startLineNumber: line,
          startColumn: 1,
          endLineNumber: line,
          endColumn: 1,
        },
        options: { isWholeLine: true, className: 'selected-line' },
      },
    ])
    instance.revealLineInCenterIfOutsideViewport(line)
    return () => marks.clear()
  }, [instance, line, code])
  return (
    <Editor
      height="285px"
      language="python"
      theme="vs-dark"
      value={code}
      onMount={set}
      options={{
        readOnly: true,
        minimap: { enabled: false },
        automaticLayout: true,
        scrollBeyondLastLine: false,
        wordWrap: 'on',
      }}
    />
  )
}
