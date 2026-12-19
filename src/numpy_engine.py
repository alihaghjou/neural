import numpy as np
import json

def backward(layers, activation, regression, rows):
    data = np.asarray(rows)
    states = [data[:, :-1]]
    y = data[:, -1]
    weights = []
    for i, layer in enumerate(layers):
        w = np.asarray(layer['w'])
        weights.append(w)
        z = states[-1] @ w.T + layer['b']
        if i < len(layers)-1:
            if activation == 'relu':
                z = np.maximum(0, z)
            elif activation == 'tanh':
                z = np.tanh(z)
            elif activation == 'sigmoid':
                z = 1/(1+np.exp(-z))
        elif not regression:
            e = np.exp(z-z.max(axis=1, keepdims=True))
            z = e/e.sum(axis=1, keepdims=True)
        states.append(z)
    d = 2*(z-y[:,None]) if regression else z-np.eye(z.shape[1])[y.astype(int)]
    d /= len(rows)
    grad = []
    for w, x in zip(weights[::-1], states[-2::-1]):
        grad.append(dict(w=(d.T @ x).tolist(), b=d.sum(axis=0).tolist()))
        d = d @ w
        if activation == 'relu':
            d *= x > 0
        elif activation == 'tanh':
            d *= 1-x*x
        elif activation == 'sigmoid':
            d *= x*(1-x)
    return json.dumps(grad[::-1])
