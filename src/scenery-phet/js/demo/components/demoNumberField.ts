// Copyright 2026, University of Colorado Boulder

/**
 * Demo for NumberField, arranged to exercise the integration points that make text entry tricky in Scenery: global
 * hotkey suppression while typing (the J counter), pan/zoom interop (test with zoom - arrow keys should move the
 * caret, not pan), the touch keypad overlay, and enabled/disabled behavior. One field per out-of-range behavior sits
 * side by side so the three can be compared directly. See https://github.com/phetsims/scenery-phet/issues/982.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import BooleanProperty from '../../../../axon/js/BooleanProperty.js';
import NumberProperty from '../../../../axon/js/NumberProperty.js';
import Bounds2 from '../../../../dot/js/Bounds2.js';
import Range from '../../../../dot/js/Range.js';
import HBox from '../../../../scenery/js/layout/nodes/HBox.js';
import VBox from '../../../../scenery/js/layout/nodes/VBox.js';
import KeyboardListener from '../../../../scenery/js/listeners/KeyboardListener.js';
import Node from '../../../../scenery/js/nodes/Node.js';
import Text from '../../../../scenery/js/nodes/Text.js';
import Checkbox from '../../../../sun/js/Checkbox.js';
import KeypadOverlay from '../../keypad/KeypadOverlay.js';
import { OutOfRangeBehavior } from '../../NumberEntryConstraint.js';
import NumberField from '../../NumberField.js';
import PhetFont from '../../PhetFont.js';

const FONT = new PhetFont( 20 );
const SMALL_FONT = new PhetFont( 14 );

export default function demoNumberField( layoutBounds: Bounds2 ): Node {

  // Touch presses on a NumberField open this on-screen keypad instead of the mobile soft keyboard. Shared by all
  // fields; added above the demo content at the bottom of this function.
  const keypadOverlay = new KeypadOverlay();

  // Ranges chosen so the behaviors differ visibly: decimals for clamp, negatives for reject, and a minimum well
  // above zero for flag so that typing a small number is intermediate rather than invalid.
  const clampDemo = createBehaviorDemo( 'clamp', new Range( 0, 100 ), 2, keypadOverlay );
  const rejectDemo = createBehaviorDemo( 'reject', new Range( -50, 50 ), 0, keypadOverlay );
  const flagDemo = createBehaviorDemo( 'flag', new Range( 10, 200 ), null, keypadOverlay );

  // Toggles enabled on the first field, to verify disabled appearance and removal from text entry and tab order.
  const enabledProperty = new BooleanProperty( true );
  enabledProperty.link( enabled => {
    clampDemo.numberField.enabledProperty.value = enabled;
  } );
  const enabledCheckbox = new Checkbox( enabledProperty, new Text( 'First field enabled', { font: FONT } ) );

  // A global hotkey that should fire freely while no field is focused and be suppressed while typing in one.
  let hotkeyCount = 0;
  const hotkeyReadout = new Text( 'J hotkey fires: 0 (suppressed while typing)', { font: FONT } );
  const demoNode = new VBox( {
    spacing: 25,
    children: [
      new HBox( {
        spacing: 40,
        align: 'top',
        children: [ clampDemo.node, rejectDemo.node, flagDemo.node ]
      } ),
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

/**
 * Creates a labeled NumberField for one out-of-range behavior, with readouts of the committed value and the number
 * of submits so the effect of each commit is visible.
 *
 * @param outOfRangeBehavior - the behavior under test
 * @param range - the field's range
 * @param decimalPlaces - the field's decimal places, or null for unconstrained
 * @param keypadOverlay - the shared keypad overlay for touch entry
 */
function createBehaviorDemo( outOfRangeBehavior: OutOfRangeBehavior, range: Range, decimalPlaces: number | null,
                             keypadOverlay: KeypadOverlay ): { node: Node; numberField: NumberField } {

  const numberProperty = new NumberProperty( range.min );
  let submitCount = 0;

  const numberReadout = new Text( '', { font: SMALL_FONT } );
  numberProperty.link( value => {
    numberReadout.string = `value: ${value}`;
  } );

  const submitReadout = new Text( 'submits: 0', { font: SMALL_FONT } );
  const numberField = new NumberField( numberProperty, {
    range: range,
    decimalPlaces: decimalPlaces,
    outOfRangeBehavior: outOfRangeBehavior,
    maxCharacters: 8,
    accessibleName: `${outOfRangeBehavior} Number Field`,
    keypadOverlay: keypadOverlay,
    onSubmit: () => {
      submitCount++;
      submitReadout.string = `submits: ${submitCount}`;
    }
  } );

  const decimalsDescription = decimalPlaces === null ? 'any decimals' : `${decimalPlaces} decimals`;

  const node = new VBox( {
    spacing: 8,
    align: 'left',
    children: [
      new Text( outOfRangeBehavior, { font: FONT } ),
      new Text( `range ${range.min} to ${range.max}, ${decimalsDescription}`, { font: SMALL_FONT } ),
      numberField,
      numberReadout,
      submitReadout
    ]
  } );

  return { node: node, numberField: numberField };
}
