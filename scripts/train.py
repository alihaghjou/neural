"""Standalone NumPy training and evaluation. Run from the repository root."""
import argparse
import json
from pathlib import Path
import sys
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'src'))
from numpy_engine import backward


def shuffle(rows, seed):
    a = rows.copy()
    for i in range(len(a) - 1, 0, -1):
        seed = (1664525 * seed + 1013904223) % 2**32
        j = seed * (i+1) // 2**32
        a[[i, j]] = a[[j, i]]
    return a


def dataset():
    data = shuffle(np.loadtxt(ROOT / 'src/digits.csv', delimiter=','), 42)
    data[:, :64] /= 16
    return data[576:], data[270:576]


def evaluate(layers, rows):
    x = rows[:, :64]
    for i, layer in enumerate(layers):
        scores = x @ np.asarray(layer['w']).T + layer['b']
        if i == 0:
            x = np.maximum(scores, 0)
    scores -= scores.max(axis=1, keepdims=True)
    logp = scores - np.log(np.exp(scores).sum(axis=1, keepdims=True))
    labels = rows[:, 64].astype(int)
    return -logp[np.arange(len(rows)), labels].mean(), (logp.argmax(axis=1) == labels).mean()


def train(epochs=25):
    training, validation = dataset()
    rng = np.random.default_rng(42)
    layers = [dict(w=rng.normal(0, np.sqrt(2/n), (k, n)), b=np.zeros(k))
              for n, k in [(64, 32), (32, 10)]]
    for epoch in range(epochs):
        rows = shuffle(training, 43 + epoch)
        for i in range(0, len(rows), 32):
            gradients = json.loads(backward(layers, 'relu', False, rows[i:i+32]))
            for layer, g in zip(layers, gradients):
                for key in layer:
                    layer[key] -= .1 * np.array(g[key])
        loss, accuracy = evaluate(layers, validation)
        print(f'{epoch+1:2}  validation loss {loss:.6f}  accuracy {accuracy:.4%}')
    return json.dumps(dict(layers=layers, activation='relu', regression=False),
                      default=lambda a: a.round(10).tolist(), allow_nan=False)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', default='neuron-model.json')
    parser.add_argument('--epochs', type=int, default=25)
    args = parser.parse_args()
    if not 1 <= args.epochs <= 2000:
        parser.error('Choose 1 to 2000 epochs')
    result = train(args.epochs)
    with open(args.output, 'x') as file:
        file.write(result)
