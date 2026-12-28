// Copyright 2026, University of Colorado Boulder

/**
 * Tests for the scenerystack-barrel-import-form lint rule: code outside the SceneryStack project imports from the
 * barrel, 'scenerystack', by name only.
 *
 * cd projects/simstack/sim-tooling/tests
 * npm run test-perennial
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

const path = require( 'path' );
const { RuleTester } = require( 'eslint' );
const parser = require( '@typescript-eslint/parser' );
const scenerystackBarrelImportForm = require( './scenerystack-barrel-import-form' );

const languageOptions = { parser: parser, ecmaVersion: 2022, sourceType: 'module' };

const root = path.resolve( path.sep, 'totality', 'projects' );
const options = [ { projectDirectory: path.join( root, 'scenerystack' ) } ];

const demo = path.join( root, 'scenerystack', 'demos', 'demo-sim', 'src', 'main.ts' );
const sim = path.join( root, 'simstack', 'sims', 'my-sim', 'js', 'MyScreen.ts' );

const errors = [ { messageId: 'form' } ];

// The instance the test runner sets. Requiring 'qunit' here would load SceneryStack's own copy, whose tests never run.
const qunit = QUnit;

qunit.module( 'scenerystack-barrel-import-form' );

qunit.test( 'names may be imported and re-exported', assert => {
  new RuleTester( { languageOptions: languageOptions } ).run( 'scenerystack-barrel-import-form', scenerystackBarrelImportForm, {
    valid: [
      { code: 'import { Property, type PropertyOptions, Node as SceneryNode } from \'scenerystack\';', filename: sim, options: options },
      { code: 'import type { Property } from \'scenerystack\';', filename: sim, options: options },
      { code: 'export { Property } from \'scenerystack\';', filename: sim, options: options },
      { code: 'type T = import( \'scenerystack\' ).Property;', filename: sim, options: options },
      { code: 'import * as dot from \'scenerystack/dot\';', filename: sim, options: options },

      // The project's demos import the published package
      { code: 'import * as scenerystack from \'scenerystack\';', filename: demo, options: options }
    ],
    invalid: []
  } );
  assert.ok( true );
} );

qunit.test( 'no other form may be used', assert => {
  new RuleTester( { languageOptions: languageOptions } ).run( 'scenerystack-barrel-import-form', scenerystackBarrelImportForm, {
    valid: [],
    invalid: [
      { code: 'import * as scenerystack from \'scenerystack\';', filename: sim, options: options, errors: errors },
      { code: 'import scenerystack from \'scenerystack\';', filename: sim, options: options, errors: errors },
      { code: 'import scenerystack, { Property } from \'scenerystack\';', filename: sim, options: options, errors: errors },
      { code: 'import \'scenerystack\';', filename: sim, options: options, errors: errors },
      { code: 'export * from \'scenerystack\';', filename: sim, options: options, errors: errors },
      { code: 'export * as scenerystack from \'scenerystack\';', filename: sim, options: options, errors: errors },
      { code: 'const load = () => import( \'scenerystack\' );', filename: sim, options: options, errors: errors },
      { code: 'const scenerystack = require( \'scenerystack\' );', filename: sim, options: options, errors: errors },
      { code: 'import scenerystack = require( \'scenerystack\' );', filename: sim, options: options, errors: errors }
    ]
  } );
  assert.ok( true );
} );
