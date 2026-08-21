// Copyright 2026, University of Colorado Boulder

/**
 * A non-modal, on-demand keypad that appears in the sim while the user edits a numeric field by touch - an
 * alternative to the mobile soft keyboard (which iOS dismisses when it cannot reveal the focused element, see
 * https://github.com/phetsims/scenery-phet/issues/982) and to KeypadDialog (whose modality disrupts the flow of the
 * sim). The client adds one KeypadOverlay near the top of its scene graph and passes it to fields that should use
 * it (see NumberField); the overlay is invisible until an edit begins.
 *
 * The overlay does not display the entry itself - the edited field remains the value box, updated through the
 * onEntryChanged callback, so the user watches their entry appear in the actual field. An edit ends by pressing the
 * Enter button or by pressing anywhere outside the keypad; both commit the entry through the onCommit callback
 * (matching the "blur commits" convention of text fields), except that an empty entry is treated as a cancel.
 *
 * The Keypad and its panel are created fresh for each edit and disposed when the edit ends, since each edit may
 * need a different key layout (integer vs decimal vs negative, see NumberField's derivation).
 *
 * TODO: This could eventually be a Display-level overlay (like HighlightOverlay), so clients don't have to place a
 *   layer in their scene graph. See https://github.com/phetsims/scenery-phet/issues/982
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import { combineOptions } from '../../../phet-core/js/optionize.js';
import type StrictOmit from '../../../phet-core/js/types/StrictOmit.js';
import VBox from '../../../scenery/js/layout/nodes/VBox.js';
import PressListener from '../../../scenery/js/listeners/PressListener.js';
import type Node from '../../../scenery/js/nodes/Node.js';
import Plane from '../../../scenery/js/nodes/Plane.js';
import Text from '../../../scenery/js/nodes/Text.js';
import RectangularPushButton from '../../../sun/js/buttons/RectangularPushButton.js';
import Panel from '../../../sun/js/Panel.js';
import Tandem from '../../../tandem/js/Tandem.js';
import TextKeyNode from '../keyboard/TextKeyNode.js';
import PhetFont from '../PhetFont.js';
import sceneryPhet from '../sceneryPhet.js';
import type { KeypadOptions } from './Keypad.js';
import Keypad from './Keypad.js';
import type Key from './Key.js';

export type KeypadOverlayEditConfig = {

  // The key layout for this edit, e.g. Keypad.PositiveIntegerLayout. Chosen per-edit because different fields
  // need different keys (sign, decimal point).
  keypadLayout: ( Key | null )[][];

  // Options for the Keypad created for this edit (e.g. accumulatorOptions.maxDigitsRightOfMantissa). The tandem is
  // owned by this overlay (opted out - this is a transient view component).
  keypadOptions?: StrictOmit<KeypadOptions, 'tandem'>;

  // Called with the accumulated entry text each time it changes, so the client can display the in-progress entry
  // (e.g. in the edited field itself). Not called for the initial empty entry.
  onEntryChanged: ( text: string ) => void;

  // Called with the final entry text when the edit is committed (Enter button or press outside the keypad). Not
  // called when the entry is empty - closing without typing is a cancel.
  onCommit: ( text: string ) => void;

  // Called with the keypad panel after it is created, to position it in this overlay's local coordinate frame -
  // typically adjacent to the edited field, see NumberField for a default.
  setPanelPosition: ( panel: Node ) => void;
};

// The pieces created for one edit, released together in endEdit.
type ActiveEdit = {
  panel: Panel;
  keypad: Keypad;
  enterText: Text;
  enterButton: RectangularPushButton;
  onCommit: ( text: string ) => void;
};

export default class KeypadOverlay extends Plane {

  // The state of the edit in progress, or null when idle (and invisible). Also guards against beginning a second
  // edit from unlikely multitouch scenarios.
  private activeEdit: ActiveEdit | null = null;

  public constructor() {

    super( {

      // Non-modal in spirit: nothing is dimmed and the sim stays visible, but while an edit is active this Plane
      // catches presses outside the keypad so the first outside press commits the edit instead of interacting with
      // the sim - matching how pressing outside a focused text field blurs (and commits) it.
      fill: 'transparent',
      visible: false,
      isDisposable: false
    } );

    // Commit when the press lands on this Plane itself (outside the keypad panel). attach: false so this listener
    // does not interfere with other listeners in multitouch scenarios.
    this.addInputListener( new PressListener( {
      attach: false,
      pressCursor: null,
      press: event => {
        if ( this.activeEdit && event.trail.lastNode() === this ) {
          this.commitEdit();
        }
      },
      tandem: Tandem.OPT_OUT
    } ) );
  }

  /**
   * Begins an edit: creates a Keypad and Enter button in a panel, positions it via the client callback, and shows
   * the overlay. Ignored when an edit is already in progress (unlikely multitouch scenarios). The edit ends through
   * the Enter button or a press outside the panel.
   *
   * @param config - describes this edit, see KeypadOverlayEditConfig
   */
  public beginEdit( config: KeypadOverlayEditConfig ): void {

    if ( this.activeEdit ) {
      return;
    }

    const keypad = new Keypad( config.keypadLayout, combineOptions<KeypadOptions>( {}, config.keypadOptions, {
      tandem: Tandem.OPT_OUT
    } ) );

    // The client displays the in-progress entry (lazily, so the initial empty entry leaves the client untouched).
    keypad.stringProperty.lazyLink( config.onEntryChanged );

    // Same Enter-button conventions as KeypadDialog, reusing the localized Enter key string.
    const enterText = new Text( TextKeyNode.getEnterKeyString(), {
      font: new PhetFont( 15 ),
      maxWidth: keypad.width
    } );
    const enterButton = new RectangularPushButton( {
      content: enterText,
      accessibleName: TextKeyNode.getEnterKeyString(),
      listener: () => this.commitEdit(),
      tandem: Tandem.OPT_OUT
    } );

    const panel = new Panel( new VBox( {
      spacing: 10,
      children: [ keypad, enterButton ]
    } ), {
      xMargin: 10,
      yMargin: 10
    } );

    this.activeEdit = { panel: panel, keypad: keypad, enterText: enterText, enterButton: enterButton, onCommit: config.onCommit };

    this.addChild( panel );
    this.visible = true;

    config.setPanelPosition( panel );
  }

  /**
   * Commits the edit in progress: reports the entry through onCommit (unless empty - that is a cancel) and ends the
   * edit. Called by the Enter button and by presses outside the panel.
   */
  private commitEdit(): void {
    const activeEdit = this.activeEdit!;

    const text = activeEdit.keypad.stringProperty.value;
    if ( text.length > 0 ) {
      activeEdit.onCommit( text );
    }

    this.endEdit();
  }

  /**
   * Ends the edit in progress: hides the overlay and disposes the pieces created for the edit (the Keypad disposes
   * its accumulator, and the Enter Text is linked to a translated string Property).
   */
  private endEdit(): void {
    const activeEdit = this.activeEdit!;

    this.visible = false;
    this.removeChild( activeEdit.panel );

    activeEdit.panel.dispose();
    activeEdit.enterButton.dispose();
    activeEdit.enterText.dispose();
    activeEdit.keypad.dispose();

    this.activeEdit = null;
  }
}

sceneryPhet.register( 'KeypadOverlay', KeypadOverlay );
