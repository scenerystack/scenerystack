// Copyright 2021-2026, University of Colorado Boulder

/**
 * Support gracefully getting a global object to itself. Returns null if the global doesn't exist.
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import affirm from '../../perennial-alias/js/browser-and-node/affirm.js';
import phetCore from './phetCore.js';
import IntentionalAny from './types/IntentionalAny.js';
import { get } from 'lodash-es';

/**
 * If the path exists on the window global, return it, otherwise returns null
 * @param path a path to global, such as 'phet.joist.sim'
 */
const getGlobal = ( path: string ): IntentionalAny | null => {
  affirm( path.trim() === path, 'path must be trimmed' );
  const global = get( window, path );
  return global !== undefined ? global : null;
};

phetCore.register( 'getGlobal', getGlobal );

export default getGlobal;