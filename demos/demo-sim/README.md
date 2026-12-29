# Demo Sim

An example of a simple SceneryStack simulation. Supports both Vite and Parcel for development.

## Getting Started

From `demos/demo-sim/`, run `npm ci` to install the published SceneryStack package and the demo's tools.
Run `npm run vite-dev` or `npm run parcel-dev` and open the URL printed by the development server.

## Trying a local SceneryStack build

From the SceneryStack root, run `npm ci` and `npm run build`. Then run these commands to try the local package
without changing the demo's manifest or lockfile.

```sh
cd demos/demo-sim
npm ci
npm install --no-save ../../build
npm run vite-dev
```

Rebuild SceneryStack after changing the library source. Run `npm ci` in the demo directory to switch back to the
published package.

## Building

Use either `npm run vite-build` or `npm run parcel-build` to build the simulation for production. The output will be in the `dist` directory.
