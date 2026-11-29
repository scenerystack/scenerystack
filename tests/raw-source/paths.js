// Copyright 2026, University of Colorado Boulder

/**
 * Where the harness finds things, relative to this file.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import path from 'path';
import { fileURLToPath } from 'url';

export const HARNESS = path.dirname( fileURLToPath( import.meta.url ) );
export const PROJECT = path.resolve( HARNESS, '../..' );
export const TOTALITY = path.resolve( PROJECT, '../..' );

// The raw library source
export const SRC = path.join( PROJECT, 'src' );

// The hand-written package files (init, assert, onReadyToLaunch), which import as if they sat inside SRC
export const STUB = path.join( PROJECT, 'stub-src' );

// The generated entry-point barrels, which exist only after the package build
export const BARRELS = path.join( PROJECT, 'build/src' );

export const DEMO = path.join( PROJECT, 'demos/demo-sim' );
export const GENERATED = path.join( HARNESS, 'generated' );
export const BABEL = path.join( TOTALITY, 'projects/simstack/sim-tooling/babel' );

/**
 * The URL at which the Vite dev server serves a file that is outside its root.
 */
export const fsURL = file => `/@fs${file}`;

// Marks the end of the imports that importAtStartUp has added, so that each call adds below the one before
const START_UP_END = '// end of the imports added at start-up';

/**
 * Adds import lines to the demo's assert.ts, after its imports of init.js and of the package's assert module, which
 * defines the global `assert`. ES imports hoist, so this is the only way to run something after those two and before
 * the rest of the library loads. Workarounds that use this run in the order vite.config.js lists them.
 */
export const importAtStartUp = ( code, id, importLines ) => {
  if ( id !== path.join( GENERATED, 'src/assert.ts' ) ) {
    return null;
  }
  if ( !code.includes( START_UP_END ) ) {
    const anchor = /^import \{ enableAssert \} from "scenerystack\/scenerystack\/assert\.js";$/m;
    if ( !anchor.test( code ) || code.indexOf( 'import "./init.js";' ) === -1 || code.indexOf( 'import "./init.js";' ) > code.search( anchor ) ) {
      throw new Error( 'demo-sim\'s assert.ts no longer imports init.js and then the assert module; update importAtStartUp' );
    }
    code = code.replace( anchor, match => `${match}\n${START_UP_END}` );
  }
  return code.replace( START_UP_END, `${importLines.join( '\n' )}\n${START_UP_END}` );
};
