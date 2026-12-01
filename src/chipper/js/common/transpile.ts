// Copyright 2024-2026, University of Colorado Boulder

/**
 * Function to support transpiling on the project. See grunt transpile
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import assert from 'assert';
import esbuild from 'esbuild';
import fs from 'fs';
import _ from 'lodash';
import path from 'path';
import { Dependency } from '../../../perennial-alias/js/browser-and-node/PerennialTypes.js';
import dirname from '../../../perennial-alias/js/common/dirname.js';
import execute from '../../../perennial-alias/js/common/execute.js';
import { getActiveRepos } from '../../../perennial-alias/js/common/repos/getActiveRepos.js';
import { getRepoDirectory, getRepoLocation } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';
import getOption, { isOptionKeyProvided } from '../../../perennial-alias/js/common/getOption.js';
import { bundleNpmImport, getNpmImportNames, rewriteNpmImports } from '../../../perennial-alias/js/common/npmImports.js';
import { writeFileIfChanged } from '../../../perennial-alias/js/common/writeFileIfChanged.js';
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

  // After the clean, which would delete the bundles
  const npmImportNames = await bundleNpmImports();

  const swcProcesses = chunks.map( ( chunkedRepos: string[] ) => spawnTranspile( chunkedRepos, options.live, options.silent ) );

  // Reads every source file, so it is done while swc is working
  const npmImporters = getNpmImporters( repos, npmImportNames );

  if ( options.live ) {

    // swc does not exit in this mode, and it writes an output file again whenever its source changes. So rewrite each
    // of these output files whenever it is written. A source file that starts to import an npm package while this is
    // running is not noticed until the next run.
    npmImporters.forEach( outputFile => {
      fs.watchFile( path.join( PROJECTS_ROOT, outputFile ), { interval: 200 }, () => rewriteNpmImporter( outputFile, npmImportNames ) );
    } );
  }

  await Promise.all( swcProcesses );

  npmImporters.forEach( outputFile => rewriteNpmImporter( outputFile, npmImportNames ) );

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

/**
 * npm packages in the transpiled output
 *
 * Library source may import an npm package by name, such as `import FlatQueue from 'flatqueue'`. swc prints that
 * import as it is. A bundler resolves it, so sim builds, which start from chipper/dist/js, work. A browser cannot
 * resolve it, and chipper/dist/js is also served to browsers as static files, by servers that do not rewrite it:
 * withServer for the PhET-iO API, and continuous testing.
 *
 * So each package that the source may import is bundled into one ES module at chipper/dist/js/npm-imports/, and in
 * each output file that imports one, the name is replaced by a relative path to that module. Every other output file
 * is left exactly as swc wrote it. Sim builds then bundle the same module that a browser loads.
 *
 * See npmImports.ts for the servers that transpile one file at a time, which rewrite the import as they serve it.
 * See https://github.com/phetsims/totality/issues/842
 */

// Where the npm packages are bundled, relative to the projects directory
const NPM_IMPORTS_DIRECTORY = `${getRepoLocation( 'chipper' )}/dist/js/npm-imports`;

const SOURCE_EXTENSION = /\.(ts|tsx|jsx|mts|js|mjs)$/;

/**
 * Bundles each npm package that the source may import into one ES module.
 *
 * @returns the names of the packages
 */
const bundleNpmImports = async (): Promise<string[]> => {
  const sceneryStackProject = path.join( PROJECTS_ROOT, 'scenerystack' );
  const names = getNpmImportNames( sceneryStackProject );

  for ( const name of names ) {
    let bundle: string;
    try {
      bundle = await bundleNpmImport( esbuild, name, sceneryStackProject );
    }
    catch( e ) {
      throw new Error( `Could not bundle the npm package ${name}. Is it installed? Run npm ci in projects/simstack. ${e}` );
    }
    writeFileIfChanged( `${NPM_IMPORTS_DIRECTORY}/${name}.js`, bundle );
  }
  return names;
};

/**
 * Finds the source files that import an npm package by name, and returns where swc writes each one.
 *
 * @returns output files, relative to the projects directory
 */
const getNpmImporters = ( repos: string[], npmImportNames: string[] ): string[] => {
  const importers: string[] = [];

  // A quick test that rules out nearly every file: a package name in quotes, or at the start of a quoted path
  const escapedNames = npmImportNames.map( name => name.replace( /[.*+?^${}()|[\]\\/]/g, '\\$&' ) );
  const quotedName = new RegExp( `['"](?:${escapedNames.join( '|' )})['"/]` );

  for ( const directory of _.flatten( repos.map( repo => getSubdirectories( repo ) ) ) ) {
    const absoluteDirectory = path.join( PROJECTS_ROOT, directory );
    if ( !fs.existsSync( absoluteDirectory ) ) {
      continue;
    }

    for ( const entry of fs.readdirSync( absoluteDirectory, { recursive: true, withFileTypes: true } ) ) {
      if ( !entry.isFile() || !SOURCE_EXTENSION.test( entry.name ) ) {
        continue;
      }
      const file = path.join( entry.parentPath, entry.name );
      const code = fs.readFileSync( file, 'utf8' );

      // See whether a rewrite would change the file
      if ( quotedName.test( code ) && rewriteNpmImports( code, npmImportNames, () => '' ) !== code ) {
        const outputFile = path.relative( PROJECTS_ROOT, file ).split( path.sep ).join( '/' ).replace( SOURCE_EXTENSION, '.js' );
        importers.push( `${getRepoLocation( 'chipper' )}/dist/js/${outputFile}` );
      }
    }
  }
  return importers;
};

/**
 * In one output file, replaces each npm package name in an import with a relative path to its bundle. A file that is
 * already rewritten is not changed.
 *
 * @param outputFile - relative to the projects directory
 */
const rewriteNpmImporter = ( outputFile: string, npmImportNames: string[] ): void => {
  const absoluteFile = path.join( PROJECTS_ROOT, outputFile );
  if ( !fs.existsSync( absoluteFile ) ) {
    return;
  }
  const code = fs.readFileSync( absoluteFile, 'utf8' );
  const rewritten = rewriteNpmImports( code, npmImportNames, specifier => {
    return path.posix.relative( path.posix.dirname( outputFile ), `${NPM_IMPORTS_DIRECTORY}/${specifier}.js` );
  } );
  if ( rewritten !== code ) {
    fs.writeFileSync( absoluteFile, rewritten );
  }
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