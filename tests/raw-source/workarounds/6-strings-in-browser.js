// Copyright 2026, University of Colorado Boulder

/**
 * The part of workaround 6 that runs in the browser, see 6-strings.js. Fills phet.chipper.strings.en from the English
 * string files of the libraries that demo-sim uses.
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
