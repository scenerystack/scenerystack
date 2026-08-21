// Copyright 2026, University of Colorado Boulder

/**
 * Demo for NumberField, arranged to exercise the integration points that make text entry tricky in Scenery: global
 * hotkey suppression while typing (the J counter), pan/zoom interop (test with zoom - arrow keys should move the
 * caret, not pan), the touch keypad overlay, and enabled/disabled behavior. See
 * https://github.com/phetsims/scenery-phet/issues/982.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import BooleanProperty from '../../../../axon/js/BooleanProperty.js';
import NumberProperty from '../../../../axon/js/NumberProperty.js';
import Bounds2 from '../../../../dot/js/Bounds2.js';
import Range from '../../../../dot/js/Range.js';
import VBox from '../../../../scenery/js/layout/nodes/VBox.js';
import KeyboardListener from '../../../../scenery/js/listeners/KeyboardListener.js';
import Node from '../../../../scenery/js/nodes/Node.js';
import Text from '../../../../scenery/js/nodes/Text.js';
import Checkbox from '../../../../sun/js/Checkbox.js';
import KeypadOverlay from '../../keypad/KeypadOverlay.js';
import NumberField from '../../NumberField.js';
import PhetFont from '../../PhetFont.js';

export default function demoNumberField( layoutBounds: Bounds2 ): Node {

  const font = new PhetFont( 20 );

  // NumberField committing on Enter/blur, clamped to a range, with a submit counter.
  const numberProperty = new NumberProperty( 42 );
  let submitCount = 0;

  const numberReadout = new Text( '', { font: font } );
  numberProperty.link( value => {
    numberReadout.string = `number: ${value} (range 0-100, commits on Enter/blur)`;
  } );

  // Touch presses on the NumberField open this on-screen keypad instead of the mobile soft keyboard. Shared by
  // any number of fields; added above the demo content at the bottom of this function.
  const keypadOverlay = new KeypadOverlay();

  const submitReadout = new Text( 'submits: 0', { font: font } );
  const numberField = new NumberField( numberProperty, {
    range: new Range( 0, 100 ),
    maxCharacters: 8,
    accessibleName: 'Demo Number Field',
    keypadOverlay: keypadOverlay,
    onSubmit: () => {
      submitCount++;
      submitReadout.string = `submits: ${submitCount}`;
    }
  } );

  // Toggles enabled on the field, to verify disabled appearance and removal from text entry and tab order.
  const enabledProperty = new BooleanProperty( true );
  enabledProperty.link( enabled => {
    numberField.enabledProperty.value = enabled;
  } );
  const enabledCheckbox = new Checkbox( enabledProperty, new Text( 'Field enabled', { font: font } ) );

  // A global hotkey that should fire freely while no field is focused and be suppressed while typing in one.
  let hotkeyCount = 0;
  const hotkeyReadout = new Text( 'J hotkey fires: 0 (suppressed while typing)', { font: font } );
  const demoNode = new VBox( {
    spacing: 25,
    children: [
      numberField,
      numberReadout,
      submitReadout,
      enabledCheckbox,
      hotkeyReadout
    ],
    center: layoutBounds.center
  } );
  KeyboardListener.createGlobal( demoNode, {
    keys: [ 'j' ],
    fire: () => {
      hotkeyCount++;
      hotkeyReadout.string = `J hotkey fires: ${hotkeyCount} (suppressed while typing)`;
    }
  } );

  // The keypad overlay renders above the demo content so an in-progress edit sits on top of everything.
  return new Node( {
    children: [ demoNode, keypadOverlay ]
  } );
}
