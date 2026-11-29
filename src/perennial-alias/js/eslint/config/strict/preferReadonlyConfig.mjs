// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration that requires `readonly` on a private member that is never assigned outside its constructor.
 * A member that cannot be reassigned is one fewer thing a reader has to track, and a code review asks for the modifier
 * wherever it fits. The typescript-eslint rule uses type information and has a fix, so `bin/check --fix` adds the
 * modifier, and where the member's inferred type would narrow (`count = 0` becoming the type `0`) the fix writes the
 * wider type as an annotation.
 *
 * The rule looks only inside the class, so it covers private members and nothing else. Whether a public or protected
 * property could be readonly depends on every other file that uses it, which is what the restrict-readonly codemod
 * answers (perennial-alias/js/scripts/restrictReadonlyModifiers.ts). Run restrict-access-modifiers first: the members
 * it makes private become this rule's to keep readonly from then on.
 *
 * The shared configuration leaves the rule off: published sims carry many such members, and holding every repo to the
 * rule is a decision for the team.
 * Part of the strict sim configuration (see strictSimEslintConfig.mjs), which a sim adopts by spreading it into its own
 * lint configuration.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

export default [
  {
    files: [ 'js/**/*.ts' ],
    rules: {
      '@typescript-eslint/prefer-readonly': 'error'
    }
  }
];
