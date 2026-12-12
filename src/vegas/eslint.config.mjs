// Copyright 2024, University of Colorado Boulder

/**
 * ESLint configuration for vegas.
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
    files: [ '**/*.ts' ],
    rules: {
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
          'ts-ignore': true,
          'ts-check': true,
          'ts-nocheck': true
        }
      ]
    }
  }
];