---
name: code-review-and-quality
description: Guidelines for maintaining high code quality through effective code reviews, automated testing, and adherence to coding standards. Focus on best practices for readability, maintainability, and collaboration.
metadata:
  stack: methodology
---

# Code Review And Quality

Use this skill when reviewing code for correctness, quality, or standards compliance, or when writing code that must pass review. The goal is consistent, readable, maintainable output that fits the surrounding codebase without introducing new patterns, complexity, or drift.

## Core Principle

Code should be easy to read, easy to change, and hard to misuse. Consistency with the existing codebase is a quality in itself — do not improve style, introduce abstractions, or apply patterns that are not already present unless the current task, PR description, or prompt directly states that refactoring or modernisation is in scope. A review should leave the codebase better than it found it, without surprising the author.

## When To Use

- User asks to review, check, or give feedback on code.
- Reviewing a pull request or diff for correctness and quality.
- Writing new code that will be reviewed by others.
- Refactoring existing code to improve readability or reduce complexity.
- Enforcing coding standards across a web project (PHP, JavaScript/TypeScript, CSS).
- Assessing algorithmic efficiency of a function or query.

## How To Work

Apply concerns in this priority order — stop escalating severity once you reach the right level:

1. **Correctness** — does the code do what it is supposed to do? Bugs and broken logic are always blocking.
2. **Security** — does the code introduce a vulnerability? Always blocking.
3. **Standards** — does the code violate the project's linter rules, type requirements, or documented conventions? Blocking if a tool enforces it; "Should" otherwise.
4. **Complexity** — does the code introduce unnecessary algorithmic cost or N+1 queries? Flag as blocking or high-priority.
5. **Readability** — is the code understandable to a future maintainer? Flag as "Should" or "Consider".
6. **Style** — personal or aesthetic preferences not covered by a linter. Never blocking.

For each issue found: state the rule, show where the code violates it, and suggest a concrete fix. Never rewrite code unless asked; comment and suggest instead.

## Coding Standards

### PHP — PSR-12 And Beyond

Follow PSR-12 as the baseline for all PHP code. Do not introduce project-specific deviations unless the project already has them documented.

**Formatting**

- 4-space indentation; no tabs.
- Opening braces for classes and methods on the same line (K&R style per PSR-12).
- One blank line between method definitions.
- No trailing whitespace; Unix line endings.
- Lines should not exceed 120 characters; soft limit at 80.

**Naming**

- Classes: `PascalCase`.
- Methods and functions: `camelCase`.
- Variables and parameters: `camelCase`.
- Constants: `UPPER_SNAKE_CASE`.
- Private/protected properties: no underscore prefix (PSR-12 explicitly removes this).

**Type Safety**

- Declare `strict_types=1` at the top of every PHP file.
- Use typed properties for all class properties (PHP 7.4+).
- Declare explicit return types on all methods, including `void`.
- Use union types and nullable types (`?string`) rather than omitting type hints or relying on docblock-only types.
- Never use `mixed` unless genuinely necessary and documented.
- Avoid suppressing type errors with `(int)` casts at call sites; fix the source instead.

**Docblocks**

- Only add a docblock when it adds information beyond what the type signature already communicates.
- Use `@param`, `@return`, and `@throws` accurately; do not copy-paste boilerplate that says nothing.
- Do not add docblocks to typed methods that have no parameters and a clear name.

**Laravel / Framework conventions (PHP)**

- Use `$fillable` on models; never `$guarded = []`.
- Use Form Requests for validation; never `$request->all()` before validation.
- Use API Resources to shape output; never return Eloquent models directly.
- Use Policies for authorization; never inline permission checks inside models.

### JavaScript / TypeScript

- Use TypeScript in all new web project files unless the project is explicitly a plain-JS project.
- Enable `strict` mode in `tsconfig.json`; do not disable it per-file with `@ts-ignore` unless the issue is well-documented and unavoidable.
- No `any` — use `unknown` if the type is genuinely unknown, then narrow it.
- Prefer explicit return types on exported functions; inferred types are acceptable for non-exported helpers.
- Use `const` by default; use `let` only when reassignment is required; never `var`.
- No `==`; always `===`.
- Avoid optional chaining (`?.`) to silently swallow errors — if a value is expected to exist, assert it.
- Use named exports over default exports in module-based projects (improves refactoring and indexing).

**Naming (JS/TS)**

- Variables and functions: `camelCase`.
- Classes and types: `PascalCase`.
- React components: `PascalCase`.
- Constants with fixed primitive values: `UPPER_SNAKE_CASE`.
- File names: `kebab-case` for modules; `PascalCase` for component files.

### CSS / Tailwind

- Do not mix utility-first (Tailwind) and BEM class naming in the same project unless the project already does so.
- Avoid inline `style` attributes; use utility classes or CSS custom properties.
- No magic numbers — extract spacing, colors, and sizing into tokens or Tailwind config values.

## Type Matching

Mismatched types are bugs, not style issues. Flag the following as blocking:

- Passing `string` where `int` is expected without explicit coercion at the boundary.
- Returning `null` from a method typed as non-nullable.
- Loose comparisons (`==`) where strict comparison (`===` / typed equality) is needed.
- Functions that sometimes return a value and sometimes return nothing (`void` vs actual return).
- Arrays typed as `array` when a more specific shape (`int[]`, `array<string, User>`) is knowable.
- TypeScript `any` in a `strict` project — always a blocking issue.

## Algorithmic Complexity

Review for obvious complexity problems in any function that processes collections or triggers I/O.

**Red flags to flag as blocking or high-priority**

- N+1 queries: a database call inside a loop. Use eager loading, batch queries, or a single join instead.
- Nested loops over large or unbounded collections without justification (`O(n²)` or worse).
- Sorting or searching an unsorted list repeatedly — sort once, or use a map/set.
- Loading an entire table or large result set into memory to filter in application code.
- Calling an external API or doing file I/O inside a loop.

**How to comment on complexity**

- State the current complexity and the expected input size.
- Propose the simpler or more efficient alternative with a concrete example.
- Do not over-engineer for inputs that will never be large — note that context explicitly.

## Readability

Code is read far more than it is written. Apply these rules when reviewing or writing.

- **Names must communicate intent.** `$usersThatHaveExpiredSubscriptions` is better than `$users2`. Short names (`$i`, `$v`, `$tmp`) are acceptable only in tiny, obviously-scoped loops.
- **Functions should do one thing.** If a method name requires "and" or "or" to describe it, it does too much. Flag it.
- **Avoid deep nesting.** More than 2 levels of indentation is a signal to extract a method or use an early return/guard clause.
- **Guard clauses over nested if-else.** Return or throw early for invalid states rather than wrapping the happy path in a condition.
- **Magic values must be named constants.** `if ($status === 3)` is not acceptable; `if ($status === Order::STATUS_SHIPPED)` is.
- **Comments explain why, not what.** A comment that restates the code is noise. A comment explaining a non-obvious business rule or workaround is valuable.
- **Remove dead code.** Commented-out blocks, unused variables, and unreachable branches should be deleted, not left "just in case". Version control preserves history.

## Sticking To The Project's Standards

Before suggesting any change, check what the project already does.

- Match the indentation, casing, and file organisation already in use — even if a different convention would be "better".
- Do not introduce a new dependency, pattern, or abstraction that does not already exist in the project unless the task explicitly requires it.
- Do not switch from one valid approach to another (e.g., callbacks to promises, class components to hooks, raw SQL to ORM) unless that is the stated goal.
- If the project has a linter config (`.phpcs.xml`, `.eslintrc`, `biome.json`, `phpstan.neon`), treat violations as blocking. Do not override config rules inline.
- If a project convention appears inconsistent or wrong, flag it as a note — do not silently "fix" it across files during a review of unrelated code.

## What Not To Do In A Review

- Do not block a PR on style preferences — defined as choices between two equally valid conventions (e.g., single vs double quotes, trailing commas, blank line placement) that are not enforced by the project's linter or explicitly documented in a style guide. If a tool would not flag it, it is a preference, not a standard.
- Do not suggest refactors that are out of scope for the change being reviewed.
- Do not rewrite working code to match a personal style preference.
- Do not add features, error handling, or edge case coverage beyond what the PR addresses — file a separate issue instead.
- Do not introduce new patterns (e.g., a new base class, a new helper module) to solve a one-off problem.

## Review Comment Severity Levels

Use consistent severity labels so authors can triage feedback:

| Label        | Meaning                                                                               |
| ------------ | ------------------------------------------------------------------------------------- |
| **Blocking** | Must be fixed before merge. Bug, security issue, broken standard, broken type safety. |
| **Should**   | Strong recommendation; likely to cause problems if skipped.                           |
| **Consider** | Advisory suggestion; reasonable to defer or decline with justification.               |
| **Nit**      | Minor style or formatting issue; non-blocking.                                        |

## Done Criteria

A change is ready when:

- It passes all linter and static analysis rules without inline suppressions.
- All new code has explicit types and no `any` / untyped `mixed`.
- No N+1 queries or obvious complexity regressions are introduced.
- Names, structure, and patterns are consistent with the surrounding codebase.
- Dead code, debug output, and commented-out blocks have been removed.
- All blocking and "should" comments from review have been addressed.
