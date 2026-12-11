// Copyright 2026, University of Colorado Boulder

/**
 * @fileoverview Lint rule that requires every access of a string module (an imported `*Strings` or `*Fluent` module)
 * to name a whole string, never a group of strings.
 *
 * A build includes only the strings a sim uses, and finds them by reading its source as text for chains such as
 * `MySimFluent.a11y.speed.headingStringProperty` (see sim-tooling/build-tools/js/build-system/getStringMap.ts). A chain that stops at a group,
 * as in `const a11y = MySimFluent.a11y`, hides the rest of the path from that scan: the strings reached through the
 * alias are left out of the build, and the built sim fails with "no value for string". The unbuilt sim loads the whole
 * strings file, so nothing else notices. See https://github.com/phetsims/chipper/issues/1661 for why the build does
 * not follow aliases instead.
 *
 * Whether a path names a string or a group is read from the strings file of the repo that owns the module, so the
 * rule needs no list of names. A path the strings file does not know, such as a method of a string's Property, is
 * left alone. Only files under a `js/` directory are checked, since only those are built.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

const fs = require( 'fs' );
const path = require( 'path' );

// The key suffix a string module adds for a string's Property, as in `headingStringProperty` for `heading`.
const PROPERTY_SUFFIX = 'StringProperty';

/**
 * For each strings file read, the full path of every string it defines, and every path that is a group of them.
 * Cached for the lint run, since every file of a repo imports the same module.
 * @type {Map<string, { strings: Set<string>, groups: Set<string> } | null>}
 */
const pathsCache = new Map();

/**
 * Reads the paths a strings file defines. Its keys nest by object and also by dots within a key, so both are
 * flattened into dotted paths.
 * @param {string} stringsFile - absolute path of a `{repo}-strings_en.json`
 * @returns {{ strings: Set<string>, groups: Set<string> } | null} null when the file cannot be read
 */
const readPaths = stringsFile => {
  if ( !pathsCache.has( stringsFile ) ) {
    let paths = null;
    try {
      const strings = new Set();
      const groups = new Set();
      const visit = ( object, prefix ) => {
        for ( const [ key, value ] of Object.entries( object ) ) {
          const fullPath = prefix ? `${prefix}.${key}` : key;
          if ( value && typeof value === 'object' && typeof value.value === 'string' ) {
            strings.add( fullPath );
          }
          else if ( value && typeof value === 'object' ) {
            visit( value, fullPath );
          }
        }
      };
      visit( JSON.parse( fs.readFileSync( stringsFile, 'utf8' ) ), '' );
      for ( const stringPath of strings ) {
        const segments = stringPath.split( '.' );
        for ( let i = 1; i < segments.length; i++ ) {
          groups.add( segments.slice( 0, i ).join( '.' ) );
        }
      }
      paths = { strings: strings, groups: groups };
    }
    catch( e ) {
      paths = null;
    }
    pathsCache.set( stringsFile, paths );
  }
  return pathsCache.get( stringsFile );
};

/**
 * The repo directory that holds a file, the one above its `js/` directory, or null when it is not under one.
 * @param {string} file - an absolute path
 * @returns {string | null}
 */
const repoDirectoryOf = file => {
  const jsIndex = file.lastIndexOf( `${path.sep}js${path.sep}` );
  return jsIndex === -1 ? null : file.slice( 0, jsIndex );
};

/**
 * The names of a repo's two generated string modules, which are the names the build reads chains from, as in
 * `ForcesAndMotionBasicsStrings` and `ForcesAndMotionBasicsFluent` for forces-and-motion-basics.
 * @param {string} repoDirectory
 * @returns {string[]}
 */
const generatedModuleNames = repoDirectory => {
  const pascalCase = path.basename( repoDirectory ).replace( /-(.)/g, ( match, letter ) => letter.toUpperCase() ).replace( /^./, letter => letter.toUpperCase() );
  return [ `${pascalCase}Strings`, `${pascalCase}Fluent` ];
};

/**
 * Identifies an import of a repo's generated string module, the only kind the build scans.
 * @param {string} filename - the file being linted
 * @param {string} source - the import's module specifier
 * @returns {{ name: string, stringsFile: string } | null} the module's own name and its repo's strings file, or null
 */
const stringModuleOf = ( filename, source ) => {
  const modulePath = path.resolve( path.dirname( filename ), source );
  const repoDirectory = repoDirectoryOf( modulePath );
  const name = path.basename( modulePath, '.js' );
  return repoDirectory && generatedModuleNames( repoDirectory ).includes( name ) ?
    { name: name, stringsFile: path.join( repoDirectory, `${path.basename( repoDirectory )}-strings_en.json` ) } :
    null;
};

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require each string module access to name a whole string, so that the build can find it'
    },
    messages: {
      partialPath: 'Write out the full path to the string. The build finds the strings a sim uses by reading "{{root}}.…" ' +
                   'chains as text, and "{{path}}" is a group of strings, so the strings reached through it would be ' +
                   'missing from the build. See https://github.com/phetsims/chipper/issues/1661',
      computedPath: 'Name the string with a fixed key. The build finds the strings a sim uses by reading "{{root}}.…" ' +
                    'chains as text, so it cannot see which strings a computed key reaches under "{{path}}". ' +
                    'See https://github.com/phetsims/chipper/issues/1661',
      renamedImport: 'Import {{name}} under its own name. The build finds the strings a sim uses only in files that ' +
                     'import "{{name}}" by that name, so every string read through "{{local}}" would be missing from the build.'
    },
    schema: []
  },

  create: context => {
    const filename = context.filename;
    const ownRepoDirectory = repoDirectoryOf( filename );

    // A generated string module reads the whole strings module by design, and is never what a developer writes.
    if ( ownRepoDirectory === null || generatedModuleNames( ownRepoDirectory ).includes( path.basename( filename ).replace( /\.[jt]s$/, '' ) ) ) {
      return {};
    }

    // Each string module this file imports, with the paths its strings file defines.
    const modules = [];

    /**
     * Checks the longest member chain that starts at a reference to a string module.
     * @param {Object} identifier - the reference
     * @param {{ strings: Set<string>, groups: Set<string> }} paths - what its strings file defines
     */
    const checkChain = ( identifier, paths ) => {
      let node = identifier;
      let currentPath = '';
      while ( node.parent && node.parent.type === 'MemberExpression' && node.parent.object === node ) {
        const member = node.parent;
        const key = !member.computed ? member.property.name :
                    member.property.type === 'Literal' && typeof member.property.value === 'string' ? member.property.value :
                    null;
        if ( key === null ) {
          if ( currentPath === '' || paths.groups.has( currentPath ) ) {
            context.report( { node: member, messageId: 'computedPath', data: { root: identifier.name, path: [ identifier.name, currentPath ].filter( Boolean ).join( '.' ) } } );
          }
          return;
        }

        // A string's Property is the string itself, whatever is read from it next.
        const isProperty = key.endsWith( PROPERTY_SUFFIX ) && key.length > PROPERTY_SUFFIX.length;
        const nextPath = [ currentPath, isProperty ? key.slice( 0, -PROPERTY_SUFFIX.length ) : key ].filter( Boolean ).join( '.' );
        if ( isProperty || paths.strings.has( nextPath ) || !paths.groups.has( nextPath ) ) {
          return;
        }
        currentPath = nextPath;
        node = member;
      }

      // The chain stopped at a group of strings, or at the module itself.
      context.report( { node: node, messageId: 'partialPath', data: { root: identifier.name, path: [ identifier.name, currentPath ].filter( Boolean ).join( '.' ) } } );
    };

    return {
      ImportDeclaration( node ) {
        const source = node.source.value;
        const specifier = node.specifiers.find( candidate => candidate.type === 'ImportDefaultSpecifier' );
        const stringModule = specifier && typeof source === 'string' ? stringModuleOf( filename, source ) : null;
        if ( stringModule && specifier.local.name !== stringModule.name ) {
          context.report( { node: specifier, messageId: 'renamedImport', data: { name: stringModule.name, local: specifier.local.name } } );
        }
        else if ( stringModule ) {
          const paths = readPaths( stringModule.stringsFile );
          paths && modules.push( { variable: context.sourceCode.getDeclaredVariables( specifier )[ 0 ], paths: paths } );
        }
      },

      'Program:exit'() {
        for ( const { variable, paths } of modules ) {
          for ( const reference of variable.references ) {

            // A type position, as in `typeof MySimFluent.a11y`, is erased before the build reads the code.
            const isType = reference.identifier.parent && reference.identifier.parent.type.startsWith( 'TS' );
            isType || checkChain( reference.identifier, paths );
          }
        }
      }
    };
  }
};
