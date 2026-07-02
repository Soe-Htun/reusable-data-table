# Reusable Data Table — Part 2

A from-scratch, generic, fully-typed React data table (no TanStack/AG Grid/MUI), rendering a fitness-studio **class timetable**, plus a demo page proving it's reusable with a second dataset and the server-side / on-demand modes.

**Stack:** Next.js 14 · React 18 · TypeScript · Tailwind · lucide-react (icons only).

## Setup

```bash
npm install
npm run dev      # http://localhost:3000
```

No backend or env vars — data is mocked in-process. `npm run build` / `typecheck` also available.

- **`/`** — timetable (real usage): client-side sort + pagination, inline expandable rows, pinned Class column, skeletons.
- **`/demo`** — same table with server-side sort/pagination + on-demand fetch (error/retry), and a differently-shaped product dataset.

## Project structure

```
src/
├─ app/                 # Next.js routes: / (timetable) and /demo
├─ components/
│  ├─ data-table/       # ⭐ the reusable table (self-contained: hooks, types, utils inside)
│  ├─ ui/               # Badge, Button, Skeleton, Spinner
│  └─ layout/           # page chrome
├─ features/            # app usage of the table
│  ├─ timetable/        # columns, data, view (real usage)
│  └─ demo/             # 2nd dataset + server-side / on-demand
├─ services/            # mock API endpoints (classes, products)
├─ lib/http.ts          # reusable typed fetch client + interceptors
└─ mocks/products.json  # JSON mock data
```

Everything the table needs lives inside `components/data-table/`, so it stays a drop-in package; domain code lives in `features/`.

## Features

Client + server sorting (asc/desc/none) and pagination · expandable rows in both inline and on-demand modes · pinned column with scroll shadow · skeleton rows · loading/empty/error states · keyboard + ARIA · `prefers-reduced-motion`. (Server-side modes are the optional bonuses; both are done.)

## Component API & columns

Generic over the row type and driven by an array of column defs — never hard-coded. Each column declares `id`, `header`, an optional `accessor` (comparable value for sorting), an optional `cell` renderer, and `sortable` / `width` / `align` / `pinned`. Only `data`, `columns`, `getRowId` are required. Keeping `accessor` and `cell` separate lets a column sort by one value but show another (Time sorts by minutes, shows `10:00 AM – 11:00 AM`).

## Client vs server (sort & pagination)

Controlled/uncontrolled pattern. Uncontrolled → the table sorts and slices itself (client-side). Given controlled props plus `manualSorting` / `manualPagination` + `totalItems`, it only emits changes and the parent supplies the page (server-side).

## Expandable rows

`renderExpanded` returns any node, shown full-width below the row with a smooth transition. Inline: children ship with the data. On-demand: content mounts on open and lazy-fetches via `useLazyExpansion`, which caches per row and exposes loading / error / retry.

## Sticky column

`position: sticky` with a computed `left` offset; opaque cell background; a shadow that shows only once scrolled horizontally. On mobile the pinned column stays while the rest scrolls.

## State management

Local React state via small hooks — no external store, since sort/pagination/expansion are local to one table. The controlled/uncontrolled bridge lets consumers lift state up for server mode. Derived data is memoized.

## Data layer

A small typed `fetch` wrapper (`lib/http.ts`) with interceptors. Mock services encode payloads into `data:` URLs and fetch through it with latency + on-demand failures, so swapping to a real backend is just a URL change.

## Tradeoffs & assumptions

Pagination over virtualization (fits the dataset; would slot behind the same API for 10k+ rows) · pinned columns need an explicit width (offsets must be known before paint) · native `<table>` for accessibility. Data is generated deterministically (SSR/hydration match); one level of expansion; left-pinning only.

## Deployment

Netlify — the official Next.js runtime is picked up automatically (see `netlify.toml`). Connect the repo, or `netlify deploy --build`.

> **Live URL:** https://reusabledatatable.netlify.app
