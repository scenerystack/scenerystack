// Copyright 2026, University of Colorado Boulder

/**
 * A NumberField with an increment and a decrement arrow button beside it, so the value can be typed or stepped. The arrow buttons and the field's own arrow keys step through the same path, so both round and
 * clamp identically. The field is the only accessible element (a text input in the PDOM), and the arrow buttons are
 * pointer-only, so keyboard and screen reader users get one focus stop rather than three. Layout options mirror
 * NumberSpinner so the two can be swapped where a readout-only spinner should become editable. In toolkit terms this
 * is what a spin box is, but the name avoids confusion with NumberSpinner, which has no text entry, and names the
 * ArrowButtons it is built from. Prototype for
 * https://github.com/phetsims/scenery-phet/issues/982.
 *
 * Accessible name and help text are set on this component, as on NumberSpinner, and forwarded to the field, which is
 * the accessible element. The arrows sound plays for every step that changes the value, whether from an arrow button
 * or an arrow key, without routing key presses through the buttons. The field speaks the new value on each step.
 *
 * TODO: PhET-iO instrumentation (tandems for the field and buttons, a linked element for the Property) is skipped
 *  while this is a prototype. See https://github.com/phetsims/scenery-phet/issues/982
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import TProperty from '../../axon/js/TProperty.js';
import { TReadOnlyProperty } from '../../axon/js/TReadOnlyProperty.js';
import Range from '../../dot/js/Range.js';
import optionize, { combineOptions } from '../../phet-core/js/optionize.js';
import StrictOmit from '../../phet-core/js/types/StrictOmit.js';
import HighlightFromNode from '../../scenery/js/accessibility/HighlightFromNode.js';
import ParallelDOM from '../../scenery/js/accessibility/pdom/ParallelDOM.js';
import Node, { NodeOptions } from '../../scenery/js/nodes/Node.js';
import ArrowButton, { ArrowButtonOptions } from '../../sun/js/buttons/ArrowButton.js';
import nullSoundPlayer from '../../tambo/js/nullSoundPlayer.js';
import sharedSoundPlayers from '../../tambo/js/sharedSoundPlayers.js';
import TSoundPlayer from '../../tambo/js/TSoundPlayer.js';
import NumberField, { NumberFieldOptions } from './NumberField.js';
import sceneryPhet from './sceneryPhet.js';

// Where the arrow buttons sit relative to the field, matching NumberSpinner's choices.
export type ArrowButtonNumberFieldArrowsPosition = 'leftRight' | 'topBottom' | 'bothRight' | 'bothBottom';

type SelfOptions = {

  // Placement of the arrow buttons around the field.
  arrowsPosition?: ArrowButtonNumberFieldArrowsPosition;

  // Additional scale applied to the arrow buttons after they are sized to the field, or null for none.
  arrowsScale?: number | null;

  // Played when an arrow button or an arrow key changes the value.
  arrowsSoundPlayer?: TSoundPlayer;

  // How far each arrow button press moves the value. Required, for the same reason the field requires its keyboard
  // step. Also the field's keyboardStep, so buttons and arrow keys move the same amount, and by the field's defaults
  // its Shift and Page steps too, matching NumberSpinner where every key moved by this amount. A coarser or finer
  // keyboard step is an explicit opt-in through numberFieldOptions.
  deltaValue: number;

  // Creates the object response spoken when the value changes, see NumberField. Here rather than in
  // numberFieldOptions so that accessible content is configured on this component like the other accessible options.
  createAccessibleObjectResponse?: NumberFieldOptions[ 'createAccessibleObjectResponse' ];

  // Space between the field and the arrow buttons, in local coordinates.
  xSpacing?: number;
  ySpacing?: number;

  // Options for the field, including its formatting and styling. Accessible content is set on this component instead
  // and forwarded to the field.
  numberFieldOptions?: StrictOmit<NumberFieldOptions, 'accessibleName' | 'accessibleHelpText' | 'createAccessibleObjectResponse' | 'keyboardStep'>;

  // Options for both arrow buttons.
  arrowButtonOptions?: ArrowButtonOptions;

  // Dilation of the arrow buttons' pointer areas, shifted apart where the two buttons are adjacent.
  touchAreaXDilation?: number;
  touchAreaYDilation?: number;
  mouseAreaXDilation?: number;
  mouseAreaYDilation?: number;
};

export type ArrowButtonNumberFieldOptions = SelfOptions & StrictOmit<NodeOptions, 'children'>;

export default class ArrowButtonNumberField extends Node {

  // The editable field, which is also the spinner's accessible element.
  public readonly numberField: NumberField;

  private readonly disposeArrowButtonNumberField: () => void;

  /**
   * @param numberProperty - the number synchronized with the spinner
   * @param rangeProperty - the allowed range, which the value is kept within as it changes
   * @param providedOptions
   */
  public constructor( numberProperty: TProperty<number>, rangeProperty: TReadOnlyProperty<Range>, providedOptions?: ArrowButtonNumberFieldOptions ) {

    const options = optionize<ArrowButtonNumberFieldOptions, StrictOmit<SelfOptions, 'deltaValue'>, NodeOptions>()( {
      arrowsPosition: 'bothRight',
      arrowsScale: null,
      arrowsSoundPlayer: sharedSoundPlayers.get( 'pushButton' ),
      xSpacing: 5,
      ySpacing: 3,
      numberFieldOptions: {},
      arrowButtonOptions: {
        baseColor: 'white',
        stroke: 'black',
        lineWidth: 1,

        // The field handles keyboard stepping and is the accessible element, so the buttons are pointer-only.
        accessibleVisible: false,

        // Sound is played by this class, once per value change.
        soundPlayer: nullSoundPlayer
      },
      touchAreaXDilation: 0,
      touchAreaYDilation: 0,
      mouseAreaXDilation: 0,
      mouseAreaYDilation: 0,
      createAccessibleObjectResponse: null
    }, providedOptions );

    const numberField = new NumberField( numberProperty, rangeProperty, combineOptions<NumberFieldOptions>( {
      keyboardStep: options.deltaValue,
      createAccessibleObjectResponse: options.createAccessibleObjectResponse,
      cornerRadius: 5,
      backgroundStroke: 'black'
    }, options.numberFieldOptions ) );

    // One sound for every step that changes the value, from a button or a key.
    const stepListener = () => options.arrowsSoundPlayer.play();
    numberField.stepEmitter.addListener( stepListener );

    const verticalArrows = options.arrowsPosition === 'topBottom' || options.arrowsPosition === 'bothRight';
    const incrementButton = new ArrowButton( verticalArrows ? 'up' : 'right', () => numberField.stepValue( options.deltaValue ), options.arrowButtonOptions );
    const decrementButton = new ArrowButton( verticalArrows ? 'down' : 'left', () => numberField.stepValue( -options.deltaValue ), options.arrowButtonOptions );

    // Size the arrows to the field: full height beside it, full width above and below it, or half of either when
    // both buttons share a side.
    const arrowsScale = ( options.arrowsPosition === 'leftRight' ) ? numberField.height / incrementButton.height :
                        ( options.arrowsPosition === 'topBottom' ) ? numberField.width / incrementButton.width :
                        ( options.arrowsPosition === 'bothRight' ) ? ( ( numberField.height / 2 ) - ( options.ySpacing / 2 ) ) / incrementButton.height :
                        ( ( numberField.width / 2 ) - ( options.xSpacing / 2 ) ) / incrementButton.width;
    incrementButton.setScaleMagnitude( arrowsScale * ( options.arrowsScale ?? 1 ) );
    decrementButton.setScaleMagnitude( arrowsScale * ( options.arrowsScale ?? 1 ) );

    // The field can resize when its formatted strings change, so the buttons follow its bounds.
    const updateLayout = () => {
      if ( options.arrowsPosition === 'leftRight' ) {
        incrementButton.left = numberField.right + options.xSpacing;
        decrementButton.right = numberField.left - options.xSpacing;
        incrementButton.centerY = decrementButton.centerY = numberField.centerY;
      }
      else if ( options.arrowsPosition === 'topBottom' ) {
        incrementButton.centerX = decrementButton.centerX = numberField.centerX;
        incrementButton.bottom = numberField.top - options.ySpacing;
        decrementButton.top = numberField.bottom + options.ySpacing;
      }
      else if ( options.arrowsPosition === 'bothRight' ) {
        incrementButton.left = decrementButton.left = numberField.right + options.xSpacing;
        incrementButton.bottom = numberField.centerY - ( options.ySpacing / 2 );
        decrementButton.top = numberField.centerY + ( options.ySpacing / 2 );
      }
      else {
        incrementButton.left = numberField.centerX + ( options.xSpacing / 2 );
        decrementButton.right = numberField.centerX - ( options.xSpacing / 2 );
        incrementButton.top = decrementButton.top = numberField.bottom + options.ySpacing;
      }
    };
    numberField.boundsProperty.link( updateLayout );

    // Pointer areas, shifted apart where the buttons are adjacent so they do not overlap.
    ArrowButtonNumberField.dilatePointerAreas( incrementButton, decrementButton, options.arrowsPosition,
      options.touchAreaXDilation, options.touchAreaYDilation, 'touchArea' );
    ArrowButtonNumberField.dilatePointerAreas( incrementButton, decrementButton, options.arrowsPosition,
      options.mouseAreaXDilation, options.mouseAreaYDilation, 'mouseArea' );

    options.children = [ numberField, incrementButton, decrementButton ];

    // The accessible name and help text forward to the field, which is the accessible element. The forwarding is
    // installed after construction, so those two options are applied afterwards rather than in the constructor.
    const forwardedKeys = [ 'accessibleName', 'accessibleHelpText' ] as const;
    super( _.omit( options, forwardedKeys ) );

    this.numberField = numberField;

    ParallelDOM.forwardAccessibleName( this, numberField );
    ParallelDOM.forwardHelpText( this, numberField );
    this.mutate( _.pick( options, forwardedKeys ) );

    // The field holds focus, but the whole component is the control, so the focus highlight surrounds the field and
    // both arrow buttons together, and clicking a button leaves the field focused so typing can continue.
    numberField.focusHighlight = new HighlightFromNode( this );
    numberField.focusPreservingNodes = [ incrementButton, decrementButton ];

    // A button is enabled while there is somewhere left to step in its direction. Stepping clamps, so the ends of
    // the range are always reachable even when the range length is not a multiple of the step.
    const updateEnabled = () => {
      const range = rangeProperty.value;
      incrementButton.enabled = this.enabledProperty.value && numberProperty.value < range.max;
      decrementButton.enabled = this.enabledProperty.value && numberProperty.value > range.min;
    };

    const numberPropertyListener = () => updateEnabled();
    numberProperty.link( numberPropertyListener );

    // A range change may leave the value outside the new range, so it is moved back in.
    const rangeListener = ( range: Range ) => {
      numberProperty.value = range.constrainValue( numberProperty.value );
      updateEnabled();
    };
    rangeProperty.link( rangeListener );

    const enabledListener = ( enabled: boolean ) => {
      numberField.enabledProperty.value = enabled;
      updateEnabled();
    };
    this.enabledProperty.link( enabledListener );

    this.disposeArrowButtonNumberField = () => {
      numberProperty.unlink( numberPropertyListener );
      rangeProperty.unlink( rangeListener );
      this.enabledProperty.unlink( enabledListener );
      numberField.boundsProperty.unlink( updateLayout );
      numberField.stepEmitter.removeListener( stepListener );

      numberField.dispose();
      incrementButton.dispose();
      decrementButton.dispose();
    };
  }

  /**
   * Releases the field, the buttons, and their listeners.
   */
  public override dispose(): void {
    this.disposeArrowButtonNumberField();
    super.dispose();
  }

  /**
   * Dilates one kind of pointer area on both arrow buttons. Where the two buttons sit next to each other (stacked on
   * the right, or side by side below), the dilated areas would overlap, so each is shifted away from the other by
   * the dilation amount.
   *
   * @param incrementButton
   * @param decrementButton
   * @param arrowsPosition - where the buttons sit relative to the field
   * @param xDilation - horizontal dilation, in the buttons' local coordinates
   * @param yDilation - vertical dilation, in the buttons' local coordinates
   * @param areaKey - which pointer area to set
   */
  private static dilatePointerAreas( incrementButton: ArrowButton, decrementButton: ArrowButton,
                                     arrowsPosition: ArrowButtonNumberFieldArrowsPosition, xDilation: number, yDilation: number,
                                     areaKey: 'touchArea' | 'mouseArea' ): void {
    if ( xDilation === 0 && yDilation === 0 ) {
      return;
    }

    let incrementArea = incrementButton.localBounds.dilatedXY( xDilation, yDilation );
    let decrementArea = decrementButton.localBounds.dilatedXY( xDilation, yDilation );

    if ( arrowsPosition === 'bothRight' ) {
      incrementArea = incrementArea.shiftedY( -yDilation );
      decrementArea = decrementArea.shiftedY( yDilation );
    }
    else if ( arrowsPosition === 'bothBottom' ) {
      incrementArea = incrementArea.shiftedX( xDilation );
      decrementArea = decrementArea.shiftedX( -xDilation );
    }

    incrementButton[ areaKey ] = incrementArea;
    decrementButton[ areaKey ] = decrementArea;
  }
}

sceneryPhet.register( 'ArrowButtonNumberField', ArrowButtonNumberField );
