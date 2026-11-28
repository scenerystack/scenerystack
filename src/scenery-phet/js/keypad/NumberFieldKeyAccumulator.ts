// Copyright 2026, University of Colorado Boulder

/**
 * A key accumulator that forwards keypad presses into a NumberField, so that an on-screen Keypad edits the field
 * through the same path as typing. Digits and the decimal point insert at the caret, backspace deletes, and plus/minus
 * toggles the sign. The field applies its entry rules, moves its caret, and redraws its selection exactly as it would
 * for a keystroke, so keypad and keyboard entry cannot drift apart. Nothing accumulates here. The field is the single
 * source of truth for the entry, and the string and value Properties the accumulator contract requires are inert.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import Property from '../../../axon/js/Property.js';
import type ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';
import StringProperty from '../../../axon/js/StringProperty.js';
import affirm from '../../../perennial-alias/js/browser-and-node/affirm.js';
import type NumberField from '../NumberField.js';
import sceneryPhet from '../sceneryPhet.js';
import AbstractKeyAccumulator from './AbstractKeyAccumulator.js';
import KeyID, { type KeyIDValue } from './KeyID.js';

export default class NumberFieldKeyAccumulator extends AbstractKeyAccumulator {

  // Required by the accumulator contract but never meaningful here, since the field holds the entry. Left empty.
  public readonly stringProperty: ReadOnlyProperty<string>;
  public readonly valueProperty: ReadOnlyProperty<number | null>;

  // The field that receives every key press.
  private readonly numberField: NumberField;

  /**
   * @param numberField - the field the keypad edits
   */
  public constructor( numberField: NumberField ) {

    // No validators. The field validates each edit itself.
    super( [] );

    this.numberField = numberField;
    this.stringProperty = new StringProperty( '' );
    this.valueProperty = new Property<number | null>( null );
  }

  /**
   * Forwards a key press to the field as the matching editing action. Digit key identifiers are the digit characters
   * themselves, so they insert directly.
   *
   * @param keyID - the pressed key
   */
  public override handleKeyPressed( keyID: KeyIDValue ): void {

    // A keypad that stays shown can be pressed while the field is not being edited, such as just after a press on the
    // keypad took focus from the field. The key then adds to the entry rather than replacing it.
    !this.numberField.editingProperty.value && this.numberField.beginKeypadEdit( 'end' );

    // The field's client sees each key first, and may consume it. A key outside the field's own entry rules must be
    // consumed by the client.
    const action = keyID === KeyID.BACKSPACE ? { type: 'deleteBackward' as const } :
                   keyID === KeyID.DECIMAL ? { type: 'insert' as const, text: '.' } :
                   /^[0-9]$/.test( keyID ) ? { type: 'insert' as const, text: keyID } :
                   { type: 'keypadKey' as const, keyID: keyID };
    if ( this.numberField.offerEdit( action ) ) {
      return;
    }

    if ( keyID === KeyID.BACKSPACE ) {
      this.numberField.deleteBackward();
    }
    else if ( keyID === KeyID.DECIMAL ) {
      this.numberField.insertText( '.' );
    }
    else if ( keyID === KeyID.PLUS_MINUS ) {
      this.numberField.toggleSign();
    }
    else if ( /^[0-9]$/.test( keyID ) ) {
      this.numberField.insertText( keyID );
    }
    else {
      affirm( false, `unsupported key for a number field: ${keyID}` );
    }
  }

  /**
   * Releases the inert Properties.
   */
  public override dispose(): void {
    this.stringProperty.dispose();
    this.valueProperty.dispose();
    super.dispose();
  }
}

sceneryPhet.register( 'NumberFieldKeyAccumulator', NumberFieldKeyAccumulator );
