# Search Autocomplete & Debounce Design

## Problem
- Search is only accessible via a header icon linking to `/search` — no persistent search bar
- Products page has no search entry point
- No debounce on search — full API call only on form submit (Enter key)
- No autocomplete/suggestions — users must guess what's in the catalog

## Approach C: Header search bar + debounced autocomplete (Industry Standard)

Chosen approach. Matches Amazon/Walmart/eBay patterns.

## Architecture

### New Files
```
components/search/search-bar.tsx          # Main search input + suggestions wrapper
components/search/search-suggestions.tsx  # Dropdown list with keyboard nav
hooks/use-debounce.ts                     # Generic debounce hook
```

### Modified Files
```
components/layout/header.tsx   → Replace search icon with SearchBar
lib/api.ts                     → Add searchSuggestions()
lib/types.ts                   → Add SuggestionProduct type
backend/main.py                → Add /search/suggestions endpoint
app/search/page.tsx            → No changes needed (works as-is)
app/products/page.tsx          → No changes needed (header covers it)
```

### Component Tree
```
Header (sticky)
└── SearchBar
    ├── Input (controlled, with search icon)
    └── SearchSuggestions (dropdown)
        ├── SuggestionItem × N (max 8)
        └── "View all results" Link
```

### Data Flow
1. User types in SearchBar
2. 350ms debounce via `useDebounce` hook
3. If `q.length >= 2`, call `searchSuggestions(q)` → `GET /search/suggestions?q=`
4. Return top 8 results with `id, title, price, image`
5. Render dropdown with keyboard navigation (↑↓ arrows, Enter, Esc)
6. On Enter or "View all" → `router.push('/search?q=...')`
7. `/search` page (existing) renders full results

### Backend Changes
- New endpoint: `GET /search/suggestions?q=`
- Returns `List[SuggestionProduct]` — subset with `id, title, price, image`
- Same substring matching as `/search`, but limited to 8 results
- Extracted into a shared search utility to avoid duplication between `/search` and `/search/suggestions`

### Mobile Behavior
- `<md`: Search icon button visible; on tap, expands to full-width search bar
- `≥md`: Search bar visible by default, `max-w-sm`

### Edge Cases
- `< 2 chars`: no API call, no dropdown
- 0 suggestions: no dropdown shown; Enter still navigates to `/search?q=...`
- Loading: no explicit loader (350ms debounce makes it feel instant)
- Network error: silently swallowed; user can still press Enter
- Click outside / Esc: closes dropdown
- Selecting a suggestion: navigates to `/products/{id}`
