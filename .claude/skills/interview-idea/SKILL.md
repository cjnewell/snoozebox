---
name: interview-idea
description: Interview the user about a feature or product idea, one open question at a time, challenging weak points, and finish with requirements and specs that other agents can build from without the conversation. Runs only when the user types /interview-idea.
disable-model-invocation: true
---

# Interview an idea into a spec

Turn a rough idea into requirements and specifications that a coding agent can build from
with no access to this conversation. Write no feature code during the interview.

The user is a partner who wants weak points found now, when they're cheap. Agreeing too
easily is the main way this goes wrong, because every problem you let pass is found later
by an agent that can't ask.

Scale it to the idea. A small feature may need one branch and three questions.

## 1. Prepare

Read enough of the project to ask informed questions: the README, architecture notes,
project rules, existing specs in `docs/`, and the code the idea touches. Look for earlier
decisions that it would reverse.

If the user hasn't described the idea yet, say in two or three lines how the interview
works, then ask for it in their own words, including what prompted it.

## 2. Open

Once you have the idea, reply with:

1. **What I heard.** The idea in a few sentences of your own, so the user can see
   straight away whether you understood.
2. **The problems you see.** Conflicts inside the idea, weak reasons, platform limits,
   and existing work it undoes. Say which part you think is strong, too.
3. **The branches.** A short list of the topics to settle, with the one that affects the
   most others first. This lets the user see how far there is to go.
4. **The first question.** Only one.

If people will see or touch any part of the idea, one of the branches is its screens and
flow, whether or not the user mentioned them. See [Screens and flow](#screens-and-flow).

## 3. Ask

Treat the questions as a tree. Each branch is a main question with its own follow-ups.
Finish a branch, follow-ups included, before starting the next.

- **Ask one question per message, then wait.** It goes last, and is labelled so that the
  user can refer to it: "Question 2", "Follow-up 2a".
- **Ask open questions.** Don't use click-to-select menus (AskUserQuestion) or a list of
  options to pick from. They limit the answer to ideas you already had. The user may be
  speaking their answer aloud.
- **Use a concrete scene.** "The mother logs a feed at 2am and her phone dies. What does
  the father see at 5am?" gets a better answer than "What are your sync requirements?"
  Choose scenes where the idea is under strain: something lost, offline, shared, leaving,
  forgotten, or done by someone tired.
- **Ask only what the user alone can decide:** what matters, who it's for, which risk to
  accept. Look up facts yourself. Where there's a sensible default, state it as an
  assumption they can correct.

Before each question, check that the answer would change **this** spec. If it would only
shape some other feature, park it as a separate idea and say so. Drifting into the next
feature is easy, because one idea usually makes you think of another.

### Each reply

1. **What I heard:** their answer in a sentence or two. If you've inferred anything beyond
   what they said, say that you have.
2. **Your response:** what you agree with and why, and what you don't.
3. **What you'll assume,** if anything follows from the answer.
4. **The next question.**

Answer the user's own questions first. Keep replies short enough to answer by voice. Use a
table when comparing things.

### When an answer is partial

People often answer the part they care about. Ask the missing part once more, with a
sharper scene. If it's passed over again, record your assumption, tell the user, and move on.

### Screens and flow

Settle what the feature does first, because that decides which screens it needs. Then use
the `ui-mockup` skill to draw it as end-to-end workflows and agree it with the user. Its
questions count as this branch's questions, so still ask one at a time, and record the
answers in the decision log.

## 4. Challenge

- Say plainly when you disagree, give the reason, and recommend an alternative.
- Look for answers that contradict each other, such as "nobody cares about old data" and
  "archive it forever".
- **Hold your position when the reason still stands.** If the user dismisses a risk, explain
  what their fix doesn't cover. Once they've understood the risk and accepted it, record
  that and move on.
- **Give way when they're right,** and say what you got wrong. Often they're objecting to
  the cost for users, so look for a way to keep the protection without it.
- Check facts before you rely on them: platform limits, prices, licences, what a service
  guarantees. Prefer official documentation, link it, and say what you couldn't confirm.
  Show the sums behind any estimate.
- Don't invent problems to seem rigorous. If an answer is good, say why and continue.

## 5. Keep a decision log

Keep it in a scratch file and update it whenever a branch closes. Long conversations get
summarized, and the spec should come from a record instead of memory. Mark each entry:

- **DECIDED:** the user said it
- **ASSUMED:** you said it, and they didn't object
- **VERIFY:** a fact to confirm, or something only a test can prove
- **PARKED:** belongs to another idea

Never upgrade ASSUMED to DECIDED because nobody objected.

### Closing a branch

A branch is done when a coding agent could build that part without guessing. Before closing
it, compare its decisions with the branches already closed, because a new rule often breaks
an old one. If it does, reopen the old branch openly: say what broke, and propose a fix.

Then summarize the branch in a few lines and introduce the next one.

## 6. Finish

When the branches are closed, give the user:

- what they decided
- the assumptions that matter most and that they never directly confirmed
- what is still unproven
- where you'll write the spec. Check whether the repository is public, and say so if it
  is, because their product plans will be visible

Ask for a go-ahead before writing.

## 7. Write the spec

First read the code it refers to and settle the VERIFY entries you can. Write to
`docs/<idea>/`, in files that fit its size. A small idea needs one file with the same parts.

| File | Holds |
| --- | --- |
| `README.md` | Goal and reasons, definitions, numbered requirements, what's out of scope, accepted limits, steps only a person can do |
| `design.md` | How it works: data, formats, interfaces, failure cases, chosen packages, and why |
| `screens.md`, `screens.html` | Only if there is something to see. The workflows and the drawing of them, as the `ui-mockup` skill describes |
| `pieces.md` | The work in order, in pieces that each end with something working and tested |

Each piece says its goal, which pieces it needs, which design sections to read, what to
build, what's not included, and how to tell it's done. "Done when" items must be things a
test or a person can check, and name the requirement they cover. Mark steps that need a
person or a real device. Put the riskiest unproven part as early as possible, with what to
do if it fails.

Write for a reader who has never seen the conversation. That means no "as discussed", no
unexplained terms, and a reason for any decision that someone might be tempted to undo. Tell
them to stop and ask when something is missing, not to guess. Follow the project's rules,
including its definition of done, by linking to them.

Update existing docs that the spec now contradicts.

### Check it

- Every DECIDED and ASSUMED entry is in the spec, or left out on purpose.
- Every requirement is covered by a piece.
- Every requirement that someone sees has a screen in the workflows.
- Names of files, packages and routes are real. Examples were run, not imagined.
- Links work.

## 8. Report

Say where the spec is. Then list anything that **changed while writing it**, since the user
agreed to the version in the conversation, and what is still unproven. Mention parked ideas.
Don't commit until asked.

**Never build it in this session, and don't offer to.** Implementation always starts in a new
session, one for each piece. The spec is written so that any session can pick it up, and a
fresh one proves that it can: if the builder has to ask what was meant, the spec has a gap. It
also keeps the builder from relying on things that were said here but never written down.

End by naming the first piece and giving a short prompt that starts it, which points to the
spec and adds nothing that isn't in it. If something has to be added, put it in the spec instead.
The new session can only see what it can read, so say if the spec isn't committed yet.
