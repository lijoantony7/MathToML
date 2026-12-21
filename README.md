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

## Try your own data

Open **Playground → Manage data**. Load one of four presets, enter numbers manually or import a CSV like this one.

```csv
x,y
-2,-3
1,3
1,4
```

Use 2–500 rows, two comma-separated numeric columns, an optional x,y header and a file up to 1 MB. Values must be between −1,000,000 and 1,000,000. Repeated x values are fine if there are at least two distinct inputs. Files stay in memory in this tab.

Preview changes, then choose **Apply dataset** to start from zero and clear the old training history. **Cancel** keeps the current experiment. **Reset experiment** keeps the applied data. Loading the lesson example restores the original five points. Reloading the page clears the session.

To reduce divergence, the learning rate is capped at min(0.14, 0.98 / (1 + mean(x²))). Large inputs may still train slowly. Choose **Degree 1**, **Degree 2** or **Degree 3** for a least-squares preview. A degree d requires at least d + 1 distinct, sufficiently separated inputs. With the quadratic preset, degree 1 gives MSE 78 and degree 2 fits to floating-point precision. Choose **Train line** to resume your linear training history. The debugger still follows the linear training session.

## Verify a step in Python

In Debugger, choose a recorded step or preview the first one. Expand **Full Python script** to see the exact inputs and six operations. **Run Python** loads Pyodide in a local module worker on demand (about 13 MB before compression). The app serves these files from the installed npm package. No Python installation, CDN or API key is needed. Stop terminates the worker. Leaving Debugger also frees the runtime.

The table compares both gradients, updated weight and bias, and post-update MSE. The tolerance is 1e-10 times the larger of one and the absolute TypeScript reference value. Running the bundled script leaves the model unchanged. Selecting a line explains the calculation without pausing Python.

## Roadmap

1. Add local progress and exportable experiments.

See [contributing](CONTRIBUTING.md) and [security reporting](SECURITY.md). MIT licensed.
