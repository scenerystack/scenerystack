// Copyright 2026, University of Colorado Boulder

/**
 * Serves the library source to the hand-written playground pages, such as src/scenery/tests/playground.html, with no
 * build step: Vite transpiles each TypeScript file as the browser asks for it, and resolves the npm packages that the
 * source imports. Run it with `npm run playgrounds` from the SceneryStack project. See README.md.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const PROJECT = path.resolve( path.dirname( fileURLToPath( import.meta.url ) ), '../..' );
const SRC = path.join( PROJECT, 'src' );

export default defineConfig( {

  // The project is the root, so a page's URL is its path in the project
  root: PROJECT,
  appType: 'mpa',

  // The demos and templates import the built npm package, which may not exist in a source checkout.
  optimizeDeps: {
    entries: [ 'src/*/tests/**/*.html', 'src/*/examples/**/*.html' ]
  },
  plugins: [
    {
      // The source imports every module with a .js extension, including the ones written in TypeScript. Vite finds
      // the TypeScript file when the importer is TypeScript, but not when it is JavaScript or a page's inline script.
      name: 'js-imports-of-typescript',
      enforce: 'pre',
      resolveId( source, importer ) {
        if ( importer && importer.startsWith( SRC ) && source.startsWith( '.' ) && source.endsWith( '.js' ) ) {
          const file = path.resolve( path.dirname( importer.split( '?' )[ 0 ] ), source );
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
    }
  ]
} );
