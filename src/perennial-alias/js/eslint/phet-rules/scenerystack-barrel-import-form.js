// Copyright 2026, University of Colorado Boulder

/**
 * @fileoverview scenerystack-barrel-import-form
 * Fails if code imports from 'scenerystack', the barrel of the SceneryStack library source, in a form other than
 *
 * import { A, type B } from 'scenerystack';
 * import type { A } from 'scenerystack';
 * export { A } from 'scenerystack';
 *
 * The barrel is never loaded. A tool that transpiles or bundles source replaces each import from it with imports of
 * the files the names come from, so each name has to be written out. That replacement fails on any other form, and
 * this rule says so in the editor first. See sceneryStackImports.ts in simstack's sim-tooling/build-tools/js/common and
 * https://github.com/phetsims/totality/issues/849
 *
 * Only files outside the SceneryStack project are checked. The project's libraries may not import the barrel at all,
 * see no-scenerystack-barrel-in-library, and its demos and templates import the published package under the same
 * name. The project is the directory that holds this rule, at src/perennial-alias/js/eslint/phet-rules/.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

const path = require( 'path' );

// The directory of the SceneryStack project, which contains src/perennial-alias/js/eslint/phet-rules/
const DEFAULT_PROJECT_DIRECTORY = path.resolve( __dirname, '../../../../..' );

const BARREL = 'scenerystack';

const isBarrel = source => !!source && (
  ( source.type === 'Literal' && source.value === BARREL ) ||
  ( source.type === 'TemplateLiteral' && source.expressions.length === 0 && source.quasis[ 0 ].value.cooked === BARREL )
);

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
      form: 'Import from \'scenerystack\' by name: import { A, B } from \'scenerystack\'. No other form can be traced to the files the names come from.'
    }
  },
  create: context => {
    const projectDirectory = context.options[ 0 ]?.projectDirectory || DEFAULT_PROJECT_DIRECTORY;
    const filename = context.filename;

    if ( !path.isAbsolute( filename ) || filename.startsWith( projectDirectory + path.sep ) ) {
      return {};
    }

    const report = node => context.report( { node: node, messageId: 'form' } );

    return {
      ImportDeclaration: node => {

        // Every specifier has to be a name in braces. A type-only import of names is removed by the transpiler.
        if ( isBarrel( node.source ) && ( node.specifiers.length === 0 || node.specifiers.some( specifier => specifier.type !== 'ImportSpecifier' ) ) ) {
          report( node );
        }
      },
      ExportAllDeclaration: node => {
        if ( isBarrel( node.source ) ) {
          report( node );
        }
      },
      ImportExpression: node => {
        if ( isBarrel( node.source ) ) {
          report( node );
        }
      },
      TSImportEqualsDeclaration: node => {
        if ( node.moduleReference.type === 'TSExternalModuleReference' && isBarrel( node.moduleReference.expression ) ) {
          report( node );
        }
      },
      CallExpression: node => {
        if ( node.callee.type === 'Identifier' && node.callee.name === 'require' && isBarrel( node.arguments[ 0 ] ) ) {
          report( node );
        }
      }
    };
  }
};
