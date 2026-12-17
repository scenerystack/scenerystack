// Copyright 2017-2026, University of Colorado Boulder

/**
 * Data structure that keeps track of running average over a given window.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import dot from './dot.js';

class RunningAverage {

  // number of points to average
  private readonly windowSize: number;

  // Used circularly.
  private readonly samples: number[];

  // We add/subtract samples in a circular array pattern using this index.
  private sampleIndex = 0;

  // Total sum of the samples within the window (not yet divided by number of samples)
  private total = 0;

  // number of samples received so far
  private numSamples = 0;

  /**
   * @param windowSize - number of points to average
   */
  public constructor( windowSize: number ) {

    assert && assert( windowSize > 0, 'window size must be positive' );

    this.windowSize = windowSize;
    this.samples = new Array<number>( windowSize );

    this.clear();
  }

  /**
   * Clear the running average.
   */
  public clear(): void {
    this.total = 0;
    this.numSamples = 0;

    // Need to clear all of the samples
    for ( let i = 0; i < this.windowSize; i++ ) {
      this.samples[ i ] = 0;
    }
  }

  /**
   * Gets the current value of the running average.
   */
  public getRunningAverage(): number {
    return this.total / this.numSamples;
  }

  /**
   * Returns whether the number of samples is at least as large as the window size (the buffer is full).
   */
  public isSaturated(): boolean {
    return this.numSamples >= this.windowSize;
  }

  /**
   * Add a data point to the average and return the new running average.
   */
  public updateRunningAverage( sample: number ): number {
    assert && assert( isFinite( sample ) );

    // Limit at the window size
    this.numSamples = Math.min( this.windowSize, this.numSamples + 1 );

    // Remove the old sample (will be 0 if there was no sample yet, due to clear())
    this.total -= this.samples[ this.sampleIndex ];
    assert && assert( isFinite( this.total ) );

    // Add in the new sample
    this.total += sample;
    assert && assert( isFinite( this.total ) );

    // Overwrite in the array and move to the next index
    this.samples[ this.sampleIndex ] = sample;
    this.sampleIndex = ( this.sampleIndex + 1 ) % this.windowSize;

    return this.getRunningAverage();
  }
}

dot.register( 'RunningAverage', RunningAverage );

export default RunningAverage;
