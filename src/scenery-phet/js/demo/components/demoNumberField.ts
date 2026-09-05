// Copyright 2026, University of Colorado Boulder

/**
 * Demo for NumberField, arranged to exercise the integration points that make text entry tricky in Scenery: global
 * hotkey suppression while typing (the J counter), pan/zoom interop (test with zoom - arrow keys should move the
 * caret, not pan), and enabled/disabled behavior. One field per out-of-range behavior sits side by side so the three
 * can be compared directly, each with an info button that opens a dialog explaining the behavior. See
 * https://github.com/phetsims/scenery-phet/issues/982.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import BooleanProperty from '../../../../axon/js/BooleanProperty.js';
import NumberProperty from '../../../../axon/js/NumberProperty.js';
import Property from '../../../../axon/js/Property.js';
import { Unit } from '../../../../axon/js/Unit.js';
import Bounds2 from '../../../../dot/js/Bounds2.js';
import Range from '../../../../dot/js/Range.js';
import HBox from '../../../../scenery/js/layout/nodes/HBox.js';
import VBox from '../../../../scenery/js/layout/nodes/VBox.js';
import KeyboardListener from '../../../../scenery/js/listeners/KeyboardListener.js';
import Node from '../../../../scenery/js/nodes/Node.js';
import RichText from '../../../../scenery/js/nodes/RichText.js';
import Text from '../../../../scenery/js/nodes/Text.js';
import Checkbox from '../../../../sun/js/Checkbox.js';
import Dialog from '../../../../sun/js/Dialog.js';
import InfoButton from '../../buttons/InfoButton.js';
import { OutOfRangeBehavior } from '../../NumberEntryConstraint.js';
import NumberField from '../../NumberField.js';
import PhetFont from '../../PhetFont.js';
import { centimetersUnit } from '../../units/centimetersUnit.js';

const FONT = new PhetFont( 20 );
const SMALL_FONT = new PhetFont( 14 );

// Shown in every info dialog, since structural validation applies regardless of the out-of-range behavior.
const STRUCTURAL_RULES_DESCRIPTION = 'All behaviors refuse structurally invalid text as it is typed: a second decimal ' +
                                     'point, a misplaced sign, or more decimal digits than allowed. Leading zeros are ' +
                                     'allowed and normalize on commit. Up and Down arrows step the value by 1 (Shift ' +
                                     'for 0.1, Page Up and Page Down for 10) and commit immediately, clamped to the ' +
                                     'range under every behavior.';

// How each out-of-range behavior treats a value outside the range, for the info dialogs.
const BEHAVIOR_DESCRIPTIONS: Record<OutOfRangeBehavior, string> = {
  clamp: 'Type any number. On Enter, or when the field loses focus, a value outside the range is moved to the ' +
         'nearest end of the range and committed.',
  reject: 'Typing that could never come back into range is refused as it is typed: a magnitude past the largest ' +
          'allowed value, or a positive number in an all-negative range. A minimum cannot be checked per keystroke ' +
          '(5 is a prefix of 50), so a value below the minimum is clamped up on commit.',
  flag: 'Type any number. On Enter, a value outside the range is not committed. The field keeps the entry, switches ' +
        'to its error colors, and speaks the allowed range. Any edit or Escape clears the error. Leaving the field reverts ' +
        'to the last committed value.'
};

export default function demoNumberField( layoutBounds: Bounds2 ): Node {

  // Ranges chosen so the behaviors differ visibly: decimals for clamp, negatives for reject, and a minimum well
  // above zero for flag so that typing a small number is intermediate rather than invalid. The first two also show
  // the two ways units reach the field: a PhetUnit on the Property, and a value pattern.
  const clampDemo = createBehaviorDemo( 'clamp', new Range( 0, 100 ), 2, centimetersUnit, null, null );
  const rejectDemo = createBehaviorDemo( 'reject', new Range( -50, 50 ), 0, null, '{{value}}\u00B0', null );
  const flagDemo = createBehaviorDemo( 'flag', new Range( 10, 200 ), null, null, null, 8 );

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

  return demoNode;
}

/**
 * Creates a labeled NumberField for one out-of-range behavior, with readouts of the committed value and the number
 * of submits so the effect of each commit is visible.
 *
 * @param outOfRangeBehavior - the behavior under test
 * @param range - the field's range
 * @param decimalPlaces - the field's decimal places, or null for unconstrained
 * @param unit - a unit carried by the Property, or null
 * @param valuePattern - a pattern with units for the formatted value, or null for the bare number
 * @param maxCharacters - entry length limit, or null for the field's default (unlimited when decimals are unlimited)
 */
function createBehaviorDemo( outOfRangeBehavior: OutOfRangeBehavior, range: Range, decimalPlaces: number | null,
                             unit: Unit | null, valuePattern: string | null, maxCharacters: number | null ): { node: Node; numberField: NumberField } {

  const numberProperty = new NumberProperty( range.min, { units: unit } );
  let submitCount = 0;

  const numberReadout = new Text( '', { font: SMALL_FONT } );
  numberProperty.link( value => {
    numberReadout.string = `value: ${value}`;
  } );

  const submitReadout = new Text( 'submits: 0', { font: SMALL_FONT } );
  const numberField = new NumberField( numberProperty, new Property( range ), {
    decimalPlaces: decimalPlaces,
    maxCharacters: maxCharacters,
    valuePattern: valuePattern === null ? undefined : valuePattern,
    outOfRangeBehavior: outOfRangeBehavior,
    textOptions: { font: FONT },
    backgroundStroke: 'rgb(80,80,80)',
    cornerRadius: 3,
    minBackgroundWidth: 150,
    accessibleName: `${outOfRangeBehavior} Number Field`,
    onSubmit: () => {
      submitCount++;
      submitReadout.string = `submits: ${submitCount}`;
    }
  } );

  // The dialog is created on first press, since most demo visits will never open it.
  let infoDialog: Dialog | null = null;
  const infoButton = new InfoButton( {
    iconFill: 'rgb( 41, 106, 163 )',
    scale: 0.5,
    accessibleName: `About ${outOfRangeBehavior}`,
    listener: () => {
      if ( !infoDialog ) {
        infoDialog = new Dialog( new RichText( `${BEHAVIOR_DESCRIPTIONS[ outOfRangeBehavior ]}<br><br>${STRUCTURAL_RULES_DESCRIPTION}`, {
          font: SMALL_FONT,
          lineWrap: 450
        } ), {
          title: new Text( outOfRangeBehavior, { font: FONT } )
        } );
      }
      infoDialog.show();
    }
  } );

  const decimalsDescription = decimalPlaces === null ? 'any decimals' : `${decimalPlaces} decimals`;
  const unitsDescription = unit !== null ? ', PhetUnit' :
                           valuePattern !== null ? ', value pattern' :
                           '';

  const node = new VBox( {
    spacing: 8,
    align: 'left',
    children: [
      new HBox( {
        spacing: 10,
        children: [ new Text( outOfRangeBehavior, { font: FONT } ), infoButton ]
      } ),
      new Text( `range ${range.min} to ${range.max}, ${decimalsDescription}${unitsDescription}`, { font: SMALL_FONT } ),
      numberField,
      numberReadout,
      submitReadout
    ]
  } );

  return { node: node, numberField: numberField };
}
