// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration for source that imports the lodash functions it uses from lodash-es: the SceneryStack libraries,
 * the simulations and their common code, and PhET-iO. No simulation loads lodash as the global `_`. Some PhET-iO wrapper
 * pages and test pages still do, so the shared type declarations and browser globals describe it, and neither the type
 * checker nor the browser config would notice other source that used it. HTML pages and the scripts of the
 * documentation, test and example pages are left out, since some of those pages load lodash as a global themselves.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

export default [
  {
    files: [ '**/*.ts', '**/*.tsx', '**/*.js', '**/*.mjs' ],
    ignores: [ 'doc/**', 'tests/**', 'examples/**' ],
    rules: {
      'no-restricted-globals': [ 'error', {
        name: '_',
        message: 'Import what you need from lodash-es, such as: import { range } from \'lodash-es\'. Simulations do not load the global _.'
      } ]
    }
  }
];
