// A trap to watch for, a transfer task and the address of a related lesson.
export const connections: [string, string, string][][] = [
  [
    [
      'Treating a threshold chosen by a programmer as a learned weight confuses the rule with its source.',
      'Fit a spam filter from marked examples, then choose how aggressively to block messages.',
      '0/4',
    ],
    [
      'A number can be a name. The mean of two digit labels has no useful visual meaning.',
      'Flatten one training image without moving its label into the input.',
      '6/3',
    ],
    [
      'An unlabeled cluster has no guarantee of matching a human category.',
      'Group digit images by similarity. Inspect whether stroke thickness or identity drives the grouping.',
      '0/6',
    ],
    [
      'Repeatedly tuning settings on the test score makes the test part of development.',
      'Use one untouched partition when choosing among network widths.',
      '5/7',
    ],
    [
      'A higher cutoff need not improve accuracy. You must count the additional missed positives.',
      'Compare two alarm settings using explicit costs.',
      '5/4',
    ],
    [
      'A continuous prediction can be negative even when a physical quantity cannot.',
      'Check a fare model at zero distance and on unusually long trips.',
      '2/0',
    ],
    [
      'The prototype need not coincide with any observed image.',
      'Try two centers for a class with two writing styles and evaluate on fresh handwriting.',
      '0/3',
    ],
    [
      'Normalization does not repair swapped axes.',
      'Compare the same raw ink value in browser and training code.',
      '6/0',
    ],
  ],
  [
    [
      'The same number of entries does not guarantee compatible axes.',
      'Keep an explicit batch dimension even when predicting one digit.',
      '1/7',
    ],
    [
      'A large dot product can reflect length alone.',
      'Compare two document vectors before and after dividing by their lengths.',
      '3/0',
    ],
    [
      'The bias is added once per unit, not once per incoming edge.',
      'Move the threshold of a hidden feature detector without changing which direction it detects.',
      '3/3',
    ],
    [
      'The classes compete. Raising one logit reduces the shares of the rest.',
      'Turn ten raw digit scores into shares, then check the winning index.',
      '3/2',
    ],
    [
      'A zero activation does not mean the weights are zero.',
      'Count how often a hidden unit is silent across an entire batch.',
      '4/5',
    ],
    [
      'A sigmoid output near one can be hard to adjust despite a large input.',
      'Trace the derivative of a confident gate to see where sensitivity disappears.',
      '4/6',
    ],
    [
      'A signed hidden response is not a probability.',
      'Compare tanh and sigmoid features on a centered XOR dataset.',
      '3/5',
    ],
    [
      'Transposing twice restores the original matrix. Flattening twice does not.',
      'Convert column-oriented Python weights into one row per deployed output unit.',
      '6/4',
    ],
  ],
  [
    [
      'An average signed error of zero can hide bad predictions.',
      'Review residuals before trusting an apparently unbiased forecast.',
      '2/4',
    ],
    [
      'A gradient points toward increasing loss.',
      'Check the steepest axis on the bowl before choosing a step size.',
      '2/2',
    ],
    [
      'A larger update can move farther from a minimum even when the gradient is correct.',
      'Compare two rates starting at exactly the same point.',
      '2/3',
    ],
    [
      'A flat tangent does not establish a minimum.',
      'Perturb both coordinates independently before diagnosing stalled training.',
      '2/5',
    ],
    [
      'A smaller numerical step is not always more accurate in floating point.',
      'Compare a weight slope calculated two ways in the graph inspector.',
      '4/5',
    ],
    [
      'The other variables are fixed, not necessarily set to zero.',
      'Check one hidden weight while leaving every other parameter untouched.',
      '4/3',
    ],
    [
      'Adding consecutive slopes gives the wrong units. Multiply along one path.',
      'Trace how one pixel affects a score through a sigmoid gate.',
      '4/0',
    ],
    [
      'The largest probability is irrelevant if it belongs to the wrong class.',
      'Gather the target entry before averaging the negative log values.',
      '4/4',
    ],
  ],
  [
    [
      'The input features are values, not additional trainable weights.',
      'Estimate storage before increasing hidden width.',
      '6/5',
    ],
    [
      'The next layer reads activations, not raw preactivation sums.',
      'Compare a negative intermediate value under identity and ReLU.',
      '3/4',
    ],
    [
      'An index identifies the winner but says nothing about the margin.',
      'Check the top two digit scores before enabling automated acceptance.',
      '6/6',
    ],
    [
      'A shared bias still gets contributions from every row during learning.',
      'Sum derivatives across the batch when implementing dense backward.',
      '4/5',
    ],
    [
      'Adding width alone cannot bend a linear decision boundary.',
      'Train the same XOR widths with and without a nonlinear activation.',
      '3/5',
    ],
    [
      'No later layer can recover a sign once both signs have become the same hidden vector.',
      'Inspect which distinctions your hidden representation discards.',
      '1/4',
    ],
    [
      'An offset and a scale have different effects on confidence.',
      'Subtract the maximum logit before calculating exponentials.',
      '1/3',
    ],
  ],
  [
    [
      'Backpropagation computes derivatives. The optimizer chooses how to use them.',
      'Check a slope manually before taking any update.',
      '4/3',
    ],
    [
      'An epoch is not one update unless the batch covers the entire dataset.',
      'Report both updates and examples processed when comparing runs.',
      '4/2',
    ],
    [
      'Starting all hidden units alike can trap them into learning the same feature.',
      'Compare identical initialization against seeded random weights.',
      '4/6',
    ],
    [
      'A reused value has more than one route to the loss.',
      'Accumulate all outgoing contributions before multiplying by the activation derivative.',
      '2/6',
    ],
    [
      'A positive residual calls for decreasing the prediction, even if some individual weights should increase.',
      'Look for an incoming negative feature and explain the sign flip.',
      '4/5',
    ],
    [
      'The learning rate changes update size, not the gradient at the current point.',
      'Compare slopes and parameter changes at rates zero and 0.1.',
      '2/2',
    ],
    [
      'A small gradient at a hidden layer need not mean the prediction is good.',
      'Compare early layer slopes in deep sigmoid and tanh stacks.',
      '1/5',
    ],
  ],
  [
    [
      'The largest cell may simply reflect the most common class.',
      'Read the diagonal relative to each row total for rare digits.',
      '5/1',
    ],
    [
      'Precision and recall can move in opposite directions.',
      'Compare retrieval quality before and after changing the threshold.',
      '0/4',
    ],
    [
      'More parameters do not guarantee better performance on new people.',
      'Hold the seed fixed while measuring the effect of a wider network.',
      '5/7',
    ],
    [
      'High validation accuracy cannot guarantee robustness to a new drawing tool.',
      'Test one-pixel shifts without changing the learned parameters.',
      '6/3',
    ],
    [
      'Equal error counts can lead to unequal consequences.',
      'Choose an operating point that matches the cost of failure.',
      '6/6',
    ],
    [
      'Regularizing the data loss twice changes the intended objective.',
      'Separate the reported data loss from the update penalty.',
      '4/5',
    ],
    [
      'Leaving dropout enabled at inference makes repeated predictions vary.',
      'When porting a network, compare deterministic inference outputs.',
      '6/4',
    ],
    [
      'The last checkpoint can have the best training loss and worse validation performance.',
      'Save parameters at the validation minimum and freeze your selection.',
      '0/3',
    ],
  ],
  [
    [
      'Converting pixels into floats does not automatically scale their values.',
      'Check the minimum and maximum immediately before the first dense layer.',
      '0/7',
    ],
    [
      'A saved parameter file cannot reproduce its own training order.',
      'Use full checkpoints when resuming Adam, and compact weights for the browser.',
      '4/2',
    ],
    [
      'Average latency can hide long pauses.',
      'Time cold startup and repeated inference separately.',
      '6/5',
    ],
    [
      'Many different full-resolution images can map to the same 64 numbers.',
      'Try thick and thin strokes with the same center line.',
      '5/3',
    ],
    [
      'Equal class labels can mask different intermediate results.',
      'Find the first mismatched layer before changing the final softmax.',
      '1/7',
    ],
    [
      'Parameter bytes exclude temporary buffers and optimizer state.',
      'Measure browser memory during training as well as inference.',
      '3/0',
    ],
    [
      'High softmax confidence does not establish that an input is a digit.',
      'Record the proportion sent for review alongside accuracy on accepted inputs.',
      '5/4',
    ],
  ],
]
