// Copyright 2025-2026, University of Colorado Boulder

/**
 * Number formatting utilities (based on getFormattedNumber), for both immediate mode and Property-based formatting.
 *
 * NOTE: This exists in scenery-phet (as opposed to phetcommon or axon) because it has a dependency on accessible strings
 * that are defined in scenery-phet.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import { AccessibleValuePattern, DEFAULT_FORMATTED_NUMBER_ACCESSIBLE_OPTIONS, DEFAULT_FORMATTED_NUMBER_VISUAL_OPTIONS, DualString, FormattedNumberPropertyOptions, NumberFormatOptions } from '../../axon/js/AccessibleStrings.js';
import DerivedProperty from '../../axon/js/DerivedProperty.js';
import PatternStringProperty from '../../axon/js/PatternStringProperty.js';
import ReadOnlyProperty from '../../axon/js/ReadOnlyProperty.js';
import { TReadOnlyProperty } from '../../axon/js/TReadOnlyProperty.js';
import { toFixed } from '../../dot/js/util/toFixed.js';
import affirm from '../../perennial-alias/js/browser-and-node/affirm.js';
import { optionize3 } from '../../phet-core/js/optionize.js';
import stripEmbeddingMarks from '../../phet-core/js/stripEmbeddingMarks.js';
import StringUtils from '../../phetcommon/js/util/StringUtils.js';
import SceneryPhetFluent from './SceneryPhetFluent.js';

/**
 * Finds the exponent that makes the mantissa of a value at least 1 and less than the base, as it will be displayed.
 * See https://github.com/phetsims/scenery-phet/issues/1004
 *
 * @param value - a positive value
 * @param base - the base of the scientific notation
 * @param decimalPlaces - the places the mantissa is rounded to, or null when it is not rounded
 * @returns the exponent
 */
const getNormalizedExponent = ( value: number, base: number, decimalPlaces: number | null ): number => {

  // The logarithm can land just below an integer for an exact power, so the estimate is corrected in both directions.
  let exponent = Math.floor( Math.log( value ) / Math.log( base ) );
  const mantissa = value / Math.pow( base, exponent );
  exponent += mantissa >= base ? 1 : mantissa < 1 ? -1 : 0;

  // A mantissa that rounds up to the base is shown as 1 times the next power instead.
  if ( decimalPlaces !== null && Number( toFixed( value / Math.pow( base, exponent ), decimalPlaces ) ) >= base ) {
    exponent++;
  }
  return exponent;
};

/**
 * Catch-all number formatter. NOTE: the output is a number OR a string, depending on the options.
 *
 * Returning a number is a useful feature for integration with Fluent -- numbers allow for Fluent to use its
 * pluralization features, which is especially important for proper grammar in natural languages (in English, this
 * will be "1 centimeter" vs "2 centimeters").
 *
 * See NumberFormatOptions for the options that can be provided.
 */
export const getFormattedNumber = (
  value: number,
  isAccessible?: boolean,
  providedOptions?: NumberFormatOptions
): string | number => {
  const options = optionize3<NumberFormatOptions>()( {}, getDefaultOptions( isAccessible ), providedOptions );

  const isNegative = value < 0;
  let absoluteValue = Math.abs( value );

  // Checked out here rather than inside the branch below, so that providing a fixed exponent without opting into
  // scientific notation is a loud error instead of an option that is silently ignored.
  affirm( options.fixedScientificExponent === null || options.useScientificNotation,
    'fixedScientificExponent requires useScientificNotation: true' );
  affirm( options.fixedScientificExponent === null || Number.isInteger( options.fixedScientificExponent ),
    `fixedScientificExponent must be an integer: ${options.fixedScientificExponent}` );

  // If using scientific notation, divide off the base raised to the exponent (so we are left with the non-exponent part)
  let exponent = 0;
  if ( options.useScientificNotation ) {

    // A zero value has no normalized exponent (Math.log(0) is -Infinity), so it stays "0" with exponent 0.
    exponent = options.fixedScientificExponent !== null ? options.fixedScientificExponent :
               absoluteValue === 0 ? 0 :
               getNormalizedExponent( absoluteValue, options.scientificBase, options.decimalPlaces );
    absoluteValue /= Math.pow( options.scientificBase, exponent );
  }

  // The current "working" value
  let absoluteValueOutput: string | number;

  if ( options.decimalPlaces !== null ) {
    // Round the number to the specified number of decimal places (as a string)
    absoluteValueOutput = toFixed( absoluteValue, options.decimalPlaces );

    // See if we can ignore the trailing zeros (if so, we can convert it to a number, for better Fluent support).
    const fixedNumber = parseFloat( absoluteValueOutput );
    if (
      !options.showTrailingZeros ||
      ( options.showIntegersAsIntegers && Number.isInteger( fixedNumber ) )
    ) {
      absoluteValueOutput = fixedNumber;
    }

  }
  else {
    absoluteValueOutput = absoluteValue;
  }

  // Accessible strings keep plain digits, since a screen reader may read each group as a separate number.
  if ( options.groupDigits && !isAccessible ) {
    absoluteValueOutput = groupDigits( `${absoluteValueOutput}` );
  }

  // Handle potential "negative" string replacement
  if ( isNegative ) {
    if ( isAccessible && options.replaceMinusWithNegative ) {
      absoluteValueOutput = SceneryPhetFluent.a11y.negativeNumber.format( { value: absoluteValueOutput } );
    }
    else {
      absoluteValueOutput = typeof absoluteValueOutput === 'number' ? -absoluteValueOutput : `-${absoluteValueOutput}`;
    }
  }

  // A computed exponent of 0 contributes nothing, so the factor is left off entirely. A fixed exponent is always shown,
  // even when it is 0, since the caller asked for one specific format for every value in the range.
  const showExponent = options.useScientificNotation && ( options.fixedScientificExponent !== null || exponent !== 0 );

  if ( showExponent ) {
    const formatArgs = {
      value: absoluteValueOutput,
      exponent: exponent,
      base: options.scientificBase
    };

    if ( isAccessible ) {
      absoluteValueOutput = SceneryPhetFluent.a11y.scientificNotation.format( formatArgs );
    }
    else {

      // The translated pattern carries its locale's embedding marks. A number reads left-to-right in every locale, so
      // they are removed and the wrap below makes the whole expression one left-to-right run. Otherwise RichText
      // reverses the mantissa, base and exponent in RTL locales, see https://github.com/phetsims/phetcommon/issues/68
      absoluteValueOutput = StringUtils.fillIn(
        stripEmbeddingMarks( SceneryPhetFluent.scientificNotationStringProperty.value ),
        formatArgs
      );
    }
  }

  // Wrap with LTR marks if enabled, so it will show up correctly in RTL languages.
  if ( options.wrapLTR ) {
    absoluteValueOutput = StringUtils.wrapLTR( `${absoluteValueOutput}` );
  }

  return absoluteValueOutput;
};

// The SI digit group separator, a thin space. It is the only character that grouping adds.
export const DIGIT_GROUP_SEPARATOR = '\u2009';

// A side of the decimal point with more digits than this is grouped, by the SI convention.
const MAX_UNGROUPED_DIGITS = 4;

/**
 * Groups the digits of a decimal number written in plain digits by the SI convention, see the groupDigits option.
 * Also accepts a number that is still being typed, such as "-", "12345." or ".5", so that an editable field can group
 * its entry as the user types.
 *
 * @param text - a number in plain digits with an optional leading minus sign, like "-15739.01253"
 * @returns the grouped number, like "-15 739.012 53"
 */
export const groupDigits = ( text: string ): string => {

  // The sign is not a digit, so it is set aside while counting.
  const sign = text.startsWith( '-' ) ? '-' : '';
  const [ integerPart, fractionalPart ] = text.slice( sign.length ).split( '.' );

  // Integer groups count leftward from the decimal point, and fractional groups count rightward from it.
  const groupedInteger = sign + ( integerPart.length > MAX_UNGROUPED_DIGITS ?
                                  integerPart.replace( /\B(?=(\d{3})+$)/g, DIGIT_GROUP_SEPARATOR ) :
                                  integerPart );
  if ( fractionalPart === undefined ) {
    return groupedInteger;
  }

  const groupedFraction = fractionalPart.length > MAX_UNGROUPED_DIGITS ?
                          fractionalPart.replace( /(\d{3})(?=\d)/g, `$1${DIGIT_GROUP_SEPARATOR}` ) :
                          fractionalPart;
  return `${groupedInteger}.${groupedFraction}`;
};

/**
 * Defaults depend on whether the number is accessible or visual.
 */
const getDefaultOptions = ( isAccessible?: boolean ): Required<NumberFormatOptions> => {
  return isAccessible ? DEFAULT_FORMATTED_NUMBER_ACCESSIBLE_OPTIONS : DEFAULT_FORMATTED_NUMBER_VISUAL_OPTIONS;
};

/**
 * Returns the translated string Properties that getFormattedNumber reads for the given options. Anything that formats
 * numbers reactively (a DerivedProperty, a Multilink) should list them as dependencies, so that its output updates
 * when the locale changes. Only the strings the options actually use are returned, so that adding a dependency does
 * not change the PhET-iO API of readouts that never use it.
 *
 * @param isAccessible - whether the number is formatted for the accessible (rather than visual) form
 * @param providedOptions - the same options that will be passed to getFormattedNumber
 * @returns the string Properties to add as dependencies, which may be empty
 */
export const getFormattedNumberDependencies = (
  isAccessible?: boolean,
  providedOptions?: NumberFormatOptions
): TReadOnlyProperty<unknown>[] => {
  const options = optionize3<NumberFormatOptions>()( {}, getDefaultOptions( isAccessible ), providedOptions );

  return [
    ...( options.replaceMinusWithNegative ? SceneryPhetFluent.a11y.negativeNumber.getDependentProperties() : [] ),
    ...( !options.useScientificNotation ? [] :
         isAccessible ? SceneryPhetFluent.a11y.scientificNotation.getDependentProperties() :
         [ SceneryPhetFluent.scientificNotationStringProperty ] )
  ];
};

/**
 * Convenience function for getFormattedNumber with isAccessible = false
 */
export const getFormattedVisualNumber = ( value: number, providedOptions?: NumberFormatOptions ): string | number => {
  return getFormattedNumber( value, false, providedOptions );
};

/**
 * Convenience function for getFormattedNumber with isAccessible = true
 */
export const getFormattedAccessibleNumber = ( value: number, providedOptions?: NumberFormatOptions ): string | number => {
  return getFormattedNumber( value, true, providedOptions );
};

/**
 * Convenience function for getFormattedNumber that always returns a string.
 */
export const getFormattedNumberString = ( value: number, isAccessible?: boolean, options?: NumberFormatOptions ): string => {
  return `${getFormattedNumber( value, isAccessible, options )}`;
};

/**
 * Convenience function for getFormattedNumber (with isAccessible=false) that always returns a string.
 */
export const getFormattedVisualNumberString = ( value: number, options?: NumberFormatOptions ): string => {
  return `${getFormattedNumber( value, false, options )}`;
};

/**
 * Convenience function for getFormattedNumber (with isAccessible=true) that always returns a string.
 */
export const getFormattedAccessibleNumberString = ( value: number, options?: NumberFormatOptions ): string => {
  return `${getFormattedNumber( value, true, options )}`;
};

/**
 * DerivedProperty that applies getFormattedNumber to a number Property.
 */
export const getFormattedNumberProperty = (
  valueProperty: TReadOnlyProperty<number>,
  isAccessible?: boolean,
  providedOptions?: FormattedNumberPropertyOptions<string | number>
): ReadOnlyProperty<string | number> => {
  return new DerivedProperty( [
    valueProperty,
    // Cast will remove the string dependencies from the type (so it will type nicely)
    ...getFormattedNumberDependencies( isAccessible, providedOptions?.numberFormatOptions )
  ] as [ typeof valueProperty ], value => {
    return getFormattedNumber( value, isAccessible, providedOptions?.numberFormatOptions );
  }, providedOptions );
};

/**
 * Convenience function for getFormattedNumberProperty with isAccessible = false
 */
export const getFormattedVisualNumberProperty = (
  valueProperty: TReadOnlyProperty<number>,
  providedOptions?: FormattedNumberPropertyOptions<string | number>
): ReadOnlyProperty<string | number> => {
  return getFormattedNumberProperty( valueProperty, false, providedOptions );
};

/**
 * Convenience function for getFormattedNumberProperty with isAccessible = false
 */
export const getFormattedAccessibleNumberProperty = (
  valueProperty: TReadOnlyProperty<number>,
  providedOptions?: FormattedNumberPropertyOptions<string | number>
): ReadOnlyProperty<string | number> => {
  return getFormattedNumberProperty( valueProperty, true, providedOptions );
};

/**
 * Convenience function for getFormattedNumberProperty that always returns a string.
 */
export const getFormattedNumberStringProperty = (
  valueProperty: TReadOnlyProperty<number>,
  isAccessible?: boolean,
  providedOptions?: FormattedNumberPropertyOptions<string>
): ReadOnlyProperty<string> => {
  // We could derive this from getAccessibleNumberProperty, but that would create another unnecessary Property that
  // would be hard to dispose of.

  return new DerivedProperty( [
    valueProperty,
    // Cast will remove the string dependencies from the type (so it will type nicely)
    ...getFormattedNumberDependencies( isAccessible, providedOptions?.numberFormatOptions )
  ] as [ typeof valueProperty ], value => {
    return getFormattedNumberString( value, isAccessible, providedOptions?.numberFormatOptions );
  }, providedOptions );
};

/**
 * Convenience function for getFormattedNumberStringProperty with isAccessible = false
 */
export const getFormattedVisualNumberStringProperty = (
  valueProperty: TReadOnlyProperty<number>,
  providedOptions?: FormattedNumberPropertyOptions<string>
): ReadOnlyProperty<string> => {
  return getFormattedNumberStringProperty( valueProperty, false, providedOptions );
};

/**
 * Convenience function for getFormattedNumberStringProperty with isAccessible = true
 */
export const getFormattedAccessibleNumberStringProperty = (
  valueProperty: TReadOnlyProperty<number>,
  providedOptions?: FormattedNumberPropertyOptions<string>
): ReadOnlyProperty<string> => {
  return getFormattedNumberStringProperty( valueProperty, true, providedOptions );
};

/**
 * Wraps a number formatting PatternStringProperty so that disposing it also disposes the internal formatted number Property.
 *
 * For use in APIs where we return a single object to the user for them to dispose when they are done.
 */
export const getDisposableNumberStringPatternProperty = (
  valueProperty: TReadOnlyProperty<number>,
  patternStringProperty: TReadOnlyProperty<string>,
  isAccessible?: boolean,
  providedOptions?: FormattedNumberPropertyOptions<string>
): ReadOnlyProperty<string> => {
  const formattedNumberProperty = getFormattedNumberProperty( valueProperty, isAccessible, {
    numberFormatOptions: providedOptions?.numberFormatOptions
  } );

  const resultProperty = new PatternStringProperty( patternStringProperty, {
    value: formattedNumberProperty
  } );

  resultProperty.addDisposable( formattedNumberProperty );

  return resultProperty;
};

/**
 * Wraps a number formatting FluentPattern.createProperty so that disposing it also disposes the internal formatted number Property.
 *
 * For use in APIs where we return a single object to the user for them to dispose when they are done.
 */
export const getDisposableNumberStringFluentPatternProperty = (
  valueProperty: TReadOnlyProperty<number>,
  fluentPattern: AccessibleValuePattern,
  isAccessible?: boolean,
  providedOptions?: FormattedNumberPropertyOptions<string>
): ReadOnlyProperty<string> => {
  const formattedNumberProperty = getFormattedNumberProperty( valueProperty, isAccessible, {
    numberFormatOptions: providedOptions?.numberFormatOptions
  } );

  const derivedProperty = fluentPattern.createProperty( {
    value: formattedNumberProperty
  } );

  derivedProperty.addDisposable( formattedNumberProperty );

  return derivedProperty;
};

/**
 * Combines visual/accessible string Properties together, and will dispose together as a unit.
 */
export const combineToDisposableDualString = (
  visualStringProperty: TReadOnlyProperty<string>,
  accessibleStringProperty: TReadOnlyProperty<string>
): ReadOnlyProperty<DualString> => {
  const derivedProperty = new DerivedProperty( [ visualStringProperty, accessibleStringProperty ], ( visualString, accessibleString ) => {
    return {
      visualString: visualString,
      accessibleString: accessibleString
    };
  } );

  derivedProperty.addDisposable( visualStringProperty, accessibleStringProperty );

  return derivedProperty;
};