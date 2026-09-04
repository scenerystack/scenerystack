// Copyright 2026, University of Colorado Boulder

/**
 * The entry rules for a numeric text field: which in-progress text may appear while the user types, and what value
 * a finished entry commits to. The rules derive from a range and a decimal-place count, so a field and its on-screen
 * keypad share one definition and cannot drift apart. Prototype for
 * https://github.com/phetsims/scenery-phet/issues/982.
 *
 * Entry text is classified the way native toolkit validators do it. Text that could never become a valid number
 * (a second decimal point, a sign in the middle, too many decimal digits) is invalid and should be refused as it is
 * typed. Text that is not yet a number but could become one (empty, a lone sign, a lone decimal point, a value
 * below the range minimum) is intermediate and should be allowed but not committed as-is. Everything else is
 * acceptable. Structural rules are enforced on every keystroke. Range is applied at commit, because a minimum cannot
 * be checked per keystroke: "5" is a valid prefix of "50". What happens to an out-of-range value is a design choice
 * that differs between sims, so it is an option rather than a fixed rule.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import Range from '../../dot/js/Range.js';
import { toFixedNumber } from '../../dot/js/util/toFixedNumber.js';
import optionize from '../../phet-core/js/optionize.js';
import type Key from './keypad/Key.js';
import Keypad from './keypad/Keypad.js';
import type { NumberAccumulatorOptions } from './keypad/NumberAccumulator.js';
import sceneryPhet from './sceneryPhet.js';

// How in-progress entry text relates to the rules. See the file header for the meaning of each.
export type EntryClassification = 'acceptable' | 'intermediate' | 'invalid';

// What happens when a committed number falls outside the range.
//  - 'clamp': the value is moved to the nearest end of the range.
//  - 'reject': as 'clamp', but typing that could never come back into range (a magnitude past the largest allowed) is
//    refused as it is typed, so most out-of-range entries never exist. A minimum still applies at commit.
//  - 'flag': the value is reported as out of range and not committed, so the field can show an error and let the
//    user correct the entry.
export type OutOfRangeBehavior = 'clamp' | 'reject' | 'flag';

// The outcome of committing entry text. 'revert' means the text was not a number at all and the field should return
// to its previous value. 'outOfRange' carries the parsed value for messaging and only occurs under the 'flag'
// behavior.
export type CommitResolution =
  { type: 'value'; value: number } |
  { type: 'revert' } |
  { type: 'outOfRange'; value: number };

type SelfOptions = {

  // When provided, committed values are clamped into this range. A range that excludes negatives also removes the
  // sign from the entry grammar and the keypad.
  range?: Range | null;

  // Maximum digits allowed after the decimal point, or null for no limit. 0 removes the decimal point from the entry
  // grammar and the keypad. Committed and stepped values are rounded to this many places, so the number a field
  // holds always matches the number it displays.
  decimalPlaces?: number | null;

  // Maximum length of entry text, or null for no limit.
  maxCharacters?: number | null;

  // What happens to a committed number outside the range. Ignored when there is no range.
  outOfRangeBehavior?: OutOfRangeBehavior;
};

export type NumberEntryConstraintOptions = SelfOptions;

export default class NumberEntryConstraint {

  // Committed values are clamped into this range when provided, see options.range.
  public readonly range: Range | null;

  // Maximum digits after the decimal point, see options.decimalPlaces.
  public readonly decimalPlaces: number | null;

  // Maximum length of entry text, see options.maxCharacters.
  public readonly maxCharacters: number | null;

  // What happens to a committed number outside the range, see options.outOfRangeBehavior.
  public readonly outOfRangeBehavior: OutOfRangeBehavior;

  // Whether a leading minus sign is part of the entry grammar. False when the range has no negative values.
  public readonly allowsNegative: boolean;

  // Whether a decimal point is part of the entry grammar. False when no decimal digits are allowed.
  public readonly allowsDecimals: boolean;

  // Matches every structurally valid entry text, complete or in progress. Built once from the sign and decimal
  // rules above, since the same pattern is tested on every keystroke.
  private readonly grammar: RegExp;

  /**
   * @param providedOptions
   */
  public constructor( providedOptions?: NumberEntryConstraintOptions ) {

    const options = optionize<NumberEntryConstraintOptions, SelfOptions>()( {
      range: null,
      decimalPlaces: null,
      maxCharacters: null,
      outOfRangeBehavior: 'clamp'
    }, providedOptions );

    assert && assert( options.decimalPlaces === null || ( Number.isInteger( options.decimalPlaces ) && options.decimalPlaces >= 0 ),
      `decimalPlaces must be a non-negative integer or null: ${options.decimalPlaces}` );
    assert && assert( options.maxCharacters === null || options.maxCharacters > 0,
      `maxCharacters must be positive or null: ${options.maxCharacters}` );

    this.range = options.range;
    this.decimalPlaces = options.decimalPlaces;
    this.maxCharacters = options.maxCharacters;
    this.outOfRangeBehavior = options.outOfRangeBehavior;
    this.allowsNegative = options.range === null || options.range.min < 0;
    this.allowsDecimals = options.decimalPlaces === null || options.decimalPlaces > 0;
    this.grammar = NumberEntryConstraint.createGrammar( this.allowsNegative, this.decimalPlaces );
  }

  /**
   * Classifies in-progress entry text. Invalid text should be refused before it appears in the field. Intermediate
   * text is allowed while typing but is not a committable value on its own. Acceptable text is a number within the
   * range (or any number, when there is no range).
   *
   * @param text - the entry text as it would read if the pending edit were applied
   */
  public classify( text: string ): EntryClassification {

    if ( this.maxCharacters !== null && text.length > this.maxCharacters ) {
      return 'invalid';
    }

    if ( !this.grammar.test( text ) ) {
      return 'invalid';
    }

    // Empty text, a lone sign, and a lone decimal point all pass the grammar but are not numbers yet.
    const value = Number( text );
    if ( text.length === 0 || isNaN( value ) ) {
      return 'intermediate';
    }

    if ( this.range === null || this.range.contains( value ) ) {
      return 'acceptable';
    }

    // Under 'reject', text that no further typing could bring into range is refused now. Typing more digits only
    // grows the magnitude, so a magnitude already past the largest allowed one can never recover, and a positive
    // value can never satisfy an all-negative range. A value below the minimum is left alone, since "5" may become
    // "50".
    if ( this.outOfRangeBehavior === 'reject' ) {
      const maxMagnitude = Math.max( Math.abs( this.range.min ), Math.abs( this.range.max ) );
      if ( Math.abs( value ) > maxMagnitude || ( value > 0 && this.range.max < 0 ) ) {
        return 'invalid';
      }
    }

    return 'intermediate';
  }

  /**
   * Resolves finished entry text to the value the field should commit. Text that is not a number resolves to a
   * revert. Numbers are rounded to the allowed decimal places first, so an entry just past the range by less than
   * the rounding unit lands in range. Numbers still outside the range are clamped into it, or reported as out of
   * range under the 'flag' behavior.
   *
   * @param text - the raw entry text at the time of the commit
   */
  public resolveCommit( text: string ): CommitResolution {
    const trimmed = text.trim();
    const parsed = Number( trimmed );

    if ( trimmed.length === 0 || isNaN( parsed ) ) {
      return { type: 'revert' };
    }

    const value = this.roundToDecimalPlaces( parsed );

    if ( this.range === null || this.range.contains( value ) ) {
      return { type: 'value', value: value };
    }

    return this.outOfRangeBehavior === 'flag' ?
           { type: 'outOfRange', value: value } :
           { type: 'value', value: this.range.constrainValue( value ) };
  }

  /**
   * Constrains a value produced by something other than typing, such as keyboard stepping: rounded to the allowed
   * decimal places and clamped into the range. Stepping always clamps regardless of the out-of-range behavior,
   * since pressing an arrow key at the end of the range should stop there rather than produce an error.
   *
   * @param value - the unconstrained value
   */
  public constrainValue( value: number ): number {
    const rounded = this.roundToDecimalPlaces( value );
    return this.range === null ? rounded : this.range.constrainValue( rounded );
  }

  /**
   * Rounds to the allowed decimal places, or returns the value unchanged when decimals are unlimited. Also removes
   * the floating point drift that repeated stepping by a fractional step accumulates.
   *
   * @param value - the value to round
   */
  private roundToDecimalPlaces( value: number ): number {
    return this.decimalPlaces === null ? value : toFixedNumber( value, this.decimalPlaces );
  }

  /**
   * Returns the keypad layout that offers exactly the keys the grammar allows: a sign key only when negatives are
   * allowed, a decimal point key only when decimals are allowed.
   */
  public getKeypadLayout(): ( Key | null )[][] {
    return this.allowsNegative && this.allowsDecimals ? Keypad.PositiveAndNegativeFloatingPointLayout :
           this.allowsNegative ? Keypad.PositiveAndNegativeIntegerLayout :
           this.allowsDecimals ? Keypad.PositiveFloatingPointLayout :
           Keypad.PositiveIntegerLayout;
  }

  /**
   * Returns the digit limits for a keypad accumulator that match this constraint. The accumulator counts digits
   * rather than characters and has no notion of "unlimited", so unconstrained fields get explicit bounds. The
   * accumulator also counts digits only, so a sign or decimal point can exceed the character limit by up to 2.
   * Close enough to keep keypad entry readable within a field sized for maxCharacters.
   */
  public getAccumulatorOptions(): Pick<NumberAccumulatorOptions, 'maxDigitsRightOfMantissa' | 'maxDigits'> {
    return {

      // 10 decimal digits is far more precision than any sim readout.
      maxDigitsRightOfMantissa: this.decimalPlaces === null ? 10 : this.decimalPlaces,

      // 15 total digits stays within the accumulator's safe-integer limit.
      maxDigits: this.maxCharacters === null ? 15 : this.maxCharacters
    };
  }

  /**
   * Builds the pattern for structurally valid entry text: an optional leading minus when negatives are allowed,
   * any number of integer digits, and an optional decimal point followed by up to the allowed number of decimal
   * digits. The pattern must accept in-progress text ("-", "3.", ".5") as well as complete numbers, so every part
   * is optional and the grammar alone never decides whether text is a number.
   *
   * @param allowsNegative - whether a leading minus sign is permitted
   * @param decimalPlaces - maximum decimal digits, or null for unlimited
   */
  private static createGrammar( allowsNegative: boolean, decimalPlaces: number | null ): RegExp {
    const sign = allowsNegative ? '-?' : '';
    const decimals = decimalPlaces === null ? '(\\.\\d*)?' :
                     decimalPlaces === 0 ? '' :
                     `(\\.\\d{0,${decimalPlaces}})?`;

    return new RegExp( `^${sign}\\d*${decimals}$` );
  }
}

sceneryPhet.register( 'NumberEntryConstraint', NumberEntryConstraint );
