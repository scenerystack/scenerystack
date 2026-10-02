// Copyright 2026, University of Colorado Boulder

/**
 * Help section for explaining how to use a keyboard to interact with a NumberField. Typing a number, stepping the
 * value with the arrow keys, and moving the caret to either end of the entry.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import HotkeyData from '../../../../scenery/js/input/HotkeyData.js';
import Spacer from '../../../../scenery/js/nodes/Spacer.js';
import NumberField from '../../NumberField.js';
import sceneryPhet from '../../sceneryPhet.js';
import SceneryPhetFluent from '../../SceneryPhetFluent.js';
import LetterKeyNode from '../LetterKeyNode.js';
import KeyboardHelpSection, { type KeyboardHelpSectionOptions } from './KeyboardHelpSection.js';
import KeyboardHelpSectionRow from './KeyboardHelpSectionRow.js';

export type NumberFieldKeyboardHelpSectionOptions = KeyboardHelpSectionOptions;

export default class NumberFieldKeyboardHelpSection extends KeyboardHelpSection {

  // Home and End move the caret to the ends of the entry. The browser does that on its own, so the field has no
  // listener for them and this section is their only description.
  private static readonly JUMP_TO_START_OR_END_HOTKEY_DATA = new HotkeyData( {
    keys: [ 'home', 'end' ],
    repoName: sceneryPhet.name,
    keyboardHelpDialogLabelStringProperty: SceneryPhetFluent.keyboardHelpDialog.numberField.jumpToStartOrEndOfNumberStringProperty
  } );

  public constructor( providedOptions?: NumberFieldKeyboardHelpSectionOptions ) {

    // This row has no icon. An empty Node has no bounds and would be skipped in layout, so a zero size Spacer keeps
    // the row aligned. This is the first time we needed a row with no icon. This component is unusual so I decided
    // not to add support to KeyboardHelpSectionRow. If it comes up again, we should add support there.
    // The Spacer is as tall as a key icon so that this row is spaced like the rows with keys. A real key is measured
    // because its shadow adds to the height.
    const measuringKeyNode = new LetterKeyNode( 'A' );
    const keyIconHeight = measuringKeyNode.height;
    measuringKeyNode.dispose();

    const enterNumberRow = KeyboardHelpSectionRow.labelWithIcon(
      SceneryPhetFluent.keyboardHelpDialog.numberField.enterNumberDirectlyStringProperty,
      new Spacer( 0, keyIconHeight ), {
        accessibleRowDescriptionProperty: SceneryPhetFluent.a11y.keyboardHelpDialog.numberField.enterNumberDirectlyStringProperty
      } );

    const adjustValueRow = KeyboardHelpSectionRow.fromHotkeyData( NumberField.ADJUST_VALUE_HOTKEY_DATA );

    const jumpToStartOrEndRow = KeyboardHelpSectionRow.fromHotkeyData( NumberFieldKeyboardHelpSection.JUMP_TO_START_OR_END_HOTKEY_DATA );

    super( SceneryPhetFluent.keyboardHelpDialog.numberField.editableNumberFieldStringProperty,
      [ enterNumberRow, adjustValueRow, jumpToStartOrEndRow ], providedOptions );
  }
}

sceneryPhet.register( 'NumberFieldKeyboardHelpSection', NumberFieldKeyboardHelpSection );
