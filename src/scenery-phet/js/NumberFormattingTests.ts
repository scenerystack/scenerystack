// Copyright 2026, University of Colorado Boulder

/**
 * QUnit tests for NumberFormatting.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import stripEmbeddingMarks from '../../phet-core/js/stripEmbeddingMarks.js';
import { getFormattedAccessibleNumberString, getFormattedVisualNumberString, groupDigits } from './NumberFormatting.js';

QUnit.module( 'NumberFormatting' );

// Writes the thin space separators as underscores so the expected strings are readable.
const readable = ( text: string ): string => text.replace( /\s/g, '_' );

QUnit.test( 'groupDigits option', assert => {
  const grouped = ( value: number, decimalPlaces: number ): string =>
    readable( getFormattedVisualNumberString( value, { decimalPlaces: decimalPlaces, groupDigits: true, wrapLTR: false } ) );

  assert.equal( grouped( 1000, 0 ), '1000', 'four integer digits stay whole' );
  assert.equal( grouped( 10000, 0 ), '10_000', 'five integer digits are grouped' );
  assert.equal( grouped( 1234567.5, 1 ), '1_234_567.5', 'integer groups count leftward from the decimal point' );
  assert.equal( grouped( 0.1234, 4 ), '0.1234', 'four fractional digits stay whole' );
  assert.equal( grouped( 15739.01253, 5 ), '15_739.012_53', 'fractional groups count rightward from the decimal point' );
  assert.equal( grouped( -123456, 0 ), '-123_456', 'the sign is not counted as a digit' );

  assert.equal( getFormattedAccessibleNumberString( 123456, { decimalPlaces: 0, groupDigits: true } ), '123456',
    'accessible strings are never grouped' );
} );

QUnit.test( 'scientific notation mantissa is normalized', assert => {
  const scientific = ( value: number, decimalPlaces: number | null ): string =>
    getFormattedVisualNumberString( value, { useScientificNotation: true, decimalPlaces: decimalPlaces, wrapLTR: false } );

  assert.equal( scientific( 1000, null ), '1 × 10<sup>3</sup>', 'an exact power of ten' );
  assert.equal( scientific( 1e6, null ), '1 × 10<sup>6</sup>', 'another exact power of ten' );
  assert.equal( scientific( 9.996e-13, 2 ), '1.00 × 10<sup>-12</sup>', 'a mantissa that rounds up moves to the next power' );
  assert.equal( scientific( 9996, 2 ), '1.00 × 10<sup>4</sup>', 'rounding up with a positive exponent' );
  assert.equal( scientific( 6.5e-13, 2 ), '6.50 × 10<sup>-13</sup>', 'a mantissa that does not round up is unchanged' );
  assert.equal( scientific( 9.994e-13, 2 ), '9.99 × 10<sup>-13</sup>', 'a mantissa that rounds down stays at its power' );
  assert.equal( scientific( -9.996e-13, 2 ), '-1.00 × 10<sup>-12</sup>', 'a negative value is normalized like its magnitude' );
  assert.equal( scientific( 0, 2 ), '0.00', 'zero has no exponent' );

  assert.equal( getFormattedVisualNumberString( 9.996e-13, {
    useScientificNotation: true,
    fixedScientificExponent: -13,
    decimalPlaces: 2,
    wrapLTR: false
  } ), '10.00 × 10<sup>-13</sup>', 'a fixed exponent is kept even when the mantissa rounds up to the base' );

  assert.equal( stripEmbeddingMarks( getFormattedAccessibleNumberString( 1000, { useScientificNotation: true } ) ), '1 times 10 to the 3 power',
    'accessible strings are normalized too' );
} );

QUnit.test( 'groupDigits on an entry being typed', assert => {
  assert.equal( readable( groupDigits( '' ) ), '', 'empty' );
  assert.equal( readable( groupDigits( '-' ) ), '-', 'lone sign' );
  assert.equal( readable( groupDigits( '.' ) ), '.', 'lone decimal point' );
  assert.equal( readable( groupDigits( '1234' ) ), '1234', 'four digits stay whole' );
  assert.equal( readable( groupDigits( '12345' ) ), '12_345', 'the fifth digit groups the integer' );
  assert.equal( readable( groupDigits( '12345.' ) ), '12_345.', 'trailing decimal point' );
  assert.equal( readable( groupDigits( '-12345.67891' ) ), '-12_345.678_91', 'sign, integer and fraction' );
  assert.equal( readable( groupDigits( '007' ) ), '007', 'leading zeros' );
} );
