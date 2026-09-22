// Copyright 2026, University of Colorado Boulder

/**
 * @fileoverview no-import-from-specs
 * Fails if a file outside a `specs/` tree imports anything from inside one.
 *
 * A repo's `specs/` directory holds its executable sim specifications, its executable reference and any design
 * MOCKUPS it still has (see design-lab/spec/README.md). Those are claims and design canvases: they describe what the
 * sim should be, they are held to relaxed rules (Properties created only to satisfy constructors, geometry constants
 * copied rather than imported), and they are never shipped. So the sim may never read them, or a mockup's throwaway
 * constant becomes production code by accident and the sim can no longer be changed without changing the thing that
 * grades it.
 *
 * The other direction is closed too, by no-implementation-import-in-specs: a specs tree may not read the
 * implementation of a repo under design either, since a reference that imported the model would agree with it by
 * construction. The two trees are two codebases, and what passes between them is the design — a designed image, a
 * designed sound, and the generated modules of the designed strings file.
 *
 * Imports WITHIN a specs/ tree, and between two repos' specs/ trees, are fine: that is the corpus talking to itself.
 *
 * Both static imports and dynamic `import()` are checked, including template literals (whose variable parts are
 * treated as wildcards), because the mockup viewer's importer is written as a template literal and a rule that could
 * not see it would be a boundary in name only.
 *
 * @copyright 2026 University of Colorado Boulder
 * @author Sam Reid (PhET Interactive Simulations)
 */

//------------------------------------------------------------------------------
// Rule Definition
//------------------------------------------------------------------------------

const path = require( 'path' );

// A path that is inside some repo's `specs/` directory, in either separator style.
const isSpecsPathRegex = /[\\/]specs[\\/]/;

module.exports = {
  create: context => {
    const filename = context.filename;

    // A file inside a specs/ tree may import freely, in either direction.
    if ( isSpecsPathRegex.test( filename ) ) {
      return {};
    }

    const directory = path.dirname( filename );

    /**
     * Reports an import specifier that reaches into a specs/ tree.
     *
     * Only relative specifiers can, so a bare package name is skipped; the specifier is resolved against the
     * importing file's directory first, because `specs/` may be many `../` away and is not visible in the raw text.
     *
     * @param node - the AST node to report on
     * @param specifier - the module specifier, with any template-literal expressions replaced by '*'
     */
    const check = ( node, specifier ) => {
      if ( typeof specifier === 'string' && specifier.startsWith( '.' ) &&
           isSpecsPathRegex.test( path.join( directory, specifier ) ) ) {
        context.report( {
          node: node,
          loc: node.loc,
          message: `a specs/ tree holds specifications and design mockups, which production code must not import: ${specifier}`
        } );
      }
    };

    /** A template literal's constant structure, with each `${…}` replaced by '*' so a path position still reads. */
    const templateSpecifier = node => node.quasis.map( quasi => quasi.value.cooked ).join( '*' );

    /** The specifier of a static import/export, or of a dynamic `import()`, or null when it is not a literal. */
    const specifierOf = source => !source ? null :
                                  source.type === 'Literal' ? source.value :
                                  source.type === 'TemplateLiteral' ? templateSpecifier( source ) :
                                  null;

    const visit = node => check( node, specifierOf( node.source ) );

    return {
      ImportDeclaration: visit,
      ExportAllDeclaration: visit,
      ExportNamedDeclaration: visit,
      ImportExpression: node => check( node, specifierOf( node.source ) )
    };
  }
};

module.exports.schema = [
  // JSON Schema for rule options goes here
];
