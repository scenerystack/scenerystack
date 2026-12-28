// Copyright 2026, University of Colorado Boulder

/**
 * Tests for the no-partial-string-path lint rule: every access of a repo's generated string module names a whole
 * string, never a group of strings, so the build can find it.
 *
 * The rule reads the strings file of the repo that owns the module, so the monorepo root is a temporary directory
 * holding one sim with a strings file, and each case names a file inside it.
 *
 * cd projects/simstack/sim-tooling/tests
 * npm run test-perennial
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const { RuleTester } = require( 'eslint' );
const parser = require( '@typescript-eslint/parser' );
const noPartialStringPath = require( './no-partial-string-path' );

const languageOptions = { parser: parser, ecmaVersion: 2022, sourceType: 'module' };

// One sim whose strings nest both by object and by dots within a key, as the generated strings files do.
const root = fs.mkdtempSync( path.join( os.tmpdir(), 'partial-string-path-' ) );
fs.mkdirSync( path.join( root, 'my-sim', 'js', 'view' ), { recursive: true } );
fs.writeFileSync( path.join( root, 'my-sim', 'my-sim-strings_en.json' ), JSON.stringify( {
  'my-sim.title': { value: 'My Sim' },
  'pattern.0mass': { value: '{0} kg' },
  speed: { value: 'Speed' },
  a11y: {
    speed: { heading: { value: 'Speed' }, cartSpeed: { value: 'Cart speed is { $speed }.' } }
  }
} ) );

const viewFile = path.join( root, 'my-sim', 'js', 'view', 'MyNode.ts' );
const FLUENT_IMPORT = 'import MySimFluent from \'../MySimFluent.js\';\n';
const STRINGS_IMPORT = 'import MySimStrings from \'../MySimStrings.js\';\n';

// The instance the test runner sets. Requiring 'qunit' here would load SceneryStack's own copy, whose tests never run.
const qunit = QUnit;

qunit.module( 'no-partial-string-path' );

qunit.test( 'whole strings are allowed', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );

  ruleTester.run( 'no-partial-string-path', noPartialStringPath, {
    valid: [

      // A string's Property, and whatever is read from it.
      { code: `${FLUENT_IMPORT}const p = MySimFluent.a11y.speed.headingStringProperty;`, filename: viewFile },
      { code: `${FLUENT_IMPORT}const s = MySimFluent.a11y.speed.headingStringProperty.value;`, filename: viewFile },

      // A pattern, held or used.
      { code: `${FLUENT_IMPORT}const pattern = MySimFluent.a11y.speed.cartSpeed;`, filename: viewFile },
      { code: `${FLUENT_IMPORT}MySimFluent.a11y.speed.cartSpeed.format( { speed: 1 } );`, filename: viewFile },

      // A legacy string, and keys that need brackets because they hold a dash or start with a digit.
      { code: `${STRINGS_IMPORT}const s = MySimStrings.speed;`, filename: viewFile },
      { code: `${FLUENT_IMPORT}const t = MySimFluent[ 'my-sim' ].titleStringProperty;`, filename: viewFile },
      { code: `${FLUENT_IMPORT}const m = MySimFluent.pattern[ '0massStringProperty' ];`, filename: viewFile },

      // A type position is erased before the build reads the code.
      { code: `${FLUENT_IMPORT}type A11y = typeof MySimFluent.a11y;`, filename: viewFile },

      // A path the strings file does not know is left alone.
      { code: `${FLUENT_IMPORT}const support = MySimFluent.unknownThing;`, filename: viewFile },

      // Outside a js/ directory nothing is built, so nothing is checked.
      { code: `${FLUENT_IMPORT}const a11y = MySimFluent.a11y;`, filename: path.join( root, 'my-sim', 'specs', 'MyReference.ts' ) },

      // The generated modules read the whole strings module by design.
      { code: `${STRINGS_IMPORT}const all = MySimStrings;`, filename: path.join( root, 'my-sim', 'js', 'MySimFluent.ts' ) },

      // A module that only shares the suffix is not a string module.
      { code: 'import ElementStrings from \'../ElementStrings.js\';\nconst e = ElementStrings[ symbol ];', filename: viewFile }
    ],
    invalid: []
  } );
  assert.ok( true, 'valid cases produced no report' );
} );

qunit.test( 'groups of strings, computed keys and renamed imports are reported', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );
  const partial = /is a group of strings/;
  const computed = /computed key/;
  const renamed = /under its own name/;

  ruleTester.run( 'no-partial-string-path', noPartialStringPath, {
    valid: [],
    invalid: [
      { code: `${FLUENT_IMPORT}const a11y = MySimFluent.a11y;`, filename: viewFile, errors: [ { message: partial } ] },
      { code: `${FLUENT_IMPORT}const speed = MySimFluent.a11y.speed;`, filename: viewFile, errors: [ { message: partial } ] },
      { code: `${FLUENT_IMPORT}const { a11y } = MySimFluent;`, filename: viewFile, errors: [ { message: partial } ] },
      { code: `${FLUENT_IMPORT}describe( MySimFluent.a11y );`, filename: viewFile, errors: [ { message: partial } ] },
      { code: `${FLUENT_IMPORT}const s = MySimFluent.a11y.speed[ key ];`, filename: viewFile, errors: [ { message: computed } ] },
      { code: 'import Fluent from \'../MySimFluent.js\';\nconst p = Fluent.a11y.speed.headingStringProperty;', filename: viewFile, errors: [ { message: renamed } ] }
    ]
  } );
  assert.ok( true, 'invalid cases each produced the expected report' );
} );
