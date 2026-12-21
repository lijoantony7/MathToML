# MathToML

Learn how a regression line moves by following one training step through the graph, the maths and the corresponding Python.

**Stage:** development starter. Home, Learn, Playground and Debugger share one five-point regression example. Use Start lesson, answer the question, load the example and inspect step 1. The debugger traces the TypeScript calculations alongside Python examples. It does not execute Python yet. The [design reference](docs/MathToML-Studio.pdf) covers desktop and phone layouts.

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

## Roadmap

1. Run Python examples in a worker and check results against the TypeScript engine.
2. Add custom datasets, local progress and exportable experiments.

See [contributing](CONTRIBUTING.md) and [security reporting](SECURITY.md). MIT licensed.
