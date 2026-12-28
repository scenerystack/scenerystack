// Copyright 2026, University of Colorado Boulder

/**
 * Tests for the no-boolean-property-for-enabled-property lint rule: a boolean Property named or instrumented as
 * 'enabledProperty' is an EnabledProperty, while other names, DerivedProperties and Properties passed in from elsewhere
 * are allowed.
 *
 * cd projects/simstack/sim-tooling/tests
 * npm run test-perennial
 *
 * @author Agustín Vallejo (PhET Interactive Simulations)
 */

const { RuleTester } = require( 'eslint' );
const parser = require( '@typescript-eslint/parser' );
const noBooleanPropertyForEnabledProperty = require( './no-boolean-property-for-enabled-property' );

const languageOptions = { parser: parser, ecmaVersion: 2022, sourceType: 'module' };
const errors = [ { messageId: 'useEnabledProperty' } ];

// The instance the test runner sets. Requiring 'qunit' here would load SceneryStack's own copy, whose tests never run.
const qunit = QUnit;

qunit.module( 'no-boolean-property-for-enabled-property' );

qunit.test( 'EnabledProperty, other names and Properties passed in are allowed', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );

  ruleTester.run( 'no-boolean-property-for-enabled-property', noBooleanPropertyForEnabledProperty, {
    valid: [
      'const enabledProperty = new EnabledProperty( true, { tandem: tandem.createTandem( \'enabledProperty\' ) } );',
      'const enabledProperty = new EnabledProperty( true, { tandem: tandem.createTandem( EnabledProperty.TANDEM_NAME ) } );',
      'const p = new BooleanProperty( true, { tandem: tandem.createTandem( OtherProperty.TANDEM_NAME ) } );',
      'const enabledProperty = new DerivedProperty( [ aProperty ], a => a, { tandem: tandem.createTandem( \'enabledProperty\' ) } );',
      'const enabledProperty = new EnabledProperty( true );',
      'const enabledProperty = new DerivedProperty( [ aProperty ], a => a );',
      'const enabledProperty = providedOptions.enabledProperty;',
      'const o = { enabledProperty: this.enabledProperty };',
      'this.playEnabledProperty = new BooleanProperty( true, { tandem: tandem.createTandem( \'playEnabledProperty\' ) } );',
      'const isEnabledProperty = new BooleanProperty( true );',
      'class A { private readonly buttonEnabledProperty = new BooleanProperty( true ); }',
      'this[ enabledProperty ] = new BooleanProperty( true );',
      'const enabledProperty = new Property( 1 );',
      'const enabledProperty = new Property( initialValue );',
      'const p = new BooleanProperty( true, { tandem: tandem.createTandem( \'enabledProperty\' ).createTandem( \'other\' ) } );',
      'const p = new Property<number>( 1, { tandem: tandem.createTandem( \'enabledProperty\' ) } );'
    ],
    invalid: []
  } );
  assert.ok( true, 'valid cases produced no reports' );
} );

qunit.test( 'BooleanProperty and Property<boolean> named or instrumented as \'enabledProperty\' are reported', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );

  ruleTester.run( 'no-boolean-property-for-enabled-property', noBooleanPropertyForEnabledProperty, {
    valid: [],
    invalid: [
      { code: 'const enabledProperty = new BooleanProperty( true, { tandem: tandem.createTandem( \'enabledProperty\' ) } );', errors: errors },
      { code: 'this.isOnProperty = new BooleanProperty( true, { tandem: options.tandem.createTandem( \'enabledProperty\' ) } );', errors: errors },
      { code: 'f( { enabledProperty: new BooleanProperty( true, { tandem: tandem.createTandem( \'enabledProperty\' ) } ) } );', errors: errors },
      { code: 'const p = new BooleanProperty( true, { tandem: instrumented ? tandem.createTandem( \'enabledProperty\' ) : Tandem.OPT_OUT } );', errors: errors },
      { code: 'const p = new BooleanProperty( true, { tandem: options?.tandem?.createTandem( \'enabledProperty\' ) } );', errors: errors },
      { code: 'const p = new BooleanProperty( true, { tandem: tandem.createTandem( \'parent\' ).createTandem( \'enabledProperty\' ) } );', errors: errors },
      { code: 'const p = new Property<boolean>( false, { tandem: tandem.createTandem( \'enabledProperty\' ) } );', errors: errors },
      { code: 'const p = new BooleanProperty( true, { tandem: tandem.createTandem( EnabledProperty.TANDEM_NAME ) } );', errors: errors },
      { code: 'const enabledProperty = new BooleanProperty( true );', errors: errors },
      { code: 'const enabledProperty = new BooleanProperty( true, { tandem: Tandem.OPT_OUT } );', errors: errors },
      { code: 'const enabledProperty = new BooleanProperty( true, options );', errors: errors },
      { code: 'class A { private readonly enabledProperty = new BooleanProperty( true ); }', errors: errors },
      { code: 'this.enabledProperty = new Property( true );', errors: errors },
      { code: 'this.enabledProperty = new Property<boolean>( initialValue );', errors: errors },
      { code: 'const o = { enabledProperty: new BooleanProperty( false ) };', errors: errors },
      { code: 'let enabledProperty; enabledProperty = new BooleanProperty( true );', errors: errors }
    ]
  } );
  assert.ok( true, 'invalid cases each produced the expected report' );
} );
