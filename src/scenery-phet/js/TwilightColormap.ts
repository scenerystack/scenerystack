// Copyright 2026, University of Colorado Boulder

/**
 * TwilightColormap is a perceptually uniform cyclic colormap specifically designed for wrapping or periodic data.
 * It is included with matplotlib, an open-source data visualization library for Python.
 *
 * Because its colors smoothly cycle and start/end at the exact same shade, twilight is ideal for continuous 360-degree
 * data like phase angles, wind direction, compass headings, time of day, etc. Contrast is uniform over the entire value
 * range, so it works well for color blindness and prints nicely in black-&-white.
 *
 * More at https://matplotlib.org/stable/gallery/color/colormap_reference.html.
 *
 * @author Chris Malley (PixelZoom, Inc.)
 */

import { lerp } from '../../dot/js/util/lerp.js';
import { linear } from '../../dot/js/util/linear.js';
import { roundSymmetric } from '../../dot/js/util/roundSymmetric.js';
import affirm from '../../perennial-alias/js/browser-and-node/affirm.js';
import Color from '../../scenery/js/util/Color.js';

export default class TwilightColormap {

  private constructor() {
    // Not intended for instantiation
  }

  /**
   * Maps any cyclic value in the range [min,max) to a twilight color.
   */
  public static toColor( min: number, max: number, value: number ): Color {
    affirm( value >= min && value < max, `value is out of range: ${value}` );
    const index = Math.floor( linear( min, max, 0, 359, value ) );
    affirm( index >= 0 && index < TWILIGHT_COLORS_360.length, `index is out of range: ${index}` );
    return TWILIGHT_COLORS_360[ index ];
  }

  /**
   * Maps radians to a twilight color.
   * @param radians - The radians to map to a color. This value will be normalized to the range [0, 2π).
   */
  public static radiansToColor( radians: number ): Color {
    const twoPi = 2 * Math.PI;
    const normalizedRadians = ( ( radians % twoPi ) + twoPi ) % twoPi;
    return TwilightColormap.toColor( 0, twoPi, normalizedRadians );
  }
}

// Data structure for RBG color components
type RGB = readonly [ number, number, number ];

// A minimal set of color samples for the twilight colormap. Ordered from lowest to highest phase, equally spaced.
// Values were suggested by WebStorm AI Assistant.
const TWILIGHT_PALETTE: RGB[] = [
  [ 0.885750, 0.850009, 0.887973 ],
  [ 0.786704, 0.736551, 0.875285 ],
  [ 0.659225, 0.614799, 0.824051 ],
  [ 0.521328, 0.491902, 0.745531 ],
  [ 0.384072, 0.368671, 0.642999 ],
  [ 0.261122, 0.246140, 0.514349 ],
  [ 0.190631, 0.174639, 0.371857 ],
  [ 0.184880, 0.079425, 0.213076 ],
  [ 0.277935, 0.050344, 0.094963 ],
  [ 0.417642, 0.090719, 0.079160 ],
  [ 0.562738, 0.177596, 0.119724 ],
  [ 0.695029, 0.299631, 0.183620 ],
  [ 0.808892, 0.446809, 0.287795 ],
  [ 0.894493, 0.618705, 0.457609 ],
  [ 0.941512, 0.779133, 0.674998 ],
  [ 0.885750, 0.850009, 0.887973 ]
];

// Precompute a 360-entry lookup table of Colors by interpolating through TWILIGHT_PALETTE.
// The table can be indexed by integers in the range [0,360) degrees.
const TWILIGHT_COLORS_360: Color[] = Array.from( { length: 360 }, ( _, degrees ) => {
  return sampleTwilightColor( degrees );
} );

/**
 * Converts a value in the range [0,360) degrees to a Color derived from TWILIGHT_PALETTE.
 */
function sampleTwilightColor( degrees: number ): Color {
  affirm( degrees >= 0 && degrees < 360, `invalid degrees: ${degrees}` );

  const scaled = ( degrees / 360 ) * ( TWILIGHT_PALETTE.length - 1 );
  const index = Math.floor( scaled );
  const fraction = scaled - index;

  const color0 = TWILIGHT_PALETTE[ index ];
  const color1 = TWILIGHT_PALETTE[ Math.min( index + 1, TWILIGHT_PALETTE.length - 1 ) ];

  const r = toColorComponent( lerp( color0[ 0 ], color1[ 0 ], fraction ) );
  const g = toColorComponent( lerp( color0[ 1 ], color1[ 1 ], fraction ) );
  const b = toColorComponent( lerp( color0[ 2 ], color1[ 2 ], fraction ) );

  return new Color( r, g, b );
}

/**
 * Maps a value in the range [0,1] to a color component in the range [0,255].
 */
function toColorComponent( value: number ): number {
  affirm( value >= 0 && value <= 1, `invalid value: ${value}` );
  return roundSymmetric( Math.max( 0, Math.min( 1, value ) ) * 255 );
}