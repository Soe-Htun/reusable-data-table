# Reusable Data Table

**Stack:** Next.js 14 · React 18 · TypeScript · Tailwind · lucide-react.

## Setup

```bash
npm install
npm run dev      # http://localhost:3000
```

No backend or env vars are required. Data is mocked in-process. `npm run build` and `npm run typecheck` are also available.

- **`/`** - timetable: client-side search, sort + pagination, inline expandable rows, pinned `Class` column, skeletons.
- **`/demo`** - the same table with server-side search, sort + pagination, on-demand fetch with error/retry, and a differently-shaped product dataset.

## Project Structure

```text
src/
├─ app/
│  └─ (dashboard)/      # route group for / and /demo
├─ components/
│  ├─ data-table/       # reusable table implementation: hooks, types, utils
│  ├─ layout/           # shared page chrome
│  └─ ui/               # Badge, Button, Skeleton, Spinner
├─ features/            # route-level table usage and datasets
│  ├─ timetable/        # real usage: columns, data, view
│  └─ demo/             # second dataset + server-side / on-demand demo
├─ lib/http.ts          # typed fetch client + interceptors
├─ services/            # mock API adapters and shared transport helpers
└─ mocks/products.json  # JSON mock data
```

`components/data-table/` stays drop-in and domain-agnostic. Route-specific code lives in `features/`. The routes are grouped under `src/app/(dashboard)/` so the filesystem stays clean while the public URLs remain `/` and `/demo`. The shared mock transport helpers in `src/services/mock.ts` are used by the service adapters to simulate latency and JSON responses.

## Routing

- `/` renders the timetable dashboard.
- `/demo` renders the reusable table demo with server-mode and on-demand expansion.
- `src/app/(dashboard)/layout.tsx` keeps the route group explicit without changing the URL structure.
- The top nav is client-side and updates the active state immediately on click for a smoother route transition.

## Features

Client and server search · client and server sorting (asc/desc/none) and pagination · expandable rows in inline and on-demand modes · pinned column with scroll shadow · skeleton rows · loading/empty/error states · keyboard and ARIA support · `prefers-reduced-motion`.

## Component API

The table is generic over the row type and is driven entirely by column definitions. Each column defines `id`, `header`, an optional `accessor` for sorting, an optional `cell` renderer, and optional `sortable` / `width` / `align` / `pinned` flags. Only `data`, `columns`, and `getRowId` are required.

This keeps sorting separate from presentation, so a column can sort by one value and render another. For example, `Time` sorts by minutes but displays `10:00 AM - 11:00 AM`.

## Client vs Server

The table supports both uncontrolled and controlled usage. In uncontrolled mode it sorts and paginates locally. When the parent supplies controlled props plus `manualSorting` / `manualPagination` and `totalItems`, the table only emits changes and the parent owns data fetching.

## Search And Pagination

- `/` loads the full timetable once, then filters and paginates on the client.
- `/demo` sends `search`, `sort`, `page`, and `pageSize` to the mock service, which filters and slices server-side before returning the current page.
- Both routes keep search outside the table component so the table remains generic and reusable.

## Expandable Rows

`renderExpanded` returns any node and renders it full-width below the row. Inline rows ship with the data. On-demand rows mount when opened and lazy-fetch through `useLazyExpansion`, which caches per row and exposes loading, error, and retry state.

## Sticky Column

The pinned column uses `position: sticky` with a computed `left` offset, opaque cell backgrounds, and a shadow that appears only after horizontal scrolling.

## State Management

Local React state is handled by small hooks. There is no external store because sorting, pagination, and expansion are scoped to a single table. The controlled/uncontrolled bridge is what makes server mode possible.

## Data Layer

`lib/http.ts` is a small typed `fetch` wrapper with interceptors. The mock services encode payloads into `data:` URLs and send them through the same client, so replacing the mock source with a real backend is mostly a URL change.

## Tradeoffs

Pagination is used instead of virtualization because the dataset is small and the API would still scale behind the same interface. Pinned columns require explicit widths so offsets can be computed before paint. The table uses native `<table>` semantics for accessibility. Data is generated deterministically to avoid SSR/hydration mismatch.

## Deployment

Netlify auto-detects Next.js. Connect the repo, or run `netlify deploy --build`.

> Live URL: https://reusabledatatable.netlify.app
