// Copyright 2026, University of Colorado Boulder

/**
 * QUnit tests for NumberFormatting.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import { getFormattedAccessibleNumberString, getFormattedVisualNumberString, getGroupedIndex, groupDigits } from './NumberFormatting.js';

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

QUnit.test( 'getGroupedIndex', assert => {
  const grouped = groupDigits( '-1234567.89012' );
  assert.equal( readable( grouped ), '-1_234_567.890_12', 'the text under test' );

  // Each plain caret index, mapped into the grouped text and shown with a bar.
  const caretAt = ( index: number ): string => {
    const groupedIndex = getGroupedIndex( grouped, index );
    return readable( `${grouped.slice( 0, groupedIndex )}|${grouped.slice( groupedIndex )}` );
  };
  assert.equal( caretAt( 0 ), '|-1_234_567.890_12', 'start' );
  assert.equal( caretAt( 1 ), '-|1_234_567.890_12', 'after the sign' );
  assert.equal( caretAt( 2 ), '-1|_234_567.890_12', 'at a group boundary, before the separator' );
  assert.equal( caretAt( 3 ), '-1_2|34_567.890_12', 'inside a group' );
  assert.equal( caretAt( 8 ), '-1_234_567|.890_12', 'before the decimal point' );
  assert.equal( caretAt( 12 ), '-1_234_567.890|_12', 'at a fractional group boundary, before the separator' );
  assert.equal( caretAt( 14 ), '-1_234_567.890_12|', 'end' );

  assert.equal( getGroupedIndex( '1234', 3 ), 3, 'ungrouped text maps to itself' );
} );
