// Copyright 2026, University of Colorado Boulder

/**
 * @fileoverview no-implementation-import-in-specs
 * Fails if a file inside a `specs/` tree imports a designed repo's implementation, and permits the generated string
 * modules, which are a design input rather than implementation.
 *
 * This is the other half of no-import-from-specs, and the two together are what "two codebases, one prescription"
 * means. That rule keeps the shipped sim from reading the specifications that grade it. This one keeps a reference
 * and its specifications from reading the implementation they are supposed to prescribe: a reference that imported
 * the model would agree with it by construction, and a grade computed that way says nothing.
 *
 * WHAT IS DENIED IS NARROW ON PURPOSE. A reference is BUILT from common code — it is a real PhET sim, so it imports
 * axon, scenery, sun, joist and the rest exactly as any sim does, and none of that is in question. What may not be
 * read is the `js/` of a repo the corpus puts UNDER DESIGN: the sim that owns the specs tree, and every repository
 * its corpus reconstructs alongside it, since those are the repositories a run rebuilds and therefore must not see.
 *
 * WHY THE STRING MODULES ARE LET THROUGH. A sim's words are a designed artifact, authored by the designer in
 * `<repo>-strings_en.yaml` and preserved into a reconstruction sandbox for exactly that reason. Modulify turns that
 * file into `<Namespace>Strings` and `<Namespace>Fluent`, so those two modules are the yaml in a form a constructor
 * can take, and reading them is reading the design — the same relationship a reference already has to a designed
 * image or sound. Stating the words once, where the designer authored them, is the point: a reference that re-typed
 * its English would be a second copy of a design input, free to drift from the first.
 *
 * Only those two modules, only at the top of `js/`, and only for a repo under design; everything else in that `js/`
 * is implementation. Both static imports and dynamic `import()` are checked, including template literals (whose
 * variable parts are treated as wildcards), so a computed specifier cannot walk around the boundary.
 *
 * @copyright 2026 University of Colorado Boulder
 * @author Sam Reid (PhET Interactive Simulations)
 */

//------------------------------------------------------------------------------
// Rule Definition
//------------------------------------------------------------------------------

const fs = require( 'fs' );
const path = require( 'path' );

// The repositories under design for one specs tree, by that tree's own repository directory. A lint run touches many
// files of the same tree, and the answer is a property of the corpus rather than of the file, so it is read once.
const designedReposCache = new Map();

/**
 * The camel-cased namespace a repo's generated modules are named for: `wave-on-a-string` becomes `WaveOnAString`.
 *
 * @param {string} repo - the repository name
 * @returns {string} the namespace
 */
const namespaceOf = repo => repo.split( '-' ).map( part => part.charAt( 0 ).toUpperCase() + part.slice( 1 ) ).join( '' );

/**
 * Splits a specs file's path into the monorepo root, the repository that owns the specs tree, and whether there was
 * a specs tree at all.
 *
 * @param {string} filename - an absolute path
 * @returns {{root: string, repo: string}|null} null when the file is not inside a `specs/` tree
 */
const specsTreeOf = filename => {
  const segments = filename.split( path.sep );
  const index = segments.indexOf( 'specs' );

  // The tree's own repository is the segment before `specs`, so a `specs` at the very front names no repository.
  if ( index < 1 ) {
    return null;
  }
  return { root: segments.slice( 0, index - 1 ).join( path.sep ), repo: segments[ index - 1 ] };
};

/**
 * The repositories a specs tree may not read the implementation of: the sim that owns it, and everything its corpus
 * reconstructs alongside that sim.
 *
 * A tree with no corpus, or with one that cannot be read, still protects its own repository, so a malformed or
 * missing corpus loosens the boundary rather than erroring the lint run.
 *
 * @param {string} root - the monorepo root
 * @param {string} repo - the repository that owns the specs tree
 * @returns {Set<string>} the repository names
 */
const designedRepos = ( root, repo ) => {
  const key = path.join( root, repo );
  if ( !designedReposCache.has( key ) ) {
    const repos = new Set( [ repo ] );
    try {
      const corpus = JSON.parse( fs.readFileSync( path.join( key, 'specs', 'corpus.json' ), 'utf8' ) );
      ( corpus.reconstructRepos || [] ).forEach( reconstructed => repos.add( reconstructed ) );
    }
    catch( e ) { /* no corpus, or an unreadable one: the tree's own repository is boundary enough */ }
    designedReposCache.set( key, repos );
  }
  return designedReposCache.get( key );
};

module.exports = {
  create: context => {
    const filename = context.filename;
    const tree = specsTreeOf( filename );

    // Only a specs tree has this boundary; everything else is governed by no-import-from-specs.
    if ( !tree ) {
      return {};
    }
    const directory = path.dirname( filename );
    const designed = designedRepos( tree.root, tree.repo );

    /**
     * Reports an import specifier that reaches into a designed repository's implementation.
     *
     * Only a relative specifier can, so a bare package name is skipped; the specifier is resolved against the
     * importing file's directory first, because the repository it lands in is not visible in the raw text.
     *
     * @param {object} node - the AST node to report on
     * @param {string|null} specifier - the module specifier, with any template-literal expressions replaced by '*'
     */
    const check = ( node, specifier ) => {
      if ( typeof specifier !== 'string' || !specifier.startsWith( '.' ) ) {
        return;
      }
      // A designed repository may sit in another group than the specs tree (fractions-common is in sim-common/, the
      // fractions sims in sims/), so find it by name in the resolved path rather than relative to the tree's group.
      const segments = path.join( directory, specifier ).split( path.sep );
      const jsIndex = segments.findIndex( ( segment, i ) => i > 0 && segment === 'js' && designed.has( segments[ i - 1 ] ) );

      // Not the js/ tree of a designed repository.
      if ( jsIndex === -1 ) {
        return;
      }
      const repo = segments[ jsIndex - 1 ];
      const rest = segments.slice( jsIndex + 1 );

      // The generated string modules, at the top of js/ where modulify writes them.
      const namespace = namespaceOf( repo );
      const stem = rest.length === 1 ? rest[ 0 ].replace( /\.[jt]s$/, '' ) : null;
      if ( stem === `${namespace}Strings` || stem === `${namespace}Fluent` ) {
        return;
      }

      context.report( {
        node: node,
        loc: node.loc,
        message: `a reference and its specifications prescribe ${repo} and may not read its implementation; only its ` +
                 `generated string modules (${namespace}Strings, ${namespace}Fluent), which are the designed strings ` +
                 `file in importable form, may be read: ${specifier}`
      } );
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
