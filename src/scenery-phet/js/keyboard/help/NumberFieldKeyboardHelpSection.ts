// Copyright 2026, University of Colorado Boulder

/**
 * Help section for explaining how to use a keyboard to interact with a NumberField. Typing a number, stepping the
 * value with the arrow keys, and moving the caret to either end of the entry.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import StringProperty from '../../../../axon/js/StringProperty.js';
import HotkeyData from '../../../../scenery/js/input/HotkeyData.js';
import Spacer from '../../../../scenery/js/nodes/Spacer.js';
import NumberField from '../../NumberField.js';
import sceneryPhet from '../../sceneryPhet.js';
import KeyboardHelpSection, { type KeyboardHelpSectionOptions } from './KeyboardHelpSection.js';
import KeyboardHelpSectionRow from './KeyboardHelpSectionRow.js';

// TODO: Move to the strings file once the keyboard help content is signed off, see https://github.com/phetsims/scenery-phet/issues/982
const HEADING_STRING_PROPERTY = new StringProperty( 'Editable Number Field' );
const ENTER_NUMBER_STRING_PROPERTY = new StringProperty( 'Enter number directly' );
const ENTER_NUMBER_DESCRIPTION_STRING_PROPERTY = new StringProperty( 'Enter number directly.' );
const JUMP_TO_START_OR_END_STRING_PROPERTY = new StringProperty( 'Jump to start or end of number' );

export type NumberFieldKeyboardHelpSectionOptions = KeyboardHelpSectionOptions;

export default class NumberFieldKeyboardHelpSection extends KeyboardHelpSection {

  // Home and End move the caret to the ends of the entry. The browser does that on its own, so the field has no
  // listener for them and this section is their only description.
  private static readonly JUMP_TO_START_OR_END_HOTKEY_DATA = new HotkeyData( {
    keys: [ 'home', 'end' ],
    repoName: sceneryPhet.name,
    keyboardHelpDialogLabelStringProperty: JUMP_TO_START_OR_END_STRING_PROPERTY
  } );

  public constructor( providedOptions?: NumberFieldKeyboardHelpSectionOptions ) {

    // This row has no icon. An empty Node has no bounds and would be skipped in layout, so a zero size Spacer keeps
    // the row aligned. This is the first time we needed a row with no icon. This component is unusual so I decided
    // not to add support to KeyboardHelpSectionRow. If it comes up again, we should add support there.
    const enterNumberRow = KeyboardHelpSectionRow.labelWithIcon(
      ENTER_NUMBER_STRING_PROPERTY,
      new Spacer( 0, 0 ), {
        accessibleRowDescriptionProperty: ENTER_NUMBER_DESCRIPTION_STRING_PROPERTY
      } );

    const adjustValueRow = KeyboardHelpSectionRow.fromHotkeyData( NumberField.ADJUST_VALUE_HOTKEY_DATA );

    const jumpToStartOrEndRow = KeyboardHelpSectionRow.fromHotkeyData( NumberFieldKeyboardHelpSection.JUMP_TO_START_OR_END_HOTKEY_DATA );

    super( HEADING_STRING_PROPERTY,
      [ enterNumberRow, adjustValueRow, jumpToStartOrEndRow ], providedOptions );
  }
}

sceneryPhet.register( 'NumberFieldKeyboardHelpSection', NumberFieldKeyboardHelpSection );
