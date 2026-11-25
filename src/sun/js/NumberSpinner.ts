// Copyright 2016-2026, University of Colorado Boulder

/**
 * Spinner for numbers.
 *
 * @author Chris Malley (PixelZoom, Inc.)
 * @author Andrea Lin (PhET Interactive Simulations)
 */

import type BooleanProperty from '../../axon/js/BooleanProperty.js';
import type Property from '../../axon/js/Property.js';
import type { TReadOnlyProperty } from '../../axon/js/TReadOnlyProperty.js';
import type Range from '../../dot/js/Range.js';
import InstanceRegistry from '../../phet-core/js/documentation/InstanceRegistry.js';
import optionize, { combineOptions } from '../../phet-core/js/optionize.js';
import type StrictOmit from '../../phet-core/js/types/StrictOmit.js';
import NumberDisplay, { type NumberDisplayOptions } from '../../scenery-phet/js/NumberDisplay.js';
import NumberField, { NUMBER_FIELD_ENTRY_OPTION_KEYS, type NumberFieldEntryOptions, type NumberFieldOptions } from '../../scenery-phet/js/NumberField.js';
import type { TAlertable } from '../../utterance-queue/js/Utterance.js';
import HighlightFromNode from '../../scenery/js/accessibility/HighlightFromNode.js';
import KeyboardUtils from '../../scenery/js/accessibility/KeyboardUtils.js';
import ParallelDOM from '../../scenery/js/accessibility/pdom/ParallelDOM.js';
import { VOICING_OPTION_KEYS } from '../../scenery/js/accessibility/voicing/Voicing.js';
import type SceneryEvent from '../../scenery/js/input/SceneryEvent.js';
import Node, { type NodeOptions } from '../../scenery/js/nodes/Node.js';
import SceneryConstants from '../../scenery/js/SceneryConstants.js';
import TPaint from '../../scenery/js/util/TPaint.js';
import nullSoundPlayer from '../../tambo/js/nullSoundPlayer.js';
import sharedSoundPlayers from '../../tambo/js/sharedSoundPlayers.js';
import type TSoundPlayer from '../../tambo/js/TSoundPlayer.js';
import { LinkedElementOptions } from '../../tandem/js/PhetioObject.js';
import Tandem from '../../tandem/js/Tandem.js';
import AccessibleNumberSpinner, { ACCESSIBLE_NUMBER_SPINNER_OPTIONS, type AccessibleNumberSpinnerOptions } from './accessibility/AccessibleNumberSpinner.js';
import { ACCESSIBLE_VALUE_HANDLER_OPTIONS } from './accessibility/AccessibleValueHandler.js';
import ArrowButton, { type ArrowButtonOptions } from './buttons/ArrowButton.js';

type NumberSpinnerArrowsPosition =
  'leftRight' | // arrow buttons on left and right of value
  'topBottom' | // arrow buttons on top and bottom of value
  'bothRight' | // both arrow buttons to the right of the value
  'bothBottom'; // both arrow buttons below the value

// The NumberDisplay options plus the NumberField options, without those that the spinner decides for itself. The step
// size is deltaValue. The field cannot be empty because the arrows need a value to step from. And the spoken value is
// the spinner's accessibleObjectResponse.
type SpinnerDisplayOptions = NumberDisplayOptions &
  Partial<StrictOmit<NumberFieldEntryOptions, 'keyboardStep' | 'allowEmpty' | 'accessibleObjectResponse'>>;

type SelfOptions = {

  // where to place the arrow buttons
  arrowsPosition?: NumberSpinnerArrowsPosition;

  // By default, arrows are scaled to fit dimensions of value background. This is an additional scale factor.
  arrowsScale?: number | null;

  // Played for each step. Not supported with useNumberField, since the field plays its own step sounds. Customize those
  // with the field's sound options in numberDisplayOptions.
  arrowsSoundPlayer?: TSoundPlayer;

  // Function called when the increment button is pressed. Defaults to adding options.deltaValue.
  incrementFunction?: ( ( value: number ) => number );

  // Function called when the decrement button is pressed. Defaults to subtracting options.deltaValue.
  decrementFunction?: ( ( value: number ) => number );

  // may be ignored if incrementFunction and decrementFunction are provided
  deltaValue?: number;

  xSpacing?: number;
  ySpacing?: number;

  // Whether the value can be typed as well as stepped. When true the display is a NumberField. Not supported with
  // leftRight arrows, which suggest that Left and Right arrow keys change the value when they move the caret.
  useNumberField?: boolean;

  // Options for the display in either mode. NumberDisplay options apply to both. NumberField's entry options apply
  // only when useNumberField, and a numberFormatter only when not, both asserted. Accessible name, help text and the
  // object response are set on this Node and forwarded to the display.
  numberDisplayOptions?: SpinnerDisplayOptions;

  // The value spoken when a typed entry commits, forwarded to the field when useNumberField, see NumberField. The
  // stepped display speaks through createAriaValueText instead, so this is not supported without useNumberField.
  accessibleObjectResponse?: TAlertable;

  // ArrowButton options
  arrowButtonOptions?: ArrowButtonOptions;

  // arrow button pointer areas. When useNumberField, a button's area is trimmed back to the button's edge on the side
  // facing the display, since the display takes presses of its own, so the dilation only grows the area outward and
  // between the buttons there.
  touchAreaXDilation?: number;
  touchAreaYDilation?: number;
  mouseAreaXDilation?: number;
  mouseAreaYDilation?: number;

  // options for the addLinkedElement call
  linkedElementOptions?: LinkedElementOptions;
};

// The accessible options are accepted here and passed on to the display, which is the accessible element.
type ParentOptions = AccessibleNumberSpinnerOptions & NodeOptions;
export type NumberSpinnerOptions = SelfOptions &
  StrictOmit<ParentOptions, 'children' | 'valueProperty' | 'enabledRangeProperty' | 'onInput'>;

// The display when the value can only be stepped, a NumberDisplay that is also the spinner's range input. The value
// handler owns the tag name, so that key is left out to keep the intersection assignable from NumberDisplayOptions.
type AccessibleNumberDisplayOptions = StrictOmit<AccessibleNumberSpinnerOptions, 'tagName'> & NumberDisplayOptions;

// A NumberDisplay with the spinner's accessibility mixed in. The display is what mixes in AccessibleNumberSpinner,
// not the spinner itself. That way the spinner can use this accessible NumberDisplay or a NumberField, which brings
// its own accessibility. It is unfortunate that the spinner has to forward accessibility options and setters down to
// the display, but it allows typing in any NumberSpinner with a single option, useNumberField: true.
class AccessibleNumberDisplay extends AccessibleNumberSpinner( NumberDisplay, 2 ) {}

// Clients set accessibility options on the spinner, but its display is the accessible element, so they are forwarded
// there. These are handed to the display when it is built and kept off this Node.
const DISPLAY_ACCESSIBLE_OPTION_KEYS = [
  ...ACCESSIBLE_VALUE_HANDLER_OPTIONS,
  ...ACCESSIBLE_NUMBER_SPINNER_OPTIONS,
  ...VOICING_OPTION_KEYS,
  'accessibleRoleDescription'
];
const FORWARDED_OPTION_KEYS = [ 'accessibleName', 'accessibleHelpText' ] as const;

// The subset an editable display takes, plus the spoken value for a commit. The value handler options have no meaning
// for a text input.
const FIELD_ACCESSIBLE_OPTION_KEYS = [ ...VOICING_OPTION_KEYS, 'accessibleRoleDescription', 'accessibleObjectResponse' ];

export default class NumberSpinner extends Node {

  // The display, which is also the accessible element and the focus stop. Accessibility settings beyond the ones this
  // Node forwards are made here, as with NumberControl's slider.
  public readonly numberDisplay: NumberDisplay;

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
      StrictOmit<SelfOptions, 'incrementFunction' | 'decrementFunction' | 'accessibleObjectResponse'>,
      ParentOptions>()( {

      // SelfOptions
      arrowsSoundPlayer: sharedSoundPlayers.get( 'pushButton' ),

      arrowsPosition: 'bothRight',
      arrowsScale: null,
      deltaValue: 1,
      xSpacing: 5,
      ySpacing: 3,
      useNumberField: false,
      numberDisplayOptions: {
        cornerRadius: 5,
        backgroundStroke: 'black'
      },
      arrowButtonOptions: {
        baseColor: 'white',
        stroke: 'black',
        lineWidth: 1,

        // Alt input goes through the display, the arrow buttons are fully removed for accessibility.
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

      // AccessibleNumberSpinnerOptions, applied to the display
      valueProperty: numberProperty,
      enabledRangeProperty: rangeProperty,
      disabledOpacity: SceneryConstants.DISABLED_OPACITY,

      // PhET-iO
      tandem: Tandem.REQUIRED,
      tandemNameSuffix: 'Spinner',
      phetioFeatured: true,
      phetioEnabledPropertyInstrumented: true, // opt into default PhET-iO instrumented enabledProperty

      linkedElementOptions: {}
    }, providedOptions );

    const useNumberField = options.useNumberField;
    assert && assert( !useNumberField || ( !options.incrementFunction && !options.decrementFunction ),
      'incrementFunction and decrementFunction are not supported with useNumberField, every step goes through the field' );
    assert && assert( useNumberField || _.isEmpty( _.pick( options.numberDisplayOptions, NUMBER_FIELD_ENTRY_OPTION_KEYS ) ),
      'NumberField entry options apply only with useNumberField' );
    assert && assert( !useNumberField || !options.numberDisplayOptions.numberFormatter, 'numberFormatter is not supported with useNumberField, use valuePattern' );
    assert && assert( !useNumberField || typeof options.numberDisplayOptions.decimalPlaces === 'number', 'useNumberField requires numberDisplayOptions.decimalPlaces' );
    assert && assert( !useNumberField || options.arrowsPosition !== 'leftRight', 'useNumberField is not supported with leftRight arrows' );

    // The option has a default, so only the options that were provided show whether a client set it.
    assert && assert( !useNumberField || providedOptions?.arrowsSoundPlayer === undefined,
      'arrowsSoundPlayer is not supported with useNumberField, use the sound options in numberDisplayOptions' );

    // TODO: The two modes speak their value through different options. Can be simplified when there is only one
    //  option for it, see https://github.com/phetsims/sun/issues/929
    assert && assert( !useNumberField || !options.createAriaValueText,
      'createAriaValueText is not supported with useNumberField, use accessibleObjectResponse' );
    assert && assert( useNumberField || options.accessibleObjectResponse === undefined,
      'accessibleObjectResponse is only supported with useNumberField, use createAriaValueText' );

    // Defaults for incrementFunction and decrementFunction
    const incrementFunction = options.incrementFunction || ( ( value: number ) => value + options.deltaValue );
    const decrementFunction = options.decrementFunction || ( ( value: number ) => value - options.deltaValue );

    // pdom - keyboardStep and shiftKeyboardStep should have the same behavior as the ArrowButtons AND the ArrowButtons
    // should look depressed when interacting with those keys. To accomplish this we actually press the ArrowButtons in
    // response to input with those keys, and the display's keyboard steps are set to zero below so the value isn't
    // modified again by the value handler. See https://github.com/phetsims/scenery/issues/1340.
    // Sounds are played when the button is pressed. But for 'home' and 'end' keys, the button is not pressed, so the
    // sound is played manually.
    const onInput = ( event: SceneryEvent, oldValue: number ) => {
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
    };

    // The display is the accessible element in both modes, so the accessible options given to this Node are its. The
    // pick narrows to those keys, which the type of a key list cannot express, so it is asserted by the cast.
    const displayAccessibleOptions = _.pick( options, DISPLAY_ACCESSIBLE_OPTION_KEYS ) as Partial<AccessibleNumberDisplayOptions>;
    const displayTandem = options.tandem.createTandem( 'numberDisplay' );

    const fieldAccessibleOptions = _.pick( options, FIELD_ACCESSIBLE_OPTION_KEYS ) as Partial<NumberFieldOptions>;

    // The display options are asserted above to hold no formatter and a decimal place count, which the cast cannot
    // express.
    const numberFieldOptions = combineOptions<NumberFieldOptions>( {
      keyboardStep: options.deltaValue,
      tandem: displayTandem,

      // The arrow buttons make the spinner operable with touch, so a keypad is optional.
      keypadOverlay: null,

      // The spinner's own enabledProperty drives the field, so the field does not offer a second one.
      phetioEnabledPropertyInstrumented: false
    }, fieldAccessibleOptions, options.numberDisplayOptions as NumberFieldOptions );

    const accessibleNumberDisplayOptions = combineOptions<AccessibleNumberDisplayOptions>( {
      valueProperty: numberProperty,
      enabledRangeProperty: rangeProperty,
      onInput: onInput,

      // The display is not interactive with mouse and touch, so its highlight is hidden. Instead, default highlights
      // surround the arrow buttons.
      interactiveHighlight: 'invisible',
      tandem: displayTandem
    }, displayAccessibleOptions, options.numberDisplayOptions );

    const numberDisplay: NumberDisplay = useNumberField ?
                                         new NumberField( numberProperty, rangeProperty, numberFieldOptions ) :
                                         new AccessibleNumberDisplay( numberProperty, rangeProperty.value, accessibleNumberDisplayOptions );

    // The same display, typed by mode, for the code below that applies to only one of them.
    const numberField = numberDisplay instanceof NumberField ? numberDisplay : null;
    const accessibleNumberDisplay = numberDisplay instanceof AccessibleNumberDisplay ? numberDisplay : null;

    // An editable spinner steps through its field so that buttons and arrow keys share the same rounding and clamping
    // behavior, and the field plays one sound per changed value.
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

    // Pointer areas. The dilated areas of the two buttons are shifted apart where they sit next to each other, so they
    // do not overlap. An editable display takes presses itself, so its buttons' areas are trimmed back to the button's
    // own edge on the display's side, stopping at the gap rather than reaching over the display, while their outer
    // extent is unchanged. A stepped-only display ignores presses, so its buttons keep their full areas. All in each
    // button's local frame, like the dilations.
    const dilatePointerAreas = ( areaName: 'touchArea' | 'mouseArea', xDilation: number, yDilation: number ) => {
      if ( !xDilation && !yDilation ) {
        return;
      }
      const incrementBounds = incrementButton.localBounds;
      const decrementBounds = decrementButton.localBounds;
      let incrementArea = incrementBounds.dilatedXY( xDilation, yDilation );
      let decrementArea = decrementBounds.dilatedXY( xDilation, yDilation );

      if ( options.arrowsPosition === 'bothRight' ) {
        incrementArea = incrementArea.shiftedY( -yDilation );
        decrementArea = decrementArea.shiftedY( yDilation );
        if ( useNumberField ) {
          incrementArea = incrementArea.withMinX( incrementBounds.minX );
          decrementArea = decrementArea.withMinX( decrementBounds.minX );
        }
      }
      else if ( options.arrowsPosition === 'bothBottom' ) {
        incrementArea = incrementArea.shiftedX( xDilation );
        decrementArea = decrementArea.shiftedX( -xDilation );
        if ( useNumberField ) {
          incrementArea = incrementArea.withMinY( incrementBounds.minY );
          decrementArea = decrementArea.withMinY( decrementBounds.minY );
        }
      }
      else if ( useNumberField && options.arrowsPosition === 'topBottom' ) {
        incrementArea = incrementArea.withMaxY( incrementBounds.maxY );
        decrementArea = decrementArea.withMinY( decrementBounds.minY );
      }

      incrementButton[ areaName ] = incrementArea;
      decrementButton[ areaName ] = decrementArea;
    };
    dilatePointerAreas( 'touchArea', options.touchAreaXDilation, options.touchAreaYDilation );
    dilatePointerAreas( 'mouseArea', options.mouseAreaXDilation, options.mouseAreaYDilation );

    options.children = [ numberDisplay, incrementButton, decrementButton ];

    // This Node takes only its own options. The display's accessible options were passed on above, and the forwarded
    // ones are applied after the forwarding is installed. Options that require valid bounds also wait.
    const deferredKeys = [ ...Node.REQUIRES_BOUNDS_OPTION_KEYS, ...FORWARDED_OPTION_KEYS ];
    const deferredOptions = _.pick( options, deferredKeys );
    super( _.omit( options, [ ...deferredKeys, ...DISPLAY_ACCESSIBLE_OPTION_KEYS, 'valueProperty', 'enabledRangeProperty', 'onInput' ] ) );

    this.numberDisplay = numberDisplay;

    // Accessible name and help text set on this Node, now or later, reach the display.
    ParallelDOM.forwardAccessibleName( this, numberDisplay );
    ParallelDOM.forwardHelpText( this, numberDisplay );

    // The display holds focus, but the whole spinner is the control, so the focus highlight surrounds the display and
    // both buttons. A pointer press on a button is a press outside the focused display and clears focus, as a press on
    // any other Node would.
    const focusHighlight = new HighlightFromNode( this );
    numberDisplay.focusHighlight = focusHighlight;

    // An editable display takes presses too, so hovering it or either button highlights the whole spinner, matching the
    // focus highlight. When only stepped, the buttons are the only targets and keep their own highlights.
    let interactiveHighlight: HighlightFromNode | null = null;
    if ( numberField ) {
      interactiveHighlight = new HighlightFromNode( this );
      numberField.interactiveHighlight = interactiveHighlight;
      incrementButton.interactiveHighlight = interactiveHighlight;
      decrementButton.interactiveHighlight = interactiveHighlight;
    }

    // When only stepped, the display responds to keyboard interaction through synthetic button clicks.
    if ( accessibleNumberDisplay ) {
      accessibleNumberDisplay.keyboardStep = 0;
      accessibleNumberDisplay.shiftKeyboardStep = 0;
      accessibleNumberDisplay.pageKeyboardStep = 0;
    }

    // enable/disable arrow buttons. NumberField steps with clamping, so its ends are always reachable. NumberSpinner
    // only keeps a button enabled while a full step fits in the range.
    const updateEnabled = () => {
      if ( numberField ) {
        incrementButton.enabled = numberProperty.value < rangeProperty.value.max;
        decrementButton.enabled = numberProperty.value > rangeProperty.value.min;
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
    if ( accessibleNumberDisplay ) {
      accessibleNumberDisplay.pdomIncrementDownEmitter.addListener( increasedListener );
      accessibleNumberDisplay.pdomDecrementDownEmitter.addListener( decreasedListener );
    }

    // The display follows this Node's enabled state.
    const enabledListener = ( enabled: boolean ) => {
      numberDisplay.enabledProperty.value = enabled;
    };
    this.enabledProperty.link( enabledListener );

    this.disposeNumberSpinner = () => {

      // dispose of subcomponents
      if ( accessibleNumberDisplay ) {
        accessibleNumberDisplay.pdomIncrementDownEmitter.removeListener( increasedListener );
        accessibleNumberDisplay.pdomDecrementDownEmitter.removeListener( decreasedListener );
      }
      focusHighlight.dispose();
      interactiveHighlight && interactiveHighlight.dispose();
      numberDisplay.dispose();
      incrementButton.dispose();
      decrementButton.dispose();

      this.enabledProperty.unlink( enabledListener );
      numberProperty.unlink( numberPropertyObserver );
      rangeProperty.unlink( rangeObserver );
    };

    this.mutate( deferredOptions );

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
   * Forward focus to the accessible component.
   */
  public override focus(): void {
    this.numberDisplay.focus();
  }

  /**
   * Forward the blur to the accessible component.
   */
  public override blur(): void {
    this.numberDisplay.blur();
  }

  /**
   * Get the Property indicating whether this component has focus.
   */
  public override get focusedProperty(): BooleanProperty {
    return this.numberDisplay ? this.numberDisplay.focusedProperty : super.focusedProperty;
  }

  public override dispose(): void {
    this.disposeNumberSpinner();
    super.dispose();
  }
}
