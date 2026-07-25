# Phase 13 — Users & Assignment

## Goal
Improve task assignment visibility and let the signed-in user focus the Kanban board on tasks assigned to them.

## Scope
- Keep the existing task API and `useTasks` query unchanged.
- Show an assignee avatar on every Kanban task card.
  - Assigned tasks use `avatarUrl` when available and initials as the fallback.
  - Unassigned tasks use a visible user placeholder.
  - The avatar/placeholder exposes a tooltip with the full assignee name or «بدون مسئول».
- Add a two-state client-side filter above the board:
  - «همه تسک‌ها» (default)
  - «فقط تسک‌های من»
- Determine ownership from the authenticated session user ID and `task.assignee.id`.
- Apply filtering before tasks are grouped into status columns; column counts and the total count reflect the visible tasks.
- Preserve task details and drag/drop behavior for visible cards.

## State ownership
- `useTasks` remains the source of server task data.
- `KanbanBoard` owns the transient filter state.
- A pure filter helper performs assignment matching and is covered by unit tests.

## Explicit exclusions
- No API endpoint or server-side filter.
- No RBAC, permissions, role editor, or assignment workflow redesign.
- No persistence of the selected filter across navigation/reload.

## Acceptance criteria
1. Every card has either the assignee avatar or an unassigned placeholder.
2. Hovering the avatar exposes the assignee's full name; the placeholder exposes «بدون مسئول».
3. The board initially displays all tasks.
4. Selecting «فقط تسک‌های من» displays only tasks whose assignee ID equals the signed-in user's ID.
5. Switching back displays all tasks without a network/API change.
6. Production build, focused tests, and repository diff checks pass.
