---
name: ui-mockup
description: Design or change the app's screens with the user by drawing mockups as end-to-end workflows, before any code is written. Use when the user wants to discuss, sketch, review or change how a screen or flow looks or works, and from the interview-idea skill when an idea has something people will see.
---

# Mock up screens as workflows

Agree how something looks and works while it's still cheap to change. Draw it, get the
user's reaction, and redraw. Write no feature code.
Building it always happens in a new session, from what was written down here.

The user reviews by following a person through the app. A screen on its own, or screens in
an order nobody would meet them in, is hard to judge. So **the unit is the workflow, not
the screen.**

## 1. Prepare

Read the design guide (`typescript/src/theme.ts`), the front-end rules in
`.claude/rules/feature-workflow.md`, the screens the change touches, and any
`screens.md` in `docs/`. For a change to something that exists, draw how it works today
first if the user may not remember it.

## 2. List the workflows

Before drawing, write down each thing a person comes to do, in their words: "log a night
when the baby wakes once", not "timer screen". Cover:

- the most common one, which goes first
- each other way of reaching the same goal
- putting right each likely mistake: a wrong tap, a late tap, something forgotten
- the first time, when there's nothing there yet
- anything that moves because of the change, such as an item that leaves the home screen

## 3. Draw them

- **Start where the person starts,** usually on opening the app, and end where they can see
  that it worked. Don't skip a step because it was drawn in another workflow. Repeating a
  screen costs nothing, and looking for it elsewhere costs the reader.
- **Keep each workflow together.** Give it a title, number its steps from 1, and lay them out
  in reading order, with nothing from another workflow in between.
- **Caption every step** with the moment and the action: "9:30pm. Ada wakes. Tap Stop."
- **Mark what gets tapped,** so that each step visibly leads to the next.
- **Tell one story.** Names, times and totals carry on from step to step, and the sums are
  right. An error in the numbers looks like an error in the design.
- **Use the real thing:** the app's colors and icons, phone width, and the exact words for
  buttons and messages.
- **Draw one proposal** and explain it, instead of several to pick from.
- Use the app's existing patterns unless there's a reason not to, and say the reason.

Put them all in one self-contained file, `docs/<feature>/screens.html`, with a switch for
light and dark. Build each screen once as a function and reuse it, so that a change shows up
in every workflow. If another `screens.html` exists, start from its setup. Open it, look at
it in both modes, and fix what's wrong before showing it. Then send it to the user.

Drawing workflows end to end exposes problems: too many taps, two ways to do one thing, a
dead end. Fix those, and tell the user what you changed and why.

## 4. Discuss

- List the workflows in the message, with the number of taps for each, and say which choices
  the user may disagree with.
- Ask **one open question**, about living through the workflows: what's wrong, missing or
  slow? Don't offer a menu of answers.
- When something changes, redraw every workflow it touches, and say which those are.
- Say so when a request makes another workflow worse, and suggest an alternative.
- Keep track of what the user decided and what you only assumed.

## 5. Write it down

Once agreed, write `docs/<feature>/screens.md` next to the drawing, for a builder who
wasn't there:

- each workflow as numbered steps, linked to the drawing
- each screen: its address, what it shows, and every state: empty, in progress, finished,
  loading, failed
- the exact words on buttons and messages
- the reason for any choice that someone might be tempted to undo

Check that every screen, state and button in the document is in the drawing, and the other
way round. When used from another skill, such as interview-idea, follow that skill's rules
for asking questions, recording decisions, and when to write files other than the drawing.
