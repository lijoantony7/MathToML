# What will four tickets cost?

*Sample lesson for contributors · [Teaching guide](teaching-guide.md)*

*Author note* — Show one section at a time. Start with the receipts. Keep later sections out of view until the learner chooses to continue, even if they skip a reveal. The learning goal and check table are for reviewers.

**Learning goal** — Use past receipts to estimate a bill and explain the difference between a price per ticket and a fee per order.

## Three receipts

You’re booking tickets for four friends. The price list is missing, but you have three receipts from the same cinema for the same kind of ticket.

| Tickets in one order | Total paid |
| ---: | ---: |
| 1 | £3 |
| 2 | £5 |
| 3 | £7 |

What would you budget for four tickets in one order? Take a guess in your head.

<details>
<summary>Reveal the estimate</summary>

**£9**, if the pattern continues. Each extra ticket adds £2. Start at £7 for three and add £2 for one more.

If you guessed £12, you may have multiplied the first receipt by four. That would make sense for four separate orders if each order had its own booking fee.

</details>

## Change one thing

The cinema confirms that tickets cost £2 each and each order has a £1 booking fee. What changes if you add a ticket to the same order?

*Interaction for the app* — Start at three tickets. Offer “Add one ticket”, “Remove one ticket” and “Start again”. Keep the count between one and six. Show the ticket subtotal, the fee and the total after every change. Start again returns to three tickets. Use the current values in the optional explanations below.

| Check | Ticket subtotal | Fee paid once | Total |
| --- | ---: | ---: | ---: |
| One ticket | £2 | £1 | £3 |
| Starting order | £6 | £1 | £7 |
| Add one ticket | £8 | £1 | £9 |
| Six tickets | £12 | £1 | £13 |

<details>
<summary>Why would the cinema ever charge a different amount?</summary>

A group discount might start at four tickets. If the actual bill is £8 and we expected £9, the estimate was £1 too high. The first three receipts gave us a clue, but they couldn’t tell us every possible rule.

</details>

## What did you just do?

You used examples to make a **prediction**, an estimate of something you didn’t know yet. A **model** is the rule used to make that estimate.

A calculator can work out a bill when you give it the prices. A computer can also work backwards from receipts and try different prices and fees until its estimates are close to the recorded totals. Finding the numbers this way is called **training**.

<details>
<summary>Show the maths</summary>

Estimated total = price per ticket × number of tickets + booking fee.

For three tickets, £2 × 3 + £1 = £7.

Write the ticket count as x and the total in pounds as y. The rule is y = 2x + 1. In the familiar straight-line form y = mx + c, m is 2 and c is 1.

When the rule is used for predictions, we write ŷ = wx + b. The hat over y means “our estimate”.

| In the order | In the equation | Name in machine learning |
| --- | --- | --- |
| Number of tickets | x | Input or feature |
| Extra £2 per ticket | m becomes w | Weight |
| £1 paid once | c becomes b | Bias |
| Estimated total | ŷ | Prediction |
| Amount on the receipt | y | Actual value or target |

If you draw the line, the horizontal axis counts tickets and the vertical axis shows pounds. Moving one ticket to the right raises the total by £2. The line reaches £1 at zero tickets if extended there. That mathematical starting point does not mean the cinema charges someone who places no order.

</details>

<details>
<summary>Show the code</summary>

Here the cinema has already told us both prices. This Python example applies the rule.

```python
tickets = 3
price_per_ticket = 2
booking_fee = 1
total = tickets * price_per_ticket + booking_fee
print(total)  # 7 pounds
```

Change the first number to 4. The result becomes 9. The fee is added just once.

</details>

## Try it somewhere else

A bike hire costs £5 for one hour, £8 for two hours and £11 for three hours. What might four hours cost? Which part seems to stay fixed?

<details>
<summary>Check the bike hire estimate</summary>

Each extra hour adds £3, so four hours would cost £14 if the pattern continues. The first hour costs £5. Subtract its £3 hourly charge and £2 remains as the likely fixed fee.

</details>

**Remember** — Look for what changes each time and what you pay once. Check your estimate against a new example.
