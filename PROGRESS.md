# Neuron · Week 1 second development phase

The production bundle builds. Native numerical tests and the Node worker checks pass. Real-browser acceptance is still open. Week 2 onward remains planned.

## Implemented

| Area | Current behavior |
| --- | --- |
| Learning | Seven days, 53 addressable concepts, 53 adjustable calculations with Python equivalents, contextual vocabulary, related lessons, authored misconceptions and daily workshops. The original 25 IDs remain valid. |
| Guided Learning | Six stages per concept, with a ten-step neuron lesson. Timeline, replay, previous/next, further explanation, calculations, code, questions and a switch back to free exploration. |
| Day 5 | A selectable two-input, two-hidden, one-output sigmoid network with linear output and squared loss. The graph has 16 steps, reverse sensitivities, adjustable speed, keyboard-selectable operations, editable signals and parameters, central differences, a manual update challenge, vectorized Python highlighting, second pass and loss comparison. The old classifier remains available. |
| Interactive labs | Additional keyboard camera controls and double-click focus, a matrix interpolation slider, activation and derivative curves, manual point entry and undo, landscape backstep, live weight inspection and historical metric scrubbing. Existing Three.js and SVG views retained. |
| Python | 35 challenges including debugging, fill-ins and projects. Numerical checks, shape information, cost notes, hints, reference code, native exercise export and a NumPy/JS prediction comparison for the digit exercise. Local runtime asset installer and a separate native training CLI. |
| Experiments | Thirteen controlled questions. Prediction before execution, paired training in a dedicated worker, overlay metrics, observed results, interpretation, conclusion, saved records and repeat with a new seed. History still restores original checkpoints. |
| Assessment | Accepts all authored quiz keys including uppercase choices. Specific misconception feedback plus topic hints, graph reading and weight update checks, separate lesson and project records, adjustable 1/3/7/14/30-day schedule and evidence-based project rubrics. |
| Layout | Independent side toggles, desktop resizing, focus view, narrow-screen tabs and keyboard controls. No change to the existing dark visual identity. |

## Verified

- Node 24.11.0 and npm 11.21.3 on Darwin arm64. All declared direct packages resolved. npm run verify, npm run typecheck and npm run build succeeded. Vite reported non-fatal Motion module directive warnings.
- **22 tests passed in four Vitest files** with NUMPY_PYTHON pointing to an installed NumPy interpreter. These covered splits, gradients, finite differences, softmax, convergence, checkpoint continuation, serialized inference, JS/NumPy equivalence, all 35 reference exercises and native challenge exports, every slider position against its Python expression, all authored quiz keys, related links, review scheduling, backup validation and the standalone script in a VM. IndexedDB tests use a mock. The standalone canvas test uses a simulated context.
- `npm run test:workers` passed using the built training worker with a Node worker adapter and file-backed fetch. It exercised inspect, batch, epoch, termination, recovery from a saved Adam checkpoint, deterministic replay and the final evaluation command. It is not a test of browser scheduling or Python cancellation.
- `scripts/train.py` independently reproduced the shipped model byte for byte. The current model reached 295 correct predictions out of 306 validation rows (96.4%) at epoch 25 with validation cross-entropy 0.134018. The training split is 1,221 observations and the separate test split has 270. No test result was used to select the model.
- All 13 paired presets completed at seed 42 in the test suite. The zero-rate arm kept the same four metrics for all epochs. The shifted-image comparison produced identical training loss curves and validation accuracies of 94.12% unshifted and 37.25% shifted. These are measurements of one configuration, not general performance guarantees.
- A temporary jsdom harness loaded the built application, visited all 13 sections and all seven lessons, opened the guided calculation, code and assessment for every concept, walked through the 16 graph stages, applied an update and saved a checkpoint after one epoch. The harness provided substitutes for DOM, worker, canvas and file APIs. It did not inspect actual pixels or establish browser compatibility.

## Environment findings and unverified behavior

1. curl could not resolve the npm registry, GitHub or jsDelivr. The Pyodide installer failed at the first DNS lookup, before any assets were installed. Browser Python still requires a successful setup or working CDN access. React Three Fiber and Drei were unavailable in the package cache. Existing direct Three.js adapters were retained.
2. A bare Node loopback socket failed with EPERM before Vite was involved. Playwright 1.62.1 expects Chromium build 1234. The cached build is 1255. An explicit launch of that cached executable failed during macOS Mach port registration before the first page. Sandbox policy does not permit raising these permissions. No OS security settings were changed.
3. **No real-browser pass and no screenshots.** The Playwright script now targets every section, all seven days, three viewport sizes, checks navigation, a guided path, persistence, cancellation, training, restoration and HTML export, and includes a conditional local Pyodide exercise loop. The script itself needs a real-browser run. Touch, WebGL alignment, Safari, screen readers, mobile overflow, Monaco selection, Python recovery and fully disconnected operation remain unverified.
4. Concept-specific examples share a common structure. Many lessons still use their daily laboratory and do not provide a unique animated lecture for every concept. The inline dictionary is selective. The step animation and camera controls vary across diagrams. The graph and Monaco inspector are richest on Day 5. Full multi-view inspection of every operation is not implemented.
5. Daily checks are short, not full examination banks. Practical rubrics combine numerical evidence and self-attestation. The app cannot verify unaided authorship or score free-form explanations automatically. Preset comparisons support repeat with a new seed, not arbitrary multi-factor experimental design. User Python is trusted code. The execution timeout does not impose a hard memory limit.

## Local commands

Run these from the project root on the Mac. See [README](README.md) for Python environment creation and native fallback instructions.

```sh
npm install
npm run verify
npm run browser:install
npm run python:setup
npm run dev
```

Run validation in another terminal after the one-time setup.

```sh
npm run typecheck
npm run build
NUMPY_PYTHON=.venv/bin/python npm test
npm run test:workers
npm run browser
```

## Next development phase

Prioritize real-browser QA on Apple Silicon. Inspect the screenshots under screenshots/ and validate native IndexedDB restoration, the disconnected Python path, touch input and the 16-stage graph at each viewport. Extend the remaining daily lessons with custom animated walkthroughs and larger diagnostic exams. Keep the current numerical fixtures as regression gates. [Architecture and authoring guide](ARCHITECTURE.md) describes the additive storage fields and curriculum structure.
