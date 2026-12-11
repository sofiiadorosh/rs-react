# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 — Component architecture: responsibilities, state ownership, data flow

- **Did:** Planned the component tree; no code written. App owns saved locations + current search; SearchBar reports `onSearch(city, units)` up; WeatherCard renders the current result with `onAdd`; SavedLocations renders the list with `onRemove(id)` / `onRefetch(id)`; network calls live in a plain api module; an Error Boundary wraps the results area.
- **Options considered:** Saved-list owner (App / SavedLocations / custom hook in App / Context); search-state owner (SearchBar / App / dedicated hook / result container); network code (inline in effects / plain api module / inside hooks); Error Boundary placement (whole app / results area / per card / several layers). Criteria: who reads vs writes each piece of state, testability in isolation, mocking and duplication between search and refetch, what stays usable and how the user recovers. Reading: `docs/hooks.md` (Basic + Custom Hooks), React docs "Thinking in React" and "Sharing State Between Components", Error Boundary link in `docs/README.md`.
- **Decision & justification:**
  - _Saved locations — App:_ App is the closest common parent of the components that need access to saved locations; props and callbacks are sufficient because the tree is shallow, so Context and extra abstractions are unnecessary.
  - _Current search — App:_ SearchBar should only handle input and submit the query, so it can be tested independently of the API, the result stays accessible for saving locations, and no extra abstraction is needed.
  - _Network logic — separate api module:_ Network logic should be independent of React; a separate module lets search and refetch reuse the same functions, avoids duplication, and allows isolated testing and easier mocking.
  - _Error Boundary — around results area:_ Search should stay available when a rendering error occurs; per-card isolation isn't critical here, so one boundary is enough, with a "Try again" button for recovery.
- **Concepts explained:** Single responsibility per component; state lives in the lowest common parent of its readers/writers; data down via props, changes up via callbacks; the trigger → effect → state → re-render flow for fetching.
- **TODO:** `useState` vs `useReducer` for the saved collection; custom-hook boundary (App now holds two lifecycles + effects); effect cleanup strategy; how the boundary's "Try again" resets; testing strategy.
