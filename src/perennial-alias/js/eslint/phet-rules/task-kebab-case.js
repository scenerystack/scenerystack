// Copyright 2024-2026, University of Colorado Boulder

/**
 * @fileoverview task-kebab-case
 * Fails if a task in js/tasks/ doesn't use kebab case. This is because often these have camelCase counterparts
 * that are imported modules. These kebab-case tasks are just entry points, which hold a thin layer wrapping the module
 * plus option support.
 * @copyright 2024 University of Colorado Boulder
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

//------------------------------------------------------------------------------
// Rule Definition
//------------------------------------------------------------------------------

const isTaskFileRegex = /[\\/]js[\\/]tasks([\\/]|$)/;
const validKebabCase = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const path = require( 'path' );

const OPT_OUT = [
  'eslint.config.mjs'
];

module.exports = {
  create: function( context ) {
    return {
      Program: function( node ) {
        const filePath = context.filename;
        const parsed = path.parse( filePath );

        // in js/tasks/
        if ( isTaskFileRegex.test( filePath ) &&

             // top level only
             parsed.dir.endsWith( 'tasks' ) &&

             !OPT_OUT.includes( parsed.base ) &&

             // not valid kebab-case
             !validKebabCase.test( parsed.name ) ) {

          context.report( {
            node: node,
            loc: node.loc,
            message: `files in "js/tasks/" must use kebab-case by convention (no snake or camel): ${parsed.base}`
          } );
        }
      }
    };
  }
};

module.exports.schema = [
  // JSON Schema for rule options goes here
];