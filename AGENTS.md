<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Supabase query typing — required pattern

With this project's ~30-table `Database` type (`src/lib/database.types.ts`), the
installed postgrest-js version's generic inference has two sharp edges under
full-project (`tsc -p`) compilation. Both were root-caused empirically; follow
these rules everywhere or `.from(...)` calls silently resolve to `never`:

1. **Every single `const { data } = await supabase.from(...)...` needs an
   explicit inline type annotation, with no exceptions** — e.g.
   `const { data }: { data: Freebie[] | null } = await ...`. This applies even
   to a function that only touches one table and looks trivial: once a file
   has enough tables in play across its functions, inference on an
   unannotated destructure silently collapses to `never`, so don't skip it
   "just this once." Also give the wrapping function an explicit return type
   (e.g. `Promise<Freebie | null>`) — required in addition to, not instead of,
   the inline annotation.
2. **Never `Promise.all([...])` raw query builders directly.** Wrap each query
   in its own explicitly-return-typed function first, then
   `Promise.all([fnA(), fnB()])` the already-typed calls.
3. **`.insert()/.update()/.upsert()` need a typed payload + `asWritePayload()`.**
   Build the payload as a separately-typed `const payload: XInsert = {...}`,
   then call `.insert(asWritePayload(payload))`. `asWritePayload` (exported
   from `database.types.ts`) is a documented, narrowly-scoped cast — the
   payload itself stays fully typed, only the call site is erased, because
   postgrest's Insert/Update generic resolution collapses to `never` at this
   schema size regardless of how the payload is typed.

See the comments in `src/lib/auth.ts` and `src/lib/database.types.ts` for the
full explanation. This is a tooling/scale limitation, not a schema bug — the
runtime behavior is unaffected either way.
