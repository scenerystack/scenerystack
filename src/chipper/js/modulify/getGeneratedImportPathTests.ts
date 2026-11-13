// Copyright 2026, University of Colorado Boulder

/**
 * Tests for getGeneratedImportPath. Each one resolves the generated import from the module's own directory and checks
 * that it lands on the real file, so the tests hold in the flat layout and the grouped one alike. See
 * https://github.com/phetsims/totality/issues/744
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'fs';
import path from 'path';
import { getRepoDirectory } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';
import getGeneratedImportPath from './getGeneratedImportPath.js';

QUnit.module( 'getGeneratedImportPath' );

/**
 * Where the generated import points, as an absolute path.
 *
 * @param repo - the repo that holds the generated module
 * @param moduleRelativePath - the generated module, relative to its repo
 * @param importPath - the import path that was generated for it
 */
const resolveImport = ( repo: string, moduleRelativePath: string, importPath: string ): string =>
  path.resolve( path.dirname( path.join( getRepoDirectory( repo ), moduleRelativePath ) ), importPath );

/**
 * The file an import should reach, with its .js extension mapped to the .ts source that holds it.
 *
 * @param repo - the repo that holds the imported file
 * @param relativePath - the imported file, relative to its repo
 */
const expectedTarget = ( repo: string, relativePath: string ): string => path.join( getRepoDirectory( repo ), relativePath );

const CASES = [

  // A string module, one directory down in a sim
  { repo: 'example-sim', module: 'js/ExampleSimStrings.ts', targetRepo: 'chipper', target: 'js/browser/getStringModule.js' },

  // An image module, in a sibling directory of js/
  { repo: 'example-sim', module: 'images/barMagnet_png.ts', targetRepo: 'phet-core', target: 'js/asyncLoader.js' },

  // A module nested more deeply
  { repo: 'example-sim', module: 'js/common/view/Example.ts', targetRepo: 'axon', target: 'js/TReadOnlyProperty.js' },

  // A target in the same repo as the module
  { repo: 'chipper', module: 'js/browser/Example.ts', targetRepo: 'chipper', target: 'js/browser/getStringModule.js' }
];

for ( const { repo, module, targetRepo, target } of CASES ) {
  QUnit.test( `${repo}/${module} imports ${targetRepo}/${target}`, assert => {
    const importPath = getGeneratedImportPath( repo, module, targetRepo, target );
    const resolved = resolveImport( repo, module, importPath );

    assert.ok( importPath.startsWith( '../' ), `relative to the module: ${importPath}` );
    assert.equal( resolved, expectedTarget( targetRepo, target ), `resolves to the target: ${importPath}` );
    assert.ok( fs.existsSync( resolved.replace( /\.js$/, '.ts' ) ), `the target exists: ${resolved}` );
  } );
}
