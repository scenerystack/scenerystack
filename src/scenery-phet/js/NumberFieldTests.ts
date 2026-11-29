// Copyright 2026, University of Colorado Boulder

/**
 * QUnit tests for NumberField. Edits go through the field's keypad methods and a keypad accumulator, so no keyboard or
 * focus is needed.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import Property from '../../axon/js/Property.js';
import StringProperty from '../../axon/js/StringProperty.js';
import Range from '../../dot/js/Range.js';
import Display from '../../scenery/js/display/Display.js';
import Node from '../../scenery/js/nodes/Node.js';
import KeyID from './keypad/KeyID.js';
import NumberFieldKeyAccumulator from './keypad/NumberFieldKeyAccumulator.js';
import { combineOptions } from '../../phet-core/js/optionize.js';
import NumberField, { type NumberFieldOptions } from './NumberField.js';

QUnit.module( 'NumberField' );

// The suffixes for a power of x, which may follow a lone minus sign. A caret after the x is how a square is typed, so
// it is incomplete.
const SUFFIX_RULES = {
  classify: ( suffix: string ) => [ 'x', 'x²', '-x', '-x²' ].includes( suffix ) ? 'acceptable' as const :
                                  [ 'x^', '-x^' ].includes( suffix ) ? 'intermediate' as const :
                                  'invalid' as const,
  maxLength: 3
};

type TestField = {
  field: NumberField;
  numberProperty: Property<number | null>;
  suffixProperty: StringProperty;
  dispose: () => void;
};

/**
 * Creates a field on a Display, since edits need the field's hidden input element.
 *
 * @param withSuffix - whether the field allows a suffix
 * @param providedOptions - options for the field
 */
const createField = ( withSuffix: boolean, providedOptions?: Partial<NumberFieldOptions> ): TestField => {
  const numberProperty = new Property<number | null>( null );
  const suffixProperty = new StringProperty( '' );

  const field = new NumberField( numberProperty, new Property( new Range( -100, 100 ) ), combineOptions<NumberFieldOptions>( {
    decimalPlaces: 0,
    keyboardStep: 1,
    allowEmpty: true,
    keypadOverlay: null,
    entrySuffix: withSuffix ? {
      suffixProperty: suffixProperty,
      classify: SUFFIX_RULES.classify,
      maxLength: SUFFIX_RULES.maxLength
    } : null,

    // Silent, so the tests do not depend on sound.
    soundGenerator: null,
    submitSoundPlayer: null,
    rejectedInputSoundPlayer: null,
    outOfRangeSoundPlayer: null
  }, providedOptions ) );

  const rootNode = new Node( { children: [ field ] } );
  const display = new Display( rootNode );
  document.body.appendChild( display.domElement );

  return {
    field: field,
    numberProperty: numberProperty,
    suffixProperty: suffixProperty,
    dispose: () => {
      field.dispose();
      display.dispose();
      display.domElement.remove();
    }
  };
};

QUnit.test( 'a complete suffix commits with the number, suffix first', assert => {
  const { field, numberProperty, suffixProperty, dispose } = createField( true );

  let suffixWhenNumberChanged = '';
  numberProperty.lazyLink( () => { suffixWhenNumberChanged = suffixProperty.value; } );

  field.insertText( '3x²' );
  field.endKeypadEdit();

  assert.equal( numberProperty.value, 3, 'the number is the value' );
  assert.equal( suffixProperty.value, 'x²', 'the suffix is kept apart from the value' );
  assert.equal( suffixWhenNumberChanged, 'x²', 'listeners to the number see the new suffix' );

  dispose();
} );

QUnit.test( 'a lone minus sign before a suffix is part of the suffix', assert => {
  const { field, numberProperty, suffixProperty, dispose } = createField( true );

  field.insertText( '-x' );
  field.endKeypadEdit();

  assert.equal( numberProperty.value, null, 'there is no number' );
  assert.equal( suffixProperty.value, '-x', 'the client gets the sign with the suffix' );

  dispose();
} );

QUnit.test( 'an incomplete suffix reverts the entry', assert => {
  const { field, numberProperty, suffixProperty, dispose } = createField( true );
  numberProperty.value = 5;

  assert.ok( field.insertText( '3x^' ), 'incomplete text can be typed' );
  field.endKeypadEdit();

  assert.equal( numberProperty.value, 5, 'the number is unchanged' );
  assert.equal( suffixProperty.value, '', 'the suffix is unchanged' );

  dispose();
} );

QUnit.test( 'suffix text is refused unless the client allows it', assert => {
  const withSuffix = createField( true );
  assert.ok( withSuffix.field.insertText( '3' ), 'a number is accepted' );
  assert.notOk( withSuffix.field.insertText( 'q' ), 'a suffix the client does not allow is refused' );
  assert.ok( withSuffix.field.insertText( 'x' ), 'a suffix the client allows is accepted' );
  withSuffix.dispose();

  const withoutSuffix = createField( false );
  assert.ok( withoutSuffix.field.insertText( '3' ), 'a number is accepted' );
  assert.notOk( withoutSuffix.field.insertText( 'x' ), 'any suffix is refused without entrySuffix' );
  withoutSuffix.dispose();
} );

QUnit.test( 'a client change to the suffix shows in the entry', assert => {
  const { field, numberProperty, suffixProperty, dispose } = createField( true );
  suffixProperty.value = 'x²';
  numberProperty.value = 2;

  // Backspace at the end of "2x²" removes the square, which shows the entry held the suffix.
  field.beginKeypadEdit( 'end' );
  field.deleteBackward();
  field.endKeypadEdit();

  assert.equal( numberProperty.value, 2, 'the number is unchanged' );
  assert.equal( suffixProperty.value, 'x', 'the square was removed from the end of the entry' );

  dispose();
} );

QUnit.test( 'stepping keeps the suffix', assert => {
  const { field, numberProperty, suffixProperty, dispose } = createField( true );

  field.insertText( '3x²' );
  field.stepValue( 1 );

  assert.equal( numberProperty.value, 4, 'the number stepped' );
  assert.equal( suffixProperty.value, 'x²', 'the typed suffix is kept' );

  dispose();
} );

QUnit.test( 'interceptEdit sees keypad keys before the field', assert => {
  let fieldForIntercept: NumberField | null = null;

  // The client turns an x key into its text and leaves digits to the field.
  const { field, numberProperty, suffixProperty, dispose } = createField( true, {
    interceptEdit: edit => {
      if ( edit.action.type === 'keypadKey' && edit.action.keyID === KeyID.X ) {
        fieldForIntercept!.insertText( 'x' );
        return true;
      }
      return false;
    }
  } );
  fieldForIntercept = field;
  const accumulator = new NumberFieldKeyAccumulator( field );

  accumulator.handleKeyPressed( KeyID.THREE );
  accumulator.handleKeyPressed( KeyID.X );
  field.endKeypadEdit();

  assert.equal( numberProperty.value, 3, 'the digit key was applied by the field' );
  assert.equal( suffixProperty.value, 'x', 'the x key was applied by the client' );

  accumulator.dispose();
  dispose();
} );

QUnit.test( 'a keypad key outside an edit adds to the end of the entry', assert => {
  const { field, numberProperty, dispose } = createField( false );
  numberProperty.value = 3;
  const accumulator = new NumberFieldKeyAccumulator( field );

  accumulator.handleKeyPressed( KeyID.FOUR );
  field.endKeypadEdit();

  assert.equal( numberProperty.value, 34, 'the key added to the value instead of replacing it' );

  accumulator.dispose();
  dispose();
} );

QUnit.test( 'clamp commits an out-of-range entry at the nearest end, and reject refuses it as it is typed', assert => {
  const clampField = createField( false, { outOfRangeBehavior: 'clamp' } );
  clampField.field.insertText( '150' );
  clampField.field.endKeypadEdit();
  assert.equal( clampField.numberProperty.value, 100, 'clamp commits the maximum' );
  clampField.dispose();

  const rejectField = createField( false, { outOfRangeBehavior: 'reject' } );
  assert.ok( rejectField.field.insertText( '15' ), 'a value that may still come into range is accepted' );
  assert.notOk( rejectField.field.insertText( '0' ), 'a value that can never come into range is refused' );
  rejectField.dispose();
} );

QUnit.test( 'flag keeps an out-of-range entry for correction on Enter, and reverts it when the edit is dismissed', assert => {
  const { field, numberProperty, dispose } = createField( false, { outOfRangeBehavior: 'flag' } );
  numberProperty.value = 5;

  field.insertText( '150' );
  field.endKeypadEdit();
  assert.equal( numberProperty.value, 5, 'the out-of-range value is not committed' );
  assert.ok( field.keypadEditActiveProperty.value, 'the edit stays open for correction' );

  field.deleteBackward();
  field.endKeypadEdit();
  assert.equal( numberProperty.value, 15, 'the corrected entry commits' );
  assert.notOk( field.keypadEditActiveProperty.value, 'the edit ends' );

  field.insertText( '150' );
  field.dismissKeypadEdit();
  assert.equal( numberProperty.value, 15, 'dismissing reverts to the committed value' );

  dispose();
} );

QUnit.test( 'keepFlagOnBlur holds null while the flag stands', assert => {
  const { field, numberProperty, dispose } = createField( false, { outOfRangeBehavior: 'flag', keepFlagOnBlur: true } );
  numberProperty.value = 5;

  field.insertText( '150' );
  field.dismissKeypadEdit();
  assert.equal( numberProperty.value, null, 'there is no value while the flag stands' );

  field.insertText( '20' );
  field.endKeypadEdit();
  assert.equal( numberProperty.value, 20, 'a corrected entry commits' );

  dispose();
} );

QUnit.test( 'an empty entry commits null only when the field allows empty', assert => {
  const allowed = createField( false );
  allowed.numberProperty.value = 5;
  allowed.field.beginKeypadEdit();
  allowed.field.deleteBackward();
  allowed.field.endKeypadEdit();
  assert.equal( allowed.numberProperty.value, null, 'the value is cleared' );
  allowed.dispose();

  const notAllowed = createField( false, { allowEmpty: false } );
  notAllowed.numberProperty.value = 5;
  notAllowed.field.beginKeypadEdit();
  notAllowed.field.deleteBackward();
  notAllowed.field.endKeypadEdit();
  assert.equal( notAllowed.numberProperty.value, 5, 'the entry reverts to the value' );
  notAllowed.dispose();
} );

QUnit.test( 'a change to the number shows in the entry, unless an edit is in progress', assert => {
  const { field, numberProperty, dispose } = createField( false );

  // Adding to the end of the entry shows what the entry held.
  numberProperty.value = 7;
  field.beginKeypadEdit( 'end' );
  field.insertText( '1' );
  field.endKeypadEdit();
  assert.equal( numberProperty.value, 71, 'the entry showed the new value' );

  field.insertText( '3' );
  numberProperty.value = 9;
  field.endKeypadEdit();
  assert.equal( numberProperty.value, 3, 'the edit in progress was kept and committed' );

  dispose();
} );

QUnit.test( 'stepping clamps at the range ends and never flags', assert => {
  const { field, numberProperty, dispose } = createField( false, { outOfRangeBehavior: 'flag' } );
  numberProperty.value = 99;

  field.stepValue( 5 );
  assert.equal( numberProperty.value, 100, 'the step stops at the maximum' );

  field.stepValue( -500 );
  assert.equal( numberProperty.value, -100, 'the step stops at the minimum' );

  dispose();
} );
