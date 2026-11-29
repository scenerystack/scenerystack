// Copyright 2026, University of Colorado Boulder

/**
 * The part of workaround 6 that runs in the browser, see 6-strings.js. Fills phet.chipper.strings.en from the English
 * string files of the libraries that demo-sim uses.
 *
 * It also removes the other locales that demo-sim's init() asked for. There are no strings for them here, and nothing
 * here supplies their locale data: whatever supplies a locale's strings also supplies its locale data, and without
 * that the library has the data for English only (see chipper's getLocaleData).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import joist from 'scenerystack/joist/joist-strings_en.json';
import sceneryPhet from 'scenerystack/scenery-phet/scenery-phet-strings_en.json';
import sun from 'scenerystack/sun/sun-strings_en.json';
import tambo from 'scenerystack/tambo/tambo-strings_en.json';
import vegas from 'scenerystack/vegas/vegas-strings_en.json';

const chipper = self.phet.chipper;
chipper.strings.en = chipper.strings.en || {};
Object.keys( chipper.strings ).filter( locale => locale !== 'en' ).forEach( locale => delete chipper.strings[ locale ] );
chipper.stringMetadata = chipper.stringMetadata || {};

// { a: { b: { value: 'text' } } } => strings[ 'REQUIREJS_NAMESPACE/a.b' ] = 'text'
const addStrings = ( prefix, node ) => {
  for ( const key of Object.keys( node ) ) {
    const child = node[ key ];
    if ( child && typeof child === 'object' ) {
      if ( typeof child.value === 'string' ) {
        chipper.strings.en[ `${prefix}${key}` ] = child.value;
      }
      else {
        addStrings( `${prefix}${key}.`, child );
      }
    }
  }
};

addStrings( 'JOIST/', joist );
addStrings( 'SCENERY_PHET/', sceneryPhet );
addStrings( 'SUN/', sun );
addStrings( 'TAMBO/', tambo );
addStrings( 'VEGAS/', vegas );
