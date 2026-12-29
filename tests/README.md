# SceneryStack Tests

These browser tests exercise the local SceneryStack package, including imports in a web worker.

From the SceneryStack root, build the package before installing the tests so npm can link to `build/`.

```sh
npm ci
npm run build
cd tests
npm ci
npm start
```

Open the URL printed by Vite and check the QUnit results. Rebuild the package from the root after changing library
source. To check the production bundle, run `npm run build` and then `npx vite preview` in `tests/`.
