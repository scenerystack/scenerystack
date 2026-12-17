// Copyright 2019-2026, University of Colorado Boulder

/**
 * Statistics functions for Dot.
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import dot from './dot.js';

export type BoxPlotValues = {
  q1: number;
  median: number;
  q3: number;
};

export type BoxPlotLimits = {
  lowerLimit: number;
  upperLimit: number;
};

const Stats = {

  /**
   * Inspired by https://stackoverflow.com/questions/30893443/highcharts-boxplots-how-to-get-five-point-summary
   * NOTE: This sorts the provided array in place.
   * @returns null if the array is empty
   */
  getPercentile( numbers: number[], percentile: number ): number | null {
    assert && assert( Array.isArray( numbers ) );
    assert && numbers.forEach( n => assert && assert( typeof n === 'number' ) );

    if ( numbers.length === 0 ) {
      return null;
    }

    numbers.sort( ( a, b ) => a - b );
    const index = ( percentile / 100 ) * numbers.length;
    let result: number;

    // for integers
    if ( Math.floor( index ) === index ) {
      result = ( numbers[ ( index - 1 ) ] + numbers[ index ] ) / 2;
    }
    else {

      // for decimal
      result = numbers[ Math.floor( index ) ];
    }
    return result;
  },

  /**
   * Get the median from an unsorted array of numbers
   *
   * @param numbers - (un)sorted array
   * @returns null if array is empty
   */
  median( numbers: number[] ): number | null {
    return Stats.getPercentile( numbers, 50 );
  },

  /**
   * see https://www.whatissixsigma.net/box-plot-diagram-to-identify-outliers/ for formulas
   */
  getBoxPlotValues( numbers: number[] ): BoxPlotValues {
    assert && assert( numbers.length >= 4, 'need at least 4 values to calculate quartiles' );

    // The percentiles are non-null because the array is non-empty.
    return {
      q1: Stats.getPercentile( numbers, 25 )!,
      median: Stats.getPercentile( numbers, 50 )!,
      q3: Stats.getPercentile( numbers, 75 )!
    };
  },

  /**
   * Get the limits for a data set
   */
  getBoxPlotLimits( numbers: number[] ): BoxPlotLimits {
    assert && assert( Array.isArray( numbers ) );
    assert && assert( numbers.length >= 4, 'need at least 4 values to calculate data limits' );
    assert && numbers.forEach( n => assert && assert( typeof n === 'number' ) );

    const quartiles = Stats.getBoxPlotValues( numbers );

    // calculate inter-quartile range
    const iqr = quartiles.q3 - quartiles.q1;

    const lowerLimit = quartiles.q1 - 1.5 * iqr;
    const upperLimit = quartiles.q3 + 1.5 * iqr;
    return {
      lowerLimit: lowerLimit,
      upperLimit: upperLimit
    };
  }
};

dot.register( 'Stats', Stats );

export default Stats;
