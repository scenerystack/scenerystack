// Copyright 2025-2026, University of Colorado Boulder

/**
 * A numeric DynamicProperty with a range (like NumberProperty).
 *
 * The range can be:
 * - a static Range (or omitted, defaulting to DEFAULT_RANGE), with this.rangeProperty owned by this Property,
 * - an external Property<Range> provided via options.range, or
 * - derived from the outer value via options.deriveRange (like options.derive, but for the range), so that the range
 *   follows whatever the value Property is currently attached to. Inner ranges are mapped into this Property's
 *   coordinate frame by sending the endpoints through options.map/inverseMap and normalizing min/max (so negating
 *   maps work). The maps must be monotonic when deriveRange is used.
 *
 * Unlike DynamicProperty, the inner and outer values are always numbers (only the type of the Property that holds the
 * inner Property, OuterValueType, is generic — e.g. a Scene containing a NumberProperty).
 *
 * When deriveRange is provided, value and range changes originating in the inner Properties are applied to this
 * Property atomically: both are committed with notifications deferred, then value listeners are notified followed by
 * range listeners, so listeners and validation never observe a mixed old/new state. This relies on the inner change
 * itself being atomic (e.g. NumberProperty.setValueAndRange, or a change of the outer value which switches both at
 * once). Like NumberProperty, separately setting the inner value and range non-atomically will still fail validation
 * if an intermediate state is invalid. See https://github.com/phetsims/axon/issues/473.
 *
 * For bidirectional use, setValueAndRange() sets both atomically from the outside, additionally pushing the change
 * into the inner value and range Properties (also atomically) when deriveRange is provided.
 *
 * NOTE: map/inverseMap should round-trip exactly where possible (see https://github.com/phetsims/axon/issues/197),
 * otherwise floating-point drift can cause extra notifications.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import optionize, { EmptySelfOptions } from '../../phet-core/js/optionize.js';
import assertMutuallyExclusiveOptions from '../../phet-core/js/assertMutuallyExclusiveOptions.js';
import axon from './axon.js';
import DynamicProperty, { DynamicPropertyOptions, resolveMapOption, TNullableProperty } from './DynamicProperty.js';
import Property, { type PropertyOptions } from './Property.js';
import Range from '../../dot/js/Range.js';
import TRangedProperty from './TRangedProperty.js';
import type { TReadOnlyProperty } from './TReadOnlyProperty.js';
import { DEFAULT_RANGE, RANGE_PROPERTY_TANDEM_NAME } from './NumberProperty.js';
import StrictOmit from '../../phet-core/js/types/StrictOmit.js';
import Tandem from '../../tandem/js/Tandem.js';
import ReadOnlyProperty from './ReadOnlyProperty.js';
import validate from './validate.js';

type SelfOptions<OuterValueType> = {
  // A static Range, or an external Property<Range> to be used as this.rangeProperty. Mutually exclusive with
  // deriveRange.
  range?: Range | Property<Range>;

  // Passed to this.rangeProperty if RangedDynamicProperty creates it. Ignored if a Property is provided via
  // options.range.
  rangePropertyOptions?: PropertyOptions<Range>;

  // Like options.derive, but for the range: derives the inner range Property (in inner coordinates) from the outer
  // value, e.g. ( scene: Scene ) => scene.valueProperty.rangeProperty. When provided, this.rangeProperty follows the
  // derived range (mapped through options.map/inverseMap), updating atomically with the value. Mutually exclusive
  // with options.range.
  deriveRange?: ( ( outerValue: OuterValueType ) => TReadOnlyProperty<Range> ) | null;
};

export type RangedDynamicPropertyOptions<OuterValueType> = SelfOptions<OuterValueType> & DynamicPropertyOptions<number, number, OuterValueType>;

// Creates a Range from two endpoint values given in either order, normalizing min/max (e.g. for negating maps).
const createNormalizedRange = ( a: number, b: number ): Range => new Range( Math.min( a, b ), Math.max( a, b ) );

export default class RangedDynamicProperty<OuterValueType> extends DynamicProperty<number, number, OuterValueType> implements TRangedProperty {

  public readonly rangeProperty: Property<Range>;

  // See SelfOptions documentation. deriveRange is null when the range is static or externally provided.
  private readonly deriveRange: ( ( outerValue: OuterValueType ) => TReadOnlyProperty<Range> ) | null;

  // Map a Range between the inner and outer coordinate frames, by sending the endpoints through map/inverseMap and
  // normalizing min/max (handles negating/decreasing maps). Only used with deriveRange.
  private readonly mapRange: ( innerRange: Range ) => Range;
  private readonly inverseMapRange: ( outerRange: Range ) => Range;

  private readonly disposeRangedDynamicProperty: () => void;

  public constructor(
    valuePropertyProperty: TNullableProperty<OuterValueType> | TReadOnlyProperty<OuterValueType>,
    providedOptions?: RangedDynamicPropertyOptions<OuterValueType>
  ) {

    assert && assertMutuallyExclusiveOptions( providedOptions, [ 'range' ], [ 'deriveRange' ] );

    // Including the StrictOmit for rangePropertyOptions similarly to NumberProperty
    const options = optionize<RangedDynamicPropertyOptions<OuterValueType>, StrictOmit<SelfOptions<OuterValueType>, 'rangePropertyOptions'>, DynamicPropertyOptions<number, number, OuterValueType>>()( {
      range: DEFAULT_RANGE,
      deriveRange: null,
      validators: []
    }, providedOptions );

    options.rangePropertyOptions = optionize<PropertyOptions<Range>, EmptySelfOptions, PropertyOptions<Range>>()( {
      phetioDocumentation: 'Provides the range of possible values for the parent NumberPropertyIO',
      phetioValueType: Range.RangeIO,
      phetioReadOnly: true,

      // If provided range is the default (and not derived), don't instrument the PhET-iO RangeProperty
      tandem: ( options.range !== DEFAULT_RANGE || options.deriveRange ) ? options.tandem?.createTandem( RANGE_PROPERTY_TANDEM_NAME ) : Tandem.OPT_OUT
    }, options.rangePropertyOptions );

    if ( assert && Tandem.VALIDATION && options.rangePropertyOptions.tandem && options.rangePropertyOptions.tandem.supplied ) {
      assert && assert( options.rangePropertyOptions.tandem.name === RANGE_PROPERTY_TANDEM_NAME,
        `rangePropertyOptions.tandem.name must be ${RANGE_PROPERTY_TANDEM_NAME}: ${options.rangePropertyOptions.tandem.name}` );
    }

    const deriveRange = options.deriveRange;

    // The same resolved map/inverseMap that the super constructor will compute — needed here first, since the
    // initial derived range must exist before calling super.
    const map = resolveMapOption<number, number>( options.map );
    const inverseMap = resolveMapOption<number, number>( options.inverseMap );

    // Range maps send the endpoints through map/inverseMap, normalizing min/max to handle negating/decreasing maps
    // (like UnitConversionProperty).
    const mapRange = ( innerRange: Range ) => createNormalizedRange( map( innerRange.min ), map( innerRange.max ) );
    const inverseMapRange = ( outerRange: Range ) => createNormalizedRange( inverseMap( outerRange.min ), inverseMap( outerRange.max ) );

    const rangePropertyProvided = options.range && options.range instanceof ReadOnlyProperty;
    const ownsRangeProperty = !rangePropertyProvided;

    // Initial range: derived (and mapped) when deriveRange is provided, otherwise from options.range
    const initialOwnedRange = deriveRange ?
                              ( valuePropertyProperty.value === null ? DEFAULT_RANGE : mapRange( deriveRange( valuePropertyProperty.value ).value ) ) :
                              options.range as Range;

    const rangeProperty = options.range instanceof ReadOnlyProperty ? options.range : new Property( initialOwnedRange, options.rangePropertyOptions );

    // Validate that the value is within the range, like NumberProperty. Runs at notification time (and on the initial
    // value), so atomic value+range updates are validated only after both have been committed.
    let proposedValue = 0;
    options.validators.push( {
      isValidValue: ( value: number ) => {
        proposedValue = value;
        return rangeProperty.value.contains( value );
      },
      validationMessage: () => `Number value ${proposedValue} must be within rangeProperty value: ${rangeProperty.value}`
    } );

    super( valuePropertyProperty, options );

    this.rangeProperty = rangeProperty;
    this.deriveRange = deriveRange;
    this.mapRange = mapRange;
    this.inverseMapRange = inverseMapRange;

    if ( assert && Tandem.VALIDATION && this.rangeProperty.isPhetioInstrumented() ) {
      assert && assert( this.isPhetioInstrumented(), 'RangedDynamicProperty must be phet-io instrumented if the range is' );
    }

    const rangePropertyObserver = () => {
      validate( this.value, this.valueValidator, { validateValidator: false } );
    };
    assert && this.rangeProperty.link( rangePropertyObserver );

    // For PhET-iO State, make sure that both the range and this value are correct before firing notifications (where the assertions are).
    this.rangeProperty.addPhetioStateDependencies( [ this ] );
    this.addPhetioStateDependencies( [ this.rangeProperty ] );

    // When the range is derived, follow the active inner range Property, rehooking when the outer value changes —
    // mirroring DynamicProperty's management of the inner value Property.
    let activeInnerRangeProperty: TReadOnlyProperty<Range> | null = null;
    let innerRangeListener: ( ( innerRange: Range ) => void ) | null = null;
    let rehookRangeListener: ( ( outerValue: OuterValueType | null ) => void ) | null = null;
    if ( deriveRange ) {

      innerRangeListener = ( innerRange: Range ) => {
        // If a value change accompanied this range change (e.g. inner setValueAndRange, or a switch of the outer
        // value), onPropertyPropertyChange has already committed both atomically, making this a no-op. While this
        // Property is deferred (inside our own setValueAndRange), the new range is stashed until notification.
        rangeProperty.set( mapRange( innerRange ) );
      };

      // NOTE: DynamicProperty's own listener on valuePropertyProperty runs first on outer changes, committing the new
      // value and range atomically — the immediate callback from link() here is then a no-op.
      rehookRangeListener = ( outerValue: OuterValueType | null ) => {
        activeInnerRangeProperty && activeInnerRangeProperty.unlink( innerRangeListener! );
        activeInnerRangeProperty = outerValue === null ? null : deriveRange( outerValue );
        activeInnerRangeProperty && activeInnerRangeProperty.link( innerRangeListener! );
      };
      valuePropertyProperty.link( rehookRangeListener );
    }

    this.disposeRangedDynamicProperty = () => {
      if ( rehookRangeListener ) {
        valuePropertyProperty.unlink( rehookRangeListener );
        activeInnerRangeProperty && activeInnerRangeProperty.unlink( innerRangeListener! );
      }
      if ( ownsRangeProperty ) {
        this.rangeProperty.dispose();
      }
      else if ( assert ) {
        this.rangeProperty.unlink( rangePropertyObserver );
      }
    };
  }

  /**
   * Overridden so that when the range is derived, an inner value change commits our value AND our (possibly changed)
   * range atomically: both are set with notifications deferred, then value listeners are notified followed by range
   * listeners, so listeners and validation never observe a mixed state. Inner Properties commit values before
   * notifying, so the derived range Property already holds its final value here even when its own notification has
   * not fired yet (e.g. mid-NumberProperty.setValueAndRange).
   */
  protected override onPropertyPropertyChange( value: number, oldValue: number | null, innerProperty: TReadOnlyProperty<number> | null ): void {

    // NOTE: this.deriveRange is undefined when this is called during the super constructor, falling back to the
    // default behavior (which is correct — the initial value and range are set up together in our constructor).
    // When already deferred (inside setValueAndRange), the plain set stashes the deferred value, and setValueAndRange
    // handles notification.
    const outerValue = this.deriveRange ? this.valuePropertyProperty.value : null;
    if ( this.deriveRange && !this.isDeferred && outerValue !== null && innerProperty !== null ) {
      const newRange = this.mapRange( this.deriveRange( outerValue ).value );

      this.setDeferred( true );
      this.rangeProperty.setDeferred( true );

      super.onPropertyPropertyChange( value, oldValue, innerProperty );
      this.rangeProperty.set( newRange );

      const notifyValueListeners = this.setDeferred( false );
      const notifyRangeListeners = this.rangeProperty.setDeferred( false );
      notifyValueListeners && notifyValueListeners();
      notifyRangeListeners && notifyRangeListeners();
    }
    else {
      super.onPropertyPropertyChange( value, oldValue, innerProperty );
    }
  }

  public get range(): Range {
    return this.rangeProperty.value;
  }

  /**
   * Convenience function for setting the rangeProperty. Note: be careful using this function, as validation will occur
   * immediately, and if the value is outside of this new Range an error will occur. See this.setValueAndRange() for a
   * way to set both at once without assertion errors.
   */
  public set range( range: Range ) {
    this.rangeProperty.value = range;
  }

  /**
   * Sets the value and range atomically: both are committed with notifications deferred, then value listeners are
   * notified followed by range listeners, so listeners and validation never observe a mixed state (mirrors
   * NumberProperty.setValueAndRange). Requires bidirectional:true, like set().
   *
   * When deriveRange was provided, the change is also pushed into the inner value and range Properties atomically
   * (through inverseMap), which requires both to be settable ReadOnlyProperty instances (e.g. a NumberProperty and
   * its rangeProperty).
   *
   * See https://github.com/phetsims/axon/issues/473.
   */
  public setValueAndRange( value: number, range: Range ): void {
    assert && assert( range.contains( value ), `value ${value} is not in range [${range.min},${range.max}]` );
    assert && assert( this.bidirectional, 'setValueAndRange requires bidirectional:true' );

    // defer notification of listeners
    this.setDeferred( true );
    this.rangeProperty.setDeferred( true );

    // When the range is derived, push the change into the inner Properties first — atomically, as the equivalent of
    // NumberProperty.setValueAndRange generalized to two (possibly separate) Properties. Their notifications fire
    // while we are deferred, harmlessly stashing round-tripped echo values that are overwritten just below.
    const outerValue = this.deriveRange ? this.valuePropertyProperty.value : null;
    if ( this.deriveRange && outerValue !== null ) {
      const innerValueProperty = this.derive( outerValue ) as ReadOnlyProperty<number>;
      const innerRangeProperty = this.deriveRange( outerValue ) as ReadOnlyProperty<Range>;
      assert && assert( innerValueProperty instanceof ReadOnlyProperty && innerValueProperty.isSettable(),
        'setValueAndRange requires the derived value Property to be a settable ReadOnlyProperty' );
      assert && assert( innerRangeProperty instanceof ReadOnlyProperty && innerRangeProperty.isSettable(),
        'setValueAndRange requires the derived range Property to be a settable ReadOnlyProperty' );

      innerValueProperty.setDeferred( true );
      innerRangeProperty.setDeferred( true );

      ( innerValueProperty as Property<number> ).set( this.inverseMap( value ) );
      ( innerRangeProperty as Property<Range> ).set( this.inverseMapRange( range ) );

      const notifyInnerValueListeners = innerValueProperty.setDeferred( false );
      const notifyInnerRangeListeners = innerRangeProperty.setDeferred( false );
      notifyInnerValueListeners && notifyInnerValueListeners();
      notifyInnerRangeListeners && notifyInnerRangeListeners();
    }

    // Set our own values exactly (not round-tripped through the maps), like DynamicProperty.set
    this.set( value );
    this.rangeProperty.set( range );

    // notify listeners if the values have changed
    const notifyValueListeners = this.setDeferred( false );
    const notifyRangeListeners = this.rangeProperty.setDeferred( false );
    notifyValueListeners && notifyValueListeners();
    notifyRangeListeners && notifyRangeListeners();
  }

  public override dispose(): void {
    this.disposeRangedDynamicProperty();
    super.dispose();
  }
}

axon.register( 'RangedDynamicProperty', RangedDynamicProperty );
