// Copyright 2026, University of Colorado Boulder

/**
 * Runs demo-sim on the raw library source: no package build output, no transforms of library files.
 * See README.md, and https://github.com/phetsims/totality/issues/833
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import path from 'path';
import { defineConfig } from 'vite';
import raw from 'vite-raw-plugin';
import { SRC, STUB, TOTALITY } from './paths.js';
import jsImportsOfTypeScript from './workarounds/1-js-imports-of-typescript.js';
import assertPreload from './workarounds/3-assert-preload.js';
import localeData from './workarounds/4-locale-data.js';
import queryParameterGlobals from './workarounds/5-query-parameter-globals.js';
import strings from './workarounds/6-strings.js';
import sherpaPreloads from './workarounds/7-sherpa-preloads.js';

// Everything the raw source needs that a standard bundler does not give it. The goal of #833 is for this list to be
// empty. Number 2 (isProduction and isDevelopment as generated files) is already gone.
const workarounds = [
  jsImportsOfTypeScript(),
  assertPreload(),
  localeData(),
  queryParameterGlobals(),
  strings(),
  sherpaPreloads()
];

export default defineConfig( {
  base: './',
  resolve: {
    alias: [
      { find: /^scenerystack\/scenerystack\/(.*)$/, replacement: `${STUB}/scenerystack/$1` },
      { find: /^scenerystack\/(.*)$/, replacement: `${SRC}/$1` }
    ]
  },
  server: {
    fs: { allow: [ TOTALITY ] }
  },
  plugins: [
    {
      // Not a workaround for the source, but for where it sits: the stub-src files import '../<repo>/...' as if they
      // were inside src/scenerystack/, which is where the package build copies them.
      name: 'stub-src-relative-imports',
      enforce: 'pre',
      resolveId( source, importer ) {
        if ( importer && importer.startsWith( `${STUB}/scenerystack/` ) && source.startsWith( '../' ) ) {
          const relative = path.relative( `${STUB}/scenerystack`, path.dirname( importer ) );
          return this.resolve( path.resolve( `${SRC}/scenerystack`, relative, source ), importer, { skipSelf: true } );
        }
        return null;
      }
    },
    ...workarounds,
    raw( { fileRegex: /\.ftl$/ } )
  ]
} );
