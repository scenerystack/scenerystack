// Copyright 2026, University of Colorado Boulder

/**
 * @fileoverview no-import-outside-scenerystack
 * Fails if a file in the SceneryStack project imports a file outside of it. SceneryStack is published under the MIT
 * license and is mirrored on its own, where sims, sim-common code and PhET-iO do not exist and are licensed
 * differently. See https://github.com/phetsims/totality/issues/831
 *
 * The project is the directory that holds this rule, at src/perennial-alias/js/eslint/phet-rules/, so the rule works
 * the same way in totality and in a standalone copy of the project. Files outside the project are not checked.
 *
 * The rule is on for every linted file, and it is the rule that limits itself to the project, by doing nothing for a
 * file outside of it. The lint configuration cannot limit it, because no configuration is used only by SceneryStack
 * libraries, and a `files` pattern is relative to each library's own eslint.config.mjs. Turning the rule on in each
 * library's configuration would leave a new library unchecked until someone remembered to add it.
 *
 * Checked: import and export-from declarations, import() and require() calls, and import types. Only relative paths
 * are checked, since a bare specifier names a package. For a template literal, the text before the first
 * substitution is checked.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

const path = require( 'path' );

// The directory of the SceneryStack project, which contains src/perennial-alias/js/eslint/phet-rules/
const DEFAULT_PROJECT_DIRECTORY = path.resolve( __dirname, '../../../../..' );

// TODO: Also check names that resolve to another project, once imports by name exist, see https://github.com/phetsims/totality/issues/832
const isRelative = specifier => specifier === '.' || specifier === '..' || specifier.startsWith( './' ) || specifier.startsWith( '../' );

const isInside = ( directory, file ) => {
  const relative = path.relative( directory, file );
  return relative !== '..' && !relative.startsWith( `..${path.sep}` ) && !path.isAbsolute( relative );
};

/**
 * The part of an import's source that is known without running the code, or null if there is none.
 */
const getSpecifier = source => {
  if ( !source ) {
    return null;
  }
  if ( source.type === 'Literal' && typeof source.value === 'string' ) {
    return source.value;
  }
  if ( source.type === 'TemplateLiteral' ) {
    const leadingText = source.quasis[ 0 ].value.cooked;

    // With a substitution, only the directories that are complete before it are known.
    return source.expressions.length === 0 ? leadingText : leadingText.substring( 0, leadingText.lastIndexOf( '/' ) + 1 );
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
      outside: 'SceneryStack code must not import from outside the SceneryStack project: {{specifier}}'
    }
  },
  create: context => {
    const projectDirectory = context.options[ 0 ]?.projectDirectory || DEFAULT_PROJECT_DIRECTORY;
    const filename = context.filename;

    if ( !path.isAbsolute( filename ) || !isInside( projectDirectory, filename ) ) {
      return {};
    }

    const check = ( node, source ) => {
      const specifier = getSpecifier( source );
      if ( specifier && isRelative( specifier ) && !isInside( projectDirectory, path.resolve( path.dirname( filename ), specifier ) ) ) {
        context.report( { node: node, messageId: 'outside', data: { specifier: specifier } } );
      }
    };

    return {
      ImportDeclaration: node => check( node, node.source ),
      ExportNamedDeclaration: node => check( node, node.source ),
      ExportAllDeclaration: node => check( node, node.source ),
      ImportExpression: node => check( node, node.source ),
      TSImportType: node => check( node, node.source || node.argument ),
      CallExpression: node => {
        if ( node.callee.type === 'Identifier' && node.callee.name === 'require' && node.arguments.length === 1 ) {
          check( node, node.arguments[ 0 ] );
        }
      }
    };
  }
};
