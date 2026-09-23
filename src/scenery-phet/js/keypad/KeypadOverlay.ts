// Copyright 2026, University of Colorado Boulder

/**
 * An on-screen keypad for NumberFields, shown next to whichever field is in a keypad edit. One overlay serves every
 * field on a screen. A client creates it, adds it near the top of a ScreenView so the keypad renders above other
 * content, and passes it to each field's keypadOverlay option. Add it as a direct child of the ScreenView rather than
 * inside a layout container (VBox, HBox, Panel), since the keypad panel it draws contributes to bounds and would shift
 * a layout when it appears. A touch press on such a field begins a keypad edit and asks the overlay to show for that
 * field.
 *
 * The keypad is built from the field's own entry rules (which keys it offers) and edits the field through the same
 * path as typing, see NumberFieldKeyAccumulator. An Enter button below the keypad commits the entry. A press anywhere
 * else on the display dismisses the edit, committing like leaving a focused field would. The keypad and Enter button
 * are pointer-only. Keyboard and screen reader users type into the field directly and never meet them.
 *
 * Placement is decided per field, see NumberField's keypadPlacement option, and this overlay applies it in its own
 * coordinate frame. There is no automatic fitting within the screen, design chooses a side for each field.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import Bounds2 from '../../../dot/js/Bounds2.js';
import Vector2 from '../../../dot/js/Vector2.js';
import affirm from '../../../perennial-alias/js/browser-and-node/affirm.js';
import optionize, { combineOptions } from '../../../phet-core/js/optionize.js';
import type StrictOmit from '../../../phet-core/js/types/StrictOmit.js';
import type SceneryEvent from '../../../scenery/js/input/SceneryEvent.js';
import type TInputListener from '../../../scenery/js/input/TInputListener.js';
import VBox from '../../../scenery/js/layout/nodes/VBox.js';
import Node, { type NodeOptions } from '../../../scenery/js/nodes/Node.js';
import Text, { type TextOptions } from '../../../scenery/js/nodes/Text.js';
import RectangularPushButton, { type RectangularPushButtonOptions } from '../../../sun/js/buttons/RectangularPushButton.js';
import Panel, { type PanelOptions } from '../../../sun/js/Panel.js';
import Tandem from '../../../tandem/js/Tandem.js';
import type NumberField from '../NumberField.js';
import PhetFont from '../PhetFont.js';
import sceneryPhet from '../sceneryPhet.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import Keypad, { type KeypadOptions } from './Keypad.js';
import NumberFieldKeyAccumulator from './NumberFieldKeyAccumulator.js';

// Where the keypad sits relative to its field. Distances are in the overlay's coordinate frame, which is the
// ScreenView's when the overlay is added as its direct child, as the header asks.
export type KeypadPlacement = {

  // Which side of the field the keypad is on.
  side?: 'above' | 'below' | 'left' | 'right';

  // Alignment along the field's edge. Left to right for above and below, top to bottom for left and right.
  align?: 'start' | 'center' | 'end';

  // Gap between the field and the keypad panel.
  spacing?: number;

  // A final nudge after side and align are applied.
  offset?: Vector2;
};

// Full control over placement, for a keypad that should sit somewhere unrelated to its field. The panel and the
// field's bounds are both in the overlay's coordinate frame, see KeypadPlacement.
export type PositionKeypadFunction = ( panel: Node, fieldBounds: Bounds2 ) => void;

type SelfOptions = {

  // The keypad's appearance, such as button size, font, and colors. The layout and accumulator come from the field
  // being edited, and the keypad is transient, so those and its tandem are not available.
  keypadOptions?: StrictOmit<KeypadOptions, 'accumulator' | 'tandem'>;

  // The Enter button below the keypad. Its content, listener, and width follow the keypad and the field.
  enterButtonOptions?: StrictOmit<RectangularPushButtonOptions, 'content' | 'listener' | 'minWidth' | 'tandem'>;

  // The Enter button's label. Its width is limited to the button.
  enterButtonTextOptions?: StrictOmit<TextOptions, 'maxWidth'>;

  // The panel around the keypad and Enter button.
  panelOptions?: PanelOptions;

  // Vertical gap between the keypad and the Enter button.
  spacing?: number;
};

// Visibility is the overlay's own, shown while an edit is in progress.
export type KeypadOverlayOptions = SelfOptions & StrictOmit<NodeOptions, 'children' | 'visible' | 'visibleProperty'>;

// The panel and the pieces created for one edit, released together when the edit ends. The Keypad owns and disposes
// its accumulator, so that is not tracked here. The panel disposes its layout box, so that is not tracked either.
type ActiveEdit = {
  field: NumberField;
  panel: Node;
  keypad: Keypad;
  enterButton: RectangularPushButton;

  // Removes the listeners added to the field and its Display for this edit.
  detach: () => void;
};

// Sized for touch.
const KEY_SIZE = 40;

export default class KeypadOverlay extends Node {

  // The edit in progress, or null while idle (and invisible).
  private activeEdit: ActiveEdit | null = null;

  // Dismisses the edit on a press that lands outside the field and the keypad. Added to the field's Display while an
  // edit is active.
  private readonly displayDownListener: TInputListener;

  // The pieces of the most recently ended edit, awaiting disposal. An edit often ends from inside the Enter button's
  // own press callback, and disposing that button while it is firing is unsafe, so disposal waits for the next show or
  // for this overlay's disposal.
  private retiredEdit: ActiveEdit | null = null;

  // Applied to the keypad, Enter button, and panel built for each edit.
  private readonly keypadOptions: StrictOmit<KeypadOptions, 'accumulator' | 'tandem'>;
  private readonly enterButtonOptions: StrictOmit<RectangularPushButtonOptions, 'content' | 'listener' | 'minWidth' | 'tandem'>;
  private readonly enterButtonTextOptions: StrictOmit<TextOptions, 'maxWidth'>;
  private readonly panelOptions: PanelOptions;
  private readonly spacing: number;

  public constructor( providedOptions?: KeypadOverlayOptions ) {

    const options = optionize<KeypadOverlayOptions, SelfOptions, NodeOptions>()( {
      keypadOptions: {},
      enterButtonOptions: {},
      enterButtonTextOptions: {},
      panelOptions: {},
      spacing: 14,
      visible: false
    }, providedOptions );

    super( options );

    // The nested defaults are layered under the client's, so a client can change one color without restating the rest.
    this.keypadOptions = combineOptions<KeypadOptions>( {
      buttonWidth: KEY_SIZE,
      buttonHeight: KEY_SIZE
    }, options.keypadOptions );
    this.enterButtonOptions = combineOptions<RectangularPushButtonOptions>( {
      baseColor: 'white',
      xMargin: 8,
      yMargin: 8
    }, options.enterButtonOptions );
    this.enterButtonTextOptions = combineOptions<TextOptions>( {
      font: new PhetFont( { size: 18, weight: 'bold' } )
    }, options.enterButtonTextOptions );
    this.panelOptions = combineOptions<PanelOptions>( {
      fill: 'rgb(235,235,235)',
      stroke: 'rgb(120,120,120)',
      lineWidth: 2,
      cornerRadius: 12,
      xMargin: 16,
      yMargin: 16
    }, options.panelOptions );
    this.spacing = options.spacing;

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
    affirm( field.keypadEditActiveProperty.value, 'The field must be in a keypad edit before its keypad is shown.' );

    // An edit still in progress belongs to another field, since a field already in a keypad edit does not ask to show
    // again. It is dismissed, not just hidden, so its entry does not linger mid-edit, and that hides its panel through
    // the edit-active listener.
    this.activeEdit && this.activeEdit.field.dismissKeypadEdit();
    affirm( this.activeEdit === null, 'Dismissing the previous edit must hide its keypad.' );
    this.disposeRetiredEdit();

    // The keypad and its Enter button are transient, created for one edit and disposed afterwards, so they are not
    // instrumented. The field's committed value is the PhET-iO record of the edit. Both are pointer-only, keyboard and
    // screen reader users type into the field.
    const keypad = new Keypad( field.getKeypadLayout(), combineOptions<KeypadOptions>( {
      accessibleVisible: false
    }, this.keypadOptions, {
      accumulator: new NumberFieldKeyAccumulator( field ),
      tandem: Tandem.OPT_OUT
    } ) );

    // The Enter button matches the keypad's width so the column reads as one control, and a long translation of its
    // label shrinks to fit rather than widening the panel. The button does not dispose its content, and the label
    // listens to a translated string, so it is disposed with the button.
    const enterButtonOptions = combineOptions<RectangularPushButtonOptions>( {
      accessibleVisible: false
    }, this.enterButtonOptions, {
      minWidth: keypad.width,
      tandem: Tandem.OPT_OUT,
      listener: () => field.endKeypadEdit()
    } );
    const enterLabel = new Text( SceneryPhetFluent.numberField.keypad.enterStringProperty, combineOptions<TextOptions>( {}, this.enterButtonTextOptions, {
      maxWidth: keypad.width - 2 * ( enterButtonOptions.xMargin || 0 )
    } ) );
    enterButtonOptions.content = enterLabel;
    const enterButton = new RectangularPushButton( enterButtonOptions );
    enterButton.disposeEmitter.addListener( () => enterLabel.dispose() );

    const content = new VBox( { spacing: this.spacing, children: [ keypad, enterButton ] } );
    const panel = new Panel( content, this.panelOptions );
    panel.disposeEmitter.addListener( () => content.dispose() );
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
      detach: () => {
        field.keypadEditActiveProperty.unlink( editActiveListener );
        display && display.removeInputListener( this.displayDownListener );
      }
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

    activeEdit.detach();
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
