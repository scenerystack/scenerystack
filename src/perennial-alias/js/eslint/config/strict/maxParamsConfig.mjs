// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration that caps how many parameters a function takes. A human review of an autonomously developed
 * sim found constructors and helpers taking seven to ten positional arguments, several optional or nullable, at a
 * single call site, so that the call could not be read without the signature open beside it; the fix every time was
 * named options (optionize), or deleting a helper that only forwarded its arguments to one Node. Six is the most a
 * PhET constructor ordinarily needs (a few required collaborators, a tandem, providedOptions) and leaves room for
 * the five-argument callbacks common code hands a sim, such as a NumberControl layout function.
 *
 * The shared configuration leaves this off: published sims carry functions over the cap, and holding every repo to
 * the rule is a decision for the team.
 * Part of the strict sim configuration (see strictSimEslintConfig.mjs), which a sim adopts by spreading it into its own
 * lint configuration.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

export default [
  {
    files: [ 'js/**/*.ts' ],
    rules: {
      'max-params': [ 'error', 6 ]
    }
  }
];
