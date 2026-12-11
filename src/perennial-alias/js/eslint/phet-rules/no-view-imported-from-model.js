// Copyright 2023-2026, University of Colorado Boulder

/**
 * @fileoverview no-view-imported-from-model
 * Fails is you import something from /view/ inside a model file with a path like /model/
 *
 * An import from 'scenerystack', the barrel of the SceneryStack libraries, has no path to test, so each name is looked
 * up in the barrel, and the file it comes from is tested. See https://github.com/phetsims/totality/issues/849
 * @copyright 2023 University of Colorado Boulder
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

//------------------------------------------------------------------------------
// Rule Definition
//------------------------------------------------------------------------------

const fs = require( 'fs' );
const path = require( 'path' );
const typescript = require( 'typescript' );

const isModelFileRegex = /[\\/]model[\\/]/;
const isViewFileRegex = /[\\/]view[\\/]/;
const isModelScreenViewFolder = /[\\/]model[\\/]view[\\/]/; // for the rare case where a `model` screen has a `view` folder.

// The directory of the SceneryStack project, which contains src/perennial-alias/js/eslint/phet-rules/
const DEFAULT_PROJECT_DIRECTORY = path.resolve( __dirname, '../../../../..' );

// The name that code imports the barrel by, and where the barrel is in the SceneryStack project. These repeat
// BARREL_NAME and BARREL_FILE of sceneryStackImports.ts in simstack's sim-tooling/build-tools/js/common, which a lint rule cannot import,
// since the editor runs lint rules without a TypeScript loader.
const BARREL = 'scenerystack';
const BARREL_FILE = 'src/index.ts';

// Some special cases that are too common for PhET to care about this failure for.
const isAllowedViewFile = file => file.endsWith( 'Colors.js' ) || // Colors files are auto generated and in the view
                                  file.endsWith( 'ModelViewTransform2.js' ); // Enough cases to warrant taking it out here.

// Each barrel as it was last read, by its file, with the time the file had been modified then
const cachedBarrels = new Map();

/**
 * Reads the file that each name of the barrel comes from, and whether the name is a type. The barrel is read again
 * only if its file has changed. The barrel is a list of named re-exports, and sceneryStackImports.ts fails on any
 * other statement, so other statements are skipped here.
 *
 * @param projectDirectory - the SceneryStack project
 * @returns a Map from the exported name to { file, isType }, which is empty if there is no barrel
 */
const readBarrel = projectDirectory => {
  const barrelFile = path.join( projectDirectory, BARREL_FILE );
  if ( !fs.existsSync( barrelFile ) ) {
    return new Map();
  }
  const modifiedTime = fs.statSync( barrelFile ).mtimeMs;
  const cached = cachedBarrels.get( barrelFile );
  if ( cached && cached.modifiedTime === modifiedTime ) {
    return cached.barrel;
  }

  const barrel = new Map();
  const sourceFile = typescript.createSourceFile( barrelFile, fs.readFileSync( barrelFile, 'utf8' ), typescript.ScriptTarget.Latest, false, typescript.ScriptKind.TS );
  for ( const statement of sourceFile.statements ) {
    if ( typescript.isExportDeclaration( statement ) && statement.exportClause && typescript.isNamedExports( statement.exportClause ) &&
         statement.moduleSpecifier && typescript.isStringLiteral( statement.moduleSpecifier ) ) {
      for ( const element of statement.exportClause.elements ) {
        barrel.set( element.name.text, {
          file: statement.moduleSpecifier.text,
          isType: statement.isTypeOnly || element.isTypeOnly
        } );
      }
    }
  }
  cachedBarrels.set( barrelFile, { barrel: barrel, modifiedTime: modifiedTime } );
  return barrel;
};

module.exports = {
  meta: {
    type: 'problem',
    schema: [ {
      type: 'object',
      properties: {

        // For tests. The default is the project that holds this rule.
        projectDirectory: { type: 'string' }
      },
      additionalProperties: false
    } ]
  },
  create: context => {
    const filename = context.filename;
    const projectDirectory = context.options[ 0 ]?.projectDirectory || DEFAULT_PROJECT_DIRECTORY;

    // select paths like "/model/" without the false positive of "/model/view/" which could happen if the screen was model
    if ( isModelFileRegex.test( filename ) && !isModelScreenViewFolder.test( filename ) ) {
      return {
        ImportDeclaration: node => {
          const importValue = node.source.value;

          // importing types is not as bad
          if ( node.importKind === 'type' ) {
            return;
          }

          // Each name imported from the barrel is traced to the file it comes from.
          if ( importValue === BARREL ) {
            const barrel = readBarrel( projectDirectory );
            for ( const specifier of node.specifiers ) {
              if ( specifier.type === 'ImportSpecifier' && specifier.importKind !== 'type' ) {
                const name = specifier.imported.type === 'Identifier' ? specifier.imported.name : specifier.imported.value;
                const barrelExport = barrel.get( name );
                if ( barrelExport && !barrelExport.isType && isViewFileRegex.test( barrelExport.file ) && !isAllowedViewFile( barrelExport.file ) ) {
                  context.report( {
                    node: specifier,
                    message: `model import statement should not import the view: ${name}, which '${BARREL}' exports from ${barrelExport.file}`
                  } );
                }
              }
            }
          }

          // If the import has /view/ in it.
          else if ( isViewFileRegex.test( importValue ) && !isAllowedViewFile( importValue ) ) {
            context.report( {
              node: node,
              loc: node.loc,
              message: `model import statement should not import the view: ${importValue.replace( '/..', '' )}`
            } );
          }
        }
      };
    }
    return {};
  }
};
