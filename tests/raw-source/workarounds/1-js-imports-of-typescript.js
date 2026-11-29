// Copyright 2026, University of Colorado Boulder

/**
 * Workaround 1: legacy .js source files import their TypeScript siblings with a .js extension. Vite resolves that
 * from a .ts importer but not from a .js importer.
 *
 * Real fix: convert the remaining .js source files to TypeScript.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'fs';
import path from 'path';
import { SRC } from '../paths.js';

export default () => ( {
  name: 'workaround-1-js-imports-of-typescript',
  enforce: 'pre',
  resolveId( source, importer ) {
    if ( importer && importer.startsWith( SRC ) && importer.endsWith( '.js' ) && source.startsWith( '.' ) && source.endsWith( '.js' ) ) {
      const file = path.resolve( path.dirname( importer ), source );
      if ( !fs.existsSync( file ) ) {
        for ( const extension of [ '.ts', '.tsx' ] ) {
          const candidate = file.replace( /\.js$/, extension );
          if ( fs.existsSync( candidate ) ) {
            return candidate;
          }
        }
      }
    }
    return null;
  }
} );
