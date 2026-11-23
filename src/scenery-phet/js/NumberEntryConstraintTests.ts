// Copyright 2026, University of Colorado Boulder

/**
 * QUnit tests for NumberEntryConstraint, covering the entry grammar, the classification of in-progress text, and
 * commit resolution.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import Property from '../../axon/js/Property.js';
import Range from '../../dot/js/Range.js';
import { roundSymmetric } from '../../dot/js/util/roundSymmetric.js';
import NumberEntryConstraint from './NumberEntryConstraint.js';

QUnit.module( 'NumberEntryConstraint' );

// A range wide enough that the tests below are about the text, not the range.
const WIDE_RANGE = new Range( -1000, 1000 );

QUnit.test( 'structural grammar', assert => {
  const constraint = new NumberEntryConstraint( { rangeProperty: new Property( WIDE_RANGE ), decimalPlaces: 2 } );

  assert.equal( constraint.classify( '1.1.1' ), 'invalid', 'second decimal point' );
  assert.equal( constraint.classify( '1-2' ), 'invalid', 'sign in the middle' );
  assert.equal( constraint.classify( '--1' ), 'invalid', 'double sign' );
  assert.equal( constraint.classify( '1e5' ), 'invalid', 'exponent notation' );
  assert.equal( constraint.classify( 'abc' ), 'invalid', 'letters' );
  assert.equal( constraint.classify( ' 1' ), 'invalid', 'whitespace' );

  assert.equal( constraint.classify( '' ), 'intermediate', 'empty' );
  assert.equal( constraint.classify( '-' ), 'intermediate', 'lone sign' );
  assert.equal( constraint.classify( '.' ), 'intermediate', 'lone decimal point' );
  assert.equal( constraint.classify( '-.' ), 'intermediate', 'sign and decimal point' );

  assert.equal( constraint.classify( '007' ), 'acceptable', 'leading zeros are allowed' );
  assert.equal( constraint.classify( '.5' ), 'acceptable', 'leading decimal point' );
  assert.equal( constraint.classify( '3.' ), 'acceptable', 'trailing decimal point' );
  assert.equal( constraint.classify( '-0.25' ), 'acceptable', 'negative decimal' );
} );

QUnit.test( 'sign and decimal rules', assert => {
  const nonNegative = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 0, 100 ) ), decimalPlaces: 0 } );
  assert.notOk( nonNegative.allowsNegative );
  assert.equal( nonNegative.classify( '-' ), 'invalid', 'sign refused when the range excludes negatives' );
  assert.equal( nonNegative.classify( '-5' ), 'invalid' );

  const negative = new NumberEntryConstraint( { rangeProperty: new Property( new Range( -50, 50 ) ), decimalPlaces: 0 } );
  assert.ok( negative.allowsNegative );
  assert.equal( negative.classify( '-5' ), 'acceptable' );

  const integers = new NumberEntryConstraint( { rangeProperty: new Property( WIDE_RANGE ), decimalPlaces: 0 } );
  assert.notOk( integers.allowsDecimals );
  assert.equal( integers.classify( '.' ), 'invalid', 'decimal point refused for integers' );
  assert.equal( integers.classify( '5.0' ), 'invalid' );
  assert.equal( integers.classify( '50' ), 'acceptable' );

  const twoPlaces = new NumberEntryConstraint( { rangeProperty: new Property( WIDE_RANGE ), decimalPlaces: 2 } );
  assert.ok( twoPlaces.allowsDecimals );
  assert.equal( twoPlaces.classify( '1.2' ), 'acceptable' );
  assert.equal( twoPlaces.classify( '1.23' ), 'acceptable' );
  assert.equal( twoPlaces.classify( '1.234' ), 'invalid', 'too many decimal digits' );
} );

QUnit.test( 'maxCharacters', assert => {
  const maxCharactersProperty = new Property( 3 );
  const constraint = new NumberEntryConstraint( { rangeProperty: new Property( new Range( -9999, 9999 ) ), decimalPlaces: 0, maxCharactersProperty: maxCharactersProperty } );
  assert.equal( constraint.classify( '123' ), 'acceptable' );
  assert.equal( constraint.classify( '1234' ), 'invalid' );
  assert.equal( constraint.classify( '-12' ), 'acceptable', 'sign counts toward the limit' );
  assert.equal( constraint.classify( '-123' ), 'invalid' );

  maxCharactersProperty.value = 4;
  assert.equal( constraint.classify( '1234' ), 'acceptable', 'the limit follows its Property' );

  const rejecting = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 0, 200 ) ), decimalPlaces: 0, maxCharactersProperty: new Property( 3 ), outOfRangeBehavior: 'reject' } );
  assert.equal( rejecting.classify( '2000' ), 'outOfRange', 'the range is reported before the length limit' );
  assert.equal( rejecting.classify( '0005' ), 'invalid', 'past the limit but in range' );
} );

QUnit.test( 'range classification', assert => {
  const constraint = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 10, 200 ) ), decimalPlaces: 0 } );

  assert.equal( constraint.classify( '5' ), 'intermediate', 'below the minimum could still become 50' );
  assert.equal( constraint.classify( '50' ), 'acceptable' );
  assert.equal( constraint.classify( '200' ), 'acceptable', 'maximum is inclusive' );
  assert.equal( constraint.classify( '300' ), 'intermediate', 'above the maximum is not structurally invalid' );
} );

QUnit.test( 'reject behavior refuses hopeless text while typing', assert => {
  const constraint = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 10, 200 ) ), decimalPlaces: 1, outOfRangeBehavior: 'reject' } );

  assert.equal( constraint.classify( '5' ), 'intermediate', 'below the minimum could still become 50' );
  assert.equal( constraint.classify( '300' ), 'outOfRange', 'past the maximum can never recover' );
  assert.equal( constraint.classify( '200.5' ), 'outOfRange', 'a decimal past the maximum can never recover' );
  assert.equal( constraint.classify( '2a' ), 'invalid', 'structure is still checked first' );
  assert.equal( constraint.classify( '200' ), 'acceptable' );

  const symmetric = new NumberEntryConstraint( { rangeProperty: new Property( new Range( -50, 50 ) ), decimalPlaces: 0, outOfRangeBehavior: 'reject' } );
  assert.equal( symmetric.classify( '-60' ), 'outOfRange', 'magnitude is checked in both directions' );
  assert.equal( symmetric.classify( '-5' ), 'acceptable' );

  const allNegative = new NumberEntryConstraint( { rangeProperty: new Property( new Range( -200, -10 ) ), decimalPlaces: 0, outOfRangeBehavior: 'reject' } );
  assert.equal( allNegative.classify( '5' ), 'outOfRange', 'a positive value can never satisfy an all-negative range' );
  assert.equal( allNegative.classify( '-5' ), 'intermediate', 'could still become -50' );
  assert.equal( allNegative.classify( '-300' ), 'outOfRange' );

  assert.deepEqual( constraint.resolveCommit( '5' ), { type: 'clamped', value: 10, end: 'min' }, 'the minimum still clamps at commit' );
} );

QUnit.test( 'flag behavior reports out-of-range values instead of committing', assert => {
  const constraint = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 10, 200 ) ), decimalPlaces: 0, outOfRangeBehavior: 'flag' } );

  assert.equal( constraint.classify( '300' ), 'intermediate', 'entry is unrestricted' );
  assert.deepEqual( constraint.resolveCommit( '50' ), { type: 'value', value: 50 } );
  assert.deepEqual( constraint.resolveCommit( '300' ), { type: 'outOfRange', value: 300 } );
  assert.deepEqual( constraint.resolveCommit( '5' ), { type: 'outOfRange', value: 5 } );
  assert.deepEqual( constraint.resolveCommit( '' ), { type: 'empty' }, 'empty is its own resolution' );
  assert.deepEqual( constraint.resolveCommit( '-' ), { type: 'revert' }, 'non-numbers still revert' );
} );

QUnit.test( 'commit resolution', assert => {
  const wide = new NumberEntryConstraint( { rangeProperty: new Property( WIDE_RANGE ), decimalPlaces: 2 } );
  assert.deepEqual( wide.resolveCommit( '42' ), { type: 'value', value: 42 } );
  assert.deepEqual( wide.resolveCommit( ' 42 ' ), { type: 'value', value: 42 }, 'surrounding whitespace is trimmed' );
  assert.deepEqual( wide.resolveCommit( '007' ), { type: 'value', value: 7 }, 'leading zeros normalize' );
  assert.deepEqual( wide.resolveCommit( '.5' ), { type: 'value', value: 0.5 } );
  assert.deepEqual( wide.resolveCommit( '' ), { type: 'empty' }, 'empty is reported, the field decides what it means' );
  assert.deepEqual( wide.resolveCommit( '   ' ), { type: 'empty' }, 'whitespace is empty' );
  assert.deepEqual( wide.resolveCommit( '-' ), { type: 'revert' }, 'lone sign reverts' );
  assert.deepEqual( wide.resolveCommit( '.' ), { type: 'revert' }, 'lone decimal point reverts' );

  const ranged = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 0, 100 ) ), decimalPlaces: 0 } );
  assert.deepEqual( ranged.resolveCommit( '50' ), { type: 'value', value: 50 } );
  assert.deepEqual( ranged.resolveCommit( '150' ), { type: 'clamped', value: 100, end: 'max' }, 'clamped to the maximum' );
  assert.deepEqual( ranged.resolveCommit( '-5' ), { type: 'clamped', value: 0, end: 'min' }, 'clamped to the minimum' );
} );

QUnit.test( 'rounding to decimal places', assert => {
  const twoPlaces = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 0, 100 ) ), decimalPlaces: 2 } );
  assert.deepEqual( twoPlaces.resolveCommit( '1.256' ), { type: 'value', value: 1.26 }, 'commit rounds' );
  assert.deepEqual( twoPlaces.resolveCommit( '100.004' ), { type: 'value', value: 100 }, 'rounds into range before the range check' );

  const flagged = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 0, 100 ) ), decimalPlaces: 0, outOfRangeBehavior: 'flag' } );
  assert.deepEqual( flagged.resolveCommit( '100.4' ), { type: 'value', value: 100 }, 'rounding lands in range, so not flagged' );
  assert.deepEqual( flagged.resolveCommit( '100.6' ), { type: 'outOfRange', value: 101 }, 'the reported value is the rounded one' );
} );

QUnit.test( 'constrainSteppedValue', assert => {
  const constraint = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 0, 1 ) ), decimalPlaces: 1, outOfRangeBehavior: 'flag' } );
  assert.equal( constraint.constrainSteppedValue( 0.1 + 0.2 ), 0.3, 'floating point drift is rounded away' );
  assert.equal( constraint.constrainSteppedValue( 1.1 ), 1, 'clamps even under flag' );
  assert.equal( constraint.constrainSteppedValue( -0.1 ), 0 );

  const threePlaces = new NumberEntryConstraint( { rangeProperty: new Property( WIDE_RANGE ), decimalPlaces: 3 } );
  assert.equal( threePlaces.constrainSteppedValue( 123.456 ), 123.456, 'a value within the range and precision is unchanged' );
} );

QUnit.test( 'custom constrainValue', assert => {

  // Snap to multiples of 5, the way a slider with a step of 5 would.
  const snapToFive = ( value: number ) => 5 * roundSymmetric( value / 5 );
  const constraint = new NumberEntryConstraint( { rangeProperty: new Property( new Range( 0, 100 ) ), decimalPlaces: 0, constrainValue: snapToFive } );

  assert.deepEqual( constraint.resolveCommit( '12' ), { type: 'value', value: 10 }, 'commit snaps' );
  assert.deepEqual( constraint.resolveCommit( '13' ), { type: 'value', value: 15 } );
  assert.deepEqual( constraint.resolveCommit( '104' ), { type: 'clamped', value: 100, end: 'max' }, 'snaps, then clamps' );
  assert.equal( constraint.constrainSteppedValue( 12 ), 10, 'stepping snaps too' );
  assert.equal( constraint.classify( '12' ), 'acceptable', 'in-progress text is judged as typed, not snapped' );

  // Rounding to decimalPlaces runs after the client's constraint, so the Property matches the display.
  const thirds = new NumberEntryConstraint( { rangeProperty: new Property( WIDE_RANGE ), decimalPlaces: 2, constrainValue: value => roundSymmetric( value * 3 ) / 3 } );
  assert.deepEqual( thirds.resolveCommit( '1' ), { type: 'value', value: 1 } );
  assert.deepEqual( thirds.resolveCommit( '0.3' ), { type: 'value', value: 0.33 }, 'a third, rounded to two places' );
} );

QUnit.test( 'range changes take effect on the next call', assert => {
  const rangeProperty = new Property( new Range( 0, 100 ) );
  const constraint = new NumberEntryConstraint( { rangeProperty: rangeProperty, decimalPlaces: 0 } );

  assert.notOk( constraint.allowsNegative );
  assert.equal( constraint.classify( '-5' ), 'invalid' );
  assert.deepEqual( constraint.resolveCommit( '150' ), { type: 'clamped', value: 100, end: 'max' } );

  rangeProperty.value = new Range( -50, 200 );
  assert.ok( constraint.allowsNegative );
  assert.equal( constraint.classify( '-5' ), 'acceptable', 'the sign rule follows the range' );
  assert.deepEqual( constraint.resolveCommit( '150' ), { type: 'value', value: 150 } );
} );
