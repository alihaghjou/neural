# Neuron

A local study workspace for learning how dense neural networks work. Start at Dashboard → Continue learning. Use the sliders before reading the day’s worked solution, write your prediction in Notes and test it in a lab.

## Run locally

With Node 24 and npm 11 on macOS, from this directory run

```sh
npm install
npm run verify
npm run dev
```

Open the URL Vite prints. The install's prepare script copies Monaco assets to public/vs. If dependencies are already present but the editor assets are missing, run `npm run prepare`. This lockfile was assembled offline on Apple Silicon. Use npm install to resolve optional platform binaries on other machines.

The dataset, starter model, fonts and editor are local. The default trainer runs JavaScript in a module worker. Select NumPy and apply settings for manual NumPy forward and backward passes in Pyodide. Python exercises use a separate disposable worker. Run `npm run python:setup` once while online, before starting Vite or rebuilding dist, to download Pyodide 0.27.7, NumPy and wheel dependencies into public/pyodide. A ready marker selects local assets. Without it both Python workers use jsDelivr on demand. The installer was blocked by DNS in the development sandbox and still needs a browser test on your Mac. They do not require a key or account. Run trusted code only. A worker is a separate thread with access to the origin and network, not a security sandbox.

## Week 1 study workflow

Choose Interactive Lessons and switch between Guided Learning and Free Exploration. Each concept has a direct link such as `#lesson/1/2` for the single neuron. Select underlined words for definitions. Use Math to vary a numerical example and compare the Python expression. In the spatial views, arrow keys rotate, Shift and arrows pan, plus and minus adjust zoom, zero resets and double-click focuses. On mobile choose Visualize for labs.

Day 5 starts with a two-input sigmoid network and one linear output. Follow the 16 numbered operations. Select a connection to trace its contribution and check a numerical derivative. Advanced mode highlights the vectorized implementation in Monaco. The original softmax classifier is under the graph.

Experiments contains 13 paired studies. Record a prediction, run both conditions, inspect overlaid curves, and write an interpretation and conclusion before saving. The duplicate action changes the seed. Use Training Lab for custom single runs. Review intervals are adjustable in Settings. Each day's workshop contains a written project rubric. The final practical check uses your most recent trained digit checkpoint.

## Native Python fallback

On a Mac with Python 3 and NumPy support, use a project-local virtual environment. Keep the environment out of source control.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install numpy
.venv/bin/python scripts/train.py --output neuron-model.json
```

The script requires an unused output filename. Import that JSON under Final Projects → Training configuration. For a Python Lab challenge, choose Export native challenge, place the downloaded challenge.py at the repository root and run `.venv/bin/python challenge.py`. Inspect code before executing it. Native runs print their results locally and do not award browser credit. This option needs no local server or Pyodide.

## What to try

- Open Day 1, move the class means and compare a validation digit with its nearest training template. Switching on leakage deliberately contaminates that demonstration.
- On Day 3 start at (2,1) and compare rates 0.25 and 0.5. Drag the plot to rotate it. Shift-drag pans. Use the controls for zoom, reset and fullscreen.
- On Day 5 trace one example through a network. Compare the selected analytical weight gradient with the central difference before applying the update.
- In Training Lab, leave seed 42, train with default settings, and save a checkpoint. Open Experiments to restore it or draw with it. Select the model using validation metrics before running Final test.
- In Python Lab, select Train a digit network. The helper uses weight columns for units. Export Python weights converts them to the row convention used in Final Projects. Preserve the variable params in your program.
- Final Projects opens with a real starter network. Import a compatible JSON in Training configuration or reset and train. Export standalone HTML to run inference without a server or any dependencies.
- Cmd+K or Ctrl+K searches pages, lessons and concepts. Use Settings to back up your progress before switching browser, origin or port.

## Verification

```sh
npm run typecheck
npm run build
npm run test:workers
npm test
# Optional parity tests with Python and NumPy already installed
NUMPY_PYTHON=.venv/bin/python npm test
# Rebuild the starter weights from scratch
python3 tests/train.py
# Browser checks against dist, served by Playwright routing
npm run browser:install
npm run browser
```

`npm run browser` builds first and then runs Playwright. `npm run e2e` uses the existing build. The script serves files using request routing, blocks external requests, and writes screenshots at 390, 820 and 1440 pixels under screenshots/. For browser execution of all 35 references, run python:setup before building. Otherwise this part is skipped. CHROME_BIN may point to a compatible locally installed browser. Use the Playwright-managed version where possible.

The optional NumPy tests execute all reference exercises and compare the JavaScript engine with native Python. They do not validate Pyodide transport. See [PROGRESS.md](PROGRESS.md) for what has actually been run.

## Static deployment

Build and serve the full dist directory over HTTPS. Relative asset paths and hash navigation support a subdirectory without server rewrites. Preserve .js module MIME types and the vs directory. For local preview use `npx vite preview`. Opening dist/index.html via file URLs can block module workers. Only the exported standalone digit application is designed for direct file opening. A content security policy must allow workers and any Python runtime assets you choose to serve. Do not put unrelated sensitive services on the same origin as the code editor.

## Data

src/digits.csv is the decompressed scikit-learn digits dataset, 1,797 samples from the UCI Optical Recognition of Handwritten Digits collection by E. Alpaydin and C. Kaynak. See [UCI dataset](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and [bundled scikit-learn description](public/digits.rst). This subset is the original UCI test partition, split afresh for teaching. Its results are not comparable to official benchmark scores. The last column is the label. Each of the 64 preceding features counts ink in a 4 × 4 region. The app divides by 16. The drawn input approximates that preprocessing, so expect a distribution shift.

[Architecture and curriculum guide](ARCHITECTURE.md)
