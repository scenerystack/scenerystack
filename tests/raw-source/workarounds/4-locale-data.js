// Copyright 2026, University of Colorado Boulder

/**
 * Workaround 4: the raw source reads phet.chipper.localeData, which PhET's string preload fetches from babel and the
 * package build generates as a module.
 *
 * Real fix: locale data as an import.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'fs';
import path from 'path';
import { BABEL, fsURL } from '../paths.js';

const LOCALE_DATA = path.join( BABEL, 'localeData.json' );

export default () => {

  // Checked here because the dev server answers a missing file with a page, which fails later as a JSON syntax error.
  if ( !fs.existsSync( LOCALE_DATA ) ) {
    throw new Error( `${LOCALE_DATA} is missing; the harness needs babel, see projects/simstack` );
  }

  return {
    name: 'workaround-4-locale-data',
    transformIndexHtml: () => [ {
      tag: 'script',
      injectTo: 'head',

      // Synchronous, so that it is done before the module scripts run
      children: `( () => {
  const request = new XMLHttpRequest();
  request.open( 'GET', ${JSON.stringify( fsURL( LOCALE_DATA ) )}, false );
  request.send();
  self.phet = self.phet || {};
  self.phet.chipper = self.phet.chipper || {};
  self.phet.chipper.localeData = JSON.parse( request.responseText );
} )();`
    } ]
  };
};
