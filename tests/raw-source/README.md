# demo-sim on raw library source

Runs `demos/demo-sim` in Vite against the library source in `src/`, with no package build output and no transforms of
library files. It is the test for https://github.com/phetsims/totality/issues/833: everything the source needs that a
standard bundler does not provide is a numbered file in `workarounds/`, and the goal is for that directory to be empty.

## Running it

From `projects/scenerystack`:

1. `npm run build` once, and again when the package's entry points change. The harness reads the generated entry
   points in `build/src` to turn demo-sim's `scenerystack/<entry>` imports into exact-file imports.
2. `npm install` in `tests/raw-source`, once.
3. `npm run raw-source`, then open the URL that Vite prints.

It passes when the home screen lists Magnets and Particles, both screens open, and the console has no errors.

## Workarounds

| # | What the raw source needs | Real fix |
|---|---|---|
| 1 | Legacy `.js` files that import TypeScript siblings with a `.js` extension | Convert the remaining `.js` source files |
| 5 | `phet.chipper.queryParameters` and the other globals from `initialize-globals.js` | Globals and preloads as imports |
| 6 | Library strings in `phet.chipper.strings` | The string system (#818, #674) |
| 7 | Third-party libraries as globals | The source imports the npm packages |

Fixed so far:

- Number 2, `isProduction` and `isDevelopment` existing only after the package build.
- Number 3, a global `assert` that had to be preloaded. The package's assert module now defines the global, and an
  app imports that module at start-up.
- Number 4, `phet.chipper.localeData` fetched from babel. The library reads locale data through chipper's
  `getLocaleData`, which falls back to English when nothing has supplied more. The harness loads English strings only,
  so it needs nothing else and no longer needs babel.

When a cleanup lands, delete its file and its line in `vite.config.js`. If the harness stops working after a change to
the source, the change needs a new workaround, which is a regression.

## How it works

- `prepare.mjs` copies demo-sim's source to `generated/` (not checked in) and rewrites its imports.
- `vite.config.js` aliases `scenerystack/*` to `src/` and `stub-src/`, and applies the workarounds.
- `index.html` is demo-sim's, pointed at the copy.

## Limits

Only demo-sim, only English. PhET-iO is not exercised.
