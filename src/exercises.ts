export interface Exercise {
  title: string
  signature: string
  hint: string
  solution: string
  tests: string
  example: string
}
function exercise(
  title: string,
  signature: string,
  hint: string,
  solution: string,
  example: string,
  tests: string,
): Exercise {
  return { title, signature, hint, solution, example, tests }
}
export const exercises = [
  exercise(
    'Nearest class template',
    'classify(X, y, image)',
    'Average each class along axis 0. Return the label of the closest mean.',
    `labels = np.unique(y)
means = np.array([X[y == k].mean(axis=0) for k in labels])
return labels[np.argmin(((means-image)**2).sum(axis=1))]`,
    'classify(X_train, y_train, X_val[0])',
    `assert classify(np.array([[0],[2],[8]]),np.array([3,3,7]),[3]) == 3
assert np.mean([classify(X_train,y_train,x)==t for x,t in zip(X_val[:60],y_val)]) > .7`,
  ),
  exercise(
    'Dot product',
    'dot(x, w)',
    'Multiply corresponding entries and sum.',
    'return np.sum(x*w)',
    'dot(np.array([1,2]),np.array([3,4]))',
    'check(dot(np.array([1,-3]),np.array([4,2])),-2)',
  ),
  exercise(
    'ReLU',
    'relu(x)',
    'Keep positive entries unchanged.',
    'return np.maximum(x,0)',
    'relu(np.arange(-3,4))',
    'check(relu(np.arange(-2,3)),[0,0,0,1,2])',
  ),
  exercise(
    'Sigmoid',
    'sigmoid(x)',
    'Divide one by one plus the exponential of negative x.',
    'return 1/(1+np.exp(-x))',
    'sigmoid(np.arange(-3,4))',
    'check(sigmoid(np.array([0.,1.])),[.5,.7310585786])',
  ),
  exercise(
    'Mean squared error',
    'mse(pred, y)',
    'Square before averaging.',
    'return np.mean((pred-y)**2)',
    'mse(np.array([1,3]),np.array([2,0]))',
    'check(mse(np.array([2,4]),np.array([1,7])),5.)',
  ),
  exercise(
    'Linear regression',
    'fit(x, y, rate, steps)',
    'Start both parameters at zero. Average twice the residual times the input for the slope gradient.',
    `w = b = 0.
for _ in range(steps):
    d = 2*(w*x+b-y)
    w -= rate*np.mean(d*x)
    b -= rate*np.mean(d)
return np.array([w,b])`,
    'fit(np.arange(-2,3),np.arange(-2,3)*2+1,.1,100)',
    'check(fit(np.arange(-2,3),np.arange(-2,3)*3-2,.1,100),[3,-2])',
  ),
  exercise(
    'Matrix multiplication',
    'matmul(A, B)',
    'Each row meets each column.',
    'return A @ B',
    'matmul(np.eye(2),np.ones((2,3)))',
    'check(matmul(np.array([[1,2]]),np.array([[3],[4]])),[[11]])',
  ),
  exercise(
    'Artificial neuron',
    'neuron(x, w, b)',
    'Apply ReLU after adding the bias.',
    'return max(0,x @ w+b)',
    'neuron(np.array([2,1]),np.array([1,-3]),2)',
    'check(neuron(np.ones(2),np.array([3,2]),-2),3)\ncheck(neuron(np.ones(2),np.ones(2),-4),0)',
  ),
  exercise(
    'Dense layer',
    'dense(X, W, b)',
    'Each row of W is one output unit.',
    'return X @ W.T + b',
    'dense(np.eye(2),np.ones((3,2)),np.arange(3))',
    'check(dense(np.array([[1,2]]),np.array([[3,4]]),np.array([5])),[[16]])',
  ),
  exercise(
    'Stable softmax',
    'softmax(z)',
    'Subtract the largest entry in each row. Keep the reduced dimension.',
    `e = np.exp(z-z.max(axis=-1,keepdims=True))
return e/e.sum(axis=-1,keepdims=True)`,
    'softmax(np.array([1,3,2]))',
    'check(softmax(np.array([[1000,1000],[1,2]])),[[.5,.5],[.26894142,.73105858]])',
  ),
  exercise(
    'Forward propagation',
    'forward(X, W, b, V, c)',
    'Use ReLU between dense layers, then stable softmax. Matrices store neurons by column.',
    `h = np.maximum(0,X@W+b)
z = h@V+c
e = np.exp(z-z.max(axis=1,keepdims=True))
return e/e.sum(axis=1,keepdims=True)`,
    'forward(X_val[:1],*init())',
    'check(forward(np.array([[-1,1]]),np.eye(2),0,np.eye(2),0),[[.26894142,.73105858]])\nassert forward(X_val[:2],*init()).shape==(2,10)',
  ),
  exercise(
    'Cross-entropy',
    'ce(p, y)',
    'Select the true class probability in each row before taking logs.',
    'return -np.log(p[np.arange(len(y)),y]).mean()',
    'ce(np.array([[.2,.8]]),[1])',
    'check(ce(np.array([[.1,.9],[.5,.5]]),[1,0]),-.5*np.log(.45))',
  ),
  exercise(
    'Train a digit network',
    'train(X, y, epochs)',
    'Return W, b, V, c from init() after manual mini-batch updates. Subtract the one-hot targets from probabilities.',
    `W,b,V,c = init()
rng = np.random.default_rng(42)
for epoch in range(epochs):
    for ids in np.array_split(rng.permutation(len(y)),39):
        x = X[ids]
        h = np.maximum(0,x@W+b)
        z = h@V+c
        e = np.exp(z-z.max(axis=1,keepdims=True))
        d = (e/e.sum(axis=1,keepdims=True)-np.eye(10)[y[ids]])/len(ids)
        dh = (d@V.T)*(h>0)
        V -= .1*h.T@d
        c -= .1*d.sum(axis=0)
        W -= .1*x.T@dh
        b -= .1*dh.sum(axis=0)
return W,b,V,c`,
    'accuracy(train(X_train,y_train,10))',
    'assert accuracy(train(X_train,y_train,10))>.8, "Validation accuracy below 80%. Check gradient signs and batch averaging."',
  ),
  exercise(
    'Backpropagate a dense layer',
    'backward(X, W, d)',
    'Given output gradient d return input, weight and bias gradients for X @ W + b.',
    'return d @ W.T, X.T @ d, d.sum(axis=0)',
    'backward(np.eye(2),np.ones((2,1)),np.ones((2,1)))',
    'dx,dw,db=backward(np.array([[2,3]]),np.ones((2,1)),np.array([[4]]))\ncheck(dx,[[4,4]])\ncheck(dw,[[8],[12]])\ncheck(db,[4])',
  ),
  exercise(
    'Normalize ink',
    'normalize(p)',
    'There are 16 subpixels in each cell.',
    'return p/16',
    'normalize(np.array([0,8,16]))',
    'check(normalize(np.array([4,12])),[.25,.75])',
  ),
  exercise(
    'Flatten a batch',
    'flatten(X)',
    'Preserve the leading batch dimension.',
    'return X.reshape(len(X),-1)',
    'flatten(np.arange(8).reshape(2,2,2))',
    'check(flatten(np.arange(12).reshape(3,2,2)),np.arange(12).reshape(3,4))',
  ),
  exercise(
    'Squared distances',
    'distance(X,q)',
    'Subtract the query from each row, then reduce features.',
    'return ((X-q)**2).sum(axis=1)',
    'distance(np.eye(2),np.array([0,0]))',
    'check(distance(np.array([[3,4],[0,1]]),np.zeros(2)),[25,1])',
  ),
  exercise(
    'Debug the threshold',
    'decide(p,t)',
    'Classify ties as positive.',
    'return (p>=t).astype(int)',
    'decide(np.array([.2,.5,.8]),.5)',
    'check(decide(np.array([.1,.4,.9]),.4),[0,1,1])',
  ),
  exercise(
    'Column centering',
    'center(X)',
    'Use the feature mean across examples.',
    'return X-X.mean(axis=0)',
    'center(np.eye(2))',
    'check(center(np.array([[2,1],[6,3]])),[[-2,-1],[2,1]])',
  ),
  exercise(
    'Cosine similarity',
    'cosine(a,b)',
    'Divide the dot product by both lengths. Return zero for zero length.',
    'd=np.linalg.norm(a)*np.linalg.norm(b)\nreturn a@b/d if d else 0',
    'cosine(np.ones(2),np.ones(2))',
    'check(cosine(np.array([1,0]),np.array([-3,4])),-.6)\ncheck(cosine(np.zeros(2),np.ones(2)),0)',
  ),
  exercise(
    'Fill in the transpose',
    'project(X,W)',
    'Store one unit per row of W.',
    'return X @ W.T',
    'project(np.eye(2),np.ones((3,2)))',
    'check(project(np.array([[1,2]]),np.array([[1,3],[2,4]])),[[7,10]])',
  ),
  exercise(
    'One-hot labels',
    'encode(y,k)',
    'Index an identity matrix with a vector of labels.',
    'return np.eye(k)[y]',
    'encode([2,0],3)',
    'check(encode([1,0],2),[[0,1],[1,0]])',
  ),
  exercise(
    'Stable log probabilities',
    'log_probs(z)',
    'Subtract each row maximum. Subtract log of the summed exponentials.',
    's=z-z.max(axis=1,keepdims=True)\nreturn s-np.log(np.exp(s).sum(axis=1,keepdims=True))',
    'log_probs(np.array([[1,1]]))',
    'check(log_probs(np.array([[1000.,-1000.]])),[[0,-2000]])',
  ),
  exercise(
    'Central difference',
    'slope(f,x,h)',
    'Evaluate the function on both sides. Divide by total width.',
    'return (f(x+h)-f(x-h))/(2*h)',
    'slope(lambda x:x*x,2,.001)',
    'check(slope(lambda x:x**3,-2,.0001),12)',
  ),
  exercise(
    'Debug a loss derivative',
    'mse_grad(p,y)',
    'Differentiate mean squared error with respect to each prediction.',
    'return 2*(p-y)/len(p)',
    'mse_grad(np.ones(3),np.zeros(3))',
    'check(mse_grad(np.array([3,1,2]),np.array([0,4,2])),[2,-2,0])',
  ),
  exercise(
    'ReLU backward',
    'relu_grad(z,d)',
    'Use zero slope at the corner.',
    'return d*(z>0)',
    'relu_grad(np.arange(-2,3),np.ones(5))',
    'check(relu_grad(np.array([-2,0,1]),np.array([4,5,6])),[0,0,6])',
  ),
  exercise(
    'Sigmoid backward',
    'gate_grad(a,d)',
    'a already contains sigmoid outputs. Apply the chain rule.',
    'return d*a*(1-a)',
    'gate_grad(np.array([.5,.1]),2)',
    'check(gate_grad(np.array([.25,.5]),4),[.75,1])',
  ),
  exercise(
    'Softmax and cross-entropy backward',
    'output_grad(p,y)',
    'Subtract one-hot labels then average over the batch.',
    'return (p-np.eye(p.shape[1])[y])/len(y)',
    'output_grad(np.array([[.2,.8]]),[1])',
    'check(output_grad(np.array([[.5,.5],[.3,.7]]),[0,1]),[[-.25,.25],[.15,-.15]])',
  ),
  exercise(
    'Debug SGD',
    'update(w,d,rate)',
    'Descend along the negative slope. Do not mutate the parameters.',
    'return w-rate*d',
    'update(np.array([.75]),np.array([.2]),.1)',
    'w=np.array([1.,-2.])\ncheck(update(w,np.array([2,1]),.5),[0,-2.5])\ncheck(w,[1,-2])',
  ),
  exercise(
    'Momentum step',
    'momentum(w,v,g,r)',
    'Return updated weights and velocity using 90% retention.',
    'v=.9*v+g\nreturn w-r*v,v',
    'momentum(1,2,1,.1)',
    'check(momentum(2,-1,2,.5),[1.45,1.1])',
  ),
  exercise(
    'L2 derivative',
    'regularize(w,d,lam)',
    'Add the derivative of half the squared norm times lam.',
    'return d+lam*w',
    'regularize(np.ones(2),np.zeros(2),.1)',
    'check(regularize(np.array([-2,3]),np.ones(2),.2),[.6,1.6])',
  ),
  exercise(
    'Confusion matrix',
    'confusion(y,p,k)',
    'Rows are targets. Count repeated index pairs correctly.',
    'm=np.zeros((k,k),dtype=int)\nnp.add.at(m,(y,p),1)\nreturn m',
    'confusion([0,1,1],[0,1,0],2)',
    'check(confusion([0,0,0,1],[1,1,0,1],2),[[1,2],[0,1]])',
  ),
  exercise(
    'Precision, recall and F1',
    'metrics(tp,fp,fn)',
    'Return three ratios. A zero denominator should return zero.',
    'p=tp/(tp+fp) if tp+fp else 0\nr=tp/(tp+fn) if tp+fn else 0\nreturn p,r,2*p*r/(p+r) if p+r else 0',
    'metrics(8,2,8)',
    'check(metrics(6,2,6),[.75,.5,.6])\ncheck(metrics(0,0,0),[0,0,0])',
  ),
  exercise(
    'Shift without wraparound',
    'shift(image)',
    'Move ink right one column. Leave the first column empty.',
    'out=np.zeros_like(image)\nout[:,1:]=image[:,:-1]\nreturn out',
    'shift(np.eye(4))',
    'check(shift(np.array([[1,2,3],[4,5,6]])),[[0,1,2],[0,4,5]])',
  ),
  exercise(
    'Mini-project · top three',
    'rank(p)',
    'Return indices in decreasing probability order. Keep original order on ties.',
    'return np.argsort(-p,kind="stable")[:3]',
    'rank(np.array([.1,.4,.2,.3]))',
    'check(rank(np.array([.1,.3,.3,.3])),[1,2,3])',
  ),
]
export const setup = `import numpy as np
def check(value, expected):
    assert np.shape(value)==np.shape(expected), f"Expected shape {np.shape(expected)}, received {np.shape(value)}. Check the reduction axis."
    np.testing.assert_allclose(value, expected, rtol=1e-5,atol=1e-7,err_msg="Compare shape, sign and scale with the expected values")
def init():
    rng=np.random.default_rng(42)
    return rng.normal(0,.18,(64,32)),np.zeros(32),rng.normal(0,.25,(32,10)),np.zeros(10)
def accuracy(params):
    W,b,V,c=params
    return (np.argmax(np.maximum(0,X_val@W+b)@V+c,axis=1)==y_val).mean()
def load(rows):
    a=np.asarray(rows)
    return a[:,:-1],a[:,-1].astype(int)
X_train,y_train=load(training.to_py())
X_val,y_val=load(validation.to_py())`
export function codeFor(e: Exercise, solve = false) {
  const starter: Record<string, string> = {
    decide: 'return (p>t).astype(int)',
    mse_grad: 'return 2*(y-p)',
    project: 'return X @ ...',
    update: 'return w+rate*d',
    normalize: 'return p / ...',
  }
  const call =
    e === exercises[12]
      ? 'params = train(X_train,y_train,10)\nresult = accuracy(params)'
      : 'result = ' + e.example
  return (
    'import numpy as np\n\ndef ' +
    e.signature +
    ':\n    ' +
    (solve
      ? e.solution.replaceAll('\n', '\n    ')
      : (starter[e.signature.split('(')[0]] ?? 'pass  # implement here')) +
    '\n\n' +
    call +
    '\nprint(result)'
  )
}

export const serializeParams = `import json
def serialize(params):
    W,b,V,c = params
    return json.dumps(dict(regression=False,activation="relu",layers=[
        dict(w=W.T.tolist(),b=b.tolist()), dict(w=V.T.tolist(),b=c.tolist())]))
serialize(params) if "params" in globals() else "null"`

export function nativeSource(code: string, exercise: Exercise) {
  const helpers = setup.slice(0, setup.indexOf('X_train,y_train=load'))
  return (
    helpers +
    `
from scripts.train import dataset
training,validation = dataset()
X_train,y_train = load(training)
X_val,y_val = load(validation)

` +
    code +
    '\n' +
    exercise.tests +
    '\nprint("Checks passed")\n'
  )
}
export function cost(index: number) {
  if (index === 0)
    return 'The reference scans the labels for every class, then averages features. With N examples, K classes and D features this costs O(NK + ND + KD), excluding sorting the labels.'
  if ([6, 8, 10, 12, 13].includes(index))
    return 'A dense product costs O(B × I × O) for B rows, I inputs and O outputs. Add this cost across layers. Training repeats forward and backward work for every batch.'
  if (index === 5)
    return 'Each step scans all examples twice. N examples and T steps take O(N × T) time.'
  if (index === 20 || index === 15)
    return 'A transpose or compatible reshape usually changes only metadata. Materializing a copy touches every element. Projection then costs one dot product per output.'
  if (index === 34)
    return 'A full stable sort of K classes costs O(K log K). Keeping just three running candidates can be linear.'
  if (index === 23)
    return 'Two function evaluations per coordinate. Checking all P parameters this way needs 2P forward passes.'
  if (index === 31)
    return 'Initializing K² counters and tallying N predictions costs O(K² + N).'
  if (index === 21)
    return 'N examples and K classes materialize an N × K array plus a K × K identity table.'
  if ([29, 32].includes(index))
    return 'These scalar examples use a constant number of operations.'
  return 'The main operation visits each of N processed elements a fixed number of times, so time grows linearly, O(N).'
}
