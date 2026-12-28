// Copyright 2026, University of Colorado Boulder

/**
 * Tests for the no-scenerystack-barrel-in-library lint rule: a file of a SceneryStack library may not import from the
 * barrel, 'scenerystack', and every other file may.
 *
 * cd projects/simstack/sim-tooling/tests
 * npm run test-perennial
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

// A case that tests a template literal holds one in a string.
/* eslint-disable no-template-curly-in-string */

const path = require( 'path' );
const { RuleTester } = require( 'eslint' );
const parser = require( '@typescript-eslint/parser' );
const noScenerystackBarrelInLibrary = require( './no-scenerystack-barrel-in-library' );

const languageOptions = { parser: parser, ecmaVersion: 2022, sourceType: 'module' };

const root = path.resolve( path.sep, 'totality', 'projects' );
const options = [ { projectDirectory: path.join( root, 'scenerystack' ) } ];

const library = path.join( root, 'scenerystack', 'src', 'joist', 'js', 'Sim.ts' );
const demo = path.join( root, 'scenerystack', 'demos', 'demo-sim', 'src', 'main.ts' );
const sim = path.join( root, 'simstack', 'sims', 'my-sim', 'js', 'MyScreen.ts' );

// The instance the test runner sets. Requiring 'qunit' here would load SceneryStack's own copy, whose tests never run.
const qunit = QUnit;

qunit.module( 'no-scenerystack-barrel-in-library' );

qunit.test( 'code outside the libraries may import from the barrel, and a library may import by path', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );

  ruleTester.run( 'no-scenerystack-barrel-in-library', noScenerystackBarrelInLibrary, {
    valid: [
      { code: 'import { Property } from \'scenerystack\';', filename: sim, options: options },
      { code: 'import { Property } from \'scenerystack\';', filename: demo, options: options },
      { code: 'import Property from \'../../axon/js/Property.js\';', filename: library, options: options },

      // Another package, and a path that only contains the name
      { code: 'import _ from \'lodash\';', filename: library, options: options },
      { code: 'import x from \'../../scenerystack/x.js\';', filename: library, options: options },

      // A name that is only known when the code runs
      { code: 'const module = import( `${name}` );', filename: library, options: options },
      { code: 'const module = require( \'scenerystack\' );', filename: sim, options: options }
    ],
    invalid: []
  } );
  assert.ok( true, 'valid cases produced no report' );
} );

qunit.test( 'a library file may not import from the barrel', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );
  const errors = [ { messageId: 'barrel' } ];

  ruleTester.run( 'no-scenerystack-barrel-in-library', noScenerystackBarrelInLibrary, {
    valid: [],
    invalid: [
      { code: 'import { Property } from \'scenerystack\';', filename: library, options: options, errors: errors },
      { code: 'import type { PropertyOptions } from \'scenerystack\';', filename: library, options: options, errors: errors },
      { code: 'export { Property } from \'scenerystack\';', filename: library, options: options, errors: errors },
      { code: 'export * from \'scenerystack\';', filename: library, options: options, errors: errors },
      { code: 'const module = import( \'scenerystack\' );', filename: library, options: options, errors: errors },
      { code: 'let x: import( \'scenerystack\' ).Property<number>;', filename: library, options: options, errors: errors },
      { code: 'const module = import( `scenerystack` );', filename: library, options: options, errors: errors },
      { code: 'const module = require( \'scenerystack\' );', filename: library, options: options, errors: errors },
      { code: 'import module = require( \'scenerystack\' );', filename: library, options: options, errors: errors }
    ]
  } );
  assert.ok( true, 'invalid cases were each reported' );
} );
