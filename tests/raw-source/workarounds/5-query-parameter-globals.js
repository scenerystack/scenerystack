// Copyright 2026, University of Colorado Boulder

/**
 * Workaround 5: the raw source reads phet.chipper.queryParameters and the other globals that initialize-globals.js
 * sets. PhET's development HTML preloads that file, and the package build adds an import of it to each file that
 * needs it. It has to run after init().
 *
 * Real fix: globals and preloads as imports, with an explicit load order.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import { importAfterInit } from '../paths.js';

export default () => ( {
  name: 'workaround-5-query-parameter-globals',
  transform: ( code, id ) => importAfterInit( code, id, [
    'import "scenerystack/query-string-machine/js/QueryStringMachine.js";',
    'import "scenerystack/chipper/js/browser/initialize-globals.js";'
  ] )
} );
