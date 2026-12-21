# MathToML

Learn how a regression line moves by following one training step through the graph, the maths and the corresponding Python.

**Stage:** development starter. Home, Learn, Playground and Debugger share one five-point regression example. Use Start lesson, answer the question, load the example and inspect step 1. Choose **Run Python** to verify a selected step. The [design reference](docs/MathToML-Studio.pdf) covers desktop and phone layouts.

## Run locally

Use Node.js 24.15+ within the 24.x line and npm. Run these commands in the project root.

```sh
npm ci
npm start
```

Visit http://localhost:4200. Run `npm test -- --watch=false` for the tests and `npm run build` for a production build.

## Check the first training step

Use x = [0, 1, 2, 3, 4] and y = [0, 2, 4, 6, 8]. Start with weight and bias zero. For mean squared error, each gradient is twice the mean of the signed error multiplied by the corresponding feature. The bias feature is always 1.

| Quantity | Before | After one step at rate 0.05 |
| --- | ---: | ---: |
| Weight | 0 | 1.2 |
| Bias | 0 | 0.4 |
| MSE | 24 | 2.72 |

Both gradients use the same starting predictions. The weight gradient is −24 and the bias gradient is −8.

## Verify a step in Python

In Debugger, choose a recorded step or preview the first one. Expand **Full Python script** to see the exact inputs and six operations. **Run Python** loads Pyodide in a local module worker on demand (about 13 MB before compression). The app serves these files from the installed npm package. No Python installation, CDN or API key is needed. Stop terminates the worker. Leaving Debugger also frees the runtime.

The table compares both gradients, updated weight and bias, and post-update MSE. The tolerance is 1e-10 times the larger of one and the absolute TypeScript reference value. Running the bundled script leaves the model unchanged. Selecting a line explains the calculation without pausing Python.

## Roadmap

1. Add custom datasets, local progress and exportable experiments.

See [contributing](CONTRIBUTING.md) and [security reporting](SECURITY.md). MIT licensed.
