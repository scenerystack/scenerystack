// Copyright 2016-2026, University of Colorado Boulder

/**
 * Spinner for numbers: a NumberDisplay with an increment and a decrement arrow button. By default the value can only
 * be stepped, with the arrow buttons or with the arrow keys, and this Node is the accessible element, a range input
 * managed by AccessibleNumberSpinner. With textEditable the value can also be typed: the display is then a NumberField,
 * which is the accessible element (a text input) and the focus stop in place of this Node, whose own accessible
 * content is removed. Focus methods on this Node delegate to the field so callers need not know which mode is in use.
 * The two modes keep their own accessibility stacks on purpose: a range input cannot take typing, and a text input
 * cannot fake a spinbutton for every screen reader, so each mode uses the element that browsers support for it.
 * See https://github.com/phetsims/scenery-phet/issues/982.
 *
 * @author Chris Malley (PixelZoom, Inc.)
 * @author Andrea Lin (PhET Interactive Simulations)
 */

import type Property from '../../axon/js/Property.js';
import type { TReadOnlyProperty } from '../../axon/js/TReadOnlyProperty.js';
import type Range from '../../dot/js/Range.js';
import InstanceRegistry from '../../phet-core/js/documentation/InstanceRegistry.js';
import optionize, { combineOptions } from '../../phet-core/js/optionize.js';
import type StrictOmit from '../../phet-core/js/types/StrictOmit.js';
import type BooleanProperty from '../../axon/js/BooleanProperty.js';
import NumberDisplay, { type NumberDisplayOptions } from '../../scenery-phet/js/NumberDisplay.js';
import NumberField, { type NumberFieldOptions } from '../../scenery-phet/js/NumberField.js';
import KeyboardUtils from '../../scenery/js/accessibility/KeyboardUtils.js';
import ParallelDOM from '../../scenery/js/accessibility/pdom/ParallelDOM.js';
import HighlightFromNode from '../../scenery/js/accessibility/HighlightFromNode.js';
import type SceneryEvent from '../../scenery/js/input/SceneryEvent.js';
import Node, { type NodeOptions } from '../../scenery/js/nodes/Node.js';
import SceneryConstants from '../../scenery/js/SceneryConstants.js';
import TPaint from '../../scenery/js/util/TPaint.js';
import nullSoundPlayer from '../../tambo/js/nullSoundPlayer.js';
import sharedSoundPlayers from '../../tambo/js/sharedSoundPlayers.js';
import type TSoundPlayer from '../../tambo/js/TSoundPlayer.js';
import { LinkedElementOptions } from '../../tandem/js/PhetioObject.js';
import Tandem from '../../tandem/js/Tandem.js';
import AccessibleNumberSpinner, { type AccessibleNumberSpinnerOptions } from './accessibility/AccessibleNumberSpinner.js';
import ArrowButton, { type ArrowButtonOptions } from './buttons/ArrowButton.js';

type NumberSpinnerArrowsPosition =
  'leftRight' | // arrow buttons on left and right of value
  'topBottom' | // arrow buttons on top and bottom of value
  'bothRight' | // both arrow buttons to the right of the value
  'bothBottom'; // both arrow buttons below the value

type SelfOptions = {

  // where to place the arrow buttons
  arrowsPosition?: NumberSpinnerArrowsPosition;

  // By default, arrows are scaled to fit dimensions of value background. This is an additional scale factor.
  arrowsScale?: number | null;

  arrowsSoundPlayer?: TSoundPlayer;

  // Function called when the increment button is pressed. Defaults to adding options.deltaValue.
  incrementFunction?: ( ( value: number ) => number );

  // Function called when the decrement button is pressed. Defaults to subtracting options.deltaValue.
  decrementFunction?: ( ( value: number ) => number );

  // may be ignored if incrementFunction and decrementFunction are provided
  deltaValue?: number;

  xSpacing?: number;
  ySpacing?: number;

  // Whether the value can be typed as well as stepped. When true the display is a NumberField and is the accessible
  // element, so keyboard users type, press Enter to commit, and step with the arrow keys, all in one focus stop. The
  // AccessibleNumberSpinner options of this Node then have no effect, and incrementFunction and decrementFunction may
  // not be provided, since every step goes through the field so that keys and buttons round and clamp identically.
  textEditable?: boolean;

  // NumberDisplay options, applied to the display in both modes. Formatting options that the field does not support
  // (numberFormatter, unlimited decimal places) are only allowed when not textEditable.
  // TODO: Rename to numberFieldOptions once NumberField is the display in both modes, see https://github.com/phetsims/scenery-phet/issues/982
  numberDisplayOptions?: NumberDisplayOptions;

  // Entry options for the field when textEditable, layered over numberDisplayOptions: out-of-range behavior, error
  // colors, keypad overlay, finer and coarser keyboard steps. Accessible content is set on this Node as usual and
  // forwarded to the field, and the step size is deltaValue.
  numberFieldOptions?: StrictOmit<NumberFieldOptions, 'accessibleName' | 'accessibleHelpText' | 'createAccessibleObjectResponse' | 'keyboardStep' | 'tandem'>;

  // ArrowButton options
  arrowButtonOptions?: ArrowButtonOptions;

  // arrow button pointer areas
  touchAreaXDilation?: number;
  touchAreaYDilation?: number;
  mouseAreaXDilation?: number;
  mouseAreaYDilation?: number;

  // options for the addLinkedElement call
  linkedElementOptions?: LinkedElementOptions;
};
type ParentOptions = AccessibleNumberSpinnerOptions & NodeOptions;
export type NumberSpinnerOptions = SelfOptions &
  StrictOmit<ParentOptions, 'children' | 'valueProperty' | 'enabledRangeProperty' | 'onInput' | 'accessibleContentEnabled'>;

export default class NumberSpinner extends AccessibleNumberSpinner( Node, 0 ) {

  private readonly numberDisplay: NumberDisplay;

  // The display as an editable field when textEditable, otherwise null. When present it is the focus stop, and this
  // Node's focus methods delegate to it.
  private readonly numberField: NumberField | null;

  private readonly disposeNumberSpinner: () => void;

  /**
   * @param numberProperty - value, must be an integer
   * @param rangeProperty - dynamic range of values, min and max must be integers
   * @param [providedOptions]
   */
  public constructor( numberProperty: Property<number>, rangeProperty: TReadOnlyProperty<Range>, providedOptions?: NumberSpinnerOptions ) {

    assert && assert( rangeProperty.value.contains( numberProperty.get() ),
      `value ${numberProperty.get()} is out of range ${rangeProperty.value.toString()}` );

    const options = optionize<NumberSpinnerOptions,
      StrictOmit<SelfOptions, 'incrementFunction' | 'decrementFunction'>,
      ParentOptions>()( {

      // SelfOptions
      arrowsSoundPlayer: sharedSoundPlayers.get( 'pushButton' ),

      arrowsPosition: 'bothRight',
      arrowsScale: null,
      deltaValue: 1,
      xSpacing: 5,
      ySpacing: 3,
      textEditable: false,
      numberDisplayOptions: {
        cornerRadius: 5,
        backgroundStroke: 'black'
      },
      numberFieldOptions: {},
      arrowButtonOptions: {
        baseColor: 'white',
        stroke: 'black',
        lineWidth: 1,

        // Alt input is managed by AccessibleNumberSpinner, the arrow buttons are fully removed
        // for accessibility.
        accessibleVisible: false,

        // Override the default sound player for the buttons since sound production is handled in this class.
        soundPlayer: nullSoundPlayer,

        // as requested in https://github.com/phetsims/sun/issues/575
        enabledPropertyOptions: {
          phetioReadOnly: true,
          phetioFeatured: false
        }
      },
      touchAreaXDilation: 0,
      touchAreaYDilation: 0,
      mouseAreaXDilation: 0,
      mouseAreaYDilation: 0,

      // AccessibleNumberSpinnerOptions
      valueProperty: numberProperty,
      enabledRangeProperty: rangeProperty,
      disabledOpacity: SceneryConstants.DISABLED_OPACITY,

      // The focus highlight surrounds the entire component, but the spinner display is not interactive with
      // mouse and touch events so this highlight is hidden. Instead, default highlights surround the arrow buttons.
      interactiveHighlight: 'invisible',

      // PhET-iO
      tandem: Tandem.REQUIRED,
      tandemNameSuffix: 'Spinner',
      phetioFeatured: true,
      phetioEnabledPropertyInstrumented: true, // opt into default PhET-iO instrumented enabledProperty

      linkedElementOptions: {}
    }, providedOptions );

    const textEditable = options.textEditable;
    assert && assert( !textEditable || ( !options.incrementFunction && !options.decrementFunction ),
      'incrementFunction and decrementFunction are not supported with textEditable, every step goes through the field' );
    assert && assert( textEditable || _.isEmpty( options.numberFieldOptions ), 'numberFieldOptions apply only with textEditable' );

    // Defaults for incrementFunction and decrementFunction
    const incrementFunction = options.incrementFunction || ( ( value: number ) => value + options.deltaValue );
    const decrementFunction = options.decrementFunction || ( ( value: number ) => value - options.deltaValue );

    // An editable spinner's accessible element is its field, so this Node provides no accessible content of its own:
    // no range input and no key handling. The AccessibleNumberSpinner API stays callable but inert.
    if ( textEditable ) {
      options.accessibleContentEnabled = false;
    }

    const displayTandem = options.tandem.createTandem( 'numberDisplay' );
    const numberField = textEditable ? new NumberField( numberProperty, rangeProperty, combineOptions<NumberFieldOptions>( {
      keyboardStep: options.deltaValue,
      createAccessibleObjectResponse: NumberSpinner.toAccessibleObjectResponse( options.createAriaValueText ),
      tandem: displayTandem
    }, options.numberDisplayOptions as NumberFieldOptions, options.numberFieldOptions ) ) : null;
    const numberDisplay = numberField || new NumberDisplay( numberProperty, rangeProperty.value,
      combineOptions<NumberDisplayOptions>( {
        tandem: displayTandem
      }, options.numberDisplayOptions ) );

    // An editable spinner steps through its field so that buttons and arrow keys share one rounding and clamping
    // path, and one sound per changed value comes from the field's step emitter.
    const stepListener = () => options.arrowsSoundPlayer.play();
    numberField && numberField.stepEmitter.addListener( stepListener );
    const increment = numberField ? () => numberField.stepValue( options.deltaValue ) : () => {
      numberProperty.set( incrementFunction( numberProperty.get() ) );
      options.arrowsSoundPlayer.play();
    };
    const decrement = numberField ? () => numberField.stepValue( -options.deltaValue ) : () => {
      numberProperty.set( decrementFunction( numberProperty.get() ) );
      options.arrowsSoundPlayer.play();
    };

    // increment button
    const incrementButton = new ArrowButton(
      ( options.arrowsPosition === 'topBottom' || options.arrowsPosition === 'bothRight' ) ? 'up' : 'right',
      increment,
      combineOptions<ArrowButtonOptions>( {
        tandem: options.tandem.createTandem( 'incrementButton' )
      }, options.arrowButtonOptions )
    );

    // decrement button
    const decrementButton = new ArrowButton(
      ( options.arrowsPosition === 'topBottom' || options.arrowsPosition === 'bothRight' ) ? 'down' : 'left',
      decrement,
      combineOptions<ArrowButtonOptions>( {
        tandem: options.tandem.createTandem( 'decrementButton' )
      }, options.arrowButtonOptions )
    );

    // arrow button scaling
    let arrowsScale;
    if ( !arrowsScale ) {
      if ( options.arrowsPosition === 'leftRight' ) {
        arrowsScale = numberDisplay.height / incrementButton.height;
      }
      else if ( options.arrowsPosition === 'topBottom' ) {
        arrowsScale = numberDisplay.width / incrementButton.width;
      }
      else if ( options.arrowsPosition === 'bothRight' ) {
        arrowsScale = ( ( numberDisplay.height / 2 ) - ( options.ySpacing / 2 ) ) / incrementButton.height;
      }
      else { // 'bothBottom'
        arrowsScale = ( ( numberDisplay.width / 2 ) - ( options.xSpacing / 2 ) ) / incrementButton.width;
      }
    }
    if ( options.arrowsScale ) {
      arrowsScale = arrowsScale * options.arrowsScale;
    }
    incrementButton.setScaleMagnitude( arrowsScale );
    decrementButton.setScaleMagnitude( arrowsScale );

    // Because range may change via rangeProperty, the size of numberDisplay may change, in which case layout will need
    // to be revised. See https://github.com/phetsims/sun/issues/709
    const updateLayout = () => {
      if ( options.arrowsPosition === 'leftRight' ) {
        incrementButton.left = numberDisplay.right + options.xSpacing;
        decrementButton.right = numberDisplay.left - options.xSpacing;
        incrementButton.centerY = decrementButton.centerY = numberDisplay.centerY;
      }
      else if ( options.arrowsPosition === 'topBottom' ) {
        incrementButton.centerX = decrementButton.centerX = numberDisplay.centerX;
        incrementButton.bottom = numberDisplay.top - options.ySpacing;
        decrementButton.top = numberDisplay.bottom + options.ySpacing;
      }
      else if ( options.arrowsPosition === 'bothRight' ) {
        incrementButton.left = decrementButton.left = numberDisplay.right + options.xSpacing;
        incrementButton.bottom = numberDisplay.centerY - ( options.ySpacing / 2 );
        decrementButton.top = numberDisplay.centerY + ( options.ySpacing / 2 );
      }
      else { // 'bothBottom'
        incrementButton.left = numberDisplay.centerX + ( options.xSpacing / 2 );
        decrementButton.right = numberDisplay.centerX - ( options.xSpacing / 2 );
        incrementButton.top = decrementButton.top = numberDisplay.bottom + options.ySpacing;
      }
    };
    numberDisplay.boundsProperty.link( () => updateLayout() );

    // touch areas
    if ( options.touchAreaXDilation || options.touchAreaYDilation ) {

      incrementButton.touchArea = incrementButton.localBounds.dilatedXY( options.touchAreaXDilation, options.touchAreaYDilation );
      decrementButton.touchArea = decrementButton.localBounds.dilatedXY( options.touchAreaXDilation, options.touchAreaYDilation );

      // shift touch areas for these options, to prevent overlap
      if ( options.arrowsPosition === 'bothRight' ) {
        incrementButton.touchArea = incrementButton.touchArea.shiftedY( -options.touchAreaYDilation );
        decrementButton.touchArea = decrementButton.touchArea.shiftedY( options.touchAreaYDilation );
      }
      else if ( options.arrowsPosition === 'bothBottom' ) {
        incrementButton.touchArea = incrementButton.touchArea.shiftedX( options.touchAreaXDilation );
        decrementButton.touchArea = decrementButton.touchArea.shiftedX( -options.touchAreaXDilation );
      }
    }

    // mouse areas
    if ( options.mouseAreaXDilation || options.mouseAreaYDilation ) {

      incrementButton.mouseArea = incrementButton.localBounds.dilatedXY( options.mouseAreaXDilation, options.mouseAreaYDilation );
      decrementButton.mouseArea = decrementButton.localBounds.dilatedXY( options.mouseAreaXDilation, options.mouseAreaYDilation );

      // shift touch areas for these options, to prevent overlap
      if ( options.arrowsPosition === 'bothRight' ) {
        incrementButton.mouseArea = incrementButton.mouseArea.shiftedY( -options.mouseAreaYDilation );
        decrementButton.mouseArea = decrementButton.mouseArea.shiftedY( options.mouseAreaYDilation );
      }
      else if ( options.arrowsPosition === 'bothBottom' ) {
        incrementButton.mouseArea = incrementButton.mouseArea.shiftedX( options.mouseAreaXDilation );
        decrementButton.mouseArea = decrementButton.mouseArea.shiftedX( -options.mouseAreaXDilation );
      }
    }

    options.children = [ numberDisplay, incrementButton, decrementButton ];

    // pdom - NumberSpinner uses AccessibleValueHandler for accessibility, but it was decided that keyboardStep
    // and shiftKeyboardStep should have the same behavior as the NumberSpinner ArrowButtons AND the ArrowButtons
    // should look depressed when interacting with those keys. To accomplish this we actually press the ArrowButtons
    // in response to input with those keys. keyboardStep and shiftKeyboardStep are set to zero so the value isn't
    // modified again by AccessibleValueHandler. See https://github.com/phetsims/scenery/issues/1340.
    // Sounds are played when the button is pressed. But for 'home' and 'end' keys, the button is not pressed, so the
    // sound is played manually.
    options.onInput = ( ( ( event: SceneryEvent, oldValue: number ) => {
      if ( event.isFromPDOM() ) {
        const domEvent = event.domEvent;

        // The sound should not play if the value is already at the home or end value.
        const currentValue = numberProperty.value;
        if ( KeyboardUtils.isKeyEvent( domEvent, KeyboardUtils.KEY_HOME ) && oldValue !== currentValue ) {
          options.arrowsSoundPlayer.play();
        }
        else if ( KeyboardUtils.isKeyEvent( domEvent, KeyboardUtils.KEY_END ) && oldValue !== currentValue ) {
          options.arrowsSoundPlayer.play();
        }
      }
    } ) );

    // Call super without the options that require valid bounds. Call mutate later with those options. An editable
    // spinner's accessible name, help text, and voicing responses belong to the field, so they are applied after the
    // forwarding below is installed.
    const forwardedKeys = [ 'accessibleName', 'accessibleHelpText', 'voicingNameResponse', 'voicingObjectResponse', 'voicingContextResponse', 'voicingHintResponse' ] as const;
    const deferredKeys = [ ...Node.REQUIRES_BOUNDS_OPTION_KEYS, ...( textEditable ? forwardedKeys : [] ) ];
    const deferredOptions = _.pick( options, deferredKeys );
    super( _.omit( options, deferredKeys ) );

    this.numberField = numberField;

    if ( numberField ) {
      ParallelDOM.forwardAccessibleName( this, numberField );
      ParallelDOM.forwardHelpText( this, numberField );
      numberField.mutate( _.pick( options, [ 'voicingNameResponse', 'voicingObjectResponse', 'voicingContextResponse', 'voicingHintResponse' ] ) );

      // The field holds focus, but the whole spinner is the control, so the focus highlight surrounds the field and
      // both buttons, and a click on a button leaves the field focused so typing can continue.
      numberField.focusHighlight = new HighlightFromNode( this );
      numberField.focusPreservingNodes = [ ...numberField.focusPreservingNodes, incrementButton, decrementButton ];
    }

    // NumberSpinner responds to keyboard interaction through synthetic button clicks.
    this.keyboardStep = 0;
    this.shiftKeyboardStep = 0;
    this.pageKeyboardStep = 0;

    // enable/disable arrow buttons. An editable spinner steps by clamping, so its ends are always reachable and a
    // button stays enabled until the value is at that end. Otherwise a button is enabled while a full step fits.
    const updateEnabled = () => {
      if ( numberField ) {
        incrementButton.enabled = this.enabledProperty.value && numberProperty.value < rangeProperty.value.max;
        decrementButton.enabled = this.enabledProperty.value && numberProperty.value > rangeProperty.value.min;
      }
      else {
        incrementButton.enabled = ( incrementFunction( numberProperty.value ) <= rangeProperty.value.max );
        decrementButton.enabled = ( decrementFunction( numberProperty.value ) >= rangeProperty.value.min );
      }
    };

    // synchronize with number value
    const numberPropertyObserver = ( value: number ) => {
      assert && assert( rangeProperty.value.contains( value ), `value out of range: ${value}` );
      updateEnabled();
    };
    numberProperty.link( numberPropertyObserver ); // must be unlinked in dispose

    // Dynamic range changes, see https://github.com/phetsims/scenery-phet/issues/305
    const rangeObserver = ( range: Range ) => {

      // If our value is outside our new range, adjust it to be within the range.
      numberProperty.value = range.constrainValue( numberProperty.value );

      // Range changes may change whether the buttons are enabled
      updateEnabled();
    };
    rangeProperty.link( rangeObserver );

    // pdom - click arrow buttons on press of arrow keys so that the Property value changes by deltaValue
    // and the buttons look depressed. An editable spinner's field handles its own arrow keys instead.
    const increasedListener = ( isDown: boolean ) => ( isDown && incrementButton.pdomClick() );
    const decreasedListener = ( isDown: boolean ) => ( isDown && decrementButton.pdomClick() );
    if ( !numberField ) {
      this.pdomIncrementDownEmitter.addListener( increasedListener );
      this.pdomDecrementDownEmitter.addListener( decreasedListener );
    }

    // The field follows this Node's enabled state, and the buttons re-evaluate since they also depend on it.
    const enabledListener = ( enabled: boolean ) => {
      numberField && ( numberField.enabledProperty.value = enabled );
      updateEnabled();
    };
    this.enabledProperty.link( enabledListener );

    this.disposeNumberSpinner = () => {

      // dispose of subcomponents
      numberField && numberField.stepEmitter.removeListener( stepListener );
      numberDisplay.dispose();
      incrementButton.dispose();
      decrementButton.dispose();

      // dispose a11y features
      if ( !numberField ) {
        this.pdomIncrementDownEmitter.removeListener( increasedListener );
        this.pdomDecrementDownEmitter.removeListener( decreasedListener );
      }

      this.enabledProperty.unlink( enabledListener );
      numberProperty.unlink( numberPropertyObserver );
      rangeProperty.unlink( rangeObserver );
    };

    this.mutate( deferredOptions );

    this.numberDisplay = numberDisplay;

    // Create a link to associated Property, so it's easier to find in Studio. Must be after instrumentation
    this.addLinkedElement( numberProperty, combineOptions<LinkedElementOptions>( {
      tandemName: 'property'
    }, options.linkedElementOptions ) );

    // support for binder documentation, stripped out in builds and only runs when ?binder is specified
    assert && window.phet?.chipper?.queryParameters?.binder && InstanceRegistry.registerDataURL( 'sun', 'NumberSpinner', this );
  }

  /**
   * Sets the number text fill.
   */
  public setNumberFill( fill: TPaint ): void {
    this.numberDisplay.setNumberFill( fill );
  }

  /**
   * Focuses the spinner: its field when textEditable, otherwise this Node.
   */
  public override focus(): void {
    this.numberField ? this.numberField.focus() : super.focus();
  }

  /**
   * Blurs the spinner: its field when textEditable, otherwise this Node.
   */
  public override blur(): void {
    this.numberField ? this.numberField.blur() : super.blur();
  }

  /**
   * Whether the spinner is focused: its field when textEditable, otherwise this Node. The field is undefined while
   * the superclass constructor runs, so the check tolerates that.
   */
  public override get focusedProperty(): BooleanProperty {
    return this.numberField ? this.numberField.focusedProperty : super.focusedProperty;
  }

  /**
   * Whether the spinner can be focused, see the setter.
   */
  public override get focusable(): boolean {
    return this.numberField ? this.numberField.focusable : super.focusable;
  }

  /**
   * Sets whether the spinner can be focused: its field when textEditable, otherwise this Node.
   */
  public override set focusable( focusable: boolean | null ) {
    if ( this.numberField ) {
      this.numberField.focusable = focusable;
    }
    else {
      super.focusable = focusable;
    }
  }

  /**
   * Adapts an AccessibleNumberSpinner value text function to the field's object response, so an editable spinner's
   * createAriaValueText keeps working. The field speaks on commits rather than on every change, so there is no
   * value-on-start to report and the value stands in for it.
   *
   * @param createAriaValueText - the spinner option, or undefined for the display's own value text
   */
  private static toAccessibleObjectResponse( createAriaValueText: NumberSpinnerOptions[ 'createAriaValueText' ] ): ( ( value: number ) => string ) | null {
    if ( !createAriaValueText ) {
      return null;
    }
    return value => {
      const text = createAriaValueText( value, value, null );
      return text === null ? `${value}` :
             typeof text === 'string' ? text :
             text.value;
    };
  }

  public override dispose(): void {
    this.disposeNumberSpinner();
    super.dispose();
  }
}
