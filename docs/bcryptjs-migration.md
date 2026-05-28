# Migration: bcrypt → bcryptjs

## What changed
Replaced `bcrypt` (v6) with `bcryptjs` (v2) in:
- `package.json` (dependency + types)
- `src/app/api/auth/register/route.ts`
- `src/app/api/auth/login/route.ts`

The API is identical — only the import changed.

## Why

`bcrypt` v6 uses native C++ bindings compiled via `node-gyp`. On Windows these bindings can produce hashes that fail verification — `bcrypt.hash()` succeeds but `bcrypt.compare()` returns `false` for the correct password. This caused users to register successfully (201) but be unable to log in (401) immediately after.

`bcryptjs` is a pure JavaScript implementation with no native bindings. It is a drop-in replacement and works reliably on Windows, Linux, and Mac regardless of Node version.

## Trade-off
`bcryptjs` is ~30% slower than native `bcrypt`. For password hashing this is negligible — auth routes are not on the hot path and bcrypt is intentionally slow by design.
