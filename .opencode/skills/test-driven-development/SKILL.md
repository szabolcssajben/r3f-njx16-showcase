---
name: test-driven-development
description: Use when implementing, fixing, or refactoring web, backend, or infrastructure code with a test-first workflow. Focus on red-green-refactor, choosing the right level of test, and turning requirements into observable behavior.
metadata:
  stack: methodology
---

# Test-Driven Development

Use this skill when the user wants code written with a test-first workflow, especially for web features, backend logic, infrastructure changes, bug fixes, refactors, and behavior changes that should stay stable over time.

## Core Principle

Write the smallest useful test that describes the desired behavior, watch it fail for the right reason, implement the minimum code to pass, then refactor while keeping the test green.

## When To Use

- New feature work that has clear observable behavior.
- Bug fixes where the defect can be reproduced.
- Refactors that should preserve behavior.
- API, form, routing, state, and async flow changes.
- UI behavior that can be verified through interaction, accessibility, or DOM output.

## How To Work

1. Identify the next concrete behavior.
2. Choose the narrowest test level that can prove it.
3. Write one failing test that captures the behavior in user-facing terms.
4. Confirm the failure is meaningful, not a setup or syntax problem.
5. Implement the smallest change that makes the test pass.
6. Refactor production code and, if needed, test code without changing the behavior.
7. Repeat for the next smallest slice until the goal is complete.

## Choosing The Right Test

Prefer the cheapest test that validates the most likely and impactful risk to the user experience.

- Unit test: pure logic, formatting, validation rules, branching, data transforms.
- Integration test: component, hook, route, service, or adapter behavior across boundaries.
- End-to-end test: critical user journeys, especially where wiring or browser behavior is the risk.

For web development, bias toward tests that exercise behavior the user can observe: rendered output, interaction, navigation, request handling, accessibility state, and error handling.

## Behavioral Validation

- Make the behavior visible in DOM, response payload, state transitions, or logs that a user or operator can observe.
- Test user intent instead of implementation details where possible.
- Cover loading, empty, error, and success states for async flows.
- Examples: a form shows a validation message after submit, a request returns the expected JSON payload, a state machine transitions from `idle` to `saving`.

## Accessibility

- Include accessibility expectations when the UI depends on them.
- Verify that keyboard access, focus order, and assistive-text semantics still work after the change.
- Examples: tabbing reaches a custom control, focus moves to the first error after submit, a modal announces itself with the correct role and label.

## Browser-Specific Concerns

- Verify browser-specific concerns only when they matter: focus, keyboard interaction, event order, URL changes, and responsive behavior.
- Keep fixtures small and realistic.
- Examples: back-button navigation preserves state, an input handles Enter correctly, a layout collapses at a breakpoint without hiding essential actions.

## Backend And Infrastructure-Specific Code

- Test database queries, server configuration, and infrastructure-adjacent logic at the narrowest meaningful boundary.
- Prefer integration or adapter tests when the risk comes from wiring, persistence, or framework configuration rather than pure business rules.
- Keep the assertion user- or operator-visible: returned rows, persisted records, emitted headers, startup configuration, or a failed connection path.
- Examples: a repository method filters by tenant and status, a migration creates the expected index, a server config enables a security header, a queue worker retries a transient failure.
- Mock only what is outside your control; do not mock the query planner, framework loader, or configuration layer you are trying to verify unless the dependency itself is the unit under test.

## Test Boundaries

- Mock external systems only at the boundary you own; do not mock away the behavior under test.
- Use fixtures that are realistic enough to exercise the code path you care about, but no larger.

## Red-Green-Refactor Discipline

- Red: the test fails for a reason that matches the requirement.
- Green: the simplest implementation passes.
- Refactor: remove duplication, improve naming, and tighten structure without broadening scope.

If the failure is not specific enough, rewrite the test before changing production code.

## Working From A Bug Report

1. Reproduce the bug with a test that fails before the fix.
2. Reduce the reproduction to the smallest case that still fails.
3. Fix the bug with the smallest change that makes the test pass.
4. Add one regression test that would catch the same class of failure later.

## Working From A Spec Or Ticket

1. Translate the request into observable behaviors.
2. Identify edge cases, especially around invalid input, timing, and partial state.
3. Order the tests by user value and implementation risk.
4. If requirements are incomplete, document assumptions and clarify with stakeholders before proceeding with test creation.
5. Stop when the behavior is sufficiently covered for the risk at hand, not when every internal branch is explicitly tested.

### What Sufficient Coverage Means

- The main success path is covered by at least one meaningful test.
- The highest-risk failure modes are covered, especially around inputs, async timing, or boundary wiring.
- Any behavior that would be expensive to regress is exercised at the level where the bug would actually surface.
- Example: for a payment form, cover a successful submission, a validation failure, and the retry path if the upstream call times out.

## Signals You Are Drifting

- You are writing production code before the test fails.
- The test is asserting private implementation details.
- The test is so broad that it is hard to understand what behavior failed.
- You are adding mocks to satisfy the test instead of proving real behavior.
- You cannot explain why the test should fail before the code exists.

If any of these happen, step back and rewrite the test around the intended behavior.

## Done Criteria

The slice is complete when:

- The behavior is covered by at least one meaningful test.
- The implementation is minimal and readable.
- Edge cases relevant to the request are addressed.
- Existing tests still pass.
- The test names communicate the behavior clearly.

## Common Pitfalls

- Testing too many cases in one test.
- Over-mocking framework behavior.
- Writing tests that mirror the implementation instead of the outcome.
- Skipping the red step and adding tests after the code is already done.
- Leaving async or UI edge cases untested because they are inconvenient.

## Output Expectations

When using this skill, the agent should:

- Explain the next test it is about to write.
- Keep changes incremental and small.
- Prefer behavior-level validation over internal assertions.
- Call out when a requirement is better handled by a higher-level test.

## Relationship To Other Skills

- Pair with `spec-driven-development` when requirements are still being clarified.
- Pair with `incremental-implementation` when the feature needs to be broken into small deliverables.
- Use `debugging-and-error-recovery` when you need to isolate a failing behavior before writing the regression test.
