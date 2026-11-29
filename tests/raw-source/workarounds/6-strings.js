// Copyright 2026, University of Colorado Boulder

/**
 * Workaround 6: the raw source reads its strings from phet.chipper.strings, which PhET's string preload fills at
 * start-up and the package build replaces with one generated module per string. init() resets phet.chipper.strings,
 * so this has to run after it. English only.
 *
 * Real fix: the string system, see https://github.com/phetsims/totality/issues/818 and
 * https://github.com/phetsims/totality/issues/674
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import path from 'path';
import { HARNESS, importAfterInit } from '../paths.js';

export default () => ( {
  name: 'workaround-6-strings',
  transform: ( code, id ) => importAfterInit( code, id, [
    `import ${JSON.stringify( path.join( HARNESS, 'workarounds/6-strings-in-browser.js' ) )};`
  ] )
} );
