// Copyright 2023-2026, University of Colorado Boulder
// @author Michael Kauzmann

import browserEslintConfig from './browser.eslint.config.mjs';
import noLodashGlobalEslintConfig from './no-lodash-global.eslint.config.mjs';

/**
 * Eslint config applied only to "library" code. This means code that is potentially meant to run outside of the context
 * of phetsims. For example, a SUN/Checkbox shouldn't require a hard dependency on the phetsim environment (for example
 * joist's nav bar or preferences) to correctly run.
 */
export default [
  ...browserEslintConfig,
  ...noLodashGlobalEslintConfig,
  {
    rules: {
      'phet/bad-sim-text': 'error'
    }
  },
  {
    files: [ '**/*.html' ],
    rules: {
      'phet/bad-sim-text': 'off'
    }
  },
  {
    rules: {
      'phet/bad-phet-library-text': 'error'
    }
  }
];