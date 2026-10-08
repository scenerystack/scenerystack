// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration that requires `??` rather than `||` when the left side may be null or undefined. A default
 * written with `||` also replaces every other falsy value, so an option set to a legitimate 0, an empty string or
 * false silently becomes the default: a human review of an autonomously developed sim found `maxRenderedHits: 0`
 * drawing every hit for exactly this reason. The typescript-eslint rule uses type information, so it reports only
 * where the left side's type admits null or undefined, and leaves an ordinary boolean `||` alone.
 *
 * The shared configuration leaves the rule off pending https://github.com/phetsims/chipper/issues/1277: published sims
 * carry such defaults, and holding every repo to the rule is a decision for the team.
 * Part of the strict sim configuration (see strictSimEslintConfig.mjs), which a sim adopts by spreading it into its own
 * lint configuration.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

export default [
  {
    files: [ 'js/**/*.ts' ],
    rules: {
      '@typescript-eslint/prefer-nullish-coalescing': 'error'
    }
  }
];
