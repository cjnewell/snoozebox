---
name: develop
description: Build one piece of an agreed spec with the user, in small tested commits, asking questions along the way and stopping when the spec is unclear. Runs only when the user types /develop.
disable-model-invocation: true
---

# Build a piece of a spec

Build one piece of a spec that `/interview-idea` produced. The spec decides **what** to build.
You and the user decide **how**, together, as you go.

Two things go wrong when a feature is built in one shot: it rests on guesses that a quick
question would have settled, and it arrives as one large change that nobody can follow. So
ask when an assumption is shaky, and commit in small steps that show how it was built.

## 1. Read

- The spec, in the order it gives, and only the piece you were asked for.
- The project's rules in `.claude/rules/`, including the definition of done.
- The code and tests the piece touches.

Run the linter, the type check and all the tests before changing anything. If something
already fails, tell the user first.

## 2. Check the spec

The requirements are fixed. Don't add to them, leave any out, or reinterpret one to suit the
code. Compare the piece with the requirements, the screens and the code as it is now, and
list every gap and contradiction before proposing an approach.

| What you found | What to do |
| --- | --- |
| The requirements already settle it, and the spec has a slip, such as a file missing from a list | Show the user the corrected wording. Change the spec once they agree |
| Someone has to choose what the product does | Stop that part. Say which section has the gap, and ask the user to run `/interview-idea` on it. Build it once the spec has the answer |

An answer given only in the conversation isn't enough. It goes into the spec, because the
next builder can't see the conversation. The same applies to gaps found halfway through.

## 3. Agree the approach

Write no feature code until the user agrees to:

- **The stages,** in order. Put preparation, such as a refactor that makes the change easy,
  before the change.
- **What each stage proves:** the "Done when" items and requirement codes it covers.
- **The choices you made** that the user might make differently, with your reasons.
- **Anything the piece needs that isn't there,** such as a package or a lint rule.

## 4. Build a stage

1. Write the test for the behaviour and see it fail for the reason you expect.
2. Write the least code that passes it.
3. Run the linter, the type check and all the tests.
4. Read your own diff. Remove whatever the stage didn't need.
5. Commit, and carry on with the next one.

**Ask when an assumption is shaky.** If you're about to build on something that the spec, the
code and the project's rules don't settle, and being wrong would mean redoing work, stop and
ask. Give your recommendation and the reason, and ask one question at a time. Don't ask what
you can look up, and don't stop only to report progress.

### Commits

Commit early and often, without asking. How to split the work is your judgment.

- Work on a branch for the feature, never on `main`. Pushing and opening a pull request still
  need to be asked for.
- The linter, the type check and all the tests pass at every commit.
- A stage can be several commits. If a part of it works and makes sense on its own, commit it.
- One idea for each commit. Someone reading them in order should see how the feature was built.
- The subject says what changed. The body says why, if the subject doesn't make it obvious.

## Tests

Tests are the first defence against bugs, so write them as carefully as the code.

- Test what someone sees or relies on, not how the code does it. A refactor shouldn't break them.
- Name the test after the behaviour, with the requirement code if there is one.
- One behaviour for each test. Someone should know what broke from its name alone.
- Cover failures, limits and empty states, not only the usual case.
- Wait for something to happen, never for an amount of time.
- Repeated steps go in a helper named after what a person does.
- Never skip, loosen or delete a test to get a pass. If a test is wrong, show the user why.

## Linters

A linter finds mistakes before they become bugs, so it must be there and strict.

- If the code you're changing has no linter, or has useful rules switched off, propose that as
  its own stage before the feature.
- Warnings count as failures.
- Fix the code. Don't switch a rule off for a line. If a rule is wrong for the project, agree
  that with the user and change the configuration.
- When a mistake gets past the tests, check whether a lint rule would have caught it.

## No comments

Code explains itself. Treat the wish to write a comment as a sign that the code isn't clear yet.

| You want to explain | Put it in |
| --- | --- |
| What something does | The name of a function, variable or type |
| An odd-looking workaround | A function named after the problem it solves |
| A rule that must hold | A test, or a type that makes breaking it impossible |
| Why you chose this | The commit message, or the spec's design page |

This covers documentation comments and comments that silence a tool. Leave existing comments
alone unless you change the code they describe. Then move what they say to one of the
places above, and remove them.

## 5. Finish

- Go through "Done when" item by item, and name the test that proves each one.
- List the **By hand** steps for the user. Never report one as done.
- Update the status in the spec, and list what else changed in it and why.
- Say what the next piece is. It's built in a new session.
