// Copyright 2025-2026, University of Colorado Boulder

/**
 * List of modules that should be skipped from exports because they are deprecated.
 *
 * NOTE: files still included, because they are used internally.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

export const skipDeprecatedModules = [
  'phet-core/js/EnumerationDeprecated.',
  'phet-core/js/Poolable.',
  'tappi/js/VibrationManageriOS.',

  // not ready yet
  'scenery/js/filters/DropShadow.',
  'scenery/js/filters/GaussianBlur.'
];