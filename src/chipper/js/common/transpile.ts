// Copyright 2024-2026, University of Colorado Boulder

/**
 * Function to support transpiling on the project. See grunt transpile
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import assert from 'assert';
import fs from 'fs';
import _ from 'lodash';
import path from 'path';
import { Dependency } from '../../../perennial-alias/js/browser-and-node/PerennialTypes.js';
import dirname from '../../../perennial-alias/js/common/dirname.js';
import execute from '../../../perennial-alias/js/common/execute.js';
import { getActiveRepos } from '../../../perennial-alias/js/common/repos/getActiveRepos.js';
import { getRepoDirectory, getRepoLocation } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';
import getOption, { isOptionKeyProvided } from '../../../perennial-alias/js/common/getOption.js';
import { getProjectName } from '../../../perennial-alias/js/common/getProject.js';
import optionize from '../../../phet-core/js/optionize.js';
import { PROJECTS_ROOT } from '../../../perennial-alias/js/common/roots.js';

// @ts-expect-error - until we have "type": "module" in our package.json
const __dirname = dirname( import.meta.url );

export type TranspileOptions = {

  // Transpile all repos
  all?: boolean;

  // Delete of the output directory before transpiling
  clean?: boolean;

  // Continue watching all directories and transpile on detected changes.
  live?: boolean;

  // List of repos to transpile, if not doing all
  repos?: Dependency[];

  // suppress any logging output.
  silent?: boolean;
};

export default async function transpile( providedOptions?: TranspileOptions ): Promise<void> {
  const start = Date.now();

  const options = optionize<TranspileOptions>()( {
    all: false,
    silent: false,
    clean: false,
    live: false,
    repos: []
  }, providedOptions );

  assert( options.repos.length > 0 || options.all, 'must include repos or --all' );
  const repos = options.all ? getActiveRepos() : options.repos;

  // We can't use --delete-dir-on-start, because we are operating multiple swc instances in child processes.
  if ( options.clean ) {
    const distPath = path.resolve( __dirname, '../../dist/js' );
    if ( fs.existsSync( distPath ) ) {
      fs.rmSync( distPath, { recursive: true, force: true } );
    }
  }

  // Each chunk becomes one swc command, which must stay under the Windows command line limit.
  // See https://github.com/phetsims/totality/issues/781
  const chunks = _.chunk( repos, 30 );

  !options.silent && console.log( `Transpiling code for ${repos.length} repositories, split into ${chunks.length} chunks...` );

  await Promise.all( chunks.map( ( chunkedRepos: string[] ) => spawnTranspile( chunkedRepos, options.live, options.silent ) ) );

  !options.silent && console.log( 'Finished initial transpilation in ' + ( Date.now() - start ) + 'ms' );
  !options.silent && options.live && console.log( 'Watching...' );
}

// Parse command line options into an object for the module
export function getTranspileCLIOptions(): TranspileOptions {

  const transpileOptions: TranspileOptions = {};

  // command line options override passed-in options
  if ( isOptionKeyProvided( 'project' ) ) {
    transpileOptions.repos = [ getProjectName() ];
  }

  // Takes precedence over repo
  if ( isOptionKeyProvided( 'repos' ) ) {
    transpileOptions.repos = getOption( 'repos' ).split( ',' );
  }

  // Takes precedence over repo and repos
  if ( isOptionKeyProvided( 'all' ) ) {
    transpileOptions.all = getOption( 'all' );
  }

  if ( isOptionKeyProvided( 'watch' ) ) {
    transpileOptions.live = getOption( 'watch' );
    console.log( '--watch is deprecated, use --live instead' );
  }

  if ( isOptionKeyProvided( 'live' ) ) {
    transpileOptions.live = getOption( 'live' );
  }

  if ( isOptionKeyProvided( 'clean' ) ) {
    transpileOptions.clean = getOption( 'clean' );
  }

  if ( isOptionKeyProvided( 'silent' ) ) {
    transpileOptions.silent = getOption( 'silent' );
  }

  return transpileOptions;
}

// Construct the command string with brace expansion
const runnable = process.platform.startsWith( 'win' ) ? 'swc.cmd' : 'swc';
const runnablePath = path.join( `${getRepoLocation( 'chipper' )}/node_modules/.bin/${runnable}` );

/**
 * Identify the brands that are available in the brand directory.
 * NOTE: Adding a new brand requires restarting the watch process
 */
function getBrands(): string[] {
  const pathForBrand = getRepoDirectory( 'brand' );
  const brands = fs.readdirSync( pathForBrand ).filter( file => fs.statSync( path.join( pathForBrand, file ) ).isDirectory() );

  const omitDirectories = [ 'node_modules', '.github', 'js', '.git' ];
  const filteredBrands = brands.filter( brand => !omitDirectories.includes( brand ) );

  assert( filteredBrands.includes( 'phet' ), 'phet brand is required' );
  assert( filteredBrands.includes( 'phet-io' ), 'phet-io brand is required' );
  assert( filteredBrands.includes( 'adapted-from-phet' ), 'adapted-from-phet brand is required' );

  return filteredBrands;
}

// Directories in a sim repo that may contain things for transpilation
// This is used for a top-down search in the initial transpilation and for filtering relevant files in the watch process
const getSubdirectories = ( repo: string ) => {

  const subdirs = [ 'js', 'images', 'mipmaps', 'sounds', 'strings' ];

  repo === 'phet-io-wrappers' && subdirs.push( 'common' );
  repo === 'phet-io-sim-specific' && subdirs.push( 'repos' );
  repo === 'my-solar-system' && subdirs.push( 'shaders' );
  repo === 'alpenglow' && subdirs.push( 'wgsl' );
  repo === 'sherpa' && subdirs.push( 'lib' );
  repo === 'brand' && subdirs.push( ...getBrands() );

  return subdirs.map( subdir => `${getRepoLocation( repo )}/${subdir}/` );
};

const spawnTranspile = ( repos: string[], live: boolean, silent: boolean ) => {
  const argsString = [
    '--config-file', `${getRepoLocation( 'chipper' )}/.swcrc`,
    ..._.flatten( repos.map( repo => getSubdirectories( repo ) ) ),
    '-d', `${getRepoLocation( 'chipper' )}/dist/js/`
  ];

  // This occurrence of "--watch" is accurate, since it is the terminology used by swc
  live && argsString.push( '--watch' );

  silent && argsString.push( '--quiet' );

  const cwd = PROJECTS_ROOT;
  return execute( runnablePath, argsString, cwd, {
    childProcessOptions: {
      stdio: 'inherit'
    }
  } );
};