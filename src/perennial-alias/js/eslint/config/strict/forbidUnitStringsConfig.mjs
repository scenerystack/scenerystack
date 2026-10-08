// Copyright 2026, University of Colorado Boulder

/**
 * ESLint configuration that forbids a unit's name as a quoted string literal in sim code, so that units reach a
 * Property, a NumberControl or a readout only as the shared Unit instances in scenery-phet/js/units/. The names are
 * read from axon's list of unit names at lint time, so a unit added there is forbidden as text here without a second
 * edit. Only the sim's implementation under js/ is held to this; a design under specs/ may still name a unit as data.
 *
 * Part of the strict sim configuration (see strictSimEslintConfig.mjs), which a sim adopts by spreading it into its own
 * lint configuration.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'node:fs';

/** The unit names, exactly as axon spells them. */
export const unitNames = ( () => {
  const source = fs.readFileSync( new URL( '../../../../../axon/js/units.ts', import.meta.url ), 'utf8' );
  const start = source.indexOf( 'const UnitsValues = [' );
  const end = source.indexOf( '] as const;', start );
  if ( start < 0 || end < 0 ) {
    throw new Error( 'axon/js/units.ts no longer declares UnitsValues as an `as const` array; update forbidUnitStringsConfig.mjs' );
  }

  // Each entry is a single-quoted literal on its own line; JSON.parse resolves the \u escapes the file uses for
  // symbols like the degree sign.
  const names = [ ...source.slice( start, end ).matchAll( /^\s*'((?:[^'\\]|\\.)*)'/gmu ) ].map( match => JSON.parse( `"${match[ 1 ]}"` ) );
  if ( names.length < 50 ) {
    throw new Error( `expected axon/js/units.ts to declare dozens of unit names, found ${names.length}; update forbidUnitStringsConfig.mjs` );
  }
  return names;
} )();

/**
 * A regular expression matching the name as a complete single-, double- or backtick-quoted literal.
 *
 * @param {string} name - a unit name
 * @returns {RegExp}
 */
export const quotedUnitPattern = name => new RegExp( `(['"\`])${name.replace( /[.*+?^${}()|[\]\\/]/g, '\\$&' )}\\1`, 'u' );

export default [
  {
    files: [ 'js/**/*.ts' ],
    rules: {
      'phet/additional-bad-text': [
        'error',
        {
          forbiddenTextObjects: unitNames.map( name => ( {
            id: `'${name}' is a unit name as a string; use the Unit exported from scenery-phet/js/units/ instead`,
            regex: quotedUnitPattern( name )
          } ) )
        }
      ]
    }
  }
];
