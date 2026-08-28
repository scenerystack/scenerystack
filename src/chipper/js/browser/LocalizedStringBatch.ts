// Copyright 2026, University of Colorado Boulder

/**
 * Supports applying localized string changes as a batch, so that clients can defer expensive work (like recreating
 * a Fluent bundle) until all of the changes are complete.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import TinyEmitter from '../../../axon/js/TinyEmitter.js';

export default class LocalizedStringBatch {

  // Notifies when a batch of localized string changes completes, so clients can perform one update for the entire
  // batch. The final argument disables the listener limit, since every fluent container adds a listener, one per repo.
  public static readonly batchCompleteEmitter = new TinyEmitter( null, null, null, true );

  // How many batches are currently in progress, so that nested batches can be supported.
  private static batchDepth = 0;

  private constructor() {
    // Not intended for instantiation.
  }

  /**
   * Returns whether localized string changes are currently being applied as a batch.
   */
  public static isBatching(): boolean {
    return LocalizedStringBatch.batchDepth > 0;
  }

  /**
   * Applies localized string changes as a batch, so clients can defer expensive work until all changes are complete.
   * Nested batches emit one completion event when the outermost batch finishes.
   *
   * @param callback - applies the localized string changes
   * @returns the value returned by callback
   */
  public static batch<T>( callback: () => T ): T {
    LocalizedStringBatch.batchDepth++;

    try {
      return callback();
    }
    finally {
      LocalizedStringBatch.batchDepth--;

      if ( LocalizedStringBatch.batchDepth === 0 ) {
        LocalizedStringBatch.batchCompleteEmitter.emit();
      }
    }
  }
}
