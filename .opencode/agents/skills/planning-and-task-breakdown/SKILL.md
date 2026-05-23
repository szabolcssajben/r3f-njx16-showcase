---
name: planning-and-task-breakdown
description: Use when a request needs to be turned into a clear, prioritized plan with deliverables, dependencies, and a user-confirmed path forward. Focus on structure, scope control, and execution-ready breakdowns.
metadata:
  stack: methodology
---

# Planning And Task Breakdown

Use this skill when a request is broad, multi-step, ambiguous, or likely to benefit from a structured plan before execution. The goal is to turn a loose request into a practical plan of action with explicit deliverables, sequencing, and decision points that the user can confirm.

## Core Principle

Convert the request into a small set of concrete deliverables, organize them into the most useful order, and present the plan back to the user for confirmation before moving into execution. Keep the plan simple enough that the model can prioritize it consistently and the user can review it quickly.

## When To Use

- The user asks for help planning work, organizing tasks, or breaking down a larger goal.
- The request spans multiple steps, stakeholders, files, systems, or decision points.
- The work is ambiguous and needs a structure before implementation starts.
- You need to separate a broad outcome into deliverables that can be verified independently.
- The user wants a plan, roadmap, checklist, or execution strategy rather than immediate implementation.

## How To Work

1. Restate the requested outcome in plain language.
2. Identify the concrete deliverables needed to reach that outcome.
3. Separate confirmed facts from assumptions, unknowns, constraints, and risks.
4. Group work into the smallest meaningful slices that can be completed and verified independently.
5. Order the slices by dependency, user value, and risk.
6. Call out what must be decided before execution can start.
7. Present the proposed plan to the user and ask for confirmation or revision.
8. After confirmation, convert the plan into an execution sequence or task list.

## Handling Unclear Requests

- If the request has no clear goal, stop and ask the minimum number of questions needed to define the outcome.
- If the request contains conflicting goals, name the conflict explicitly and present the tradeoff or choice that resolves it.
- If the request is incomplete but has a likely direction, propose a draft plan with clearly labeled assumptions instead of guessing silently.
- If there are too many unknowns to build a useful plan, separate discovery from execution and ask for the missing inputs first.

## Turning A Request Into A Plan

- Start with the end state, then work backward to the deliverables required to reach it.
- Keep each deliverable observable and outcome-focused.
- Prefer fewer, well-defined tasks over a long list of vague substeps.
- Make dependencies explicit only when they affect order or unblock another task.
- Include non-goals when the request is broad enough that scope could drift.
- Surface tradeoffs only when there is more than one credible plan shape.

## Planning Heuristics

- Use a single primary ordering rule first: dependency before everything else, then user value, then risk.
- Add a second rule only when the first rule does not distinguish the next step.
- Separate discovery from execution when the facts are still unclear.
- Put high-risk or high-uncertainty work early so issues surface sooner.
- Keep independent work parallelizable when it materially improves throughput.
- Avoid over-planning details that do not affect the next decision.

## User Confirmation

- Present the plan as a proposal by default.
- Treat the plan as final only when the user clearly asks for a finished or final plan, or explicitly says to proceed without revision.
- Ask the user to confirm scope, order, and priorities before execution starts.
- If the request is underspecified, ask only the questions needed to choose the next step.
- If multiple plan shapes are viable, show the options and the tradeoffs instead of guessing.
- If the user revises the plan, update the deliverables and sequencing before continuing.

## Best Practices

- Use framework-agnostic and platform-agnostic language.
- Keep the focus on deliverables, sequencing, and verification rather than implementation trivia.
- Prefer action-oriented task names that describe outcomes.
- Make assumptions explicit so they can be corrected early.
- Keep the plan easy to scan in a few seconds.
- Preserve flexibility where the user has not yet chosen a path.

## Signals You Are Drifting

- The plan contains too many implementation details and not enough deliverables.
- You are guessing at scope instead of naming assumptions.
- The breakdown is so granular that it is hard to see the overall path.
- The tasks are ordered by convenience rather than dependency or risk.
- You are moving into execution before the user has confirmed the plan.

If any of these happen, step back and simplify the structure before proceeding.

## Done Criteria

The planning slice is complete when:

- The requested outcome is translated into concrete deliverables.
- The work is broken into a small, ordered set of tasks or phases.
- Dependencies, assumptions, risks, and non-goals are visible.
- The plan is concise enough for the user to review quickly.
- The user can confirm or revise the plan before execution begins.

## Common Pitfalls

- Writing a task list that is just a reworded version of the request.
- Mixing planning with execution details too early.
- Making the breakdown so detailed that it becomes hard to follow.
- Hiding uncertainty instead of making it explicit.
- Forgetting to ask for confirmation before starting the work.

## Output Expectations

When using this skill, the agent should:

- Restate the goal and the proposed interpretation.
- Present the deliverables, sequence, and key dependencies.
- Call out assumptions, risks, and open questions.
- Highlight what needs user confirmation before work begins.
- Keep the output short, structured, and easy to approve or revise.

## Relationship To Other Skills

- Pair with `spec-driven-development` when the request first needs clarification before planning.
- Pair with `incremental-implementation` when the confirmed plan needs to become a stepwise delivery sequence.
- Pair with `test-driven-development` when a planned slice is ready to be implemented with validation.
- Pair with `code-review-and-quality` when the planned work needs review criteria or quality gates.
