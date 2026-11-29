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
