// Copyright 2024-2026, University of Colorado Boulder

/**
 * Function to support transpiling on the project. See grunt transpile
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import { transform, transformFile } from '@swc/core';
import assert from 'assert';
import esbuild from 'esbuild';
import fs from 'fs';
import _ from 'lodash';
import os from 'os';
import path from 'path';
import { Dependency } from '../../../perennial-alias/js/browser-and-node/PerennialTypes.js';
import dirname from '../../../perennial-alias/js/common/dirname.js';
import { getActiveRepos } from '../../../perennial-alias/js/common/repos/getActiveRepos.js';
import { getRepoDirectory, getRepoLocation } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';
import getOption, { isOptionKeyProvided } from '../../../perennial-alias/js/common/getOption.js';
import { bundleNpmImport, getNpmImportNames, getNpmImportPackagesFile, NPM_IMPORTS_DIRECTORY, rewriteNpmImports } from '../../../perennial-alias/js/common/npmImports.js';
import { resolveBarrelImportsInSourceFile } from '../../../perennial-alias/js/common/sceneryStackImports.js';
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

  !options.silent && console.log( `Transpiling code for ${repos.length} repositories...` );

  // After the clean, which would delete the bundles
  const npmImportNames = await bundleNpmImports();

  const files = getSourceFiles( repos );
  const failures = await transpileFiles( files, npmImportNames );
  if ( failures.length > 0 ) {
    throw new Error( `Failed to transpile ${failures.length} of ${files.length} files:\n${failures.join( '\n' )}` );
  }

  !options.silent && console.log( `Transpiled ${files.length} files in ${Date.now() - start}ms` );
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

  // The development server transpiles on request, so nothing needs a transpiler that keeps running.
  // See https://github.com/phetsims/totality/issues/860
  if ( isOptionKeyProvided( 'live' ) || isOptionKeyProvided( 'watch' ) ) {
    throw new Error( 'transpile no longer has --live. Use the development server, which transpiles on request, or run transpile again.' );
  }

  if ( isOptionKeyProvided( 'clean' ) ) {
    transpileOptions.clean = getOption( 'clean' );
  }

  if ( isOptionKeyProvided( 'silent' ) ) {
    transpileOptions.silent = getOption( 'silent' );
  }

  return transpileOptions;
}

/**
 * Identify the brands that are available in the brand directory.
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
 * is exactly what swc returned. Sim builds then bundle the same module that a browser loads.
 *
 * See npmImports.ts for the servers that transpile one file at a time, which rewrite the import as they serve it.
 * See https://github.com/phetsims/totality/issues/842
 */

// The SceneryStack project, which holds the barrel and the npm packages
const SCENERYSTACK_PROJECT = path.join( PROJECTS_ROOT, 'scenerystack' );

// Where the output goes, relative to the projects directory. A source file's output has the same path under it.
const OUTPUT_DIRECTORY = `${getRepoLocation( 'chipper' )}/dist/js`;

// The files that are transpiled. Every one becomes a .js file.
const SOURCE_EXTENSION = /\.(js|jsx|es6|es|mjs|ts|tsx|cts|mts)$/;

/**
 * Bundles each npm package that the source may import into one ES module.
 *
 * @returns the names of the packages
 */
const bundleNpmImports = async (): Promise<string[]> => {
  const names = getNpmImportNames( SCENERYSTACK_PROJECT );

  for ( const name of names ) {
    let bundle: Awaited<ReturnType<typeof bundleNpmImport>>;
    try {
      bundle = await bundleNpmImport( esbuild, name, SCENERYSTACK_PROJECT );
    }
    catch( e ) {
      throw new Error( `Could not bundle the npm package ${name}. Is it installed? Run npm ci in projects/simstack. ${e}` );
    }
    const bundleFile = `${NPM_IMPORTS_DIRECTORY}/${name}.js`;
    writeFileIfChanged( bundleFile, bundle.text );
    writeFileIfChanged( getNpmImportPackagesFile( bundleFile ), JSON.stringify( bundle.packages, null, 2 ) );
  }
  return names;
};

/**
 * Finds the source files of repos.
 *
 * @returns files, relative to the projects directory, with forward slashes
 */
const getSourceFiles = ( repos: string[] ): string[] => {
  const files: string[] = [];
  for ( const directory of _.flatten( repos.map( repo => getSubdirectories( repo ) ) ) ) {
    const absoluteDirectory = path.join( PROJECTS_ROOT, directory );
    if ( !fs.existsSync( absoluteDirectory ) ) {
      continue;
    }
    for ( const entry of fs.readdirSync( absoluteDirectory, { recursive: true, withFileTypes: true } ) ) {
      const file = path.relative( PROJECTS_ROOT, path.join( entry.parentPath, entry.name ) ).split( path.sep ).join( '/' );

      // Nothing that is hidden, or in a hidden directory
      if ( entry.isFile() && SOURCE_EXTENSION.test( entry.name ) && !file.split( '/' ).some( part => part.startsWith( '.' ) ) ) {
        files.push( file );
      }
    }
  }
  return files;
};

/**
 * Transpiles one source file to its output file, in three steps:
 *
 * 1. In the source, each import from the SceneryStack barrel is replaced by imports of the files that the names come
 *    from, because the barrel is never loaded. The output of a file is at the same path under the output directory as
 *    its source is under the projects directory, so the relative paths that suit the source also suit the output.
 *    See sceneryStackImports.ts
 * 2. swc transpiles it.
 * 3. In the output, each npm package name in an import is replaced by a relative path to its bundle.
 *
 * @param file - relative to the projects directory, with forward slashes
 * @param npmImportNames - from bundleNpmImports
 * @param quotedNpmImportName - a quick test that rules out nearly every file for step 3
 */
const transpileFile = async ( file: string, npmImportNames: string[], quotedNpmImportName: RegExp ): Promise<void> => {
  const absoluteFile = path.join( PROJECTS_ROOT, file );
  const outputFile = `${OUTPUT_DIRECTORY}/${file.replace( SOURCE_EXTENSION, '.js' )}`;
  const absoluteOutputFile = path.join( PROJECTS_ROOT, outputFile );

  const source = await fs.promises.readFile( absoluteFile, 'utf8' );
  const resolved = resolveBarrelImportsInSourceFile( source, absoluteFile, SCENERYSTACK_PROJECT );

  const swcOptions = {
    filename: file,
    cwd: PROJECTS_ROOT,
    configFile: path.join( PROJECTS_ROOT, getRepoLocation( 'chipper' ), '.swcrc' ),

    // The source, as the inline source map names it: relative to the output file
    sourceFileName: path.posix.relative( path.posix.dirname( outputFile ), file ),
    outputPath: absoluteOutputFile
  };

  // A file with nothing replaced is read by swc itself, as the swc command line does
  const output = resolved === source ? await transformFile( absoluteFile, swcOptions ) : await transform( resolved, swcOptions );

  const code = quotedNpmImportName.test( output.code ) ? rewriteNpmImports( output.code, npmImportNames, specifier => {
    return path.posix.relative( path.posix.dirname( outputFile ), `${NPM_IMPORTS_DIRECTORY}/${specifier}.js` );
  } ) : output.code;

  await fs.promises.mkdir( path.dirname( absoluteOutputFile ), { recursive: true } );
  await fs.promises.writeFile( absoluteOutputFile, code );
};

/**
 * Transpiles source files, several at a time.
 *
 * @param files - relative to the projects directory, with forward slashes
 * @param npmImportNames - from bundleNpmImports
 * @returns a description of each file that failed
 */
const transpileFiles = async ( files: string[], npmImportNames: string[] ): Promise<string[]> => {

  // A package name in quotes, or at the start of a quoted path
  const escapedNames = npmImportNames.map( name => name.replace( /[.*+?^${}()|[\]\\/]/g, '\\$&' ) );
  const quotedNpmImportName = new RegExp( `['"](?:${escapedNames.join( '|' )})['"/]` );

  const failures: string[] = [];
  let next = 0;
  const work = async (): Promise<void> => {
    while ( next < files.length ) {
      const file = files[ next++ ];
      try {
        await transpileFile( file, npmImportNames, quotedNpmImportName );
      }
      catch( e ) {
        failures.push( `${file}: ${e instanceof Error ? e.message : e}` );
      }
    }
  };
  await Promise.all( _.times( Math.max( 2, os.cpus().length ), () => work() ) );
  return failures;
};
