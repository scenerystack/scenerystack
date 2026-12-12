// Copyright 2014-2026, University of Colorado Boulder

/**
 * Removes a single (the first) matching object from an Array.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import affirm from '../../perennial-alias/js/browser-and-node/affirm.js';
import phetCore from './phetCore.js';
import { indexOf } from 'lodash-es';

function arrayRemove<T>( array: T[], toRemove: T ): void {
  affirm( Array.isArray( array ), 'arrayRemove takes an Array' );

  const index = indexOf( array, toRemove );
  affirm( index >= 0, 'item not found in Array' );

  array.splice( index, 1 );
}

phetCore.register( 'arrayRemove', arrayRemove );

export default arrayRemove;