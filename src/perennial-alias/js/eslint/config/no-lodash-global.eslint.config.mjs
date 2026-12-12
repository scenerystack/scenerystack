// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration for SceneryStack library source, which imports the lodash functions it uses from lodash-es.
 * Simulations still load lodash as the global `_`, and the shared type declarations and browser globals describe it,
 * so neither the type checker nor the browser config would notice library source that used it. Library code that did
 * would work inside the monorepo and throw for anyone using SceneryStack on its own. HTML pages and the scripts of the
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
        message: 'SceneryStack source imports what it needs from lodash-es; the global _ exists only in simulations.'
      } ]
    }
  }
];
