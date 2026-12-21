import type { Story } from './catalog';

export const practice: Story[] = [
  {
    id: 'tickets',
    title: 'What will four tickets cost?',
    topic: 'Predicting a bill',
    lab: '/learn/predictions',
    scene:
      'You find three cinema receipts. One ticket cost £3, two tickets cost £5 and three tickets cost £7. The tickets are all the same kind.',
    question: 'What would you set aside for four tickets in one order?',
    answer:
      '£9 if the pattern continues. Every extra ticket adds £2. If you guessed £12, you may have counted the booking fee four times. A group discount could change our estimate.',
    activity: {
      label:
        'Choose how many tickets to buy. Each ticket costs £2 and there’s one £1 booking fee per order.',
      min: 1,
      max: 6,
      start: 3,
      result: (n) => 'Total · £' + (2 * n + 1),
      explanation: (n) =>
        'Tickets £' +
        2 * n +
        ' + one booking fee of £1. The fee stays the same when you change the count.',
    },
    idea: 'A rule can have a changing part and a fixed part. The price per ticket is called a weight. The fee paid once is called a bias. We can learn both numbers from receipts.',
    terms: ['Input', 'Weight', 'Bias', 'Prediction', 'Target', 'Regression'],
    math: (n) =>
      'Estimated total = price per ticket × count + fee. £2 × ' +
      n +
      ' + £1 = £' +
      (2 * n + 1) +
      '. Write the count as x and price in pounds as y. In y = mx + c, m is 2 and c is 1. For predictions we write ŷ = wx + b. The hat marks our estimate, w replaces m and b replaces c.',
    python: (n) => 'tickets = ' + n + '\nprice = 2\nfee = 1\nprint(price * tickets + fee)',
    codeHelp:
      'This applies the prices the cinema confirmed. To learn them, compare the first two receipts. Subtract £3 from £5 to get the extra ticket price, then subtract that from £3 to find the fee.',
    another:
      'Bike hire costs £5 for one hour, £8 for two and £11 for three. What might four hours cost?',
    reason:
      '£14. Every extra hour adds £3. Subtract £3 from the first £5 and a likely fixed fee of £2 remains.',
  },
  {
    id: 'distance',
    title: 'Is 2,000 metres a longer trip than 2 km?',
    topic: 'Comparing different units',
    lab: '/learn/scaling',
    scene:
      'One map shows the route in kilometres. Another shows it in metres. A driver takes two minutes per kilometre.',
    question: 'Will the driver need more time if you switch maps?',
    answer: 'No. A kilometre is 1,000 metres. Both maps describe the same four-minute trip.',
    activity: {
      label: 'Choose a distance in kilometres. The driver keeps the same pace.',
      min: 1,
      max: 8,
      start: 2,
      result: (n) => n + ' km = ' + n * 1000 + ' metres',
      explanation: (n) =>
        'Either map gives ' +
        2 * n +
        ' minutes. Each kilometre takes 2 minutes. Each metre takes 0.002 minutes.',
    },
    idea: 'When a number becomes 1,000 times bigger, dividing its rate by 1,000 keeps the estimate the same. Changing the scale of inputs can also help a computer learn from large and small numbers together.',
    terms: ['Scaling', 'Input', 'Weight'],
    math: (n) =>
      n + ' × 2 = ' + 1000 * n + ' × 0.002 = ' + 2 * n + ' minutes. Rate per metre = 2 ÷ 1,000.',
    python: (n) => 'km = ' + n + '\nmetres = km * 1000\nprint(km * 2, metres * 0.002)',
    codeHelp: 'Python prints the duration from each map. The two answers should agree.',
    another: 'A recipe needs half a kilogram of flour. Is 500 grams enough?',
    reason: 'Yes. The amount stays the same when the unit changes.',
  },
  {
    id: 'exam',
    title: 'Did I learn the rule or remember the answers?',
    topic: 'Checking a guess fairly',
    lab: '/learn/testing',
    scene:
      'You know that one juice costs £2 and three cost £6. One friend remembers both bills. Another thinks every juice costs £2.',
    question: 'How could you tell which friend can handle a different order?',
    answer:
      'Try an order neither has practised. Getting familiar bills right doesn’t show whether a rule works on new orders.',
    activity: {
      label:
        'Choose the number of juices. Your friend only memorised orders of one and three. Another uses £2 per juice.',
      min: 1,
      max: 6,
      start: 2,
      result: (n) => 'Price rule · £' + 2 * n,
      explanation: (n) =>
        [1, 3].includes(n)
          ? 'Both friends can answer. This was a practice order.'
          : 'The list has no answer. Check the rule against a fresh receipt before trusting it.',
    },
    idea: 'A model can remember tiny details and struggle on new cases. This is overfitting. A rule that always says £2, however many juices you buy, misses the pattern. This is underfitting.',
    terms: ['Training', 'Overfitting', 'Underfitting', 'Validation', 'Test set'],
    math: (n) =>
      'The rule gives 2 × ' +
      n +
      ' = £' +
      2 * n +
      '. The memorised pairs are (1, £2) and (3, £6). A new order checks whether the rule travels beyond those examples.',
    python: (n) =>
      'orders = {1: 2, 3: 6}\ncount = ' +
      n +
      '\nprint(orders.get(count, "unseen"))\nprint(2 * count)',
    codeHelp:
      'The first line stores known orders. The program checks the list, then calculates the price using the rule.',
    another:
      'You used a mock paper to choose a revision method. Should that paper also be your final test?',
    reason: 'Use a fresh paper. The first paper already influenced your choice.',
  },
  {
    id: 'delays',
    title: 'One long wait or five short waits?',
    topic: 'Comparing mistakes',
    lab: '/learn/metrics',
    scene:
      'One delivery service is three minutes late on five orders. A second gets four right and is ten minutes late once.',
    question: 'Which service kept you waiting longer in total?',
    answer:
      'The first cost you 15 minutes. The second cost you 10. But if a ten-minute delay makes you miss a train, you may prefer the first.',
    activity: {
      label:
        'Change the length of the second service’s one delay in minutes. The first service still costs you 15 minutes over five orders.',
      min: 0,
      max: 25,
      start: 10,
      result: (n) => 'Average delay · ' + n / 5 + ' min',
      explanation: (n) =>
        'The first service averages 3 minutes. ' +
        (n === 15
          ? 'Both averages match.'
          : n < 15
            ? 'The second has the shorter average.'
            : 'The first has the shorter average.'),
    },
    idea: 'A score depends on what matters to you. The average size of a miss is called MAE. Squaring each miss before averaging gives big delays more influence.',
    terms: ['Error', 'MAE', 'MSE', 'RMSE', 'R²'],
    math: (n) =>
      'For the second service, MAE = ' +
      n +
      ' ÷ 5 = ' +
      n / 5 +
      ' minutes. MSE = ' +
      n +
      '² ÷ 5 = ' +
      (n * n) / 5 +
      ' minutes squared. The first service has MSE = 9.',
    python: (n) => 'late = ' + n + '\nprint(late / 5)\nprint(late ** 2 / 5)',
    codeHelp:
      'Four zero delays contribute nothing to the sum. Two stars raise the last delay to a power.',
    another:
      'Which matters more for catching a flight, a short average wait or the chance of a very long one?',
    reason:
      'A single very long wait could mean missing the flight. Look at the longest waits as well as the average.',
  },
  {
    id: 'stickers',
    title: 'Can a sticker slow down a parcel?',
    topic: 'Spotting misleading clues',
    lab: '/learn/regularisation',
    scene:
      'Two drivers cover the same route. One parcel takes 11 minutes. A parcel with two stickers takes 13 minutes. In our small practice list, sticker counts and delays happen to rise together.',
    question: 'Does adding a sticker cause a one-minute delay?',
    answer:
      'The list alone can’t tell us that. Different traffic or a queue might explain the difference. Try a new pair of trips.',
    activity: {
      label:
        'Choose how many extra minutes a model adds per sticker. A fresh trip takes 14 minutes with or without two stickers.',
      min: 0,
      max: 4,
      start: 1,
      result: (n) => 'With two stickers · ' + (14 + 2 * n) + ' min predicted',
      explanation: (n) =>
        'The actual time was 14 minutes. ' +
        (n === 0
          ? 'Ignoring stickers works on this trip.'
          : 'The guess is ' + 2 * n + ' minutes too long.'),
    },
    idea: 'Regularisation makes large weights more costly during training. That can limit the influence of misleading clues. Too much can also hide useful clues. Here you changed one weight directly.',
    terms: ['Weight', 'Regularisation', 'Penalty', 'Validation'],
    math: (n) =>
      'Estimated minutes = 14 + 2 × ' +
      n +
      ' = ' +
      (14 + 2 * n) +
      '. The error is ' +
      2 * n +
      ' minutes. A penalty is a cost for large weights, separate from this error.',
    python: (n) =>
      'minutes_per_sticker = ' +
      n +
      '\nguess = 14 + 2 * minutes_per_sticker\nprint(guess, guess - 14)',
    codeHelp: 'The first number is the estimate. The second shows how much it misses by.',
    another: 'Every late bus you saw was red. Would repainting it fix the delay?',
    reason:
      'Colour might simply identify a busy route. Check different routes and times before relying on colour.',
  },
  {
    id: 'rounds',
    title: 'Was the mock exam just easy?',
    topic: 'Checking more than once',
    lab: '/learn/tuning',
    scene:
      'One revision method wins on the first paper. Another does better on the next two. You want a fair comparison.',
    question: 'Should you choose using the first result alone?',
    answer:
      'One paper might suit a particular method. Try both methods on the same set of papers and compare their average results.',
    activity: {
      label:
        'Divide 20 delivery records into four groups of five. Choose which group to check this round.',
      min: 1,
      max: 4,
      start: 1,
      result: (n) => 'Check group ' + n,
      explanation: (n) =>
        'Learn from groups ' +
        [1, 2, 3, 4].filter((i) => i !== n).join(', ') +
        '. That gives 15 practice trips and 5 fresh ones. Start from scratch each round.',
    },
    idea: 'When every group takes a turn checking the rule, we call it cross-validation. It helps us choose settings. We still need separate records for the final test.',
    terms: ['Fold', 'Cross-validation', 'Hyperparameter', 'Test set'],
    math: (n) =>
      'Group ' +
      n +
      ' contains 20 ÷ 4 = 5 records. That leaves 20 − 5 = 15 to train on. Four rounds check all 20 records once each.',
    python: (n) =>
      'check = ' +
      n +
      '\ntrain = [g for g in [1,2,3,4] if g != check]\nprint(train, len(train) * 5)',
    codeHelp: 'Python lists the groups left after setting one aside. Each has five records.',
    another: 'You have 30 records and five equal groups. How many do you check each round?',
    reason: 'Six. Train on the other 24. After five rounds each group has been checked once.',
  },
];
