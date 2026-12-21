import type { Story } from './catalog';
export const foundations: Story[] = [
  {
    id: 'ai',
    title: 'How does a phone finish your sentence?',
    topic: 'Recognising a suggestion',
    scene:
      'You type “See you”. Your phone offers “soon”. In five old messages, the next word was “soon” three times and “tomorrow” twice.',
    question: 'Does the phone know what you’re about to say?',
    answer:
      'It can make a useful guess without knowing your plans. In our simple example it offers the word it saw most often. A real keyboard can use more clues.',
    activity: {
      label: 'Change how many of the five messages ended in “soon”.',
      min: 0,
      max: 5,
      start: 3,
      result: (n) => 'Suggestion · ' + (n > 2 ? 'soon' : 'tomorrow'),
      explanation: (n) =>
        n + ' used “soon” and ' + (5 - n) + ' used “tomorrow”. The more common word wins.',
    },
    idea: 'Suggesting words is one task artificial intelligence (AI) can help with. AI is a broad name for computer systems that perform tasks such as recognising speech or suggesting what comes next.',
    terms: ['Artificial intelligence', 'Prediction'],
    math: (n) =>
      'Of 5 messages, ' +
      n +
      ' used “soon”. The remaining 5 − ' +
      n +
      ' = ' +
      (5 - n) +
      ' used “tomorrow”. Compare the two counts.',
    codeHelp:
      'The word after if is chosen when its count is larger. Otherwise Python uses the word after else.',
    python: (n) =>
      'soon = ' + n + '\nother = 5 - soon\nprint("soon" if soon > other else "tomorrow")',
    another: 'A music app suggests jazz because you played it yesterday. Must you want jazz today?',
    reason: 'No. Past choices are clues. You can be in a different mood today.',
  },
  {
    id: 'experience',
    title: 'When should you leave for the bus?',
    topic: 'Learning from experience',
    scene:
      'Your last three walks to the stop took 6, 7 and 8 minutes. Today you have 7 minutes before the bus leaves.',
    question: 'Can you be sure you’ll make it?',
    answer:
      'No. One of those walks took 8 minutes. Past trips help you plan, but the next walk could take longer.',
    activity: {
      label: 'Change how many minutes you allow for the walk.',
      min: 5,
      max: 10,
      start: 7,
      result: (n) => [6, 7, 8].filter((t) => t <= n).length + ' of 3 walks would fit',
      explanation: (n) =>
        n >= 8
          ? 'All three past walks fit. A new delay is still possible.'
          : 'Any walk longer than ' + n + ' minutes would make you late.',
    },
    idea: 'Experience can change a decision. A computer can also use earlier examples to improve its next guess. That is one way machine learning works.',
    terms: ['Machine learning', 'Data'],
    math: (n) =>
      'Compare each walk (6, 7 and 8) with ' +
      n +
      '. Count a walk if its time is less than or equal to your allowance.',
    python: (n) =>
      'allowance = ' + n + '\nwalks = [6, 7, 8]\nprint(sum(t <= allowance for t in walks))',
    codeHelp: 'Python adds one for each walk that fits the time available.',
    another:
      'Three past queues lasted 2, 4 and 9 minutes. Would a 5-minute break always have been enough?',
    reason: 'It would have covered two queues. The 9-minute queue would have taken longer.',
  },
  {
    id: 'data',
    title: 'What is worth writing down?',
    topic: 'Collecting useful information',
    scene:
      'You want to know when the bakery runs out of bread. On Monday the last loaf sold at 2 pm. On Tuesday it sold at 3 pm.',
    question: 'Would a photo of the shop sign help more than another sale time?',
    answer:
      'A sale time helps answer this question. A photo might answer a different question, such as which shop you visited.',
    activity: {
      label:
        'Choose how many days to record. For each day, note the date and the time of the last sale.',
      min: 1,
      max: 7,
      start: 2,
      result: (n) => n + ' daily ' + (n === 1 ? 'record' : 'records'),
      explanation: (n) =>
        'You have ' + 2 * n + ' entries altogether. A day and its time belong together.',
    },
    idea: 'Recorded facts are called data. Each row can describe one event. Each column holds one kind of detail, such as the time.',
    terms: ['Data', 'Input', 'Target'],
    math: (n) => n + ' days × 2 details each = ' + 2 * n + ' entries.',
    python: (n) => 'days = ' + n + '\nprint(days * 2)',
    codeHelp: 'The star means multiply. Each day adds two details.',
    another:
      'To estimate how long a meal takes to cook, would you record oven colour or cooking time?',
    reason: 'Record cooking time. The food and oven temperature may help explain why it varies.',
  },
  {
    id: 'pattern',
    title: 'What comes after £2, £4 and £6?',
    topic: 'Spotting a pattern',
    scene: 'One notebook costs £2, two cost £4 and three cost £6.',
    question: 'What might five notebooks cost?',
    answer: '£10 if each extra book adds £2. A special offer could change the pattern.',
    activity: {
      label: 'Change the number of notebooks at £2 each.',
      min: 1,
      max: 8,
      start: 3,
      result: (n) => '£' + 2 * n,
      explanation: (n) => n + ' at £2 each. Add one more book and the bill goes up by £2.',
    },
    idea: 'A pattern describes something that repeats. Spotting it lets you estimate a value you haven’t seen yet.',
    terms: ['Pattern', 'Prediction'],
    math: (n) => 'Total = number of books × price per book. ' + n + ' × £2 = £' + 2 * n + '.',
    python: (n) => 'books = ' + n + '\nprint(books * 2)',
    codeHelp: 'This uses the price you spotted. The computer has been given the rule.',
    another: 'A ribbon costs £3 per metre. What would four metres cost at that rate?',
    reason: 'Four lots of £3 make £12.',
  },
  {
    id: 'prediction',
    title: 'Will the pizza arrive by six?',
    topic: 'Making a prediction',
    scene: 'You order at 5:30 pm. Your last three deliveries took 20, 25 and 30 minutes.',
    question: 'What is a reasonable arrival time?',
    answer:
      '5:55 pm is one estimate. It uses the middle time, 25 minutes. The delivery could arrive earlier or later.',
    activity: {
      label: 'Change the expected journey in minutes. The order time stays at 5:30 pm.',
      min: 20,
      max: 40,
      start: 25,
      result: (n) => (n < 30 ? '5:' : '6:') + String((30 + n) % 60).padStart(2, '0') + ' pm',
      explanation: (n) =>
        n === 30
          ? 'Exactly 6 pm.'
          : n < 30
            ? 30 - n + ' minutes before six.'
            : n - 30 + ' minutes after six.',
    },
    idea: 'A prediction is an estimate of something you don’t know yet. The actual arrival time is what you check it against.',
    terms: ['Prediction', 'Target'],
    math: (n) =>
      'Add ' +
      n +
      ' minutes to 5:30. After 5:59 the hour changes to 6 and the minutes start at zero.',
    python: (n) => 'minutes = 30 + ' + n + '\nprint(5 + minutes // 60, minutes % 60)',
    codeHelp:
      'The two numbers are the hour and minutes. Double slashes count whole hours. The percent sign gives leftover minutes.',
    another: 'A taxi app says 8 minutes. The taxi comes in 11. Which number was the prediction?',
    reason: '8 was the estimate. 11 is what actually happened.',
  },
  {
    id: 'mistakes',
    title: 'Was the parcel early or late?',
    topic: 'Measuring a miss',
    scene: 'A parcel was expected in 20 minutes. It took 25.',
    question: 'How far off was the estimate?',
    answer: 'It was 5 minutes too short. The parcel arrived 5 minutes later than expected.',
    activity: {
      label: 'Keep the actual time at 25 minutes. Change the estimated time in minutes.',
      min: 15,
      max: 35,
      start: 20,
      result: (n) =>
        n === 25 ? 'Exactly right' : Math.abs(n - 25) + ' min too ' + (n < 25 ? 'short' : 'long'),
      explanation: (n) =>
        'Estimate minus actual gives ' +
        (n - 25) +
        '. ' +
        (n < 25
          ? 'A minus sign means the guess was low.'
          : n > 25
            ? 'A positive number means the guess was high.'
            : 'Zero means the times agree.'),
    },
    idea: 'The difference between a guess and what happened is an error. Its sign tells us the direction and its size tells us how far off we were.',
    terms: ['Error', 'Prediction'],
    math: (n) => 'Error = estimate − actual = ' + n + ' − 25 = ' + (n - 25) + ' minutes.',
    python: (n) => 'estimate = ' + n + '\nprint(estimate - 25)',
    codeHelp:
      'Subtract the actual time from the estimate. A result below zero means the estimate was too short.',
    another: 'You budget £12 and spend £10. Was the budget too high or too low?',
    reason: '£2 too high. The difference is £12 − £10 = £2.',
  },
  {
    id: 'training',
    title: 'Can a computer find the price?',
    topic: 'Learning a rule',
    scene:
      'You see two receipts. Two apples cost £4 and three cost £6. The shop charges the same amount for each apple.',
    question: 'How could a computer find the price without seeing the price list?',
    answer:
      'It could try different prices, calculate each bill and keep the price with the smallest mistakes. £2 fits both receipts.',
    activity: {
      label: 'Try a price in pounds for one apple. Check both receipts.',
      min: 1,
      max: 5,
      start: 1,
      result: (n) => 'Your bills · £' + 2 * n + ' and £' + 3 * n,
      explanation: (n) =>
        'Receipts · £4 and £6. ' +
        (n === 2
          ? 'Both match!'
          : 'The two misses add up to £' + 5 * Math.abs(n - 2) + '. Try another price.'),
    },
    idea: 'Trying a rule, checking its mistakes and adjusting it is a simple form of training. A computer can repeat the search for us.',
    terms: ['Training', 'Weight', 'Error'],
    math: (n) =>
      'Add the sizes of both misses. |' +
      2 * n +
      ' − 4| + |' +
      3 * n +
      ' − 6| = ' +
      5 * Math.abs(n - 2) +
      '. The bars mean ignore the sign.',
    python: (n) =>
      'def miss(p):\n    return abs(2*p - 4) + abs(3*p - 6)\nprint(miss(' +
      n +
      '))\nprint(min(range(1, 6), key=miss))',
    codeHelp:
      'The first result is the total miss for your price. The second is the price with the smallest total miss among £1 to £5.',
    another: 'If a sandwich costs £4 and two cost £7, can one fixed price match both bills?',
    reason: 'No. Two at £4 would cost £8. A meal deal could explain the difference.',
  },
  {
    id: 'model',
    title: 'Can a simple rule plan a walk?',
    topic: 'Understanding a model',
    scene:
      'You usually walk one kilometre in 12 minutes. A friend asks how long a two-kilometre walk will take.',
    question: 'How would you estimate the time?',
    answer: 'Allow 24 minutes at the same pace. A steep hill might change that.',
    activity: {
      label:
        'Choose the walking distance in kilometres. Keep the pace at 12 minutes per kilometre.',
      min: 1,
      max: 6,
      start: 2,
      result: (n) => 12 * n + ' minutes',
      explanation: (n) =>
        'For ' + n + ' km, allow ' + n + ' lots of 12 minutes. The rule assumes a steady pace.',
    },
    idea: 'A model is a simplified way to make an estimate. It can be useful even when it leaves out details. We supplied this rule ourselves.',
    terms: ['Model', 'Input', 'Prediction'],
    math: (n) =>
      'Time = distance × minutes per kilometre. ' + n + ' × 12 = ' + 12 * n + ' minutes.',
    python: (n) => 'distance = ' + n + '\nprint(distance * 12)',
    codeHelp: 'The number 12 is a fixed assumption. This program applies it to your distance.',
    another: 'Could the same walking rule estimate a bus journey?',
    reason: 'Usually poorly. A bus travels at a different speed and stops to collect passengers.',
  },
  {
    id: 'graph',
    title: 'How do you read a dot on a graph?',
    topic: 'Getting to know x and y',
    scene:
      'A café charges £2 per drink. Imagine a chart where moving right counts drinks and moving up counts pounds.',
    question: 'What would a dot two places right and four places up mean?',
    answer: 'Two drinks cost £4. Read the horizontal direction first, then look at the height.',
    activity: {
      label: 'Change the number of drinks. Follow the dot across and up.',
      min: 0,
      max: 5,
      start: 2,
      result: (n) => n + ' drinks · £' + 2 * n,
      explanation: (n) =>
        'Across to ' +
        n +
        ' drinks, then up to £' +
        n * 2 +
        '. Every extra drink moves the dot one place right and £2 up.',
    },
    idea: 'A graph turns pairs of numbers into a picture. Here x counts drinks across the bottom. The height y is the total price.',
    terms: ['Graph', 'Input', 'Target'],
    math: (n) =>
      'y = 2 × x. At x = ' +
      n +
      ', y = ' +
      2 * n +
      '. Write the point as (' +
      n +
      ', ' +
      2 * n +
      ').',
    python: (n) => 'x = ' + n + '\ny = 2*x\nprint(x, y)',
    codeHelp: 'Python shows the horizontal number first and the vertical number second.',
    another: 'What would the pair (3, 6) mean at the café?',
    reason: 'Three drinks cost £6.',
  },
  {
    id: 'first-fit',
    title: 'Can you teach a shop till?',
    topic: 'Your first learning experiment',
    scene:
      'The till has lost its price list. Three bags of rice sold for £9. Each bag costs the same.',
    question: 'Can you find the price and use it on a new sale?',
    answer:
      '£9 divided among three bags gives £3 each. If four bags cost £12, the rule works on that new sale too.',
    activity: {
      label:
        'Change what the shop charged in pounds for three bags. Use that receipt to estimate the price of four.',
      min: 3,
      max: 18,
      start: 9,
      result: (n) => 'Four bags · £' + ((4 * n) / 3).toFixed(2),
      explanation: (n) =>
        'The till learns £' +
        (n / 3).toFixed(2) +
        ' per bag from one receipt. We round only for display. Check the next sale before trusting the estimate.',
    },
    idea: 'Learning a number from an example and using it on a new case is the core of this experiment. With just one receipt, we still need to check our assumption of a fixed price.',
    terms: ['Training', 'Regression', 'Model'],
    math: (n) =>
      'Divide £' +
      n +
      ' by 3 to find a price. Multiply that result by 4. The estimate is £' +
      ((4 * n) / 3).toFixed(2) +
      '.',
    python: (n) => 'paid = ' + n + '\nprice = paid / 3\nprint(round(4 * price, 2))',
    codeHelp:
      'The slash means divide. Python learns the price from the receipt, then rounds the final bill to two decimal places.',
    another: 'What if the shop starts charging a £1 packing fee on every order?',
    reason:
      'Dividing the whole bill by the bag count would spread the fee across the bags. We need a separate place for the fee in our rule.',
  },
];
