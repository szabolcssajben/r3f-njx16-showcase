---
name: spec-driven-development
description: Use when starting web-focused feature work from a spec, brief, or stakeholder request. Focus on clarifying requirements, confirming behavior and acceptance criteria with stakeholders, and aligning implementation with the agreed spec before building.
metadata:
  stack: methodology
---

# Spec-Driven Development

Use this skill when the user wants work guided by a specification, product brief, stakeholder request, or other high-level description, especially for web-focused features that should be validated against agreed requirements before implementation begins.

## Core Principle

Turn the request into a clear, testable spec first, confirm the important details with stakeholders, and only then move into implementation. The goal is to reduce ambiguity early, keep the feature aligned with the intended outcome, and preserve standard web best practices throughout the work.

## When To Use

- New feature work that starts from a product brief, ticket, or stakeholder note.
- UI, form, routing, state, and async flows where the intended behavior needs to be clarified before coding.
- Web work where the acceptance criteria, edge cases, or success conditions are not yet fully explicit.
- Changes that need alignment across design, product, and engineering before implementation.
- Any request where a spec exists but may need refinement, confirmation, or decomposition into smaller deliverables.

## How To Work

1. Extract the requested outcome from the spec or brief in plain language.
2. Identify the observable behaviors the feature must satisfy.
3. Separate confirmed requirements from assumptions, gaps, and open questions.
4. Check the spec against stakeholder intent and ask for confirmation where ambiguity affects scope, UX, or acceptance.
5. Translate the confirmed spec into implementation-ready acceptance criteria.
6. Validate that the plan preserves web best practices for accessibility, performance, semantics, and resilience.
7. Break the work into the smallest meaningful slices that can be built and verified independently.
8. Re-check with stakeholders whenever the implementation reveals a mismatch with the agreed spec.

## Turning A Spec Into Buildable Work

- Define the user-facing behavior first, then derive the implementation details.
- Capture success, failure, empty, loading, and edge states when they matter to the feature.
- Prefer concrete acceptance criteria over broad statements like “works correctly.”
- Focus on capturing critical edge cases while avoiding unnecessary detail.
- Record dependencies, constraints, and non-goals explicitly so scope stays stable.
- When requirements conflict, surface the conflict and pause rather than guessing.

## Stakeholder Confirmation

- Confirm the feature matches the outlined spec details before writing production code.
- Validate UX-sensitive choices such as labels, copy, interaction flow, and fallback behavior with the right stakeholder.
- Treat product feedback as part of the definition of done when it changes the intended behavior.
- If stakeholder feedback is incomplete, treat it as a draft signal and ask targeted follow-up questions before confirming the spec.
- If stakeholder feedback conflicts, name the conflict explicitly, summarize the options, and wait for a decision or tie-breaker instead of averaging the input.
- If the spec is incomplete, ask targeted questions that unblock the next decision instead of collecting unnecessary detail.
- When multiple interpretations are possible, present the concrete options and the tradeoffs so the stakeholder can choose.

## Best Practices

- Keep the spec small, explicit, and observable.
- Use framework-agnostic language for behavior and requirements; implementation should come later.
- Preserve accessibility, semantic HTML, and keyboard support for web-facing work by default.
- Consider performance, caching, error handling, and resilience when they affect the user experience.
- Avoid over-specifying internal implementation details unless they are necessary to satisfy a confirmed business, technical, security, or platform constraint.
- Document assumptions so future changes can trace why a decision was made.

## Signals You Are Drifting

- You are writing code before the requirements are confirmed.
- The spec still contains ambiguous terms like “improve,” “clean up,” or “make it better” without measurable outcomes.
- You cannot explain which observable behaviors a stakeholder will use to accept the feature.
- You are expanding scope beyond the agreed spec while implementing.
- You are resolving product ambiguity by guessing instead of asking.

If any of these happen, stop and return to the spec until the next decision is clear.

## Done Criteria

The spec slice is complete when:

- The requested outcome is translated into clear, observable behaviors.
- Stakeholder feedback has been incorporated or explicitly resolved.
- Acceptance criteria are specific enough to verify the feature later.
- Assumptions, non-goals, and open questions are documented.
- The feature can be implemented without re-litigating the core requirements.

## Common Pitfalls

- Treating the spec as complete when key behaviors are still ambiguous.
- Writing implementation-first notes that never become testable requirements.
- Skipping stakeholder confirmation on user-visible decisions.
- Mixing spec definition with solution design too early.
- Letting edge cases and failure states emerge only during coding.

## Output Expectations

When using this skill, the agent should:

- Restate the requested outcome and the confirmed interpretation.
- Call out assumptions, open questions, and unresolved tradeoffs.
- Summarize the acceptance criteria in implementation-ready language.
- Note any stakeholder feedback that changes scope or behavior.
- Keep the spec concise enough that it can guide implementation without re-reading the original request.

## Relationship To Other Skills

- Pair with `planning-and-task-breakdown` when the spec needs to become a sequence of deliverables.
- Pair with `incremental-implementation` when the confirmed spec is ready to build in slices.
- Pair with `test-driven-development` when you are ready to encode the confirmed behaviors as tests.
- Pair with `frontend-ui-engineering` when the spec involves web UI behavior that needs accessibility and usability review.
