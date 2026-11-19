// Copyright 2024-2026, University of Colorado Boulder

/**
 * ESLint configuration for kite's tasks.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import nodeEslintConfig from '../../../perennial-alias/js/eslint/config/node.eslint.config.mjs';
import { mutateForNestedConfig } from '../../../perennial-alias/js/eslint/config/root.eslint.config.mjs';
import allowFloatingPromises from '../../../perennial-alias/js/eslint/config/util/allowFloatingPromises.mjs';

export default [
  ...mutateForNestedConfig( nodeEslintConfig ),
  ...allowFloatingPromises
];
