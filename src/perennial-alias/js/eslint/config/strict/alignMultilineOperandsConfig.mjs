// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration that holds a sim's implementation to the layout PhET's IDE code style gives multi-line ternary,
 * binary and logical expressions: each continuation line aligned with the start of the expression. This is the one
 * piece of the IDE scheme that measurement showed an autonomous session does not already match, and the only one lint
 * did not cover; the rule is autofixable, so the check's fix pass brings a file to the same shape pressing Reformat
 * Code in the IDE would, and a developer who later opens the sim in the IDE sees no formatting diff.
 *
 * The shared configuration leaves this off: published sims carry a handful of continuations the IDE would move, and
 * holding every repo to the rule is a decision for the team.
 * Part of the strict sim configuration (see strictSimEslintConfig.mjs), which a sim adopts by spreading it into its own
 * lint configuration.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

export default [
  {
    files: [ 'js/**/*.ts' ],
    rules: {
      'phet/align-multiline-operands': 'error'
    }
  }
];
