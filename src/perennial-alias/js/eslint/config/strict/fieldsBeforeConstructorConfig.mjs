// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration that requires a class's instance fields to be declared before its constructor, and its
 * constructor before its instance methods and accessors. A human review of autonomously developed sims found fields
 * declared below the constructor, among the methods that happened to use them, in every run, so that a reader could
 * not see a class's state in one place. Only the order of those three kinds of member is checked: members of the
 * same kind keep whatever order the author chose, which is why the shared configuration's reason for leaving
 * member ordering off (semantic order matters more than alphabetical order) does not apply. Static fields and methods
 * are not checked, so a static IOType or constant may still close the class. A field whose value is an arrow
 * function counts as a method, so a listener may sit beside the methods that use it.
 *
 * The shared configuration leaves this off: published sims and common code declare fields after their constructors in
 * places, and holding every repo to the rule is a decision for the team.
 * Part of the strict sim configuration (see strictSimEslintConfig.mjs), which a sim adopts by spreading it into its own
 * lint configuration.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

export default [
  {
    files: [ 'js/**/*.ts' ],
    rules: {
      '@typescript-eslint/member-ordering': [ 'error', {
        default: {
          memberTypes: [ 'instance-field', 'constructor', [ 'instance-method', 'instance-get', 'instance-set' ] ],
          order: 'as-written'
        }
      } ]
    }
  }
];
