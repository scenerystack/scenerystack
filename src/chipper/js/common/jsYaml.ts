// Copyright 2026, University of Colorado Boulder

/**
 * To be used when trying to import js-yaml from other repos. The dependency and its @types package are declared
 * in chipper/package.json, so resolving through this module gives every consumer the same vendored copy and its
 * real type declarations — the same pattern as perennial-alias/js/npm-dependencies/playwright.ts.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

// The namespace form, not a default import: js-yaml's ESM build exposes only named exports, so a default import
// resolves under Node's interop to something without `load` at runtime even though it type-checks.
import * as jsYaml from 'js-yaml';

export default jsYaml;
