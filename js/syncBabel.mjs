// Copyright 2026, University of Colorado Boulder

/**
 * Clones babel, the translated strings at https://github.com/phetsims/babel, into this project's babel/ directory, or
 * pulls it if it is there. Runs as this project's postinstall, so `npm ci` here leaves the package build and the
 * development pages a copy to read. git ignores the directory. See https://github.com/phetsims/totality/issues/904
 *
 * A babel directory without `.git` is a copy detached from its history (a Design Lab sandbox copies only the locale
 * data that way); it has nothing to pull from and is left alone.
 *
 * Must remain plain Node, with no dependencies, since it runs before or while the packages are installed. Its presence
 * in a commit also tells the release tooling that the commit keeps babel here, see branchLayout.ts.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BABEL_URL = 'https://github.com/phetsims/babel.git';

// This project's directory, which holds babel/
const PROJECT_DIRECTORY = path.resolve( path.dirname( fileURLToPath( import.meta.url ) ), '..' );
const BABEL_DIRECTORY = path.join( PROJECT_DIRECTORY, 'babel' );

/**
 * Runs a command with its output shown, and rejects unless it exits with 0.
 * @param {string} cmd
 * @param {string[]} args
 * @param {string} cwd
 * @returns {Promise<void>}
 */
const spawnAsync = ( cmd, args, cwd ) => new Promise( ( resolve, reject ) => {
  const child = spawn( cmd, args, { cwd: cwd, stdio: 'inherit', shell: process.platform === 'win32' } );
  child.on( 'exit', code => code === 0 ? resolve() : reject( new Error( `${cmd} ${args.join( ' ' )} in ${cwd} exited ${code}` ) ) );
  child.on( 'error', reject );
} );

// Both git commands are quiet: the clone's progress meter and the pull's diffstat are thousands of translation files'
// worth of output that nobody reads. One line each says what happened.
if ( !existsSync( BABEL_DIRECTORY ) ) {
  await spawnAsync( 'git', [ 'clone', '--quiet', BABEL_URL, BABEL_DIRECTORY ], PROJECT_DIRECTORY );
  console.log( 'babel: cloned' );
}
else if ( !existsSync( path.join( BABEL_DIRECTORY, '.git' ) ) ) {
  console.log( 'babel: a copy without history, left as it is' );
}
else {
  await spawnAsync( 'git', [ 'pull', '--quiet' ], BABEL_DIRECTORY );
  console.log( 'babel: pulled' );
}
