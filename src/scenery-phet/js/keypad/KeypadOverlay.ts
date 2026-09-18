// Copyright 2026, University of Colorado Boulder

/**
 * An on-screen keypad for NumberFields, shown next to whichever field is in a keypad edit. One overlay serves every
 * field on a screen: a client creates it, adds it near the top of a ScreenView or Dialog so the keypad renders above
 * other content, and passes it to each field's keypadOverlay option. Add it as a direct child of the ScreenView or
 * Dialog content rather than inside a layout container (VBox, HBox, Panel), since the keypad panel it draws contributes
 * to bounds and would shift a layout when it appears. A touch press on such a field begins a keypad
 * edit and asks the overlay to show for that field.
 *
 * The keypad is built from the field's own entry rules (which keys it offers) and edits the field through the same
 * path as typing, see NumberFieldKeyAccumulator. The field is never focused for this: a touch tap moves the browser's
 * focus to the body and pointer events cannot prevent it, so a focused field would lose focus on the first key, see
 * NumberField. An Enter button below the keypad commits the entry. A press anywhere else on the display dismisses the
 * edit, committing like leaving a focused field would. The field itself dismisses when keyboard focus moves
 * elsewhere. The keypad and Enter button are pointer-only: keyboard and screen reader users type into the field
 * directly and never meet them.
 *
 * Placement is decided per field, see NumberField's keypadPlacement option, and this overlay applies it in its own
 * coordinate frame. There is no automatic fitting within the screen, design chooses a side for each field.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import Bounds2 from '../../../dot/js/Bounds2.js';
import Vector2 from '../../../dot/js/Vector2.js';
import type Display from '../../../scenery/js/display/Display.js';
import type SceneryEvent from '../../../scenery/js/input/SceneryEvent.js';
import type TInputListener from '../../../scenery/js/input/TInputListener.js';
import VBox from '../../../scenery/js/layout/nodes/VBox.js';
import Node from '../../../scenery/js/nodes/Node.js';
import Text from '../../../scenery/js/nodes/Text.js';
import RectangularPushButton from '../../../sun/js/buttons/RectangularPushButton.js';
import Panel from '../../../sun/js/Panel.js';
import Tandem from '../../../tandem/js/Tandem.js';
import type NumberField from '../NumberField.js';
import PhetFont from '../PhetFont.js';
import sceneryPhet from '../sceneryPhet.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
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
  display: Display | null;
  editActiveListener: ( active: boolean ) => void;
};

// Sized for touch. The Enter button matches the keypad's button width so the column reads as one control.
const KEY_SIZE = 40;
const ENTER_BUTTON_X_MARGIN = 8;

export default class KeypadOverlay extends Node {

  // The edit in progress, or null while idle (and invisible). Also guards against showing for a second field while
  // one is active, since the second field's own edit would already have dismissed the first.
  private activeEdit: ActiveEdit | null = null;

  // Dismisses the edit on a press that lands outside the field and the keypad. Added to the field's Display while an
  // edit is active.
  private readonly displayDownListener: TInputListener;

  // The pieces of the most recently ended edit, awaiting disposal. An edit often ends from inside the Enter button's
  // own press callback, and disposing that button while it is firing is unsafe, so disposal waits for the next show or
  // for this overlay's disposal.
  private retiredEdit: ActiveEdit | null = null;

  public constructor() {
    super( { visible: false } );

    this.displayDownListener = {
      down: ( event: SceneryEvent ) => {
        const activeEdit = this.activeEdit;
        if ( activeEdit && !event.trail.containsNode( activeEdit.field ) && !event.trail.containsNode( activeEdit.panel ) ) {
          activeEdit.field.dismissKeypadEdit();
        }
      }
    };
  }

  /**
   * Shows the keypad for a field that has begun a keypad edit, and keeps it shown until that edit ends. Called by
   * NumberField, which also decides the placement.
   *
   * @param field - the field being edited, in a keypad edit
   * @param placement - where to put the keypad relative to the field
   * @param positionKeypad - replaces the placement logic when provided
   */
  public showForField( field: NumberField, placement: Required<KeypadPlacement>, positionKeypad: PositionKeypadFunction | null ): void {
    assert && assert( field.keypadEditActiveProperty.value, 'The field must be in a keypad edit before its keypad is shown.' );

    // A different field still in its edit is dismissed, not just hidden, so its entry does not linger mid-edit. That
    // hides its panel through the edit-active listener.
    if ( this.activeEdit && this.activeEdit.field !== field ) {
      this.activeEdit.field.dismissKeypadEdit();
    }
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

    // A long translation shrinks to the keypad's width rather than widening the panel past it. The button does not
    // dispose its content, and the label listens to a translated string, so it is disposed with the button.
    const enterLabel = new Text( SceneryPhetFluent.numberField.keypad.enterStringProperty, {
      font: new PhetFont( { size: 18, weight: 'bold' } ),
      maxWidth: keypad.width - 2 * ENTER_BUTTON_X_MARGIN
    } );
    const enterButton = new RectangularPushButton( {
      content: enterLabel,
      baseColor: 'white',
      minWidth: keypad.width,
      xMargin: ENTER_BUTTON_X_MARGIN,
      yMargin: 8,
      accessibleVisible: false,
      tandem: Tandem.OPT_OUT,
      listener: () => field.endKeypadEdit()
    } );
    enterButton.disposeEmitter.addListener( () => enterLabel.dispose() );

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

    // The overlay may be connected to a Display that the field is not (or vice versa) during construction, so the
    // field's Display is used, and only when there is one.
    const display = field.getConnectedDisplays()[ 0 ] || null;
    display && display.addInputListener( this.displayDownListener );

    const editActiveListener = ( active: boolean ) => {
      !active && this.hide();
    };
    field.keypadEditActiveProperty.lazyLink( editActiveListener );

    this.activeEdit = {
      field: field,
      panel: panel,
      keypad: keypad,
      enterButton: enterButton,
      display: display,
      editActiveListener: editActiveListener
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

    activeEdit.field.keypadEditActiveProperty.unlink( activeEdit.editActiveListener );
    activeEdit.display && activeEdit.display.removeInputListener( this.displayDownListener );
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
