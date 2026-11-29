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

// Marks the end of the imports that importAfterInit has added, so that each call adds below the one before
const AFTER_INIT_END = '// end of the imports added after init';

/**
 * Adds import lines to the demo's assert.ts, after its import of init.js. ES imports hoist, so this is the only way to
 * run something after init() and before the rest of the library loads. Workarounds that use this run in the order
 * vite.config.js lists them.
 */
export const importAfterInit = ( code, id, importLines ) => {
  if ( id !== path.join( GENERATED, 'src/assert.ts' ) ) {
    return null;
  }
  if ( !code.includes( AFTER_INIT_END ) ) {
    const anchor = 'import "./init.js";';
    if ( !code.includes( anchor ) ) {
      throw new Error( `demo-sim's assert.ts no longer contains ${anchor}; update importAfterInit` );
    }
    code = code.replace( anchor, `${anchor}\n${AFTER_INIT_END}` );
  }
  return code.replace( AFTER_INIT_END, `${importLines.join( '\n' )}\n${AFTER_INIT_END}` );
};
