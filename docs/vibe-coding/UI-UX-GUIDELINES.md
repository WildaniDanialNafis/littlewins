# UI/UX and Frontend Change Guidelines

## Preserve the current product

The goal of a targeted task is to improve the requested behavior without unintentionally redesigning unrelated parts of LittleWins. Inspect the current screen and shared components before making changes.

## Frontend locations

- Route-level screens and layouts: `app/`.
- Shared visual components: `components/`.
- Feature-specific modules: `features/`.
- Client API integration: `lib/client-api.ts` and the established feature call sites.
- Shared utilities/navigation: `lib/utils.ts`, `lib/navigation.ts`.

## Interaction states

For each changed interaction, consider:

- Initial/loading state.
- Empty state.
- Success state.
- Validation error state.
- Server/network error state.
- Disabled/submitting state.
- Permission-denied state.
- Retry or recovery behavior where appropriate.

Avoid optimistic UI unless rollback and error reconciliation are defined.

## Accessibility and responsive behavior

- Use semantic controls and labels.
- Preserve keyboard navigation and visible focus.
- Associate validation messages with their inputs.
- Use accessible names for icon-only buttons.
- Ensure dialogs/drawers have correct focus behavior and escape/close behavior where appropriate.
- Check small and large viewports for overflow, clipped actions, and unusable density.
- Respect reduced-motion preferences for nonessential animation.

## Design quality

- Reuse existing components and styling conventions.
- Avoid arbitrary one-off colors, spacing, shadows, borders, and radii.
- Avoid adding cards or decorative containers without a usability reason.
- Do not duplicate navigation or create competing primary actions.
- Keep forms clear, concise, and forgiving while preserving server validation.
- Do not claim a visual audit passed without browser/visual evidence.

## UI task acceptance criteria

A UI change is complete only when the target behavior works, errors and loading states are handled, accessibility is considered, responsive behavior is checked, and the relevant component/route tests pass.
