// Copyright 2026, University of Colorado Boulder

/**
 * Tests for the no-import-outside-scenerystack lint rule: a file in the SceneryStack project may import any file in
 * the project, and no file outside of it.
 *
 * Each case names a filename, because the rule's subject is where a file sits and where its specifier lands. The
 * project directory is given as an option, laid out as it is in totality, beside a simstack project.
 *
 * cd projects/simstack/sim-tooling/tests
 * npm run test-perennial
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

// The cases that test a template literal hold one in a string.
/* eslint-disable no-template-curly-in-string */

const path = require( 'path' );
const { RuleTester } = require( 'eslint' );
const parser = require( '@typescript-eslint/parser' );
const noImportOutsideScenerystack = require( './no-import-outside-scenerystack' );

const languageOptions = { parser: parser, ecmaVersion: 2022, sourceType: 'module' };

const root = path.resolve( path.sep, 'totality', 'projects' );
const options = [ { projectDirectory: path.join( root, 'scenerystack' ) } ];

const joist = file => path.join( root, 'scenerystack', 'src', 'joist', 'js', file );
const build = path.join( root, 'scenerystack', 'js', 'build.ts' );
const sim = path.join( root, 'simstack', 'sims', 'my-sim', 'js', 'MyScreen.ts' );

const ENGINE = '../../../../simstack/phet-io/phet-io/js/phetioEngine.js';

// The instance the test runner sets. Requiring 'qunit' here would load SceneryStack's own copy, whose tests never run.
const qunit = QUnit;

qunit.module( 'no-import-outside-scenerystack' );

qunit.test( 'files in the project and packages are importable', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );

  ruleTester.run( 'no-import-outside-scenerystack', noImportOutsideScenerystack, {
    valid: [

      // Another library, the same library, and the project's own tooling
      { code: 'import Property from \'../../axon/js/Property.js\';', filename: joist( 'Sim.ts' ), options: options },
      { code: 'import joist from \'./joist.js\';', filename: joist( 'Sim.ts' ), options: options },
      { code: 'import execute from \'../src/perennial-alias/js/common/execute.js\';', filename: build, options: options },

      // A bare specifier names a package.
      { code: 'import fs from \'fs\';', filename: build, options: options },
      { code: 'import _ from \'lodash\';', filename: joist( 'Sim.ts' ), options: options },

      // A computed path that stays in the project as far as it is known
      { code: 'import( `../../brand/${brand}/js/Brand.js` );', filename: joist( 'simLauncher.ts' ), options: options },
      { code: 'import( name );', filename: joist( 'simLauncher.ts' ), options: options },

      // A name in the project that begins with two dots
      { code: 'import \'./..hidden/foo.js\';', filename: build, options: options },
      { code: 'import \'../..hidden.js\';', filename: build, options: options },

      // Files outside the project are not checked, and import from it freely.
      { code: 'import Screen from \'../../../../scenerystack/src/joist/js/Screen.js\';', filename: sim, options: options },
      { code: 'import MyModel from \'../../../sim-common/my-common/js/MyModel.js\';', filename: sim, options: options }
    ],
    invalid: []
  } );
  assert.ok( true, 'valid cases produced no report' );
} );

qunit.test( 'files outside the project are not importable', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );
  const errors = [ { messageId: 'outside' } ];

  ruleTester.run( 'no-import-outside-scenerystack', noImportOutsideScenerystack, {
    valid: [],
    invalid: [
      { code: `import phetioEngine from '${ENGINE}';`, filename: joist( 'simLauncher.ts' ), options: options, errors: errors },
      { code: `import { type PhetioEngine } from '${ENGINE}';`, filename: joist( 'simLauncher.ts' ), options: options, errors: errors },
      { code: `import '${ENGINE}';`, filename: joist( 'simLauncher.ts' ), options: options, errors: errors },
      { code: `import( /* webpackMode: "eager" */ '${ENGINE}' );`, filename: joist( 'simLauncher.ts' ), options: options, errors: errors },
      { code: `let engine: import( '${ENGINE}' ).PhetioEngine;`, filename: joist( 'simLauncher.ts' ), options: options, errors: errors },
      { code: `export { default } from '${ENGINE}';`, filename: joist( 'simLauncher.ts' ), options: options, errors: errors },
      { code: `export * from '${ENGINE}';`, filename: joist( 'simLauncher.ts' ), options: options, errors: errors },
      { code: `const engine = require( '${ENGINE}' );`, filename: joist( 'simLauncher.ts' ), options: options, errors: errors },

      // A computed path that has already left the project
      { code: 'import( `../../../../simstack/sims/${sim}/js/main.js` );', filename: joist( 'simLauncher.ts' ), options: options, errors: errors },

      // A sibling directory whose name begins with the project's name is outside the project.
      { code: 'import \'../../../../scenerystack-other/foo.js\';', filename: joist( 'simLauncher.ts' ), options: options, errors: errors },

      // The parent directory, named with no slash
      { code: 'const parent = require( \'..\' );', filename: path.join( root, 'scenerystack', 'index.js' ), options: options, errors: errors },

      // The project's top-level tooling is in the project too.
      { code: 'import \'../../simstack/sim-tooling/babel/index.js\';', filename: build, options: options, errors: errors }
    ]
  } );
  assert.ok( true, 'invalid cases were each reported' );
} );
