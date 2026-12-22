# MathToML

[Try MathToML](https://lijoantony7.github.io/MathToML/) · [Contribute](CONTRIBUTING.md) · [Release notes](docs/release.md) · [MIT licence](LICENSE)

Learn how computers make predictions through everyday decisions. Start with a bus timetable, explore 10 foundation stories and try six more stories linked to the regression labs.

## Try the receipt puzzle

[Match two cinema receipts](https://lijoantony7.github.io/MathToML/#/learn/receipts) or choose **Learn → Try the puzzle**. Change the price per ticket and the single booking fee. Compare each guess with the bill, then reveal the explanation or see how your numbers become a weight, a bias and a prediction error. The puzzle resets when you leave and does not change course progress.

Choose **Watch it learn** to start from your own prices. Step through the changes or drag the slider to review them. Each step uses the same gradient descent calculation as the Playground. The computer stops when both totals round to the correct penny.

## Start learning

Choose **Explore lessons → Start here**. Each story opens with a private guess. Reveal or skip the answer, try a change, then use the idea in a different situation. No typing or programming knowledge is needed.

- **Everyday** is the default. In **Try it**, select **Maths** or **Python** to see the current example worked through. These code examples are for reading. The full Debugger runs Python.
- **What does that mean?** explains the current terms. **Browse all words** searches the glossary.
- **Finish lesson** marks a story complete. The course saves your current step, experiment value and completed lessons in local storage on this browser. Use **Learn → Manage progress** to clear it. When storage is unavailable, progress only lasts in the open tab. Playground experiments remain separate.
- **Learn → Open a technical lab directly** keeps all six technical lessons available. The predictions lab includes the original five-point example with eight steps.

See the [teaching guide](docs/teaching-guide.md), [sample lesson](docs/ticket-lesson.md) and [usability checks and volunteer script](docs/beginner-review.md).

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

In **Train line**, the learning rate is capped at min(0.14, 0.98 / (1 + mean(x²))). Large inputs may still train slowly. Choose **Degree 1**, **Degree 2** or **Degree 3** for a least-squares preview. A degree d requires at least d + 1 distinct, sufficiently separated inputs. With the quadratic preset, degree 1 gives MSE 78 and degree 2 fits to floating-point precision. Choose **Train line** to resume your linear training history. The debugger follows the selected model.

## Explore polynomial regression

1. Load **Quadratic curve**, choose **Degree 2** and select row 6. The feature table transforms x = 5 into [5, 25]. The intercept is separate. The fitted prediction is 2 + 0 × 5 + 1 × 25 = 27.
2. Change the quadratic coefficient to 0.5. Compare the new curve and training MSE against the best straight line. The overlay uses the same data. It does not represent a held-out test.
3. Select **Inspect maths** and choose a row and coefficient. Follow the seven calculation stages. **Apply step** updates all coefficients simultaneously. **Undo** reverses a training step. Manual changes, a new dataset or a new degree start a new polynomial history.
4. Select **Run Python** to check predictions, gradients, proposed coefficients and losses. Python independently fits the straight line and computes the optimal degree-specific error by projecting targets onto an orthonormal basis. The current weights are inputs to the step check.

Fitting uses a scaled orthogonal basis. The controls show ordinary powers of x when conversion is accurate. For ill-conditioned inputs, the table, graph, step inspector and Python use z = 2(x − min(x)) / (max(x) − min(x)) − 1. The preview shows the conversion. The polynomial learning rate is 0.5 divided by the mean squared length of the feature vectors, including the bias term. This conservative rate can be slow when feature scales differ.

## Verify a step in Python

In **Train line** mode, open Debugger and choose a recorded step or preview the first one. Expand **Full Python script** to see the exact inputs and six operations. **Run Python** loads Pyodide in a local module worker on demand (about 13 MB before compression). The app serves these files from the installed npm package. No Python installation, CDN or API key is needed. Stop terminates the worker. Leaving Debugger also frees the runtime.

The linear training table compares both gradients, updated weight and bias, and post-update MSE. The tolerance is 1e-10 times the larger of one and the absolute TypeScript reference value. Running the bundled script leaves the model unchanged. Selecting a line explains the calculation without pausing Python.

## Roadmap

1. Add local progress and exportable experiments.

See [contributing](CONTRIBUTING.md) and [security reporting](SECURITY.md). MIT licensed.

## Multiple linear regression

In Playground choose **Multiple inputs**. The synthetic delivery data follows minutes = 5 + 2 × km + 3 × stops. Compare rows 1 and 2. Both trips cover 2 km, but the second has two extra stops and takes 6 minutes longer. Change the stops weight to 4 and check how the prediction moves above the diagonal.

Choose **Zero weights**, then **Inspect maths**. Select a coefficient to trace its gradient, run Python to check the current predictions and proposed update, and apply or undo a step. Best fit uses least squares on scaled columns and returns coefficients in the original units. Training uses the original features and a conservative automatic rate, so very different input scales can slow learning. The chart shows training data only.

Paste plain comma-separated data with a header, 2–6 numeric input columns, and the numeric target last. Use distinct names beginning with letters, up to 24 characters. Include at least as many rows as columns and at most 500 rows. Values must be within ±1,000,000. Constant or linearly dependent input columns prevent a unique fit. Applying valid data replaces only the multiple-input experiment.

## Lesson 02 · Feature scaling

Choose **Learn → Open a technical lab directly → Comparing different units → Compare six deliveries**. A journey measured in kilometres or metres introduces the connection between units and weights. In **Multiple inputs**, choose Original, Min–max normalisation or Z-score standardisation. The original measurements and target stay unchanged. Switching scales converts both the fitted equation and edit history, so predictions agree up to floating-point precision.

For each feature, min–max uses (x − minimum) / range. Z-score uses (x − mean) / population standard deviation. The bias column stays at 1. Inspect maths shows the selected observation and the Python check recomputes each transformation from raw values.

**Compare training from zero** runs three independent experiments for 0–100 updates. The same automatic rate rule adapts to each input matrix, so the numerical rates can differ. The comparison reports training error only. In a project with held-out data, fit scaling statistics on the training rows and reuse those statistics for new examples.

## Lesson 03 · Train and test

Choose **Learn → Open a technical lab directly → Checking a guess fairly** or **Train and test** in Playground. This self-contained lesson uses simulated measurements with a quadratic trend and fixed noise. It leaves your existing Playground experiments unchanged.

Fit a line, a quadratic and a cubic to 4, 7 or 10 practice points. Each larger set keeps the earlier examples. Guess which model will predict new values best, then reveal five validation points. Select one model and test it on five separate observations. Expand **See the maths** to check each squared error. Changing the training size resets the validation reveal. The test score locks the controls until replay.

The three groups have distinct inputs. Only the training rows determine the coefficients and input scaling. Validation and test rows stay fixed across replays for teaching purposes. Repeated attempts on those test points cannot provide a fresh estimate of generalisation.

## Lesson 04 · Model scores

Choose **Learn → Open a technical lab directly → Comparing mistakes**. Two apps predict the same five delivery times. Guess which app you would trust, reveal the results, then move the last prediction from an exact estimate to a 30-minute miss. Select MAE, MSE, RMSE or R² to see the calculation.

At the default 10-minute miss, Model B has lower MAE (2 versus 3 minutes). Model A has lower RMSE (3 versus about 4.47 minutes) because squaring gives large misses more influence. R² compares the total squared error to the squared error of predicting the observed mean on the same rows. It can be negative and is undefined for constant targets.

The same four measures update as you change parameters in the linear, polynomial and multiple-input Playground. These are training scores. Lesson 03 shows test scores only after you commit to a model.

## Lesson 05 · Regularisation

Choose **Learn → Open a technical lab directly → Spotting misleading clues**. Guess whether parcel stickers affect travel time, then compare ordinary regression, Ridge, Lasso and Elastic Net. Eight synthetic training trips contain a coincidental sticker effect. The twelve validation trips follow the underlying distance and stop rule. The same training means and population standard deviations transform both sets. The example is designed to illustrate shrinkage and feature selection. A zero coefficient alone cannot establish causality.

The solver minimises MSE / 2 + λ × (α × sum of absolute weights + (1 − α) × sum of squared weights / 2). The bias is unpenalised. Ridge uses α = 0, Lasso uses α = 1, and Elastic Net lets you adjust the mix. At λ = 0 all four use the ordinary least-squares fit. With the default λ = 1, Lasso changes the standardised weights from [4, 3, 1] to [3, 2, 0]. At λ = 4 it predicts the mean of 19 minutes for every trip.

Under **Playground → Multiple inputs → Compare regularisation**, the same controls use a standardised copy of the active dataset. This comparison leaves the active model and undo history intact. Only training scores are available here. The existing input validator requires a full-rank dataset. If coordinate descent fails to settle in 3,000 passes, the panel warns instead of presenting that fit as complete.

## Lesson 06 · Cross-validation and hyperparameter tuning

Choose **Learn → Open a technical lab directly → Checking more than once**. Start with five folds and Ridge. Guess which of the eight penalty strengths will perform best on average. Switch rounds to see which rows were held out. Reveal the average scores, then refit the winning setting on all 20 simulated practice deliveries before scoring five separate test rows. Replays reuse the test data and are for practice only.

The lab uses a reproducible shuffle. Each row is held out exactly once. Each round learns its means, standard deviations and coefficients from training rows alone. The lowest unweighted mean of the fold MSEs wins, with ties going to the first penalty in increasing order. Elastic Net uses an equal mix of L1 and L2. The selection is limited to the displayed grid and the chosen algorithm.

**Playground → Multiple inputs → Tune a penalty** evaluates the active data without changing its weights or history. Keep a separate test set outside this comparison. The training subset in each fold needs enough independent observations to fit the ordinary baseline. Shuffled folds assume independent examples. For repeated subjects or time series, use group-aware or chronological splits instead.

## Testing and feedback

[Open the GitHub Pages demo](https://lijoantony7.github.io/MathToML/) · [Release notes](docs/release.md)

The GitHub Pages demo runs entirely in your browser. Feedback links to public GitHub Issues and lesson counting is disabled. Pushes to main deploy automatically after tests and the production build pass.

### Optional server-backed feedback

On the final step of each story, choose **Give feedback (optional)** before finishing. The dialog shows the lesson title. You can also use Feedback in the header at any time. The Feedback button sends a clarity choice, an optional difficulty category and a fixed page label. The six technical labs share the label “lab”. Share lesson counts is off by default and resets on reload. While enabled it sends story opens and finishes. Turning it off stops future counts. Feedback works independently of this switch.

The app stores only daily totals in the feedback database. It does not include identifiers, guesses, files, code or arbitrary URLs in these requests. Hosting infrastructure may independently process request metadata. The public write endpoint has no public results view.

### Hosting the feedback endpoint

Run `node --test hosting/feedback.test.mjs` on Node 24. For a D1 deployment, apply `hosting/schema.sql` once and route same-origin requests for `/api/feedback` to the exported `feedback(request, env.DB)` in `hosting/feedback.mjs`. Serve the Angular browser build at the root. Keep the lesson allowlist in sync with the course catalogue. A static-only deployment or local Angular dev server can run the lessons without a database. In that case feedback cannot be saved and the dialog explains the failure.
