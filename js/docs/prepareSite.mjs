// Copyright 2026, University of Colorado Boulder

/**
 * Prepare the interactive examples for MkDocs. Run npm run prepare:site after npm run build.
 * See https://github.com/phetsims/totality/issues/927
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';

// MkDocs publishes docs/ verbatim. Include only the editor files we use, together with their licenses.
const lib = 'community/docs/lib';
const copyLibrary = ( name, files ) => {
  fs.mkdirSync( `${lib}/${name}`, { recursive: true } );
  for ( const file of [ ...files, 'LICENSE' ] ) {
    fs.copyFileSync( `node_modules/${name}/${file}`, `${lib}/${name}/${path.basename( file )}` );
  }
};

copyLibrary( 'codemirror', [
  'lib/codemirror.js', 'lib/codemirror.css', 'theme/monokai.css',
  'mode/javascript/javascript.js', 'mode/xml/xml.js', 'mode/htmlmixed/htmlmixed.js'
] );
copyLibrary( 'js-beautify', [ 'js/lib/beautify-html.js' ] );

// Keep the public bundle URLs, including the source maps, available to existing examples and external users.
for ( const file of fs.readdirSync( 'build/dist' ) ) {
  if ( file.startsWith( 'scenerystack.' ) ) {
    fs.copyFileSync( `build/dist/${file}`, `${lib}/${file}` );
  }
}

// The homepage and both accessible interaction tutorials embed this demo.
await build( {
  root: 'demos/accessible-interaction-demo',
  build: {
    outDir: path.resolve( 'community/docs/demos/accessible-interaction-demo' ),
    emptyOutDir: true
  }
} );
