// Copyright 2025-2026, University of Colorado Boulder

/**
 * Holds all of our localizedStrings, so that we can save our phet-io string change state, and update manually during stringTest=dynamic
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import TinyEmitter from '../../../axon/js/TinyEmitter.js';
import type LocalizedString from './LocalizedString.js';

const localizedStrings: LocalizedString[] = [];

let localizedStringChangeBatchDepth = 0;

// FluentContainers use this to perform one update after a batch of localized string changes.
export const localizedStringChangeBatchCompleteEmitter = new TinyEmitter( null, null, null, true );

/**
 * Returns whether localized string changes are currently being applied as a batch.
 */
export const isBatchingLocalizedStringChanges = (): boolean => localizedStringChangeBatchDepth > 0;

/**
 * Applies localized string changes as a batch, so clients can defer expensive work until all changes are complete.
 * Nested batches emit one completion event when the outermost batch finishes.
 *
 * @param callback - applies the localized string changes
 * @returns the value returned by callback
 */
export const batchLocalizedStringChanges = <T>( callback: () => T ): T => {
  localizedStringChangeBatchDepth++;

  try {
    return callback();
  }
  finally {
    localizedStringChangeBatchDepth--;

    if ( localizedStringChangeBatchDepth === 0 ) {
      localizedStringChangeBatchCompleteEmitter.emit();
    }
  }
};

export default localizedStrings;
