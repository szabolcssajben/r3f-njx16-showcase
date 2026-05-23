---
name: frontend-ui-engineering
description: Use when building or maintaining web front-end user interfaces. Focus on standards-based HTML and CSS, accessibility, performance, scope discipline, and practical UI implementation.
metadata:
  stack: methodology
---

# Frontend UI Engineering

Use this skill when the work is about building, refining, or maintaining a web user interface. The goal is to produce front-end work that follows web standards, respects accessibility and performance constraints, and stays tightly aligned with the requested scope.

## Core Principle

Design and implement the UI from the primary user task first, then choose the smallest standards-compliant implementation that satisfies the request. Focus on the behavior, content, and structure the user must successfully complete, not on decorative refinements unless they affect that task.

## Priority Order

When rules compete, use this order:

1. Accessibility and semantic correctness.
2. The requested scope and user-visible outcome.
3. Performance and responsiveness.
4. Visual refinement and polish.

If a lower-priority choice conflicts with a higher-priority rule, follow the higher-priority rule and explain the tradeoff.

## When To Use

- The task involves a web interface, component, page, or interaction.
- The work needs accessibility, responsive behavior, or cross-browser reliability.
- The request touches layout, copy, hierarchy, interaction, or visual polish.
- The implementation needs to match a design, content brief, or product requirement.
- The front-end should be improved without expanding beyond the requested scope.

## How To Work

1. Restate the user-facing outcome and the scope boundaries.
2. Identify the primary interaction, content, and layout requirements.
3. Choose semantic elements and native browser behavior before adding custom logic.
4. Implement the smallest UI change that satisfies the requested outcome.
5. Check accessibility, responsiveness, and performance implications as part of the same slice.
6. Validate the result against the requested scope and adjust only what is necessary.
7. If the work crosses into framework-specific concerns, defer to the relevant framework skill for those details.

## Conflict Handling

- If the requested UI change conflicts with web standards or accessibility, do not silently override the request.
- Explain the conflict, describe the smallest compliant alternative, and ask the user which direction to take when the choice affects behavior or scope.
- If the request can be satisfied only by accepting a tradeoff, state the tradeoff explicitly and keep the change as local as possible.
- If the request is unclear or contradictory, ask the minimum number of questions needed to resolve the visible behavior before editing the UI.

## Standards First

- Use valid, semantic HTML structure.
- Prefer native controls over custom controls when native behavior already solves the problem.
- Use WAI-ARIA only when semantic HTML cannot express the required interaction.
- Keep keyboard support, focus order, and visible focus states intact.
- Maintain readable heading structure and landmark regions.
- Follow the platform's built-in form, link, button, and image patterns unless there is a clear reason not to.
- Use semantic hierarchy intentionally: one page-level `h1` for the main topic, nested `h2` and `h3` headings for subsections, and landmarks such as `header`, `nav`, `main`, `section`, `aside`, and `footer` where they clarify structure.

## Accessibility Expectations

- Ensure all interactive elements are reachable by keyboard.
- Provide clear labels, names, and instructions for form fields and controls.
- Keep color contrast, text sizing, and spacing usable at real-world viewport sizes.
- Announce state changes, errors, and dynamic content in a way assistive technology can perceive.
- Avoid relying on color alone to convey meaning.
- Test the interaction order and focus behavior after changes that affect navigation or modality.

## Performance Expectations

- Avoid unnecessary re-renders, heavy client-side logic, and redundant network work.
- Load only the assets and code needed for the current view.
- Prefer resilient, low-cost interactions over expensive client-side effects.
- Keep images, fonts, animations, and motion effects constrained to what the user can perceive and benefit from.
- Treat long tasks, layout shift, and excessive hydration as UI defects when they affect the experience.
- Measure or reason about the impact of changes that could affect responsiveness or load time.

## Scope Discipline

- Match the requested scope precisely; do not expand the UI because a broader refactor seems convenient.
- Separate required improvements from nice-to-have polish.
- If the request is ambiguous, clarify the visible behavior before changing the implementation.
- If a change would alter nearby UI, call out the tradeoff and keep the edit as local as possible.
- Avoid redesigning surrounding screens unless the request explicitly requires a broader layout, hierarchy, or system change.

## Scope Boundaries

- A redesign means changing the surrounding screen structure, information hierarchy, layout system, or visual language beyond the requested UI slice.
- Minor spacing, typography, alignment, color, or copy adjustments inside the requested slice are not redesigns when they stay within the current structure.
- If a proposed change crosses that boundary, treat it as a separate scope decision and confirm it before proceeding.

## Visual And Interaction Quality

- Keep hierarchy obvious through spacing, type, and contrast.
- Make primary actions easy to find and secondary actions easy to distinguish.
- Use consistent spacing and alignment so the interface feels deliberate.
- Preserve predictable interaction patterns unless there is a strong product reason to change them.
- Make empty, loading, error, and success states understandable and visually distinct when they matter to the experience.

## Validation Expectations

- Verify the UI in the browser or through the narrowest available check that reflects the user-visible behavior.
- Confirm the layout at the breakpoints and states the request depends on.
- Check keyboard flow, focus handling, and screen-reader relevant semantics for interactive changes.
- Confirm that the implementation still matches the requested scope after any visual or behavioral adjustment.

## Framework Delegation

- Use `nextjs` for App Router, server/client component, routing, and metadata details in Next.js projects.
- Use `bedrock-sage-11` for Bedrock and Sage 11 implementation details, Vite, Blade, and Tailwind 4 integration.
- Use `tailwind` for utility class patterns, theme tokens, and Tailwind 3 or 4 styling specifics.
- Use `figma-mcp` when the task needs design extraction or direct comparison against Figma source material.

## Signals You Are Drifting

- The implementation grows beyond the requested UI change.
- Semantic structure, keyboard support, or contrast are being ignored.
- The solution relies on framework tricks before the underlying HTML and interaction model are sound.
- Performance impact is being treated as an afterthought.
- The interface is being changed without a clear reason tied to the user request.

If any of these happen, step back and simplify the change to the smallest standards-compliant slice.

## Done Criteria

The front-end slice is complete when:

- The visible UI matches the requested outcome and scope.
- The markup and interaction model follow web standards.
- Accessibility and keyboard support are intact.
- Performance risks are understood and kept reasonable for the change.
- Any framework-specific concerns have been handed off to the relevant skill when needed.

## Common Pitfalls

- Building around custom behavior when a native element already fits.
- Treating visual polish as more important than semantics and accessibility.
- Expanding scope into adjacent UI because it is nearby.
- Using ARIA to mask poor structure instead of fixing the structure.
- Shipping interactions that work visually but fail by keyboard or assistive tech.

## Output Expectations

When using this skill, the agent should:

- State the UI outcome and the scope it will respect.
- Describe the standards, accessibility, and performance implications briefly.
- Call out any framework-specific follow-up that belongs in another skill.
- Keep the response focused on the visible front-end behavior.
