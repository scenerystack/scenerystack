// Copyright 2024, University of Colorado Boulder

/**
 * ESLint configuration for joist.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import browserEslintConfig from '../perennial-alias/js/eslint/config/browser.eslint.config.mjs';
import noLodashGlobalEslintConfig from '../perennial-alias/js/eslint/config/no-lodash-global.eslint.config.mjs';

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
      'template-curly-spacing': 'off',
      'phet/require-fluent': 'error'
    }
  }
];