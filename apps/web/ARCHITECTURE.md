# Architecture

This project uses a four-layer structure: route entry points / business features / cross-feature shared code / server-side infrastructure.
The goal is to keep boundaries clear, reduce coupling, make the codebase easy to extend, and prevent business logic, shared capabilities, and infrastructure code from contaminating one another.

## 1. Architecture Goals

1. Business rules and core flows must be managed centrally and must not be scattered across pages and components.
2. The page layer is responsible only for composition; business logic belongs in the feature layer.
3. Cross-feature reusable code and feature-specific code must be strictly separated to prevent a `lib`-style catch-all directory from creeping back in.
4. Server-side infrastructure is consolidated independently, so capabilities such as databases, authentication, and caching are not contaminated in reverse by business code.

## 2. Current Layers

```text
src/routes/
  ... TanStack Router route entry points (including Server Routes)

src/
  features/
    ... business feature code
  shared/
    ... cross-feature reusable code
  server/
    ... pure server-side infrastructure

tests/
  ... tests
```

### `src/routes`

`src/routes` only contains TanStack Router convention files (the route tree is generated automatically from the filesystem):

- `__root.tsx` (root document shell)
- `{locale layout}/...` (no prefix for en, `/zh` prefix for zh)
- `*.tsx` (page routes)
- `api/**` (Server Routes, e.g. `/api/tts/{locale}/{slug}.mp3`)
- `routeTree.gen.ts` (auto-generated at build time)

Responsibilities:

- Page composition
- Layout composition
- Exposing HTTP entry points
- Wiring route parameters
- Route loader data prefetching

Prohibited:

- Piling complex business orchestration into route files
- Querying the database directly in pages
- Implementing complex details such as authentication, authorization, and validation directly in pages
- Adding reusable business Hooks under `src/routes`

### `src/features`

`features` is the main battleground for business logic.
Each feature represents a clear business domain, such as `posts`, `search`, `comments`, or `chat`.

A single feature may contain both client-side and server-side code, as long as they serve the same business goal.

Possible subdirectories:

- `components`
- `hooks`
- `api`
- `model`
- `queries`
- `services`
- `server-functions` (TanStack Server Function wrappers, `createServerFn`)
- Other feature-specific directories, such as `filters`, `editor`, `analytics`

Rule of thumb:

If code clearly serves only one business capability, prefer putting it in the corresponding feature.

### Feature Public API

If a feature provides an `index.ts`, that file is the feature's public entry point (public API).

Conventions:

- By default, the page layer consumes the feature through `@/src/features/<feature>`
- By default, other features consume it through `@/src/features/<feature>` as well
- `index.ts` only exports stable capabilities that are explicitly meant to be exposed
- Feature-internal implementation details are not exposed through `index.ts` by default

This is an architectural convention, not an enforced lint rule at this stage.

Therefore:

- Deep imports of a feature's own implementation files inside the feature are allowed
- Deep imports of `features/<feature>/*` from the page layer and other features are discouraged

For example, `src/features/posts/index.ts` exposes public capabilities such as `getAllPostsWithViewsFn`, `loadPostPageFn`, and `PostsClient`;
while implementation details such as format conversion, sorting details, and internal mapping functions remain in internal modules.

### `src/shared`

`shared` only holds cross-feature reusable code.

Current agreed directories:

- `shared/components`
- `shared/api`
- `shared/config`
- `shared/constants`
- `shared/hooks`
- `shared/types`
- `shared/utils`

Requirements for moving into `shared`:

1. Already reused across multiple features
2. Carries no obvious business semantics
3. Its abstraction boundary is already stable

Default policy:

Prefer keeping code in a feature first rather than extracting it into `shared` prematurely.

### `src/server`

`server` only contains pure server-side infrastructure.

For example:

- Prisma client
- Cache and queue clients
- Wrappers around third-party server-side SDKs
- Server-side adapter layers for email, search, object storage, etc.

Rule of thumb:

If it still holds independently of any specific feature, it more likely belongs in `src/server`.

## 3. Boundaries Within the Business Layer

### `queries`

`queries` is responsible for reading data.

Good fit for:

- Query functions used by server components
- Aggregated read logic needed by business pages
- Prisma query wrappers and result mapping

Constraints:

- Read-only, no writes
- May depend on `src/server/db`
- Does not hold UI state
- Server query modules end with `.server.ts` (e.g. `queries/posts.server.ts`);
  the TanStack build errors if they are referenced on the client, ensuring fs/Prisma never enter the browser bundle

### `services`

`services` is responsible for business orchestration.

Good fit for:

- Multi-step business actions
- Combined flows of validation, reading, transformation, and persistence
- Business logic reused by Server Functions, Server Routes, and other services

Constraints:

- May read and may write
- May depend on `queries`
- May depend on `src/server/*`

### `server-functions`

`server-functions` are server entry points exposed to the frontend via `createServerFn` (compiled to RPC stubs on the client).

Constraints:

- Keep entry points as thin as possible
- Do not pile complex business details directly into Server Functions
- Push real business flows down into `services` first
- Handlers only reference `*.server.ts` modules; public barrels must not re-export server modules

### Server Route (`src/routes/api/**`)

A Server Route is an HTTP boundary, not a repository for business logic (e.g. `/api/tts/{locale}/{slug}.mp3`).

Responsibilities:

- Parameter parsing
- Authorization check entry point
- Response format control

Prefer pushing complex read logic down into `queries` and complex write logic down into `services`.

## 4. Page, Component, and Hook Rules

### Pages

Pages only handle composition.

Allowed:

- Calling business Hooks
- Consuming query results
- Handling navigation and layout

Not allowed:

- Piling large form flows into pages
- Querying the database directly
- Writing complex business rules or permission logic directly

### Business Components

Business components live in `features/<feature>/components`.

Responsibilities:

- Presentation
- Interaction
- Calling Hooks

Not directly responsible for:

- Database access
- Low-level permission checks
- Implementation of business-agnostic low-level algorithms or foundational capabilities

### Hooks

Hooks only carry React state logic.

Good candidates for Hooks:

- Form state
- Modal state
- Search and filter state
- Unlock state
- Interaction logic tied to the lifecycle

Not suitable as Hooks:

- Pure utility functions
- Pure rule functions
- Standalone algorithms unrelated to React
- Database access

Rule of thumb:

If the code would still hold tomorrow without React, it most likely should not be a Hook.

## 5. Database Access Rules

Recommended order of access:

1. Read logic goes into `features/*/queries` first
2. Write and orchestration logic goes into `features/*/services` first
3. Pages and components do not access Prisma directly

Layers allowed to call Prisma directly:

- `features/*/queries`
- `features/*/services`
- Server Routes (`src/routes/api/**`) when necessary

If a server component needs to query the database, prefer calling `queries` rather than inlining Prisma queries directly in the component file.

## 6. Core Capability Constraints

The following capabilities should be placed centrally, easy to locate, and testable:

- Data access clients
- Permissions and access control
- Rate limiting, anti-abuse protection, and audit logging
- Third-party service call wrappers
- Core business rules and state transitions

The UI layer only calls explicitly exposed capabilities and does not implement low-level details directly.

## 7. Decision Order for Placing New Files

When adding a new file, decide in the following order:

1. Is it a TanStack Router route entry file (page / Server Route)?
   If so, put it in `src/routes`

2. Is it code specific to a business feature?
   If so, put it in the corresponding `src/features/<feature>`

3. Is it cross-feature reusable code?
   If so, put it in `src/shared`

4. Is it pure server-side infrastructure?
   If so, put it in `src/server`

If you are still unsure:

Default to putting it in a feature first; do not rush it into shared.
