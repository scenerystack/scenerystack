// Copyright 2026, University of Colorado Boulder

/**
 * @fileoverview no-scenerystack-barrel-in-library
 * Fails if a file of a SceneryStack library imports from 'scenerystack', the barrel that re-exports every public name
 * of every library. The barrel is made from the libraries, and is how code outside the libraries imports them. A
 * library file imports another library file by relative path. See https://github.com/phetsims/totality/issues/849
 *
 * The libraries are in src/ of the SceneryStack project. The project is the directory that holds this rule, at
 * src/perennial-alias/js/eslint/phet-rules/, as for no-import-outside-scenerystack. The project's demos and templates
 * are outside src/, and they import the published package under the same name, so they are not checked.
 *
 * Checked: import and export-from declarations, import() and require() calls, `import x = require()`, and import
 * types. A template literal is checked when it has no substitutions.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

const path = require( 'path' );

// The directory of the SceneryStack project, which contains src/perennial-alias/js/eslint/phet-rules/
const DEFAULT_PROJECT_DIRECTORY = path.resolve( __dirname, '../../../../..' );

const BARREL = 'scenerystack';

/**
 * The text of an import's source if it is a plain string, or null.
 */
const getSpecifier = source => {
  if ( !source ) {
    return null;
  }
  if ( source.type === 'Literal' && typeof source.value === 'string' ) {
    return source.value;
  }
  if ( source.type === 'TemplateLiteral' && source.expressions.length === 0 ) {
    return source.quasis[ 0 ].value.cooked;
  }

  // import type: import( '...' ).Type
  if ( source.type === 'TSLiteralType' ) {
    return getSpecifier( source.literal );
  }
  return null;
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
    } ],
    messages: {
      barrel: 'A file of a SceneryStack library must not import from \'scenerystack\'. Import the file by relative path.'
    }
  },
  create: context => {
    const projectDirectory = context.options[ 0 ]?.projectDirectory || DEFAULT_PROJECT_DIRECTORY;
    const filename = context.filename;

    if ( !path.isAbsolute( filename ) || !filename.startsWith( path.join( projectDirectory, 'src' ) + path.sep ) ) {
      return {};
    }

    const check = ( node, source ) => {
      if ( getSpecifier( source ) === BARREL ) {
        context.report( { node: node, messageId: 'barrel' } );
      }
    };

    return {
      ImportDeclaration: node => check( node, node.source ),
      ExportNamedDeclaration: node => check( node, node.source ),
      ExportAllDeclaration: node => check( node, node.source ),
      ImportExpression: node => check( node, node.source ),
      TSImportType: node => check( node, node.source || node.argument ),

      // import x = require( '...' )
      TSImportEqualsDeclaration: node => {
        if ( node.moduleReference.type === 'TSExternalModuleReference' ) {
          check( node, node.moduleReference.expression );
        }
      },
      CallExpression: node => {
        if ( node.callee.type === 'Identifier' && node.callee.name === 'require' && node.arguments.length === 1 ) {
          check( node, node.arguments[ 0 ] );
        }
      }
    };
  }
};
