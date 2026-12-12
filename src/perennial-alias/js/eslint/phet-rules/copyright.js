// Copyright 2002-2026, University of Colorado Boulder
/**
 * @fileoverview Rule to check that the PhET copyright statement is present and correct.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @copyright 2015 University of Colorado Boulder
 */

module.exports = {
  create: function( context ) {

    return {
      Program: function( node ) {
        // Get the whole source code, not for node only.
        const comments = context.getSourceCode().getAllComments();

        const filename = context.getFilename();
        const isHTML = filename.endsWith( '.html' );

        if ( isHTML ) {
          return;
        }

        const report = loc => {
          context.report( {
            node: node,
            loc: loc,
            message: 'Incorrect copyright statement in first comment'
          } );
        };

        if ( !comments || comments.length === 0 ) {
          report( 1 );
        }
        else {
          // years must be between 2000 and 2099, inclusive.  A script can be used to check that the dates
          // match the GitHub creation and last-modified dates
          const isDateRangeOK = /^ Copyright 20\d\d-20\d\d, University of Colorado Boulder$/.test( comments[ 0 ].value );
          const isSingleDateOK = /^ Copyright 20\d\d, University of Colorado Boulder$/.test( comments[ 0 ].value );
          if ( !isDateRangeOK && !isSingleDateOK ) {
            report( comments[ 0 ].loc.start );
          }

        }
      }
    };
  }
};

module.exports.schema = [
  // JSON Schema for rule options goes here
];