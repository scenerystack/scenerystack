// Copyright 2024-2026, University of Colorado Boulder

/**
 * Experimental build of scenery stack
 * @author Jonathan Olson (PhET Interactive Simulations)
 *
 * Run as the following at the root of scenerystack:
 *
 * `npm run build`
 *
 * The repos are read from src/, where they are developed, and are never changed. Everything the build makes goes in
 * build/, which git ignores and which is laid out as the published package: build/src/ holds the patched copy of the
 * repos, starting from the hand-written files in stub-src/, and build/dist/ holds the compiled output. The build
 * works from inside build/. See https://github.com/phetsims/totality/issues/821
 *
 * The build also reads babel, the translated strings, which is a clone of its own. See findBabelDirectory for where it
 * looks, or pass --babel=<path>.
 *
 * Use local references to build/ for testing.
 *
 * Then for publishing, from build/:
 *
 * `npm pack --dry-run` (to see what files will be included)
 * `npm version patch` (or minor/major)
 * `npm publish` (once ready)
 * OR IF it is a prelease:
 * manually patch version
 * `npm publish --tag next`
 *
 * Conditional exports (development/others) used in bundlers:
 * - https://vite.dev/config/shared-options#resolve-conditions
 * - https://webpack.js.org/guides/package-exports/
 * - https://parceljs.org/features/dependency-resolution/
 * We are using that instead of import.meta.env.PROD / process.env.NODE_ENV
 * because of broader support.
 * Note: could use PURE annotations in the future:
 *   https://github.com/javascript-compiler-hints/compiler-notations-spec/blob/main/pure-notation-spec.md
 */

// Because it doesn't like scenerystack URLs
/* eslint-disable phet/todo-should-have-issue */

// Because we can't use IntentionalAny
/* eslint-disable @typescript-eslint/no-explicit-any */

// TODO: we should be able to split this file into modules

import fs from 'fs';
import _ from 'lodash';
import os from 'os';
import path from 'path';
import ts from 'typescript';
import pascalCase from '../src/chipper/js/common/pascalCase.js';
import execute from '../src/perennial-alias/js/common/execute.js';
import { allowedNamespaces } from './data/allowedNamespaces.js';
import { exportedNamespaces } from './data/exportedNamespaces.js';
import { scenerystackRepos } from './data/scenerystackRepos.js';
import { skipDeprecatedModules } from './data/skipDeprecatedModules.js';
import { getExportNames } from './typescript/getExportNames.js';
import { writeDependencies } from './writeDependencies.js';
import { excludedSourcePaths } from './data/excludedSourcePaths.js';
import ChipperStringUtils from '../src/chipper/js/common/ChipperStringUtils.js';
import { createFluentEntryMap, getFluentInternalReferences } from '../src/chipper/js/modulify/getFluentInternalReferences.js';

type Repo = string;

const repos = scenerystackRepos;

// The scenerystack project, which holds this build script in js/
const PROJECT_DIRECTORY = path.resolve( __dirname, '..' );

// Where everything the build makes goes. The build runs from inside it, so the relative paths below start here.
const BUILD_DIRECTORY = path.join( PROJECT_DIRECTORY, 'build' );

// The repos as they are developed, relative to the build directory. The build reads them and never writes to them.
const SOURCE_DIRECTORY = '../src';

// The option that says where babel is, for a clone that is in none of the places the build looks
const BABEL_OPTION = '--babel=';

/**
 * Finds babel, the public repository of translated strings at https://github.com/phetsims/babel. It is data that the
 * build reads, and is not part of this project, so it is a clone of its own. The build looks, in order, at the path
 * given with --babel=, where a checkout of totality keeps it, a clone inside this project (which git ignores), and a
 * clone beside this project. It says nothing about where it looked unless it finds none, since most who build
 * scenerystack have no checkout of totality.
 *
 * The first of those places, ../simstack/sim-tooling/babel, is the one to recommend, because it is the only one the
 * development server's pages also read translated strings from (see load-unbuilt-strings.js). Without babel those
 * pages run in English only, but this build cannot run. See https://github.com/phetsims/totality/issues/838
 *
 * @returns the absolute path of the babel clone
 */
const findBabelDirectory = (): string => {
  const hasBabel = ( directory: string ) => fs.existsSync( path.join( directory, 'localeData.json' ) );

  const option = process.argv.find( arg => arg.startsWith( BABEL_OPTION ) );
  if ( option ) {
    const directory = path.resolve( option.slice( BABEL_OPTION.length ) );
    if ( !hasBabel( directory ) ) {
      throw new Error( `${BABEL_OPTION}${directory} is not a clone of babel: it has no localeData.json` );
    }
    return directory;
  }

  const candidates = [
    path.join( PROJECT_DIRECTORY, '../simstack/sim-tooling/babel' ),
    path.join( PROJECT_DIRECTORY, 'babel' ),
    path.join( PROJECT_DIRECTORY, '../babel' )
  ];
  const found = candidates.find( hasBabel );
  if ( !found ) {
    throw new Error( `The build needs babel, the translated strings. Clone it where the development server also finds it, with\n  git clone https://github.com/phetsims/babel.git ${candidates[ 0 ]}\nor say where a clone is with ${BABEL_OPTION}<path>` );
  }
  return found;
};

// The translated strings, relative to the build directory, with forward slashes
const BABEL_DIRECTORY = path.relative( BUILD_DIRECTORY, findBabelDirectory() ).replaceAll( path.sep, '/' );

// Files of the project that the build directory needs a copy of, to be built and published as the package
const PACKAGE_FILES = [ 'package.json', 'tsconfig.dev.json', 'rollup.config.mjs', '.madgerc', 'README.md', 'LICENSE', 'CHANGELOG.md' ];

/**
 * Makes the build directory ready and moves into it: the package's own files, the hand-written sources that the
 * patched copy starts from, and the installed dependencies.
 */
const enterBuildDirectory = (): void => {
  fs.mkdirSync( BUILD_DIRECTORY, { recursive: true } );

  for ( const file of PACKAGE_FILES ) {
    fs.copyFileSync( path.join( PROJECT_DIRECTORY, file ), path.join( BUILD_DIRECTORY, file ) );
  }

  // tsconfig.json finds perennial's base configuration and type declarations in the repos, which are one directory
  // further from the build directory than they are from the project.
  const tsconfig = fs.readFileSync( path.join( PROJECT_DIRECTORY, 'tsconfig.json' ), 'utf8' );
  const buildTsconfig = tsconfig
    .replaceAll( '"./src/perennial-alias/tsconfig/', `"${SOURCE_DIRECTORY}/perennial-alias/tsconfig/` )
    .replaceAll( '"src/perennial-alias/node_modules/', `"${SOURCE_DIRECTORY}/perennial-alias/node_modules/` );
  if ( buildTsconfig === tsconfig ) {
    throw new Error( 'tsconfig.json no longer names perennial as the build expects; update enterBuildDirectory' );
  }
  fs.writeFileSync( path.join( BUILD_DIRECTORY, 'tsconfig.json' ), buildTsconfig );

  // The patched copy starts from the hand-written files, with nothing left from an earlier build.
  fs.rmSync( path.join( BUILD_DIRECTORY, 'src' ), { recursive: true, force: true } );
  fs.cpSync( path.join( PROJECT_DIRECTORY, 'stub-src' ), path.join( BUILD_DIRECTORY, 'src' ), { recursive: true } );

  // The project's installed dependencies, which the patched copy imports and whose tools the build runs
  const dependencies = path.join( PROJECT_DIRECTORY, 'node_modules' );
  if ( !fs.existsSync( dependencies ) ) {
    throw new Error( `${dependencies} is missing; run npm ci in ${PROJECT_DIRECTORY} first` );
  }
  const link = path.join( BUILD_DIRECTORY, 'node_modules' );
  if ( !fs.existsSync( link ) ) {
    fs.symlinkSync( dependencies, link, 'junction' );
  }

  process.chdir( BUILD_DIRECTORY );
};

const wipeDir = ( dirname: string ) => {

  // Only the build's own output is ever wiped. The repos in src/ are tracked sources.
  const resolved = path.resolve( dirname );
  if ( !resolved.startsWith( BUILD_DIRECTORY + path.sep ) ) {
    throw new Error( `Refusing to wipe ${resolved}, which is outside ${BUILD_DIRECTORY}` );
  }

  if ( fs.existsSync( `./${dirname}` ) ) {
    fs.rmSync( `./${dirname}`, {
      recursive: true
    } );
  }

  fs.mkdirSync( `./${dirname}`, { recursive: true } );
};

// Will skip the full wipe of the dist directory
const fastDist = process.argv.some( arg => arg === '--fastDist' );

const copyAndPatch = async ( options: {
  isProduction: boolean;
  removeAssertions?: boolean; // for performance/size - also removes sceneryLog
  removeNamespacing?: boolean; // for tree-shakeability (e.g. rollup/vite)

  // TODO: can we get rid of imports for things after assertions/etc. are removed?
} ) => {

  const removeAssertions = options?.removeAssertions ?? true;
  const removeNamespacing = options?.removeNamespacing ?? true;

  console.log( `copying and patching${removeAssertions ? ' no-assert' : ''}${removeNamespacing ? ' no-namespace' : ''}` );

  repos.forEach( repo => {
    wipeDir( `src/${repo}` );
  } );

  // The two flags are source files that hold the development values (stub-src/scenerystack/). Each variant gets its
  // own values, written from the source text so the documentation stays. The check fails the build if the source
  // stops declaring the flag in the form this expects.
  const writeFlag = ( name: string, value: boolean ): void => {
    const source = fs.readFileSync( path.join( PROJECT_DIRECTORY, `stub-src/scenerystack/${name}.ts` ), 'utf8' );
    const declaration = new RegExp( `export const ${name} = (true|false);` );
    if ( !declaration.test( source ) ) {
      throw new Error( `stub-src/scenerystack/${name}.ts no longer declares ${name} as the build expects` );
    }
    fs.writeFileSync( `./src/scenerystack/${name}.ts`, source.replace( declaration, `export const ${name} = ${value};` ) );
  };
  writeFlag( 'isProduction', options.isProduction );
  writeFlag( 'isDevelopment', !options.isProduction );

  const localeData = JSON.parse( fs.readFileSync( `${BABEL_DIRECTORY}/localeData.json`, 'utf8' ) );

  // TODO: expose these on the global namespace? export them?
  const stringKeyToIdentifier = ( repo: string, stringKey: string ): string => {
    return `string_${repo}_${stringKey}_StringProperty`.replaceAll( /[^a-zA-Z0-9_]/g, '_' );
  };

  const fluentStringKeyToIdentifier = ( repo: string, stringKey: string ): string => {
    return `fluent_string_${repo}_${stringKey}_StringProperty`.replaceAll( /[^a-zA-Z0-9_]/g, '_' );
  };

  const stringKeyToRelativePath = ( repo: string, stringKey: string ): string => {
    return `${repo}/js/strings/${stringKey.replaceAll( '.', '/' )}.ts`;
  };

  const fluentStringKeyToRelativePath = ( repo: string, stringKey: string ): string => {
    return `${repo}/js/fluent-strings/${stringKey.replaceAll( '.', '/' )}.ts`;
  };

  // babel-strings.js
  {
    const stringRepos = [
      'joist',
      'scenery-phet',
      'sun',
      'vegas'
    ];

    const stringReposInfo: { repo: string; requirejsNamespace: string }[] = [];
    for ( const repo of stringRepos ) {
      const requireJSNamespace = JSON.parse( fs.readFileSync( `${SOURCE_DIRECTORY}/${repo}/package.json`, 'utf8' ) ).phet.requirejsNamespace;

      stringReposInfo.push( { repo: repo, requirejsNamespace: requireJSNamespace } );
    }

    fs.mkdirSync( './src/babel', { recursive: true } );

    const emptyStringMap: Record<string, any> = {};
    for ( const locale of Object.keys( localeData ) ) {
      emptyStringMap[ locale ] = {};
    }

    const precursor = 'self.phet = self.phet || {};self.phet.chipper = self.phet.chipper || {};';
    fs.writeFileSync( './src/babel/babel-strings.js', `${precursor}
const strings = ${JSON.stringify( emptyStringMap )};
phet.chipper.strings = strings;
export default strings;
if ( phet.chipper.availableLocales ) { 
  Object.keys( strings ).forEach( locale => {
    if ( !phet.chipper.availableLocales.includes( locale ) ) {
      delete strings[ locale ];
    }
  } );
}` );
    fs.writeFileSync( './src/babel/babel-metadata.js', `${precursor}
const metadata = ${JSON.stringify( {} )};
phet.chipper.stringMetadata = metadata;
export default metadata;` );
    fs.writeFileSync( './src/babel/babel-stringRepos.js', `${precursor}
const stringRepos = ${JSON.stringify( stringReposInfo )};
phet.chipper.stringRepos = stringRepos;
export default stringRepos;` );
    fs.writeFileSync( './src/babel/localeData.js', `${precursor}
const localeData = ${JSON.stringify( localeData )};
phet.chipper.localeData = localeData;
export default localeData;` );

    // const stringsFilename = path.normalize( `../${locale === ChipperConstants.FALLBACK_LOCALE ? '' : 'babel/'}${repo}/${repo}-strings_${locale}.json` );
  }

  const badDirectoryNames = [
    'build',
    'dist',
    'node_modules'
  ];

  const suffixes = [
    '.js',
    '.ts',
    '.mjs'
  ];

  type ExportEntry = {
    isType: boolean;
    requiresSim: boolean; // will it fail if run in a non-simulation context
    originalName: string;
    exportedName: string;
    path: string;
  };

  const usedStrings: Record<Repo, string[]> = {};
  const usedFluentStrings: Record<Repo, string[]> = {};
  const stringModulePaths: string[] = [];
  const writtenFileContents: { path: string; contents: string }[] = [];
  const removedNamespacePatterns: string[] = [];
  const exportEntries: Record<string, ExportEntry[]> = {
    // Our main export points are listed below.
    'adapted-from-phet': [],
    alpenglow: [],
    assert: [],
    axon: [],
    bamboo: [],
    brand: [],
    chipper: [],
    dot: [],
    init: [],
    joist: [],
    kite: [],
    mobius: [],
    nitroglycerin: [],
    perennial: [],
    'phet-core': [],
    phetcommon: [],
    'query-string-machine': [],
    scenery: [],
    'scenery-phet': [],
    sim: [],
    splash: [],
    sun: [],
    tambo: [],
    tandem: [],
    tappi: [],
    twixt: [],
    'utterance-queue': [],
    vegas: []
  };

  const copyAndModify = ( repo: string, srcDir: string, destDir: string, writeFile = true ) => {
    fs.mkdirSync( destDir, { recursive: true } );

    const entries = fs.readdirSync( srcDir, { withFileTypes: true } );

    for ( const entry of entries ) {
      const srcPath = path.join( srcDir, entry.name );
      const destPath = path.join( destDir, entry.name );

      const name = path.basename( srcPath );

      if ( srcPath.includes( `alpenglow${path.sep}doc` ) ) {
        continue;
      }

      // Skip these files!
      if ( excludedSourcePaths.some( aPath => srcPath.includes( aPath.replaceAll( '/', path.sep ) ) ) ) {
        continue;
      }

      if ( entry.isDirectory() ) {
        if ( !name.includes( '.' ) && !badDirectoryNames.includes( name ) ) {
          copyAndModify( repo, srcPath, destPath, writeFile );
        }
      }
      else if ( suffixes.some( suffix => name.endsWith( suffix ) ) ) {
        // if ( name.endsWith( '.js' ) ) {
        //   console.log( `JS file: ${srcPath}` );
        // }
        // console.log( `including ${srcPath}` );

        // Read, modify, and write the file if it matches the filter
        const content = fs.readFileSync( srcPath, 'utf8' );

        // Skip things like SceneryPhetFluent (it will be fully replaced)
        if ( srcPath.endsWith( 'Fluent.ts' ) && content.includes( 'const addToMapIfDefined' ) ) {
          continue;
        }

        if ( srcPath.endsWith( 'Strings.ts' ) && content.includes( 'Strings = getStringModule(' ) ) {
          stringModulePaths.push( destPath );
        }

        let modifiedContent = content;

        const getImportPath = ( fileToImport: string ) => {
          const result = path.relative( path.dirname( destPath ), fileToImport ).replaceAll( path.sep, '/' );

          return result.startsWith( '.' ) ? result : `./${result}`;
        };

        const insertImport = ( importLine: string ): void => {
          const currentImportIndex = modifiedContent.indexOf( '\nimport ' ) + 1;

          modifiedContent = `${modifiedContent.slice( 0, currentImportIndex )}${importLine}\n${modifiedContent.slice( currentImportIndex )}`;
        };

        // Modify content (mostly adding correct imports)
        {
          const isAssertFile = destPath.includes( `${path.sep}assert.ts` );
          const isQueryStringMachineFile = destPath.includes( `query-string-machine${path.sep}js${path.sep}QueryStringMachineModule.` );

          // TODO: remove this
          if ( repo !== 'sherpa' ) {

            // update QueryStringMachine reference
            if ( !isQueryStringMachineFile && modifiedContent.includes( 'QueryStringMachine' ) ) {
              if ( !modifiedContent.includes( 'QueryStringMachineModule' ) ) {

                insertImport( `import { QueryStringMachine } from '${getImportPath( 'src/query-string-machine/js/QueryStringMachineModule.js' )}';` );
              }

              // Separate from above if block, since Sim.ts uses the global and the module.
              modifiedContent = modifiedContent.replace( /window.QueryStringMachine/g, 'QueryStringMachine' );
              modifiedContent = modifiedContent.replace( /self.QueryStringMachine/g, 'QueryStringMachine' );
            }

            // If we aren't assert.js
            if ( !isAssertFile ) {
              // add assert/assertSlow imports
              // TODO: for the future, get it so that we aren't manually excluding QSM
              if ( modifiedContent.includes( 'assert' ) && !isQueryStringMachineFile ) {
                // Also include assertSlow if used
                insertImport( `import { assert${modifiedContent.includes( 'assertSlow' ) ? ', assertSlow' : ''} } from '${getImportPath( 'src/scenerystack/assert.js' )}';` );
              }

              for ( const assertionProp of [ 'assertionHooks', 'enableAssert', 'disableAssert', 'enableAssertSlow', 'disableAssertSlow' ] ) {
                // add import (and associated rewrite)
                if ( modifiedContent.includes( `window.assertions.${assertionProp}` ) ) {
                  insertImport( `import { ${assertionProp} } from '${getImportPath( 'src/scenerystack/assert.js' )}';` );

                  modifiedContent = modifiedContent.replaceAll( `window.assertions.${assertionProp}`, `${assertionProp}` );
                }
              }
            }

            if ( !destPath.includes( 'initialize-globals' ) && [
              'chipper.queryParameters',
              'chipper?.queryParameters',
              'chipper.isProduction',
              'chipper?.isProduction',
              'chipper.isApp',
              'chipper?.isApp',
              'chipper.colorProfiles',
              'chipper?.colorProfiles',
              'chipper.brand',
              'chipper?.brand',
              'chipper.mapString',
              'chipper?.mapString',
              'chipper.remapLocale',
              'chipper?.remapLocale',
              'chipper.getValidRuntimeLocale',
              'chipper?.getValidRuntimeLocale',
              'chipper.checkAndRemapLocale',
              'chipper?.checkAndRemapLocale',
              'chipper.makeEverythingSlow',
              'chipper?.makeEverythingSlow',
              'chipper.makeRandomSlowness',
              'chipper?.makeRandomSlowness',
              'chipper.reportContinuousTestResult',
              'chipper?.reportContinuousTestResult',
              'phet.log',
              'phet?.log'

            ].some( str => modifiedContent.includes( str ) ) ) {
              insertImport( `import '${getImportPath( 'src/chipper/js/browser/initialize-globals.js' )}';` );
            }
            if ( modifiedContent.includes( 'phet.chipper.strings' ) ) {
              insertImport( `import '${getImportPath( 'src/babel/babel-strings.js' )}';` );
            }
            if ( modifiedContent.includes( 'phet.chipper.stringMetadata' ) ) {
              insertImport( `import '${getImportPath( 'src/babel/babel-metadata.js' )}';` );
            }
            if ( modifiedContent.includes( 'phet.chipper.stringRepos' ) ) {
              insertImport( `import '${getImportPath( 'src/babel/babel-stringRepos.js' )}';` );
            }
            if ( modifiedContent.includes( 'phet.chipper.localeData' ) ) {
              insertImport( `import '${getImportPath( 'src/babel/localeData.js' )}';` );
            }

            // Add lodash import if it is not imported
            if ( modifiedContent.includes( '_.' ) && !modifiedContent.includes( 'import _ ' ) ) {
              insertImport( 'import _ from \'lodash\';' );
            }

            // Replace lodash sherpa import
            const lodashImportRegex = /import _ from '[^'\n]*sherpa\/js\/lodash\.js';/g;
            if ( modifiedContent.match( lodashImportRegex ) ) {
              modifiedContent = modifiedContent.replace( lodashImportRegex, 'import _ from \'lodash\';' );
            }

            // Replace fluent sherpa imports
            // e.g.
            // input: '../../../sherpa/lib/fluent/fluent-bundle-0.18.0/src/bundle.js';
            // output: 'fluent-bundle'
            const fluentImportRegex = /import (.+) from '[^'\n]*sherpa\/lib\/fluent\/fluent-(\w+)-[^'\n]*';/g;
            while ( modifiedContent.match( fluentImportRegex ) ) {
              modifiedContent = modifiedContent.replace( fluentImportRegex, 'import $1 from \'@fluent/$2\';' );
            }

            // Replace lit-core imports
            const litCoreImportRegex = /import (.+) from '[^'\n]*sherpa\/lib\/lit-core-3\.3\.1\.min\.js';/g;
            while ( modifiedContent.match( litCoreImportRegex ) ) {
              modifiedContent = modifiedContent.replace( litCoreImportRegex, 'import $1 from \'lit\';' );
            }

            // Replace big.js import
            const bigImportRegex = /import Big from '[^'\n]*sherpa\/lib\/big-6\.2\.1\.js';/g;
            if ( modifiedContent.match( bigImportRegex ) ) {
              modifiedContent = modifiedContent.replace( bigImportRegex, 'import Big from \'big.js\';' );
            }

            // Replace himalaya import + smooth things over
            if ( modifiedContent.includes( 'sherpa/lib/himalaya-1.1.0.js' ) ) {
              // RichText, basically

              // remove import line
              modifiedContent = modifiedContent.replace( `${os.EOL}import '../../../sherpa/lib/himalaya-1.1.0.js';`, '' );

              // remove remapping of variables
              modifiedContent = modifiedContent.replace( `${os.EOL}// @ts-expect-error - Since himalaya isn't in tsconfig`, '' );
              modifiedContent = modifiedContent.replace( `${os.EOL}const himalayaVar = himalaya;`, '' );
              modifiedContent = modifiedContent.replace( `${os.EOL}assert && assert( himalayaVar, 'himalaya dependency needed for RichText.' );`, '' );

              // insert import
              insertImport( 'import { parse as himalayaParse } from \'himalaya\';' );

              // replace usages
              modifiedContent = modifiedContent.replaceAll( /himalayaVar\.parse/g, 'himalayaParse' );
            }

            // Remove game-up-camera imports (since it is 3rd-party)
            if ( modifiedContent.includes( 'game-up-camera' ) ) {
              const gameUpCameraImportRegex = /import '[^'\n]*sherpa\/lib\/game-up-camera-1\.0\.0\.js';/g;

              modifiedContent = modifiedContent.replace( gameUpCameraImportRegex, '' );
            }

            if ( modifiedContent.includes( 'import { Pattern } from \'@fluent/bundle\';' ) ) {
              modifiedContent = modifiedContent.replace( 'import { Pattern } from \'@fluent/bundle\';', '' );
              modifiedContent = modifiedContent.replace( 'Set<Pattern>', 'Set<FluentBundlePattern>' );
              modifiedContent = modifiedContent.replace( 'export type { Pattern as FluentBundlePattern };', `export type FluentBundlePattern = string | ComplexPattern;
type ComplexPattern = Array<PatternElement>;
type PatternElement = string | Expression;
type Expression = SelectExpression | VariableReference | TermReference | MessageReference | FunctionReference | Literal;
type SelectExpression = {
  type: "select";
  selector: Expression;
  variants: Array<Variant>;
  star: number;
};
type VariableReference = {
  type: "var";
  name: string;
};
type TermReference = {
  type: "term";
  name: string;
  attr: string | null;
  args: Array<Expression | NamedArgument>;
};
type MessageReference = {
  type: "mesg";
  name: string;
  attr: string | null;
};
type FunctionReference = {
  type: "func";
  name: string;
  args: Array<Expression | NamedArgument>;
};
type Variant = {
  key: Literal;
  value: FluentBundlePattern;
};
type NamedArgument = {
  type: "narg";
  name: string;
  value: Literal;
};
type Literal = StringLiteral | NumberLiteral;
type StringLiteral = {
  type: "str";
  value: string;
};
type NumberLiteral = {
  type: "num";
  value: number;
  precision: number;
};
` );
            }

            if ( modifiedContent.includes( 'paper.' ) ) {
              insertImport( 'import paper from \'paper\';' );
            }
            if ( modifiedContent.includes( 'he.decode' ) ) {
              insertImport( 'import he from \'he\';' );
            }
            if ( modifiedContent.includes( 'Math.seedrandom' ) ) {
              insertImport( 'import \'seedrandom\';' );

              modifiedContent = modifiedContent.replaceAll( /\/\/ @ts-expect-error\s+assert && assert\( Math\.seedrandom/g, 'assert && assert( Math.seedrandom' );
              modifiedContent = modifiedContent.replaceAll( /\/\/ @ts-expect-error\s+this\.seedrandom = Math\.seedrandom/g, 'this.seedrandom = Math.seedrandom' );
            }
            if ( modifiedContent.includes( 'window.saveAs( blob, filename )' ) ) {
              insertImport( 'import saveAs from \'file-saver\';' );

              modifiedContent = modifiedContent.replaceAll( /\/\/ @ts-expect-error when typescript knows anything about window\. \. \.\.\s+window\.saveAs\( blob, filename \);/g, 'saveAs( blob, filename );' );

              // // @ts-expect-error when typescript knows anything about window. . ..
              // window.saveAs( blob, filename );

            }
            if ( modifiedContent.match( /THREE[^:]/g ) ) {
              insertImport( 'import * as THREE from \'three\';' );
            }
            if ( modifiedContent.includes( 'LineBreaker' ) ) {
              insertImport( 'import { LineBreaker } from \'linebreak-ts\';' );

              modifiedContent = modifiedContent.replace( 'lineBreaker[ Symbol.iterator ]', '// @ts-expect-error\nlineBreaker[ Symbol.iterator ]' );
              modifiedContent = modifiedContent.replace( 'for ( const brk of lineBreaker ) {', '// @ts-expect-error\nfor ( const brk of lineBreaker ) {' );
            }
            if ( modifiedContent.includes( 'FlatQueue' ) ) {
              insertImport( 'import FlatQueue from \'flatqueue\';' );

              modifiedContent = modifiedContent.replaceAll( 'new window.FlatQueue()', 'new FlatQueue()' );
              modifiedContent = modifiedContent.replaceAll( '// @ts-expect-error because FlatQueue is not declared as a global', '' );
            }
            if ( modifiedContent.includes( 'fromByteArray(' ) ) {
              insertImport( 'import base64js from \'base64-js\';const fromByteArray = base64js.fromByteArray;' );
            }
            if ( modifiedContent.includes( 'TextEncoderLite' ) ) {
              insertImport( 'import TextEncoder from \'text-encoder-lite\';' );

              modifiedContent = modifiedContent.replace( '// @ts-expect-error - fromByteArray Exterior lib', '' );
              modifiedContent = modifiedContent.replace( 'new TextEncoderLite', 'new TextEncoder.TextEncoderLite' );
            }

            // NOTE: keep last, so it will be up top
            insertImport( `import '${getImportPath( 'src/globals.js' )}';` );

            if ( modifiedContent.includes( 'if ( window.TWEEN ) {' ) ) {
              // insert a ts-expect-error to ignore the window.TWEEN
              modifiedContent = modifiedContent.replace( 'if ( window.TWEEN ) {', '// @ts-expect-error\n      if ( window.TWEEN ) {\n// @ts-expect-error' );
            }
          }

          // Use `self` instead of `window` for WebWorker compatibility
          // See https://github.com/scenerystack/scenerystack/issues/3
          {
            modifiedContent = modifiedContent.replace( /([ (,!])window(\??[., ])/g, '$1self$2' );

            // Handle Namespace so it works correctly (it was failing in web workers)
            modifiedContent = modifiedContent.replaceAll( '!globalThis.hasOwnProperty( \'window\' )', '!globalThis.self' );
          }

          // Splash rewrite
          {
            // Rewrite splash.js to a module
            if ( destPath.includes( `joist${path.sep}js${path.sep}splash.js` ) ) {
              // Remove top-level IIFE
              modifiedContent = modifiedContent.replace( `${os.EOL}( function() {`, '' );
              modifiedContent = modifiedContent.replace( `${os.EOL}} )();`, '' );

              modifiedContent = modifiedContent.replace( 'self.phetSplashScreenDownloadComplete = ', 'export const splashScreenDownloadComplete = ' );
              modifiedContent = modifiedContent.replace( 'self.phetSplashScreen = ', 'export const splashScreen = ' );
            }
            else {
              // NOTE: ordering matters, since we are replacing the longer string first
              if ( modifiedContent.includes( 'self.phetSplashScreenDownloadComplete' ) ) {
                insertImport( `import { splashScreenDownloadComplete } from '${getImportPath( 'src/joist/js/splash.js' )}';` );

                modifiedContent = modifiedContent.replaceAll( 'self.phetSplashScreenDownloadComplete', 'splashScreenDownloadComplete' );
              }
              if ( modifiedContent.includes( 'self.phetSplashScreen' ) ) {
                insertImport( `import { splashScreen } from '${getImportPath( 'src/joist/js/splash.js' )}';` );

                modifiedContent = modifiedContent.replaceAll( 'self.phetSplashScreen', 'splashScreen' );
              }
            }
          }

          // Do not console.log assertions on production
          // TODO: add flags for this instead
          if ( removeAssertions && destPath.includes( `scenerystack${path.sep}assert.` ) ) {
            modifiedContent = modifiedContent.replace( 'const assertConsoleLog = true;', 'const assertConsoleLog = false;' );
          }

          // sceneryLog rewrite
          {
            if ( destPath.includes( `scenery${path.sep}js${path.sep}scenery.js` ) ) {
              // use export let
              modifiedContent = modifiedContent.replace( 'window.sceneryLog = null;', `/** @type {( Record<string, ( ob: any, style?: any ) => void ) & { pop: () => void; push: () => void; getDepth: () => number }> | null} */${os.EOL}export let sceneryLog = null;` );

              modifiedContent = modifiedContent.replaceAll( 'self.sceneryLog', 'sceneryLog' );
            }
            else {
              // initialize-globals just defines the query parameter
              if ( modifiedContent.includes( 'sceneryLog' ) && !destPath.includes( 'initialize-globals' ) ) {
                insertImport( `import { sceneryLog } from '${getImportPath( 'src/scenery/js/scenery.js' )}';` );
              }
            }
          }

          // const kindOf = ( node: ts.Node ) => ts.SyntaxKind[ node.kind ];

          if ( removeAssertions ) {
            const sourceAST = ts.createSourceFile(
              srcPath,
              modifiedContent,
              ts.ScriptTarget.ESNext,
              true
            );

            const isAssertIdentifier = ( node: ts.Node ): boolean => {
              return ts.isIdentifier( node ) && ( node.text === 'assert' || node.text === 'assertSlow' || node.text === 'affirm' || node.text === 'sceneryLog' );
            };

            const isAssertAmpersands = ( node: ts.Node ): boolean => {
              return ts.isBinaryExpression( node ) &&
                     node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
                     ( isAssertNode( node.left ) || isAssertAmpersands( node.right ) ); // support assert && something && something-else
            };

            const isAssertNode = ( node: ts.Node ): boolean => {
              return isAssertIdentifier( node ) || isAssertAmpersands( node );
            };

            const isAssertIf = ( node: ts.Node ): boolean => {
              return ts.isIfStatement( node ) && isAssertNode( node.expression );
            };

            const assertionNodes: ts.Node[] = [];

            const recur = ( node: ts.Node ) => {
              if ( isAssertAmpersands( node ) || isAssertIf( node ) ) {
                assertionNodes.push( node );
              }
              // Don't recurse into the children of an assertion (we will strip it)
              else {
                for ( const child of node.getChildren() ) {
                  recur( child );
                }
              }
            };
            recur( sourceAST.getChildren()[ 0 ] );

            // Strip out assertions
            for ( const assertionNode of assertionNodes.reverse() ) {
              const replacement = ts.isExpressionStatement( assertionNode.parent ) ? '' : ( ts.isIfStatement( assertionNode.parent ) && ts.isIfStatement( assertionNode ) ? ' if ( false ) {}' : 'false' );

              // We need to exclude ts-expect-error
              const needsFullStart = modifiedContent.slice( assertionNode.getFullStart(), assertionNode.getEnd() ).includes( '@ts-expect-error' );

              const start = needsFullStart ? assertionNode.getFullStart() : assertionNode.getStart();
              const end = assertionNode.getEnd();

              if ( end - start < replacement.length ) {
                throw new Error( 'cannot maintain source map compatibility' );
              }

              // Replace with same-length things so source maps will still work
              const paddedReplacement = _.repeat( ' ', end - start - replacement.length ) + replacement;

              modifiedContent = modifiedContent.slice( 0, start ) + paddedReplacement + modifiedContent.slice( end );
            }

            if ( modifiedContent.includes( 'sceneryLog && ' ) ) {
              throw new Error( 'failed to strip sceneryLog' );
            }
          }

          if ( removeNamespacing ) {
            const namespaceName = repo === 'tandem' ? 'tandemNamespace' : ( repo === 'utterance-queue' ? 'utteranceQueueNamespace' : _.camelCase( repo ) );

            const sourceAST = ts.createSourceFile(
              srcPath,
              modifiedContent,
              ts.ScriptTarget.ESNext,
              true
            );

            const mainChildren = sourceAST.getChildren()[ 0 ].getChildren();

            // Note: could traverse tree to see if this is done internally.
            for ( const node of [ ...mainChildren ].reverse() ) {
              if (
                ts.isExpressionStatement( node ) &&
                ts.isCallExpression( node.expression ) &&
                ts.isPropertyAccessExpression( node.expression.expression ) &&
                node.expression.expression.name.getText() === 'register' &&
                node.expression.expression.expression.getText() === namespaceName &&
                node.expression.arguments.length >= 2 &&
                ts.isStringLiteral( node.expression.arguments[ 0 ] )
              ) {
                const namespacePattern = `${namespaceName}.${node.expression.arguments[ 0 ].text}`;
                if ( !allowedNamespaces.includes( namespacePattern ) ) {
                  removedNamespacePatterns.push( namespacePattern );

                  // Replace with same-length things so source maps will still work
                  modifiedContent = modifiedContent.slice( 0, node.getStart() ) + _.repeat( ' ', node.getEnd() - node.getStart() ) + modifiedContent.slice( node.getEnd() );
                }
              }
            }
          }
        }

        // String handling
        {
          // See getStringMap for documentation
          for ( const stringRepo of repos ) {
            // eslint-disable-next-line @typescript-eslint/no-loop-func
            const replaceStrings = ( isFluent: boolean ) => {
              const prefix = `${pascalCase( stringRepo )}${isFluent ? 'Fluent' : 'Strings'}`; // e.g. JoistStrings or JoistFluent
              if ( modifiedContent.includes( `import ${prefix} from` ) ) {
                const matches = Array.from( modifiedContent.matchAll( new RegExp( `${prefix}(\\.[a-zA-Z_$][a-zA-Z0-9_$]*|\\[\\s*['"][^'"]+['"]\\s*\\])+[^\\.\\[]`, 'g' ) ) );

                const imports: string[] = [];

                for ( const match of matches.reverse() ) {
                  // Strip off the last character - it's a character that shouldn't be in a string access
                  const matchedString = match[ 0 ].slice( 0, match[ 0 ].length - 1 );

                  // Ignore imports
                  if ( matchedString === `${prefix}.js` ) {
                    continue;
                  }

                  const matchedIndex = match.index;
                  const stringAccess = matchedString
                    .replace( /StringProperty'\s?].*/, '\' ]' )
                    .replace( /StringProperty.*/, '' )
                    .replace( /\.format.*/, '' )
                    .replace( /\.createProperty.*/, '' )
                    .replace( /\.getDependentProperties.*/, '' )
                    .replace( /\[ '/g, '[\'' )
                    .replace( /' \]/g, '\']' );

                  // TODO: handle getDependentProperties() on FluentPatterns

                  const depth = 2; // TODO: this is not a great way to do this, coppied from getStringMap
                  const stringKeyParts = stringAccess.match( /\.[a-zA-Z_$][a-zA-Z0-9_$]*|\[\s*['"][^'"]+['"]\s*\]/g )!.map( token => {
                    return token.startsWith( '.' ) ? token.slice( 1 ) : token.slice( depth, token.length - depth );
                  } );
                  const partialStringKey = stringKeyParts.join( '.' );

                  const usedStringObject = ( isFluent ? usedFluentStrings : usedStrings );

                  usedStringObject[ stringRepo ] = usedStringObject[ stringRepo ] || [];
                  if ( !usedStringObject[ stringRepo ].includes( partialStringKey ) ) {
                    usedStringObject[ stringRepo ].push( partialStringKey );
                  }

                  const stringModulePath = ( isFluent ? fluentStringKeyToRelativePath : stringKeyToRelativePath )( stringRepo, partialStringKey );
                  const identifier = ( isFluent ? fluentStringKeyToIdentifier : stringKeyToIdentifier )( stringRepo, partialStringKey );

                  const importString = `import { ${identifier} } from '${getImportPath( `src/${stringModulePath.replace( /\.ts$/, '.js' )}` )}';`;

                  if ( !imports.includes( importString ) ) {
                    imports.push( importString );
                  }

                  // What followed the string access is kept. Reading the string itself, with .value, would otherwise
                  // leave the Property where a string is expected, see https://github.com/phetsims/totality/issues/640
                  modifiedContent = modifiedContent.slice( 0, matchedIndex ) + identifier + (
                                    ( matchedString.includes( '.format' ) ? '.format' : '' ) +
                                    ( matchedString.includes( '.createProperty' ) ? '.createProperty' : '' ) +
                                    ( matchedString.includes( '.getDependentProperties' ) ? '.getDependentProperties' : '' ) +
                                    ( /StringProperty(?:'\s?\])?\.value$/.test( matchedString ) ? '.value' : '' )
                  ) + modifiedContent.slice( matchedIndex + matchedString.length );
                }

                for ( const importString of imports ) {
                  insertImport( importString );
                }

                // We should now have removed all usages (except for the 2 in the import)
                // Count how many times prefix shows up
                const prefixUsages = Array.from( modifiedContent.matchAll( new RegExp( prefix, 'g' ) ) ).length;
                if ( prefixUsages !== 2 ) {
                  throw new Error( `Failed to remove all string usages in ${srcPath} of ${prefix}:\n\n${modifiedContent}` );
                }

                // Remove the now-unused import
                modifiedContent = modifiedContent.replace( new RegExp( `${os.EOL}import ${prefix} from '[^']+';`, 'g' ), '' );
              }
            };

            replaceStrings( false );
            replaceStrings( true );
          }
        }

        writtenFileContents.push( {
          path: srcPath,
          contents: modifiedContent
        } );
        if ( writeFile ) {
          fs.writeFileSync( destPath, modifiedContent, 'utf8' );
        }

        const addExportFor = ( name: string, isType: boolean ): void => {

          const originalName = name;
          let exportedName = name === 'default' ? path.basename( destPath ).replace( /\.[jt]s$/g, '' ) : name;

          if ( repo === 'kite' && exportedName === 'Line' ) {
            exportedName = 'KiteLine';
          }
          if ( repo === 'dot' && exportedName === 'Utils' ) {
            exportedName = 'DotUtils';
          }
          if ( repo === 'dot' && exportedName === 'Rectangle' ) {
            exportedName = 'DotRectangle';
          }
          if ( repo === 'perennial-alias' && [ 'Locale', 'StringMap', 'Sim' ].includes( exportedName ) ) {
            exportedName = `Perennial${exportedName}`;
          }

          let exportFile = repo;

          if ( repo === 'sun' && destPath.includes( 'Dialog' ) ) {
            exportFile = 'sim';
          }
          if ( repo === 'joist' && [ 'Screen', 'Sim' ].some( s => destPath.includes( s ) ) ) {
            exportFile = 'sim';
          }
          if ( repo === 'perennial-alias' ) {
            exportFile = 'perennial';
          }
          if ( repo === 'joist' && destPath.includes( 'splash.' ) ) {
            exportFile = 'splash';
          }
          if ( destPath.includes( 'adapted-from-phet' ) && repo === 'brand' ) {
            exportFile = 'adapted-from-phet';
          }
          if ( repo === 'scenerystack' ) {
            // ENSURE it gets mapped
            if ( srcPath.includes( 'assert.ts' ) ) {
              exportFile = 'assert';
            }
            else if ( srcPath.includes( 'onReadyToLaunch.ts' ) ) {
              exportFile = 'sim';
            }
            else if ( srcPath.includes( 'init.ts' ) || srcPath.includes( 'isProduction.ts' ) || srcPath.includes( 'isDevelopment.ts' ) ) {
              exportFile = 'init';
            }
            else if ( srcPath.includes( 'madeWithSceneryStack' ) ) {
              if ( srcPath.includes( 'madeWithSceneryStackSplashDataURI' ) ) {
                exportFile = 'init'; // included in init so that it can be loaded for the splash screen, or other early initialization
              }
              else {
                exportFile = 'brand';
              }
            }
            else {
              throw new Error( `${srcPath} in scenerystack does not have explicit mapping` );
            }
          }
          if ( repo === 'joist' && destPath.includes( 'updateCheck' ) ) {
            exportFile = 'sim';
          }

          const entry = {
            isType: isType,
            requiresSim: exportFile === 'sim',
            originalName: originalName,
            exportedName: exportedName,
            path: destPath
          };

          // TODO: reduce quadratic behavior?
          // Ignore duplicated exports in the same file, it might be just providing
          // overloads. See
          // https://github.com/phetsims/scenery/issues/1682
          if ( !exportEntries[ exportFile ].some( otherEntry => _.isEqual( entry, otherEntry ) ) ) {
            exportEntries[ exportFile ].push( entry );
          }
        };

        const exportNames = getExportNames( modifiedContent );

        for ( const name of exportNames.exports ) {
          addExportFor( name, false );
        }
        for ( const name of exportNames.typeExports ) {
          addExportFor( name, true );
        }
      }
    }
  };

  repos.forEach( repo => {
    copyAndModify( repo, `${SOURCE_DIRECTORY}/${repo}`, `./src/${repo}` );
  } );
  // Process some scenerystack files that do NOT get copied/modified
  copyAndModify( 'scenerystack', './src/scenerystack', './src/scenerystack', false );

  // Patch up unknown duplicated exports
  {
    // ReadOnlyProperty exports PropertyOptions, which is then re-exported by Property
    {
      const readOnlyPropertyOptionsExport = exportEntries.axon.find( e => e.exportedName === 'PropertyOptions' && e.path.includes( 'ReadOnlyProperty' ) );
      const duplicatePropertyExport = exportEntries.axon.find( e => e.exportedName === 'PropertyOptions' && !e.path.includes( 'ReadOnlyProperty' ) );

      if ( readOnlyPropertyOptionsExport && duplicatePropertyExport ) {
        exportEntries.axon.splice( exportEntries.axon.indexOf( duplicatePropertyExport ), 1 );
      }
    }

    const fixNamedAndDefaultExport = ( entries: ExportEntry[], name: string ): void => {
      const rangedPropertyExport = entries.find( e => e.exportedName === name && e.originalName === name );
      const rangedPropertyDefaultExport = entries.find( e => e.exportedName === name && e.originalName === 'default' );

      if ( rangedPropertyExport && rangedPropertyDefaultExport ) {
        entries.splice( entries.indexOf( rangedPropertyExport ), 1 );
      }
    };

    // TRangedProperty exports as a name AND default. Leave the default export
    fixNamedAndDefaultExport( exportEntries.axon, 'TRangedProperty' );
    fixNamedAndDefaultExport( exportEntries.joist, 'concreteRegionAndCultureProperty' );
  }

  const flattenedExportEntries = _.flatten( Object.values( exportEntries ) );

  // Sanity checks for export name conflicts
  {
    const globalNameSet = new Set<string>();
    for ( const exportFile of Object.keys( exportEntries ) ) {
      const entries = exportEntries[ exportFile ];

      for ( const entry of entries ) {
        if ( globalNameSet.has( entry.exportedName ) ) {
          const entries = flattenedExportEntries.filter( e => e.exportedName === entry.exportedName );

          throw new Error( `duplicate export for ${entry.exportedName}: ${JSON.stringify( entries, null, 2 )}` );
        }
        globalNameSet.add( entry.exportedName );
      }
    }
  }

  // Propagate the "sim"-ness of exports (ones that lead to code that will fail if not run in a simulation)
  {
    const exportedPaths = _.uniq( flattenedExportEntries.map( entry => entry.path ) );

    // Initialize sim-required paths
    const simRequiredPaths: string[] = [];
    for ( const entry of flattenedExportEntries ) {
      if ( entry.requiresSim && !simRequiredPaths.includes( entry.path ) ) {
        simRequiredPaths.push( entry.path );
      }
    }

    // Iteratively expand the paths that are required
    let hadSimChange = true;
    while ( hadSimChange ) {
      hadSimChange = false;

      for ( const exportedPath of exportedPaths ) {
        if ( simRequiredPaths.includes( exportedPath ) ) {
          continue;
        }

        const contents = fs.readFileSync( `./${exportedPath}`, 'utf8' );

        for ( const simRequiredPath of simRequiredPaths ) {
          const pathString = path.relative( path.dirname( exportedPath ), simRequiredPath ).replaceAll( path.sep, '/' ).replace( /\.ts$/, '.js' ) + '\';';

          if ( contents.includes( pathString ) ) {
            simRequiredPaths.push( exportedPath );
            hadSimChange = true;
            break;
          }
        }
      }
    }

    for ( const entry of flattenedExportEntries ) {
      if ( simRequiredPaths.includes( entry.path ) ) {
        entry.requiresSim = true;

        if ( !exportEntries.sim.includes( entry ) ) {
          exportEntries.sim.push( entry );
        }

        // More complicated removal
        for ( const exportNamespace of Object.keys( exportEntries ) ) {
          if ( exportNamespace !== 'sim' && exportEntries[ exportNamespace ].includes( entry ) ) {
            exportEntries[ exportNamespace ].splice( exportEntries[ exportNamespace ].indexOf( entry ), 1 );
          }
        }
      }
    }
  }

  // Create barrel files
  {
    for ( const exportNamespace of Object.keys( exportEntries ) ) {
      const entries = exportEntries[ exportNamespace ];

      const exportLines: string[] = [];

      const modulePaths = _.uniq( entries.map( entry => entry.path ) ).sort();

      for ( const modulePath of modulePaths ) {
        const modulePathWithSlashes = modulePath.replaceAll( path.sep, '/' );
        if ( skipDeprecatedModules.some( deprecated => modulePathWithSlashes.includes( deprecated ) ) ) {
          continue;
        }

        const matchingEntries = entries.filter( entry => entry.path === modulePath );

        const addLine = ( entries: ExportEntry[], isType: boolean ): void => {
          // Remove namespaces that are not exported
          entries = entries.filter( entry => {
            return exportedNamespaces.includes( entry.exportedName ) || !entry.exportedName.match( new RegExp( `^${_.camelCase( exportNamespace )}(Namespace)?$` ) );
          } );

          if ( entries.length ) {
            const exportLine = `export ${isType ? 'type ' : ''}{ ${entries.map( entry => {
              return entry.exportedName === entry.originalName ? entry.exportedName : `${entry.originalName} as ${entry.exportedName}`;
            } ).join( ', ' )} } from '${modulePath.replace( /^src/, '.' ).replace( /\.ts$/, '.js' ).replaceAll( path.sep, '/' )}';`;

            exportLines.push( exportLine );
          }
        };
        addLine( matchingEntries.filter( entry => !entry.isType ), false );
        addLine( matchingEntries.filter( entry => entry.isType ), true );
      }

      // TODO: write?
      // TODO: scenery missing? --- NOT missing, we just need to figure out which things ARE types, and which are NOT. OOOF

      const barrelFileContents = `// Copyright ${new Date().getFullYear() + ''}, University of Colorado Boulder

/* eslint-disable */
/* @formatter:off */

/**
 * "Barrel" file for ${exportNamespace}, so that we can export all of the API of the repo.
 *
 * Auto-generated from scenerystack build
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

${exportLines.join( os.EOL )}`;

      fs.writeFileSync( `./src/${exportNamespace}.ts`, barrelFileContents, 'utf8' );
    }
  }

  // Sanity checks for namespace removals
  {
    for ( const fileContent of writtenFileContents ) {
      const sourceAST = ts.createSourceFile(
        'fake.ts',
        fileContent.contents,
        ts.ScriptTarget.ESNext,
        true
      );

      const recur = ( node: ts.Node ): void => {
        if (
          ts.isPropertyAccessExpression( node ) &&
          ts.isIdentifier( node.name )
        ) {
          const name = node.name.getText();
          const fullText = node.getText();

          for ( const pattern of removedNamespacePatterns ) {
            const parts = pattern.split( '.' );

            if ( name === parts[ 1 ] && fullText.includes( pattern ) ) {
              throw new Error( `Namespace pattern used: ${pattern} in ${fileContent.path}` );
            }
          }
        }

        for ( const child of node.getChildren() ) {
          recur( child );
        }
      };
      recur( sourceAST.getChildren()[ 0 ] );
    }
  }

  const getStringFilesMap = ( stringRepo: string ): Record<string, any> => {
    // load string files into memory
    const stringFiles: Record<string, any> = {
      en: JSON.parse( fs.readFileSync( `${SOURCE_DIRECTORY}/${stringRepo}/${stringRepo}-strings_en.json`, 'utf8' ) )
    };
    const locales = Object.keys( localeData );
    for ( const locale of locales ) {
      const babelPath = `${BABEL_DIRECTORY}/${stringRepo}/${stringRepo}-strings_${locale}.json`;
      if ( fs.existsSync( babelPath ) ) {
        stringFiles[ locale ] = JSON.parse( fs.readFileSync( babelPath, 'utf8' ) );
      }
    }

    return stringFiles;
  };

  // Create fluent string modules (before normal string modules, since we are likely inserting more usedStrings!)
  // Note: we have a few different representations for these strings:
  // - Raw key: e.g. a11y.units.secondsPattern
  // - Fluent key (has certain things mapped to _): e.g. a11y_units_secondsPattern (this will be used in the actual FTL file)
  // - Basic Identifier: the import/export name (and variable name) for the reference to the LocalizedStringProperty
  //                     e.g. string_scenery_phet_a11y_units_secondsPattern_StringProperty
  // - Fluent Identifier: the import/export name (and variable name) for the reference to the FluentConstant/FluentPattern/etc.
  //                     e.g. fluent_string_scenery_phet_a11y_units_secondsPattern_StringProperty
  //
  // So each fluent string can have dependencies on OTHER fluent strings (e.g. `{ OTHER_STRING }` in the FTL file),
  // and we need to ensure that those dependencies are imported into the generated module.
  // We'll first need to scan all locales to determine the dependencies for every string (and mark those for inclusion
  // as regular strings) before continuing.
  //
  // We will have the FluentConstant and FluentPattern modules importing and using the "normal" string Property modules.
  for ( const stringRepo of Object.keys( usedFluentStrings ).sort() ) {
    const fluentRawStringKeys = usedFluentStrings[ stringRepo ].sort();
    if ( fluentRawStringKeys.length ) {
      const fluentLines = fs.readFileSync( `${SOURCE_DIRECTORY}/${stringRepo}/js/${pascalCase( stringRepo )}Fluent.ts`, 'utf8' ).split( '\n' ).map( line => line.trim() ).filter( line => line.includes( '_.get' ) );

      // raw key => fluent key dependencies (so we can figure out what to import and listen to)
      const fluentStringDependenciesMap: Record<string, Set<string>> = {};

      // fluent key => raw key (reverse lookup of createFluentKey, so we can work backwards and figure out imports)
      const fluentStringKeyToRawMap: Record<string, string> = {};

      // Scan dependencies (and build the reverse map)
      const stringFilesMap = getStringFilesMap( stringRepo );
      for ( const locale of Object.keys( stringFilesMap ) ) {
        const fluentKeyMap = ChipperStringUtils.getFluentKeyMap( stringFilesMap[ locale ] );

        for ( const fluentRawStringKey of fluentKeyMap.keys() ) {
          fluentStringKeyToRawMap[ fluentKeyMap.get( fluentRawStringKey )!.fluentKey ] = fluentRawStringKey;
        }

        const ftl = ChipperStringUtils.createFluentFileFromData( Array.from( fluentKeyMap.values() ) );
        const fluentEntryMap = createFluentEntryMap( ftl );

        for ( const fluentRawStringKey of fluentRawStringKeys ) {
          const fluentKey = ChipperStringUtils.createFluentKey( fluentRawStringKey );

          if ( !fluentStringDependenciesMap[ fluentRawStringKey ] ) {
            fluentStringDependenciesMap[ fluentRawStringKey ] = new Set<string>();
          }

          const dependencies = getFluentInternalReferences( fluentEntryMap, fluentKey );
          if ( ( dependencies as ( string | null )[] ).includes( null ) ) {
            throw new Error( `dependencies failure for ${fluentKey} returned ${JSON.stringify( dependencies )}: ftl:\n\n${ftl}` );
          }

          for ( const dependency of dependencies ) {
            fluentStringDependenciesMap[ fluentRawStringKey ].add( dependency );
          }
        }
      }

      const getFluentPathFromRawStringKey = ( rawStringKey: string ): string => {
        return `./src/${fluentStringKeyToRelativePath( stringRepo, rawStringKey )}`;
      };

      const getBasicPathFromRawStringKey = ( rawStringKey: string ): string => {
        return `./src/${stringKeyToRelativePath( stringRepo, rawStringKey )}`;
      };

      for ( const fluentRawStringKey of fluentRawStringKeys ) {
        const fluentKey = ChipperStringUtils.createFluentKey( fluentRawStringKey );

        const fluentStringModulePath = getFluentPathFromRawStringKey( fluentRawStringKey );
        const fluentName = fluentStringKeyToIdentifier( stringRepo, fluentRawStringKey );
        fs.mkdirSync( path.dirname( fluentStringModulePath ), { recursive: true } );

        const basicName = stringKeyToIdentifier( stringRepo, fluentRawStringKey );

        const getBasicImportPathFromRawStringKey = ( rawStringKey: string ): string => {
          return path.relative( path.dirname( fluentStringModulePath ), getBasicPathFromRawStringKey( rawStringKey ).replace( /\.ts$/, '.js' ) ).replaceAll( path.sep, '/' );
        };

        const matchingLine = fluentLines.find( line => line.includes( `'${fluentRawStringKey}StringProperty'` ) );

        if ( !matchingLine ) {
          throw new Error(
            `Could not find fluent string key ${fluentRawStringKey} in ${stringRepo}/${pascalCase( stringRepo )}Fluent.ts`
          );
        }

        const rootDirToModule = path.relative( path.dirname( fluentStringModulePath ), './src' ).replaceAll( path.sep, '/' );
        const basicImportPath = getBasicImportPathFromRawStringKey( fluentRawStringKey );

        const fluentKeyDependencies = Array.from( fluentStringDependenciesMap[ fluentRawStringKey ] ).sort();
        const rawKeyDependencies = fluentKeyDependencies.map( fluentKey => {
          return fluentStringKeyToRawMap[ fluentKey ];
        } );

        // Ensure we are including the raw strings (if not already included):
        for ( const rawKeyDependency of rawKeyDependencies ) {
          if ( !usedStrings[ stringRepo ] ) {
            usedStrings[ stringRepo ] = [];
          }
          if ( !usedStrings[ stringRepo ].includes( rawKeyDependency ) ) {
            usedStrings[ stringRepo ].push( rawKeyDependency );
          }
        }

        // Dependencies to import
        const dependencyImports = rawKeyDependencies.map( rawFluentStringKey => {
          const importPath = getBasicImportPathFromRawStringKey( rawFluentStringKey );
          const identifier = stringKeyToIdentifier( stringRepo, rawFluentStringKey );
          return `import { ${identifier} } from '${importPath}';`;
        } ).join( '\n' );

        // List of string Properties (needed for the FluentContainer)
        const stringPropertiesString = `[ ${basicName}${rawKeyDependencies.map( rawFluentStringKey => {
          return `, ${stringKeyToIdentifier( stringRepo, rawFluentStringKey )}`;
        } ).join( '' )} ]`;

        // Map of string Property => fluent key (needed for creation of the FTL file during runtime)
        const fluentKeyMapString = `new Map( [ [ ${basicName}, '${fluentKey}' ]${rawKeyDependencies.map( rawFluentStringKey => {
          return `, [ ${stringKeyToIdentifier( stringRepo, rawFluentStringKey )}, '${ChipperStringUtils.createFluentKey( rawFluentStringKey )}' ]`;
        } ).join( '' )} ] ) `;

        // Force string module inclusion below
        usedStrings[ stringRepo ] = usedStrings[ stringRepo ] || [];
        if ( !usedStrings[ stringRepo ].includes( fluentRawStringKey ) ) {
          usedStrings[ stringRepo ].push( fluentRawStringKey );
        }

        if ( matchingLine.includes( ': new FluentPattern' ) ) {
          const firstLessThan = matchingLine.indexOf( '<' );
          const lastGreaterThan = matchingLine.lastIndexOf( '>' );
          const type = matchingLine.slice( firstLessThan + 1, lastGreaterThan ).trim();
          const firstBracket = matchingLine.indexOf( '[', lastGreaterThan );
          const lastBracket = matchingLine.lastIndexOf( ']' );
          const args = matchingLine.slice( firstBracket, lastBracket + 1 ).trim();

          fs.writeFileSync( fluentStringModulePath, `// Copyright ${new Date().getFullYear() + ''}, University of Colorado Boulder

/* eslint-disable */
/* @formatter:off */

/**
 * Auto-generated from scenerystack build
 */

import '${rootDirToModule}/globals.js';
import FluentPattern, { FluentVariable } from '${rootDirToModule}/chipper/js/browser/FluentPattern.js';
import { fluentPatternFromStringProperty } from '${rootDirToModule}/chipper/js/browser/FluentSceneryStack.js';
import type { TReadOnlyProperty } from '${rootDirToModule}/axon/js/TReadOnlyProperty.js';
import { ${basicName} } from '${basicImportPath}';
${dependencyImports}

export const ${fluentName} = fluentPatternFromStringProperty<${type}>( ${basicName}, ${stringPropertiesString}, '${fluentKey}', ${fluentKeyMapString}, ${args} );
`, 'utf8' );
        }
        else if ( matchingLine.includes( ': new FluentConstant' ) ) {
          fs.writeFileSync( fluentStringModulePath, `// Copyright ${new Date().getFullYear() + ''}, University of Colorado Boulder

/* eslint-disable */
/* @formatter:off */

/**
 * Auto-generated from scenerystack build
 */

import '${rootDirToModule}/globals.js';
import FluentConstant from '${rootDirToModule}/chipper/js/browser/FluentConstant.js';
import { fluentConstantFromStringProperty } from '${rootDirToModule}/chipper/js/browser/FluentSceneryStack.js';
import { ${basicName} } from '${basicImportPath}';
${dependencyImports}

export const ${fluentName} = fluentConstantFromStringProperty( ${basicName}, ${stringPropertiesString}, '${fluentKey}', ${fluentKeyMapString} );
`, 'utf8' );
        }
        else {
          // direct forwarding
          fs.writeFileSync( fluentStringModulePath, `// Copyright ${new Date().getFullYear() + ''}, University of Colorado Boulder

/* eslint-disable */
/* @formatter:off */

/**
 * Auto-generated from scenerystack build
 */

import '${rootDirToModule}/globals.js';
import { ${basicName} } from '${basicImportPath}';

export const ${fluentName} = ${basicName};
`, 'utf8' );
        }
      }
    }
  }

  // Create string modules
  for ( const stringRepo of Object.keys( usedStrings ).sort() ) {
    const stringKeys = usedStrings[ stringRepo ].sort();

    // load string files into memory
    const stringFilesMap = getStringFilesMap( stringRepo );

    const requireJSNamespace = JSON.parse( fs.readFileSync( `${SOURCE_DIRECTORY}/${stringRepo}/package.json`, 'utf8' ) ).phet.requirejsNamespace;

    const repoLocales = Object.keys( stringFilesMap );

    for ( const stringKey of stringKeys ) {
      const stringModulePath = `./src/${stringKeyToRelativePath( stringRepo, stringKey )}`;
      fs.mkdirSync( path.dirname( stringModulePath ), { recursive: true } );

      const stringMap: Record<string, string> = {};
      for ( const locale of repoLocales ) {
        const entry = _.at( stringFilesMap[ locale ], stringKey )[ 0 ];

        if ( locale === 'en' && !entry ) {
          throw new Error( `Missing English string for ${stringRepo}/${stringKey}` );
        }

        if ( entry ) {
          // Normalize for https://github.com/phetsims/scenery/issues/1687
          stringMap[ locale ] = entry.value.normalize();
        }
      }

      // TODO: some simplification if they ALL have the same value?

      const rootDirToModule = path.relative( path.dirname( stringModulePath ), './src' ).replaceAll( path.sep, '/' );
      const moduleString = `// Copyright ${new Date().getFullYear() + ''}, University of Colorado Boulder

/* eslint-disable */
/* @formatter:off */

/**
 * Auto-generated from scenerystack build
 */

import '${rootDirToModule}/globals.js';
import LocalizedString from '${rootDirToModule}/chipper/js/browser/LocalizedString.js';
import LocalizedStringProperty from '${rootDirToModule}/chipper/js/browser/LocalizedStringProperty.js';
import Tandem from '${rootDirToModule}/tandem/js/Tandem.js';

export const ${stringKeyToIdentifier( stringRepo, stringKey )} = new LocalizedStringProperty(
  new LocalizedString( ${JSON.stringify( `${requireJSNamespace}/${stringKey}` )}, ${JSON.stringify( stringMap, null, 2 )}, Tandem.OPT_OUT ),
  Tandem.OPT_OUT
);
`;
      fs.writeFileSync( stringModulePath, moduleString, 'utf8' );
    }
  }

  // Patch up actual string modules, so that we are exporting all of the strings
  // IF the user wants to e.g. import JoistStrings (should work well after tree shaking)
  for ( const stringModulePath of stringModulePaths ) {
    let content;

    // console.log( `rewriting ${stringModulePath}` );

    const repo = stringModulePath.split( path.sep )[ 1 ];
    const namespace = _.camelCase( repo );
    const stringModuleName = `${pascalCase( repo )}Strings`;

    if ( usedStrings[ repo ] ) {
      const imports: string[] = [];
      const recursiveMap: any = {};

      for ( const stringKey of usedStrings[ repo ] ) {
        const singleStringModulePath = stringKeyToRelativePath( repo, stringKey );
        const identifier = stringKeyToIdentifier( repo, stringKey );

        const importBits = singleStringModulePath.replace( /\.ts$/, '.js' ).split( '/' );
        importBits[ 1 ] = '.';
        imports.push( `import { ${identifier} } from '${importBits.slice( 1 ).join( '/' )}';` );

        const parts = stringKey.split( '.' );

        let map = recursiveMap;
        for ( let i = 0; i < parts.length; i++ ) {
          const part = parts[ i ];
          const islastPart = i === parts.length - 1;

          if ( islastPart ) {
            map[ part ] = stringKey;
          }
          else {
            map[ part ] = map[ part ] || {};
            map = map[ part ];
          }
        }
      }

      const mapToString = ( recursiveMap: any, indent = '' ): string => {
        if ( typeof recursiveMap === 'string' ) {
          return stringKeyToIdentifier( repo, recursiveMap );
        }
        else {
          return `{\n${Object.keys( recursiveMap ).map( key => {
            return `  ${indent}"${key}": ${mapToString( recursiveMap[ key ], indent + '  ' )}`;
          } ).join( ',\n' )}\n${indent}}`;
        }
      };

      content = `// Copyright ${new Date().getFullYear() + ''}, University of Colorado Boulder

/* eslint-disable */
/* @formatter:off */

/**
 * Auto-generated from scenerystack build
 */

import ${namespace} from './${namespace}.js';
${imports.join( os.EOL )}

// Detected no strings (probably had demo strings)
const ${stringModuleName} = ${mapToString( recursiveMap )};

${namespace}.register( '${stringModuleName}', ${stringModuleName} );

export default ${stringModuleName};
`;
    }
    else {
      // No strings (probably had demo strings).
      content = `// Copyright ${new Date().getFullYear() + ''}, University of Colorado Boulder

/* eslint-disable */
/* @formatter:off */

/**
 * Auto-generated from scenerystack build
 */

import ${namespace} from './${namespace}.js';

// Detected no strings (probably had demo strings)
const ${stringModuleName} = {};

${namespace}.register( '${stringModuleName}', ${stringModuleName} );

export default ${stringModuleName};
`;
    }

    fs.writeFileSync( stringModulePath, content, 'utf8' );
  }

  // type=module compatibility ... lots of very hacky things for vite build to work, since the detection code in each
  // library seems to go absolutely haywire.
  const patch = ( file: string, before: string, after: string ) => {
    const qsm = fs.readFileSync( file, 'utf-8' );
    if ( !qsm.includes( before ) ) {
      console.error( `could not find ${before} in ${file}` );
    }
    fs.writeFileSync( file, qsm.replace( before, after ) );
  };
  // TODO: move patches up above
  patch(
    './src/scenery/js/util/rich-text/richTextContentToString.ts',
    '// @ts-expect-error - we should get a string from this',
    ''
  );
};

const conditionalLog = ( string: string ) => {
  if ( string.trim().length ) {
    console.log( string );
  }
};
const conditionalError = ( string: string ) => {
  if ( string.trim().length ) {
    console.error( string );
  }
};

const tscRun = async ( production: boolean ): Promise<void> => {
  console.log( `running tsc (${production ? 'prod' : 'dev'})` );

  if ( !fastDist ) {
    // TODO: potentially make this optional for iterating quickly?
    // Wipe production directories so we aren't shipping things we shouldn't.
    wipeDir( `dist/${production ? 'prod' : 'dev'}` );
    const buildInfoFile = `./dist/tsconfig${production ? '' : '.dev'}.tsbuildinfo`;
    if ( fs.existsSync( buildInfoFile ) ) {
      fs.unlinkSync( buildInfoFile );
    }
  }

  const tscResult = await execute( 'node', [
    `${SOURCE_DIRECTORY}/perennial-alias/node_modules/typescript/bin/tsc`,
    ...( production ? [] : [ '--project', 'tsconfig.dev.json' ] )
  ], '.', { errors: 'resolve' } );

  conditionalLog( tscResult.stdout );
  conditionalError( tscResult.stderr );
  if ( tscResult.code !== 0 ) {
    console.error( 'tsc failed' );
    process.exit( 1 );
  }
};

const rollupRun = async () => {
  // Use rollup for bundles
  console.log( 'running rollup' );
  const rollupResult = await execute( 'npx', [ 'rollup', '-c' ], '.', { errors: 'resolve' } );

  conditionalLog( rollupResult.stdout );
  conditionalError( rollupResult.stderr );
  if ( rollupResult.code !== 0 ) {
    console.error( 'rollup failed' );
    process.exit( 1 );
  }
};

const madgeRun = async () => {
  console.log( 'running madge' );
  const madgeResult = await execute( 'npx', [ 'madge', '--warning', '--circular', './src' ], '.', { errors: 'resolve' } );

  conditionalLog( madgeResult.stdout );
  conditionalError( madgeResult.stderr );
  if ( madgeResult.code !== 0 ) {
    console.error( 'madge failed - likely has circular dependencies' );
    process.exit( 1 );
  }
};

( async () => {

  enterBuildDirectory();

  // dependencies.json
  await writeDependencies( SOURCE_DIRECTORY );

  // copy "production version" into ./src/
  await copyAndPatch( {
    removeAssertions: true,
    removeNamespacing: true,
    isProduction: true
  } );

  // tsc files into ./dist/prod/
  await tscRun( true );

  // copy "development version" into ./src/
  // NOTE: do this last, since it will leave the assertions/namespaces untouched
  // so source maps will look nicer
  await copyAndPatch( {
    removeAssertions: false,
    removeNamespacing: false,
    isProduction: false
  } );

  // tsc files into ./dist/dev/
  await tscRun( false );

  await madgeRun();

  // Use rollup for bundles written to ./dist/
  await rollupRun();
} )().catch( e => {
  console.error( e );
  process.exit( 1 );
} );