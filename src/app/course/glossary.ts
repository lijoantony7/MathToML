import { Component, signal, computed, input } from '@angular/core';
export const definitions = {
  'Artificial intelligence':
    'Computer systems that do tasks such as recognising speech or suggesting a route. Some follow rules and some learn from examples.',
  'Machine learning': 'Using examples to find a rule that can help with new cases.',
  Data: 'Recorded facts. The time of each bus arrival is one example.',
  Pattern: 'Something that keeps happening in a similar way.',
  Prediction: 'An estimate of something you do not know yet.',
  Error:
    'How far an estimate is from what happened. Here we subtract the actual value from the estimate.',
  Training: 'Using examples to find or adjust a rule.',
  Model: 'A rule or a set of calculations used to make an estimate or a decision.',
  Graph:
    'A picture of how quantities are related. Read the labels to see what each direction means.',
  Input:
    'Information available before making a guess, such as the distance of a trip. Also called a feature.',
  Target: 'The actual result you want to predict, such as the time a trip takes.',
  Weight:
    'A number that tells a model how much to change its estimate for one extra unit of an input, with other inputs held fixed.',
  Bias: 'The starting amount in a straight-line rule, like a fixed booking fee.',
  Regression: 'Learning to estimate a number, such as a price or time.',
  Scaling: 'Changing the size or units of input numbers so they are easier to work with together.',
  Validation: 'Trying different approaches on fresh examples before choosing one.',
  'Test set': 'Examples kept separate until the final check, after all choices have been made.',
  Overfitting:
    'Following the details of practice examples so closely that the rule does poorly on fresh ones.',
  Underfitting: 'Using a rule too simple to capture an important pattern.',
  MAE: 'Mean absolute error. The average size of a miss, ignoring which way it went.',
  MSE: 'Mean squared error. Square each miss and average the results. Large misses have more influence.',
  RMSE: 'Root mean squared error. Take the square root of MSE to return to the original units.',
  'R²': 'A comparison with always guessing the average. A score of 1 is perfect, and a negative score is worse than guessing the average.',
  Regularisation:
    'Giving large weights an extra cost during training to limit how strongly the model relies on them.',
  Penalty:
    'An extra cost added to a training score. A stronger penalty encourages smaller weights.',
  'Cross-validation':
    'Taking turns with different groups of examples so each group gets a turn checking a rule.',
  Fold: 'One group of examples used in cross-validation.',
  Hyperparameter:
    'A setting chosen before training, such as how strongly to discourage large weights.',
  Python:
    'A language for giving instructions to a computer. In our examples, print shows the result.',
};
export type Term = keyof typeof definitions;
@Component({
  selector: 'word-help',
  template: ` <section aria-label="Word help">
    <h3>What does that mean?</h3>
    @for (term of terms(); track term) {
      <details>
        <summary>{{ term }}</summary>
        <p>{{ words[term] }}</p>
      </details>
    }
    <details>
      <summary>Browse all words</summary>
      <label>Find a word <input type="search" #q (input)="query.set(q.value)" /></label>
      @for (term of matches(); track term) {
        <details>
          <summary>{{ term }}</summary>
          <p>{{ words[term] }}</p>
        </details>
      } @empty {
        <p>No matching word. Try a shorter search.</p>
      }
    </details>
  </section>`,
  styles: [
    `
      section {
        margin-top: 24px;
      }
      summary {
        color: #006958;
        cursor: pointer;
        font-weight: 650;
        padding: 10px 0;
      }
      details {
        border-top: 1px solid #dbe5df;
      }
      details details {
        margin-left: 12px;
      }
      p {
        margin: 4px 0 12px;
        font-size: 16px;
      }
      input {
        font: inherit;
        height: 42px;
        border: 1px solid #50716b;
        border-radius: 8px;
        padding: 6px;
      }
    `,
  ],
})
export class WordHelp {
  terms = input<Term[]>([]);
  words = definitions;
  query = signal('');
  matches = computed(() =>
    (Object.keys(definitions) as Term[])
      .sort()
      .filter((t) => t.toLowerCase().includes(this.query().trim().toLowerCase())),
  );
}
