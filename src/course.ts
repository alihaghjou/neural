import { additions } from './extensions'
export const days = [
  'Foundations of AI',
  'Mathematics & artificial neurons',
  'How machines learn',
  'Neural network architecture',
  'Backpropagation & training',
  'Evaluation & improvement',
  'Build & deploy your first AI',
]
export const projects = [
  'Classify digits by distance to a class average',
  'Implement one neuron with NumPy',
  'Fit a straight line from scratch',
  'Connect 64 inputs to 32 hidden units and 10 outputs',
  'Train the network using manual gradients',
  'Compare two runs on validation data',
  'Draw a digit and export a working classifier',
]
export const roadmap = [
  'PyTorch · tensors, autograd and training pipelines',
  'Classical ML · trees, forests, SVMs, clustering and features',
  'Convolution and computer vision',
  'Language and sequence models',
  'Tokenization, embeddings and vector search',
  'Self-attention and transformers',
  'Build a GPT-style language model',
  'Transfer learning and fine-tuning',
  'Retrieval and vector databases',
  'Agents · tools, memory, planning and orchestration',
  'Deployment, optimization and evaluation',
]
export const number = (n: number) => String(n + 1).padStart(2, '0')
export type Concept = [
  title: string,
  intuition: string,
  analogy: string,
  formula: string,
  worked: string,
  task: string,
  answer: string,
  hint: string,
  deeper: string,
]
export const concepts: Concept[][] = [
  [
    [
      'Rules and intelligence',
      'An AI system uses observations to choose an action toward a goal. A handwritten rule can be intelligent in a narrow setting. Machine learning instead fits adjustable numbers called parameters to examples.',
      'A mail filter can follow a blocked-word list or learn how strongly each word predicts spam.',
      's=2x-1',
      'Let x count suspicious links and s be the score. Flag a message if s is positive. Two links score 2 × 2 − 1 = 3.',
      'Predict the score with no links.',
      '-1',
      'The constant remains when the input vanishes.',
      'Try drawing points on the wrong side of a fixed rule. A learned boundary can move, but its shape still limits what it can represent. Deep learning stacks learned transformations so later stages can detect combinations of earlier patterns.',
    ],
    [
      'Features, labels and datasets',
      'A dataset collects examples. Each row has measured features and may have a target label. Classification chooses a category. Regression predicts a numerical quantity where distances matter.',
      'The ink in each square is a feature. A digit label names a class even though it looks like a number.',
      '8\\times 8=64',
      'Flatten by reading rows left to right. In zero-based indexing, row 2 column 3 goes to 2 × 8 + 3 = 19.',
      'Which index holds row 4, column 2?',
      '34',
      'Skip four full rows first.',
      'Flattening preserves every value, but a dense layer has to learn which pixels are neighbors. Shuffle columns consistently and the information remains. Shuffle each image independently and spatial meaning disappears.',
    ],
    [
      'Where feedback comes from',
      'Supervised learning uses known answers. Unsupervised learning discovers structure without those answers. Reinforcement learning uses rewards following actions, sometimes much later.',
      'A teacher marking each digit, a librarian grouping similar pages, and a player learning from the final score receive different feedback.',
      'R=2+0-1',
      'Here R is total reward over three moves. Two points earned and one lost give 1.',
      'Which approach groups unlabeled writing styles? supervised | unsupervised | reinforcement',
      'unsupervised',
      'There is no answer key and no sequence of actions.',
      'A cluster may capture pen thickness rather than digit identity. Always compare the learning signal to the goal. Rewards can encourage unintended shortcuts too.',
    ],
    [
      'Splits and leakage',
      'Train on one partition, choose settings on validation examples, then measure once on an untouched test set. Leakage lets information about unseen answers influence fitting.',
      'Practicing with tomorrow’s exam sheet gives a misleading estimate of readiness.',
      'd^2=(x-a)^2+(y-b)^2',
      'For a point (x,y) and prototype (a,b), squared distance adds squared coordinate gaps. From (1,2) to (4,6) the result is 9 + 16 = 25. Average each class using training rows only.',
      'Squared distance between (1,3) and (3,4)?',
      '5',
      'Square both gaps before adding.',
      'Nearest-template classification assumes each class has one center. Two very different ways of writing a 4 may average into an implausible shape. Compare the nearest two distances on mistakes.',
    ],
  ],
  [
    [
      'Scalars, vectors and tensors',
      'A scalar is one value. A vector is an ordered list, a matrix a table, and a tensor a multidimensional array. Shapes tell you which operations fit.',
      'A stack of grayscale photographs has axes for sample, row and column.',
      'u+v=(1+3,2-1)',
      'Two displacements u=(1,2) and v=(3,−1) compose to (4,1). Follow the arrows tip to tail.',
      'How many scalars are in five 8 × 8 images?',
      '320',
      'Multiply all three axis lengths.',
      'A batch shaped (5,64) and a tensor shaped (5,8,8) can share the same memory. A reshape changes indexing. A transpose exchanges axes.',
    ],
    [
      'Dot products and matrices',
      'A dot product measures alignment by multiplying corresponding coordinates and summing. Matrix multiplication uses one dot product for each output entry.',
      'A shopping basket dotted with unit prices gives the total. Each shop can have a different row of prices.',
      'u\\cdot v=u_1v_1+u_2v_2',
      'Subscripts select coordinates. For u=(2,1) and v=(3,−2), alignment is 6 − 2 = 4. A zero dot product means perpendicular directions for nonzero vectors.',
      'Dot (1,−2) with (4,3).',
      '-2',
      'The second term is negative.',
      'A linear transformation sends basis arrows to matrix columns. The angle cosine equals the dot product divided by both vector lengths. Normalizing removes length as a source of high similarity.',
    ],
    [
      'Weights, bias and activation',
      'A neuron weights its inputs, adds a bias to shift its threshold, then applies an activation. ReLU clips negative values to zero.',
      'Weights are gain knobs on a mixer. Bias adds a fixed offset even during silence.',
      'a=\\max(0,w\\cdot x+b)',
      'Write x for inputs, w for weights, b for bias and a for output. With x=(2,1), w=(1,−3), b=2 the sum is 1 and ReLU returns 1.',
      'What does ReLU return if the bias changes to −2?',
      '0',
      'Calculate the signed sum before clipping.',
      'Sigmoid maps a score to (0,1). Tanh maps to (−1,1). Both flatten at extremes, weakening gradients. ReLU keeps positive slopes but can stay inactive for every example.',
    ],
    [
      'Softmax competition',
      'Softmax converts a group of unrestricted scores called logits to probabilities that sum to one. Changing one score changes every probability.',
      'Divide a prize in proportion to positive tickets earned by each class.',
      'p_i=\\frac{e^{z_i}}{\\sum_j e^{z_j}}',
      'Here z is the vector of scores, i selects a class, e is the natural exponential base and the sum collects all classes j. Equal scores [2,2] give equal shares of 0.5.',
      'Four identical logits give what probability per class?',
      '0.25',
      'The shares must total one.',
      'Subtract the largest score before exponentiating. This divides every ticket count by the same number, preserving shares and avoiding overflow.',
    ],
  ],
  [
    [
      'Prediction, error and loss',
      'A function maps an input to an output. A prediction is the model output. Subtract the target to get signed error. Squaring prevents opposite errors from cancelling.',
      'A forecast two degrees too high and one two degrees too low both deserve a penalty.',
      'L=\\frac{1}{n}\\sum_i(\\hat y_i-y_i)^2',
      'L is mean squared error over n examples. The hat marks the prediction and y the target. Errors 1 and −3 give (1+9)/2=5.',
      'Find MSE for errors 2 and −2.',
      '4',
      'Average after squaring.',
      'For classification use cross-entropy, the negative natural logarithm of the probability assigned to the true class. A confident mistake costs much more than an uncertain guess.',
    ],
    [
      'Derivatives and gradients',
      'A derivative tells how fast output changes per tiny input change. A partial derivative varies one input while fixing the rest. The gradient lists partial derivatives and points uphill.',
      'Contour lines on a hiking map cross the steepest path at right angles.',
      'L=u^2+2v^2,\\quad \\nabla L=(2u,4v)',
      'The adjustable coordinates are u and v. The triangle symbol denotes the gradient. At (2,1) it is (4,4). The bowl models two parameters only.',
      'At (3,−2), what is the second gradient component?',
      '-8',
      'Hold u fixed and multiply v by four.',
      'Expanding the square after adding a small increment produces twice the coordinate times the increment plus its square. Dividing by the increment and shrinking it leaves twice the coordinate.',
    ],
    [
      'Gradient descent and learning rate',
      'Optimization searches for lower loss. Gradient descent subtracts a fraction of the gradient. Too small a step wastes iterations, too large a step can bounce across the valley.',
      'Walk downhill, measure the slope again, then adjust the next stride.',
      'u_{new}=u-\\eta(2u)',
      'The Greek letter eta is the learning rate. For u=3 and rate 0.1, the next coordinate is 3 − 0.6 = 2.4.',
      'For v=1 and rate 0.5 predict the next v on this bowl.',
      '-1',
      'The steeper coordinate uses 4v.',
      'For v the multiplier is one minus four times the rate. Its absolute value must be less than one for convergence. At exactly 0.5 the sign alternates forever.',
    ],
    [
      'Minima and saddles',
      'At a local minimum, nearby moves cannot lower loss. At a saddle, some directions descend and others climb even when the gradient is zero.',
      'A mountain pass rises toward either peak but descends into both valleys.',
      'f(u,v)=u^2-v^2',
      'At the origin this surface has zero slope. Moving one unit along u gives 1 while moving one along v gives −1.',
      'Is the origin a saddle or minimum? saddle | minimum',
      'saddle',
      'Look for a downhill direction.',
      'The interactive bowl has one global minimum. Real networks can have many dimensions, flat directions and equivalent solutions. Swapping two neurons and their outgoing connections preserves predictions.',
    ],
  ],
  [
    [
      'Dense layers and shapes',
      'An input layer carries features. A hidden layer constructs features and an output layer produces predictions. In a fully connected layer every output sees every input.',
      'Each judge scores every item using a different rubric.',
      'z=Wx+b',
      'W is a table with one row per neuron. x is the input column and b contains offsets. Three inputs feeding two outputs need six weights and two biases.',
      'How many parameters connect 64 inputs to 32 neurons?',
      '2080',
      'Each neuron has 65 parameters.',
      'For batches with examples in rows, multiply the input matrix on the right by the transpose of W. Broadcasting adds the same bias row to every example.',
    ],
    [
      'Forward propagation',
      'Feed one layer’s activations into the next. Inspect intermediate values before interpreting a final score.',
      'A production line transforms a part in stages.',
      'h=\\max(0,2x-1),\\quad z=3h',
      'Here h is a hidden activation, x the input and z the final score. At x=2 the stages give 3 then 9.',
      'Predict z for x=0.',
      '0',
      'Clip the hidden value first.',
      'Two affine layers without nonlinearity collapse into one matrix and one bias. No number of such layers can draw a curved boundary. Compare linear and tanh on XOR.',
    ],
    [
      'Logits to decisions',
      'Softmax preserves ordering. The largest probability selects the same winner as the largest logit.',
      'A race ranking stays unchanged when the same time is added to everyone.',
      '\\operatorname{argmax}(2,5,1)=1',
      'Argmax gives the zero-based index of the largest entry. Adding 100 to all three logits still selects index 1.',
      'Which index wins for [−4,−3,−1]?',
      '2',
      'Pick the least negative score.',
      'Growing all gaps by a common factor can raise confidence without changing the predicted class. Confidence alone is poor evidence of calibration.',
    ],
  ],
  [
    [
      'Graphs and the chain rule',
      'A computational graph records intermediate operations. Backpropagation starts at loss and moves backward, multiplying by local slopes and adding contributions at shared inputs.',
      'Trace the cost of a billing error through quantity, price and tax.',
      'z=wx+b,\\quad L=(z-y)^2',
      'With weight w=2, input x=3, bias b=0 and target y=5, prediction z=6. Loss L=1. The loss slope at z is 2. Multiply by x for the weight gradient 6.',
      'What is the bias gradient here?',
      '2',
      'Adding one to the bias adds one to z.',
      'Check a gradient by evaluating loss slightly above and below the parameter and dividing the difference by twice the perturbation. Avoid ReLU corners where there is no unique slope.',
    ],
    [
      'Mini-batches and epochs',
      'Full gradient descent processes all rows per update. Stochastic gradient descent can use one random row. A mini-batch averages several. One epoch visits the full training split.',
      'A poll estimates an entire population from a sample. Larger samples usually reduce noise.',
      '\\lceil 100/32\\rceil=4',
      'The brackets mean round up. The last batch has only four examples. Average by the actual batch size.',
      'Updates per epoch for 65 samples at batch size 16?',
      '5',
      'Do not discard the final sample.',
      'Compare runs by updates as well as epochs. Smaller batches change the number of updates per pass and may need a different learning rate.',
    ],
    [
      'Initialization and optimizers',
      'Random initial weights break symmetry. Momentum carries past gradients forward. Adam also tracks squared gradients to scale each parameter’s update.',
      'A rolling ball carries speed through small bumps.',
      'v_{new}=0.9v+g',
      'Here v is accumulated momentum and g the current gradient. Starting at v=2 with g=1 gives 2.8 before multiplying by the learning rate.',
      'If the next gradient is zero, what is the next velocity?',
      '2.52',
      'Keep 90% of 2.8.',
      'Repeatedly multiplying small slopes causes vanishing gradients. Large factors can explode. For ReLU, sampling with variance two divided by input width helps keep activation scales comparable across layers.',
    ],
  ],
  [
    [
      'Confusion matrix and accuracy',
      'Read each row as a true class and each column as a prediction. Accuracy is the fraction on the diagonal.',
      'A screening system that always says clear can appear accurate when positives are rare.',
      'A=(TP+TN)/N',
      'TP and TN count correct positives and negatives. N counts all examples. With 7 and 80 correct out of 100, accuracy A is 0.87.',
      'Accuracy with 82 correct out of 100?',
      '0.82',
      'Divide by the total.',
      'Inspect off-diagonal cells to see which classes are confused. A single average conceals systematic errors on a rare class.',
    ],
    [
      'Precision, recall and F1',
      'Precision asks how many positive predictions are right. Recall asks how many actual positives were found. F1 uses their harmonic mean.',
      'A search engine balances irrelevant results against missing useful pages.',
      'F_1=2PR/(P+R)',
      'P is precision and R recall. Eight true positives, two false alarms and eight misses give P=8/10 and R=8/16. F1 is about 0.615.',
      'With 6 true positives and 2 false positives, what is precision?',
      '0.75',
      'Only predicted positives belong in this denominator.',
      'Changing a decision threshold trades false alarms against misses. Choose it on validation data using the actual cost of mistakes.',
    ],
    [
      'Generalization and capacity',
      'Overfitting means fitting training quirks that fail to generalize. Underfitting leaves both losses high. Compare training and validation curves while changing one hyperparameter at a time.',
      'Memorizing a practice sheet fails on fresh questions.',
      'L_{total}=L+\\lambda\\sum_i w_i^2/2',
      'Lambda controls regularization. With one weight 2 and lambda 0.1, the extra loss is 0.2. The lab displays the data loss alone.',
      'If validation losses are [0.6,0.3,0.4], which epoch should you restore, counting from 1?',
      '2',
      'Find the lowest validation loss.',
      'Early stopping restores the best validation checkpoint. Dropout randomly suppresses some activations during training to reduce co-dependence. Disable it for ordinary inference.',
    ],
    [
      'Distribution shift',
      'Deployment inputs may differ from training examples. Augmentation creates plausible variations of training images.',
      'A reader used to upright text struggles with sideways writing.',
      'x_{new}=x+1',
      'Shift a column index x right by one. Column 7 falls outside the eight-column image and is clipped.',
      'Where does column 4 land?',
      '5',
      'Add the offset.',
      'In the lab shift a mistaken digit. A rotation that turns a 6 into a 9 can corrupt the label. Split before augmenting so siblings never cross partitions.',
    ],
  ],
  [
    [
      'Preprocessing and inference',
      'Inference uses fixed learned parameters. Training changes them. Reproduce the training scale, shape and feature order before predicting.',
      'A recipe measured in grams goes wrong if the scale reads ounces.',
      'x=p/16',
      'Raw pixel p ranges from 0 to 16. Divide by 16 for normalized input x. A raw value of 12 becomes 0.75.',
      'Normalize a pixel of 6.',
      '0.375',
      'Use the same divisor in Python and JavaScript.',
      'Centering removes some position variation but cannot repair every unfamiliar stroke. Test thin lines, blanks and symbols outside the training classes.',
    ],
    [
      'Serialization and deployment',
      'Serialization records weights, biases and activation names as portable values. Loading restores the forward computation. Deployment puts that computation beside the input interface.',
      'A musical score travels separately from the musicians who play it.',
      'N=(64+1)32+(32+1)10',
      'N counts 2,410 scalar parameters. The first term counts hidden weights and biases and the second counts output parameters.',
      'How many parameters belong to the output layer?',
      '330',
      'Each output receives 32 numbers and one bias.',
      'Export parameters and reload them. Compare all ten probabilities on the same input. A resumable Adam checkpoint also needs optimizer moments, update count and the data order.',
    ],
    [
      'Measure the finished product',
      'Track prediction quality and latency separately. A model can be fast, accurate on validation, and still fail on your handwriting.',
      'A road test checks a car beyond the workshop.',
      't=T/n',
      'Average latency t divides total time T by n predictions. 200 milliseconds for 100 predictions means 2 milliseconds each.',
      'Average milliseconds for 30 predictions in 90 ms?',
      '3',
      'Divide elapsed time by count.',
      'Draw each digit several ways and record the confusion pairs. Export the HTML, open it offline and compare the same strokes. Document failure cases alongside the training data source.',
    ],
  ],
]
export const projectExercise = [0, 7, 5, 10, 12, 12, 12]
export interface Workshop {
  investigate: string
  build: string
  audit: string
  check: Concept
}
export const workshops: Workshop[] = [
  {
    investigate:
      'Mark five points near each end of the plot. Record both class means by hand. Before adding an outlier far to the right of the blue points, predict which way the dividing line will move. Repeat with the fixed rule. Construct a dataset where class depends only on height. Explain why even the learned vertical boundary fails.',
    build:
      'In the template exercise, sketch two 8 × 8 grids before opening the solution. For each digit, select only rows with that label and average each column. Check the dimensions after every operation. Use the first validation row to calculate the squared differences at five pixels by hand. Sum across all 64 in code. Return the original class label even if some labels are missing.',
    audit:
      'Compare ten validation digits against the templates. Record the two closest classes for each mistake. Turn leakage on for those same examples. Explain why an identical prediction does not make the contaminated estimate trustworthy. Propose a split by writer for a deployment to new people.',
    check: [
      'Day check · distance',
      'Class templates compress training examples into representative vectors.',
      'Imagine a straight line of points.',
      'd^2=(x-a)^2',
      'For query x and template a, square their difference.',
      'Class A trained on [1,3], class B on [6,8]. Which template wins for 4? A | B',
      'A',
      'Average each pair first.',
      'A has mean 2 and squared distance 4. B has mean 7 and squared distance 9.',
    ],
  },
  {
    investigate:
      'Set input (2,1) and weights (−1,2). Explain the angle using the products. Drag the weights into alignment with the input. What happens to the grid? Reverse both weights and predict the ReLU output before changing bias. Find three distinct biases that make the output zero.',
    build:
      'Solve dot product, ReLU, sigmoid and neuron in Python. Implement the dot product once with a loop and once with vector operations. Verify both on a zero vector and a negative input. Add an assertion for matching lengths. Then find a weight and bias that implement a threshold on the sum of two inputs.',
    audit:
      'Write the equations for two neurons accepting the same three features. Stack their weights into rows. Predict the output shape for five examples. Use the matrix multiplication exercise to confirm. Explain why transposing the wrong matrix can silently work when dimensions happen to be equal.',
    check: [
      'Day check · bias',
      'A bias sets an activation threshold.',
      'A thermostat switches on above a chosen temperature.',
      'z=w x+b',
      'A weight w scales input x before adding bias b.',
      'For x=3 and w=−2, what bias makes the preactivation exactly zero?',
      '6',
      'Cancel the product.',
      'Only the zero crossing is unique. ReLU would also output zero for smaller biases.',
    ],
  },
  {
    investigate:
      'Start at (2,1). Make a table for rates 0.01, 0.25, 0.5 and 0.6. Calculate two updates for each before pressing Step. Record both coordinates and loss. Keep the previous path when resetting. Describe how a single learning rate can be safe on one axis and unstable on another.',
    build:
      'In the regression exercise generate targets from a known slope and intercept. Compute the initial errors and first step on paper. Print weights every ten steps. Add a constant to all targets and repeat. Explain why the slope stays similar when inputs have mean zero. Then add an outlier and inspect what changes.',
    audit:
      'Change the starting position to zero. Explain why zero motion alone cannot distinguish a minimum from a saddle. Try polynomial data with no hidden units in the playground. Compare its best loss with a tanh network. Distinguish optimization failure from limited model capacity.',
    check: [
      'Day check · optimization',
      'A step subtracts rate times slope.',
      'Steeper hills require shorter steps.',
      'v_{new}=(1-4\\eta)v',
      'Here eta is the rate and v the steeper coordinate.',
      'What positive rate reaches v=0 from v=3 in one update?',
      '0.25',
      'Set the multiplier to zero.',
      'The other coordinate contracts by half at this rate.',
    ],
  },
  {
    investigate:
      'Start with no hidden layers and two inputs. Count all weights and biases. Add a three-unit hidden layer and repeat. Select a negative edge and predict how increasing its input changes the preactivation. Isolate that unit, sum all contributions, then check against the live readout.',
    build:
      'Implement dense, softmax and forward propagation. With 64 input features, make a dimension ledger for a batch of five images. Explain every transpose. Verify probability rows sum to one. Add 1,000 to every logit before softmax and show that the result is unchanged.',
    audit:
      'Train a linear model on XOR. Record validation accuracy. Repeat with one tanh hidden layer. Draw both boundaries and explain the role of the hidden units. Swap two hidden columns and the corresponding outgoing rows in Python and check that predictions stay the same.',
    check: [
      'Day check · dimensions',
      'Count one bias per destination neuron.',
      'Each destination has its own offset.',
      'N=(d+1)h+(h+1)k',
      'Input width d, hidden width h and output width k determine the total N.',
      'How many parameters are in a fully connected 2 → 3 → 2 network?',
      '17',
      'Count the two transformations separately.',
      'The first has 9 parameters and the second 8.',
    ],
  },
  {
    investigate:
      'Choose a single output weight. Take a forward pass and calculate loss. Before backpropagating, predict whether raising the target score helps. Verify the sign. Repeat for a hidden weight. Compare the analytical and central-difference gradients for both. Record the exact update and the resulting change in loss.',
    build:
      'Complete cross-entropy, dense backpropagation and the training challenge. Label each matrix shape. Write the output error using a one-hot target, a vector with one at the true class and zeros elsewhere. Pass the error through the old output weights before updating them. Check your code on a batch of one, then on a full epoch.',
    audit:
      'Save a checkpoint. Continue for one batch, record the loss, restore and repeat. Compare SGD, momentum and Adam under the same seed. Tune their rates separately using validation only. Explain why a single common rate may favor one method.',
    check: [
      'Day check · chain rule',
      'A weight gradient scales the downstream slope by the incoming value.',
      'An unused input cannot affect this prediction.',
      'g_w=g_z x',
      'The gradient of loss with respect to the score is g sub z. The weight gradient is g sub w.',
      'If the score gradient is −0.4 and input is 3, what is the weight gradient?',
      '-1.2',
      'Multiply before applying the learning rate.',
      'The negative sign means increasing this weight slightly decreases loss.',
    ],
  },
  {
    investigate:
      'Run a small-data comparison using 100 training examples and hidden widths 4, 32 and 96. Keep seed and epochs fixed. Tabulate training and validation loss. Inspect at least five mistakes. Which pair is most often confused? Repeat with 1,200 examples. Avoid drawing a conclusion from a single run.',
    build:
      'For one class, read the diagonal as true positives, the remaining column as false positives and the remaining row as misses. Compute precision, recall and F1 manually. Shift a validation image right one pixel and compare the ten probabilities. Design a training augmentation that respects the label.',
    audit:
      'Define a stopping criterion before training. Save checkpoints at five-epoch intervals. Compare the best validation checkpoint to the last. Change L2 while holding other settings fixed. Select a candidate and write your reason before revealing its final test result once.',
    check: [
      'Day check · recall',
      'Recall measures coverage of actual positives.',
      'Find the fraction of relevant pages retrieved.',
      'R=TP/(TP+FN)',
      'TP counts hits and FN counts misses.',
      'If a detector gets 12 hits, 4 misses and 8 false alarms, what is recall?',
      '0.75',
      'Leave false alarms out of this denominator.',
      'Twelve of sixteen actual positives were found. Precision would be 12/20.',
    ],
  },
  {
    investigate:
      'Open Final Projects. Draw every digit three times with deliberate variations in size and position. Record intended class, winning class and probability. Include a scribble as a negative control. Explain why softmax must pick a winner even on an unsupported input.',
    build:
      'Train or restore a model and export its parameters. In Final Projects import the file and inspect the winning logit. Multiply at least three hidden values by their outgoing weights by hand. Explain the remaining sum, bias and normalization. Export a standalone HTML app and open it offline.',
    audit:
      'Compare two exports on a fixed example. Document training source, preprocessing, accuracy on held-out data, failures on your own digits, and a deployment limitation. Explain why identical weights alone may give different answers if resizing changes. Save your report in Notes.',
    check: [
      'Final check · deployment',
      'Prediction depends on input preparation and parameters.',
      'Two scales can disagree on units.',
      'x=p/16',
      'Training expects normalized pixels.',
      'A deployed app feeds raw pixel 16 to a unit with weight 2 and no bias. What should the correctly normalized weighted contribution be?',
      '2',
      'Divide by 16 before multiplying.',
      'The raw app gives 32. Verify preprocessing before blaming the weights.',
    ],
  },
]
concepts.forEach((list, i) => list.push(...additions[i]))

export function isCorrect(answer: string, input: string) {
  const value = input.trim()
  return (
    value !== '' &&
    (value.toLowerCase() === answer.toLowerCase() ||
      Math.abs(Number(value) - Number(answer)) < 1e-5)
  )
}
