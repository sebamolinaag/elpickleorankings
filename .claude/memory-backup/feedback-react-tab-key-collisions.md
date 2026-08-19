---
name: feedback-react-tab-key-collisions
description: "In React tab UIs, never key list items by index/rank alone — the same key across tabs causes stale DOM on mobile Safari"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: af33bd8c-8753-4f0f-b07f-574f39fed0cd
---

When building tab/toggle UIs where each tab renders a list of similar items (e.g. rankings, leaderboards, search results), do NOT use a positional key like `key={item.rank}` or `key={item.position}` alone on list items.

**Why:** When the user switches tabs, the new list also has the same positional keys (1, 2, 3...). React reconciles by key and reuses DOM nodes. On mobile Safari, this can leave stale nodes from the previous tab visible, interleaved with the new tab's content. Desktop browsers tend to mask the bug.

**How to apply:** Two-layer defense:

1. **Parent-level snapshot key** — wrap the list container with a key derived from the current selection. This forces React to fully unmount the subtree on tab change:
```tsx
const snapshotKey = `${tabType}-${subTab}-${category}`
return <div key={snapshotKey}>{/* list */}</div>
```

2. **Composite item keys** — on the list items themselves, use a key that combines stable identity:
```tsx
{items.map(item => <Row key={`${item.rank}-${item.name}`} ... />)}
```

The parent key is the primary fix. The composite item key is defense-in-depth in case the parent key gets bypassed (e.g. by suspense boundaries).

Discovered while debugging El Pickleo rankings — PPA rows leaked into DUPR view on mobile after tab switches, even though data fetched was correct.
