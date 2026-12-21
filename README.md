# MathToML

Learn how a regression line moves by following one training step through the graph, the maths and the corresponding Python.

**Stage:** development starter. The first example runs locally in TypeScript. The [screen designs](docs/MathToML-Studio.pdf) show the intended desktop and phone experience. The full debugger and in-browser Python runtime are planned.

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

1. Add editable parameters, a live graph and lesson exercises.
2. Connect training history to a step inspector and highlighted Python examples.
3. Run Python examples in a worker and check results against the TypeScript engine.
4. Add custom datasets, local progress and exportable experiments.

See [contributing](CONTRIBUTING.md) and [security reporting](SECURITY.md). MIT licensed.
