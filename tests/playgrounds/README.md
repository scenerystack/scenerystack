# Playgrounds and examples

Runs the hand-written playground and example pages on the library source in `src/`, with nothing but this project: no package
build, no transpiled output, and no scripts from a CDN.

From scenerystack, after `npm ci`:

```sh
npm run playgrounds
```

Then open a page by its path in the project, for example:

- `http://localhost:5173/src/scenery/tests/playground.html`
- `http://localhost:5173/src/scenery/tests/sandbox.html`
- `http://localhost:5173/src/kite/tests/playground.html`
- `http://localhost:5173/src/dot/tests/playground.html`
- `http://localhost:5173/src/phet-core/tests/playground.html`
- `http://localhost:5173/src/alpenglow/tests/playground.html`
- `http://localhost:5173/src/scenery/examples/hello-world.html`, and the other pages in `src/scenery/examples/`
- `http://localhost:5173/src/dot/examples/convex-hull-2.html`

Each page imports the library's source modules directly, and the libraries are then on `phet.scenery`, `phet.dot` and
so on for use in the developer console.

In the sandbox, use a comment such as `// import dot/js/Vector2` to load a default export by its path under `src/`
without a file extension. The [Alpenglow benchmark](../../src/alpenglow/README.md) requires WebGPU.

A page that works here has one module script that imports source files with relative paths, and may import npm
packages by name. `vite.config.js` has one plugin, for the source's convention of importing TypeScript files with a
`.js` extension.
