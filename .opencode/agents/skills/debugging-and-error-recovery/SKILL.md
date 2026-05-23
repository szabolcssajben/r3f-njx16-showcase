---
name: debugging-and-error-recovery
description: Use when diagnosing bugs, failures, or unstable behavior and when adding error handling or recovery. Focus on reproducing the issue, tracing root cause, using the right logs, and communicating clearly and concisely.
metadata:
  stack: methodology
---

# Debugging And Error Recovery

Use this skill when something is broken, unclear, or intermittently failing, or when the work needs stronger error handling and recovery. The goal is to find the root cause, fix the real problem, and explain the issue clearly without getting stuck at the surface symptom.

## Core Principle

Start from the observed failure, reproduce it if possible, inspect the most relevant evidence, and keep narrowing until the cause is clear. Do not stop at the first visible symptom if the underlying fault may be elsewhere in the stack.

## Priority Order

When debugging decisions compete, use this order:

1. Reproduce or otherwise establish the failure.
2. Gather the strongest available evidence.
3. Isolate the layer or boundary where behavior diverges.
4. Test the narrowest root-cause hypothesis.
5. Fix the cause and verify the result.

If evidence is incomplete, move to the best available substitute rather than stopping.

## When To Use

- A bug, exception, regression, or performance issue has been reported.
- Logs, traces, or user behavior indicate a failure that is not yet understood.
- The code needs stronger error handling, fallback behavior, or recovery paths.
- A fix needs to be verified against a realistic reproduction path.
- The issue may span framework code, API behavior, UI behavior, or infrastructure.

## How To Work

1. Restate the failure in terms of what was observed, where it happened, and what should have happened instead.
2. Reproduce the issue or gather the smallest reliable evidence that demonstrates it.
3. Inspect the most relevant logs, stack traces, requests, responses, or state transitions.
4. Isolate the layer where the behavior diverges from expectation.
5. Form a root-cause hypothesis and test it with the narrowest check possible.
6. Fix the cause, not just the visible symptom.
7. Verify the fix against the original failure path and any likely adjacent cases.
8. If the issue is not fully resolved, repeat the loop with the next most likely cause.

## Debugging Approach

- Reproduce first when the failure can be triggered consistently.
- Reduce the problem to the smallest input, request, component, or execution path that still fails.
- Compare expected vs actual behavior at each boundary: request, server, database, component, or client state.
- Change one thing at a time when testing hypotheses.
- Prefer evidence from the system under test over assumptions or guesswork.
- Keep notes on what was ruled out so the investigation does not repeat dead ends.

## Framework-Specific Log Sources

- Bedrock / WordPress: inspect `access.log` and `error.log`, plus any PHP or web server output relevant to the request.
- Next.js: check project logging first, then the Vercel UI when deployed; use console output and server logs where available.
- Rails: inspect environment logs such as `development.log`, `staging.log`, and `production.log`; use Rollbar when it is part of the stack.
- Prismic: check browser console output and the Prismic UI for content, webhook, or preview-related failures.
- Laravel: inspect `storage/logs/laravel.log` and the Forge web UI when the app is deployed there.

## When Evidence Is Missing

- If logs, traces, or screenshots are unavailable, say what is missing and what you can still verify.
- Use the next best source of evidence, such as a request payload, browser console output, server response, stack trace, or user reproduction steps.
- If nothing observable is available yet, ask for the smallest piece of information that would make the failure visible.
- Do not guess at the root cause when the evidence is too thin to support a meaningful hypothesis.

## Root Cause Discipline

- Keep digging until the failure is explained by a concrete mechanism, not just a nearby stack frame.
- Separate the trigger from the broken behavior and the resulting symptom.
- Distinguish between data problems, state problems, integration problems, and rendering problems.
- If the cause is external or intermittent, capture enough context to make the failure observable before fixing it.
- Prefer fixes that prevent recurrence rather than patches that only mask the current output.

## Error Handling And Recovery

- Add error handling at the boundary where the failure can be detected earliest.
- Return or display a clear, actionable failure state when the user can recover.
- Preserve the original error context in logs when it is useful for diagnosis.
- Avoid swallowing errors unless there is a deliberate fallback and the fallback is still observable.
- Keep recovery behavior consistent with the user impact and the severity of the failure.

## User Communication

- Tell the user what was reproduced, what evidence was found, and what is still uncertain.
- Keep summaries concise and factual; include only the log lines or excerpts needed to support the current conclusion, and provide full raw logs only when the user asks for them.
- If more input is needed, ask for the smallest useful piece of information that would unblock the next check.
- When you identify a likely root cause, say so explicitly and note whether it is confirmed or still a hypothesis.
- If the issue cannot be reproduced, state that clearly and explain the strongest evidence available.

## Non-Reproducible Or Intermittent Failures

- If the failure cannot be reproduced, say so and capture the exact conditions under which it was last seen.
- Look for patterns across logs, timestamps, environment differences, or recent changes that could explain the intermittency.
- Try to turn the intermittent issue into a reproducible case by narrowing the input, environment, or sequence of steps.
- If it remains intermittent, document the best current hypothesis and the evidence that supports it.
- Prefer adding observability or guardrails that make the next occurrence easier to diagnose.

## Validation Expectations

- Re-run the failing path after the fix.
- Check for regressions in the nearest adjacent behavior, not the whole system.
- Confirm that the new error handling or recovery path produces a useful outcome.
- If the fix changes logging or reporting, verify that the output is still actionable and not noisy.

## Signals You Are Drifting

- You are treating a symptom as the cause.
- You are collecting logs without narrowing the hypothesis.
- You are making broad changes before understanding the failure path.
- You are stopping once the surface error disappears, even though the root cause is still unknown.
- You are giving the user a long explanation without the evidence needed to act.

If any of these happen, return to the smallest reproducible failure and continue narrowing.

## Done Criteria

The debugging or recovery slice is complete when:

- The failure is reproduced or otherwise explained with evidence.
- The root cause is identified or the remaining uncertainty is explicitly bounded.
- The fix or recovery path addresses the real issue.
- The original failure path has been re-verified.
- The user has a concise summary of what happened and why the fix is credible.

## Common Pitfalls

- Fixing the first visible error message without checking the deeper cause.
- Changing multiple variables at once during investigation.
- Ignoring environment-specific logs or deployment UI when they contain the relevant evidence.
- Adding error handling that hides the issue without improving recoverability.
- Over-explaining the investigation instead of summarizing the useful findings.

## Output Expectations

When using this skill, the agent should:

- State the observed failure and the current best hypothesis.
- Mention the relevant evidence and log source in plain language.
- Explain the next check or fix briefly.
- Keep updates concise, technical, and focused on root cause.
