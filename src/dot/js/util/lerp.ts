// Copyright 2026, University of Colorado Boulder

/**
 * Lerp is short for linear interpolation, a simple math function used to find a value at a specific percentage
 * between two known values.
 *
 * @author Chris Malley (PixelZoom, Inc.)
 */

import dot from '../dot.js';

export function lerp( a: number, b: number, fraction: number ): number {
  return a + ( b - a ) * fraction;
}

dot.register( 'lerp', lerp );