// Copyright 2018-2026, University of Colorado Boulder

/**
 * A numeric range that handles open and half open intervals. Defaults to an open interval.
 *
 * @author Michael Barlow (PhET Interactive Simulations)
 */

import optionize from '../../phet-core/js/optionize.js';
import IntentionalAny from '../../phet-core/js/types/IntentionalAny.js';
import dot from './dot.js';
import Range from './Range.js';

type SelfOptions = {

  // interval open at minimum value (excludes the min in comparisons)
  openMin?: boolean;

  // interval open at maximum value (excludes the max in comparisons)
  openMax?: boolean;
};

export type OpenRangeOptions = SelfOptions;

class OpenRange extends Range {

  // interval open at minimum value (excludes the min in comparisons)
  public readonly openMin: boolean;

  // interval open at maximum value (excludes the max in comparisons)
  public readonly openMax: boolean;

  /**
   * @param min - the minimum value of the range
   * @param max - the maximum value of the range
   * @param [providedOptions]
   */
  public constructor( min: number, max: number, providedOptions?: OpenRangeOptions ) {

    const options = optionize<OpenRangeOptions, SelfOptions>()( {
      openMin: true,
      openMax: true
    }, providedOptions );

    super( min, max );

    this.openMin = options.openMin;
    this.openMax = options.openMax;

    // if the interval is open, ensure that the min is strictly less than the max
    assert && assert( this.openMin || this.openMax, 'use Range type if min and max are inclusive' );
    assert && assert( min < max, 'must instantiate OpenRange with min strictly less than max' );
  }

  /**
   * OpenRange override for setMin.
   */
  public override setMin( min: number ): void {
    assert && assert( min < this.max, 'min must be strictly less than max for OpenRange' );
    super.setMin( min );
  }

  /**
   * OpenRange override for setMax.
   */
  public override setMax( max: number ): void {
    assert && assert( max > this.min, 'max must be strictly greater than min for OpenRange' );
    super.setMax( max );
  }

  /**
   * OpenRange override for setMinMax. Ensures that min is strictly less than max.
   */
  public override setMinMax( min: number, max: number ): this {
    assert && assert( min < max, 'min must be strictly less than max in OpenRange' );
    return super.setMinMax( min, max );
  }

  /**
   * Determines if this range contains the value
   */
  public override contains( value: number ): boolean {
    return ( this.openMin ? value > this.min : value >= this.min ) &&
           ( this.openMax ? value < this.max : value <= this.max );
  }

  /**
   * Does this range contain the specified range?
   */
  public override containsRange( range: Range ): boolean {
    return ( this.openMin ? this.min < range.min : this.min <= range.min ) &&
           ( this.openMax ? this.max > range.max : this.max >= range.max );
  }

  /**
   * Determine if this range overlaps (intersects) with another range
   */
  public override intersects( range: Range ): boolean {
    return ( this.openMax ? this.max > range.min : this.max >= range.min ) &&
           ( this.openMin ? range.max > this.min : range.max >= this.min );
  }

  /**
   * Converts the attributes of this range to a string
   */
  public override toString(): string {
    const leftBracket = this.openMin ? '(' : '[';
    const rightBracket = this.openMax ? ')' : ']';
    return `[Range ${leftBracket}min:${this.min} max:${this.max}${rightBracket}]`;
  }

  /**
   * TODO: how will this function in an open range scenario? https://github.com/phetsims/dot/issues/96
   * Constrains a value to the range.
   */
  public override constrainValue( value: number ): number {
    return Math.min( Math.max( value, this.min ), this.max );
  }

  /**
   * Determines if this range is equal to other range.
   */
  public override equals( other: IntentionalAny ): boolean {
    return other instanceof Range &&
           this.min === other.min &&
           this.max === other.max &&
           this.openMin === ( other as OpenRange ).openMin &&
           this.openMax === ( other as OpenRange ).openMax;
  }
}

dot.register( 'OpenRange', OpenRange );

export default OpenRange;
