// Copyright 2026, University of Colorado Boulder

/**
 * An on-screen keypad for NumberFields, shown next to whichever field a touch has focused. One overlay serves every
 * field on a screen: a client creates it, adds it near the top of a ScreenView or Dialog so the keypad renders above
 * other content, and passes it to each field's keypadOverlay option. Add it as a direct child of the ScreenView or
 * Dialog content rather than inside a layout container (VBox, HBox, Panel), since the keypad panel it draws contributes
 * to bounds and would shift a layout when it appears. A touch press on such a field focuses it and asks the overlay to
 * show for that field.
 *
 * The keypad is built from the field's own entry rules (which keys it offers) and edits the focused field through the
 * same path as typing, see NumberFieldKeyAccumulator. The field lists this overlay among its focus-preserving Nodes,
 * so pressing a key does not take focus from it. An Enter button below the keypad commits the entry and, when the
 * entry commits, blurs the field. The keypad hides whenever the field loses focus, which a press anywhere else causes,
 * and that blur commits the entry like leaving any focused field. The keypad and Enter button are pointer-only:
 * keyboard and screen reader users type into the field directly and never meet them.
 *
 * Placement is decided per field, see NumberField's keypadPlacement option, and this overlay applies it in its own
 * coordinate frame. There is no automatic fitting within the screen, design chooses a side for each field.
 * Prototype for https://github.com/phetsims/scenery-phet/issues/982.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import Bounds2 from '../../../dot/js/Bounds2.js';
import Vector2 from '../../../dot/js/Vector2.js';
import VBox from '../../../scenery/js/layout/nodes/VBox.js';
import Node from '../../../scenery/js/nodes/Node.js';
import Text from '../../../scenery/js/nodes/Text.js';
import RectangularPushButton from '../../../sun/js/buttons/RectangularPushButton.js';
import Panel from '../../../sun/js/Panel.js';
import Tandem from '../../../tandem/js/Tandem.js';
import type NumberField from '../NumberField.js';
import PhetFont from '../PhetFont.js';
import sceneryPhet from '../sceneryPhet.js';
import Keypad from './Keypad.js';
import NumberFieldKeyAccumulator from './NumberFieldKeyAccumulator.js';

// Where the keypad sits relative to its field, in the overlay's coordinate frame.
export type KeypadPlacement = {

  // Which side of the field the keypad is on.
  side?: 'above' | 'below' | 'left' | 'right';

  // Alignment along the field's edge: left to right for above and below, top to bottom for left and right.
  align?: 'start' | 'center' | 'end';

  // Gap between the field and the keypad panel.
  spacing?: number;

  // A final nudge after side and align are applied.
  offset?: Vector2;
};

// Full control over placement, for a keypad that should sit somewhere unrelated to its field.
export type PositionKeypadFunction = ( panel: Node, fieldBounds: Bounds2 ) => void;

// The panel and the pieces created for one edit, released together when the edit ends. The Keypad owns and disposes
// its accumulator, so that is not tracked here.
type ActiveEdit = {
  field: NumberField;
  panel: Node;
  keypad: Keypad;
  enterButton: RectangularPushButton;
  focusedListener: ( focused: boolean ) => void;
};

// Sized for touch. The Enter button matches the keypad's button width so the column reads as one control.
const KEY_SIZE = 40;

export default class KeypadOverlay extends Node {

  // The edit in progress, or null while idle (and invisible).
  private activeEdit: ActiveEdit | null = null;

  // The pieces of the most recently ended edit, awaiting disposal. The Enter button blurs the field from inside its
  // own press callback, and the blur may hide the keypad before that callback returns. Disposing a button while it is
  // firing is unsafe, so disposal waits for the next show or for this overlay's disposal.
  private retiredEdit: ActiveEdit | null = null;

  public constructor() {
    super( { visible: false } );
  }

  /**
   * Shows the keypad for a field that a touch is focusing, and keeps it shown until the field loses focus. Called by
   * NumberField, which also decides the placement. Showing again for the same field does nothing.
   *
   * @param field - the field being edited
   * @param placement - where to put the keypad relative to the field
   * @param positionKeypad - replaces the placement logic when provided
   */
  public showForField( field: NumberField, placement: Required<KeypadPlacement>, positionKeypad: PositionKeypadFunction | null ): void {
    if ( this.activeEdit && this.activeEdit.field === field ) {
      return;
    }

    // Focusing the new field blurs the previous one, whose blur commits its entry. Its panel goes now rather than
    // when that blur is dispatched, so two keypads are never shown at once.
    this.activeEdit && this.hide();
    this.disposeRetiredEdit();

    // The keypad and its Enter button are transient, created for one edit and disposed afterwards, so they are not
    // instrumented. The field's committed value is the PhET-iO record of the edit.
    const keypad = new Keypad( field.getKeypadLayout(), {
      accumulator: new NumberFieldKeyAccumulator( field ),
      buttonWidth: KEY_SIZE,
      buttonHeight: KEY_SIZE,
      accessibleVisible: false,
      tandem: Tandem.OPT_OUT
    } );

    const enterButton = new RectangularPushButton( {
      content: new Text( 'Enter', { font: new PhetFont( { size: 18, weight: 'bold' } ) } ),
      baseColor: 'white',
      minWidth: keypad.width,
      yMargin: 8,
      accessibleVisible: false,
      tandem: Tandem.OPT_OUT,

      // Enter commits and finishes: the blur hides the keypad. A flagged out-of-range entry does not commit, so the
      // field stays focused with its error shown, exactly as pressing Enter on the keyboard would.
      listener: () => {
        field.commit() && field.blur();
      }
    } );

    const panel = new Panel( new VBox( { spacing: 14, children: [ keypad, enterButton ] } ), {
      fill: 'rgb(235,235,235)',
      stroke: 'rgb(120,120,120)',
      lineWidth: 2,
      cornerRadius: 12,
      xMargin: 16,
      yMargin: 16
    } );
    this.addChild( panel );

    const fieldBounds = this.globalToLocalBounds( field.globalBounds );
    positionKeypad ? positionKeypad( panel, fieldBounds ) : KeypadOverlay.positionPanel( panel, fieldBounds, placement );

    // The keypad lives exactly as long as the field's focus. Focus arrives after the press that asked for the keypad,
    // through Scenery's batched input, so only the loss of focus is watched.
    const focusedListener = ( focused: boolean ) => {
      !focused && this.hide();
    };
    field.focusedProperty.lazyLink( focusedListener );

    this.activeEdit = {
      field: field,
      panel: panel,
      keypad: keypad,
      enterButton: enterButton,
      focusedListener: focusedListener
    };
    this.visible = true;
  }

  /**
   * Hides the keypad and detaches everything created for the edit, retiring it for later disposal. Safe to call while
   * idle.
   */
  private hide(): void {
    const activeEdit = this.activeEdit;
    if ( !activeEdit ) {
      return;
    }
    this.activeEdit = null;
    this.visible = false;

    activeEdit.field.focusedProperty.unlink( activeEdit.focusedListener );
    this.removeChild( activeEdit.panel );

    this.disposeRetiredEdit();
    this.retiredEdit = activeEdit;
  }

  /**
   * Disposes the pieces of a previously ended edit, once no callback of theirs can still be running.
   */
  private disposeRetiredEdit(): void {
    const retiredEdit = this.retiredEdit;
    if ( retiredEdit ) {
      this.retiredEdit = null;
      retiredEdit.panel.dispose();
      retiredEdit.enterButton.dispose();
      retiredEdit.keypad.dispose();
    }
  }

  /**
   * Releases any edit in progress and any retired pieces.
   */
  public override dispose(): void {
    this.hide();
    this.disposeRetiredEdit();
    super.dispose();
  }

  /**
   * Places the panel on the requested side of the field, aligned along the field's edge, with a gap and a final
   * offset. Above and below align horizontally, left and right align vertically.
   *
   * @param panel - the keypad panel, in the overlay's coordinate frame
   * @param fieldBounds - the field's bounds, in the overlay's coordinate frame
   * @param placement - side, alignment, spacing, and offset
   */
  private static positionPanel( panel: Node, fieldBounds: Bounds2, placement: Required<KeypadPlacement> ): void {
    const horizontalSide = placement.side === 'left' || placement.side === 'right';

    if ( placement.side === 'above' ) {
      panel.bottom = fieldBounds.top - placement.spacing;
    }
    else if ( placement.side === 'below' ) {
      panel.top = fieldBounds.bottom + placement.spacing;
    }
    else if ( placement.side === 'left' ) {
      panel.right = fieldBounds.left - placement.spacing;
    }
    else {
      panel.left = fieldBounds.right + placement.spacing;
    }

    if ( horizontalSide ) {
      panel.centerY = placement.align === 'start' ? fieldBounds.top + panel.height / 2 :
                      placement.align === 'end' ? fieldBounds.bottom - panel.height / 2 :
                      fieldBounds.centerY;
    }
    else {
      panel.centerX = placement.align === 'start' ? fieldBounds.left + panel.width / 2 :
                      placement.align === 'end' ? fieldBounds.right - panel.width / 2 :
                      fieldBounds.centerX;
    }

    panel.translate( placement.offset );
  }
}

sceneryPhet.register( 'KeypadOverlay', KeypadOverlay );
