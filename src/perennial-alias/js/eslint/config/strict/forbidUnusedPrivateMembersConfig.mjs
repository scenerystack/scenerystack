// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration that forbids a private class member nothing in its class reads or calls. PhET's shared lint
 * rules forbid unused locals and imports and the `#name` form of a private member, but not a member declared with
 * TypeScript's `private` keyword, which is the form sim code uses: a field assigned in the constructor and never read
 * again, a helper method left behind by a refactor. The typescript-eslint extension of the core rule understands the
 * keyword and reports each such member as an error.
 *
 * Only the sim's implementation under js/ is held to this. The shared configuration leaves it off: published sims
 * still carry such members, and holding them to the rule is a decision for the team.
 * Part of the strict sim configuration (see strictSimEslintConfig.mjs), which a sim adopts by spreading it into its own
 * lint configuration.
 *
 * Unused PUBLIC members are outside what any rule can see from one file; a whole-program dead-code check such as
 * `bin/design-lab-dead-code` covers unused files, exports, types and enum members instead.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

export default [
  {
    files: [ 'js/**/*.ts' ],
    rules: {
      '@typescript-eslint/no-unused-private-class-members': 'error'
    }
  }
];
