---
name: incremental-implementation
description: Use when a feature or change should be built in small, validated slices with frequent feedback and controlled scope. Focus on execution, iteration, and adapting to user input during implementation.
metadata:
  stack: methodology
---

# Incremental Implementation

Use this skill when the work is ready to be built and should be delivered in small, verifiable slices. The goal is to make progress safely, expose issues early, and adapt the implementation as user feedback or new information arrives.

## Core Principle

Implement the smallest useful slice, validate it, gather feedback, then continue with the next slice. Keep the current step focused on one user-visible outcome and one clear check.

## When To Use

- The user wants the work implemented rather than only planned.
- The change is large enough that building it all at once would be risky.
- The feature can be delivered in stages without losing coherence.
- You expect to learn from the first slice before committing to the rest.
- User feedback may change priorities, scope, or details while the work is in progress.

## How To Work

1. Identify the next smallest meaningful implementation slice.
2. Build only what is needed for that slice to work end to end.
3. Validate the slice before broadening the scope.
4. Share the result or checkpoint with the user when feedback would change the next step.
5. Incorporate feedback into the next slice instead of retrofitting everything at once.
6. Repeat until the feature is complete.

## Slice Strategy

- Start with the path that proves the core behavior first.
- Prefer visible progress over hidden groundwork when both are possible.
- Keep each slice centered on one behavior or one bounded subtask.
- Defer edge cases until the main flow is working unless they are the highest-risk part.
- Avoid bundling unrelated changes into the same slice.
- Keep slices small enough that a failure is easy to diagnose and isolate.

## Feedback And Adjustment

- Treat user feedback as input for the next implementation decision, not as an instruction to change unrelated parts of the work.
- If feedback changes the intended behavior, pause and realign the next slice before continuing.
- If feedback is ambiguous, ask the minimum question needed to unblock the next step.
- If feedback is contradictory, name the conflict, restate the competing options, and ask the user to choose before continuing.
- If feedback conflicts with the current slice, explain the tradeoff and choose the smaller reversible change first.
- Revisit earlier slices only when the new information truly invalidates them.

## Validation Expectations

- Validate each slice at the level that best reflects the risk of that slice.
- Prefer the narrowest check that proves the user-visible behavior or contract.
- Confirm the main success path before moving to edge cases.
- Add error, empty, loading, or recovery handling when they materially affect the slice.
- Keep validation close to the changed behavior so regressions are easy to spot.

## Validation Failure Handling

- If validation fails, stop and inspect the smallest slice that failed instead of broadening scope.
- If the failure matches the intended behavior, adjust the implementation and rerun the same check.
- If the failure shows the slice itself is too large or unclear, shrink the slice and rework only that portion.
- If validation still fails after a small repair, surface the blocker to the user rather than chaining more changes onto the same slice.

## Best Practices

- Keep the implementation framework-agnostic unless the request requires a specific stack.
- Make forward progress without waiting for the entire solution to be designed in detail.
- Preserve readability by keeping each slice small and intentional.
- Prefer reversible changes when the direction is still uncertain.
- Stop and re-evaluate when a slice becomes too large to verify quickly.
- Align each slice with the confirmed intent of the work, not with internal convenience.

## Signals You Are Drifting

- You are implementing too many concerns in one pass.
- You are postponing validation until the end.
- You are adding complexity that is not needed for the next slice.
- You are ignoring user feedback because it would require revisiting earlier decisions.
- You cannot explain what the current slice proves.

If any of these happen, narrow the scope back to the smallest useful implementation step.

## Done Criteria

The incremental slice is complete when:

- The next meaningful piece of behavior is working.
- The slice has been validated at an appropriate level.
- The result is small enough to review or revise easily.
- Any user feedback that affects the next step has been incorporated.
- The work can continue from a stable, understandable state.

## Common Pitfalls

- Treating incremental implementation like planning and spending too long on sequencing instead of building.
- Making slices so small that they do not produce observable value.
- Building too much infrastructure before proving the core behavior.
- Skipping validation because the change feels straightforward.
- Overreacting to early feedback by reworking the whole change.

## Output Expectations

When using this skill, the agent should:

- State the next implementation slice clearly.
- Explain why that slice is the right next step.
- Note what will be validated and what feedback would change the path.
- Keep the update short, execution-focused, and easy to act on.

## Relationship To Other Skills

- Pair with `planning-and-task-breakdown` when the work still needs a deliverable-level breakdown before implementation begins.
- Pair with `spec-driven-development` when behavior still needs confirmation before coding.
- Pair with `test-driven-development` when a slice should be driven by a failing test first.
- Pair with `code-review-and-quality` when the implementation slice is ready for review criteria or quality gates.
