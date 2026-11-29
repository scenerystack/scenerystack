// Copyright 2026, University of Colorado Boulder

/**
 * Copies demo-sim's source into generated/ and rewrites its entry-point imports (`scenerystack/<entry>`) into
 * exact-file imports (`scenerystack/<repo>/js/<file>.js`), so that vite.config.js can point them at the raw library
 * source. The entry points are barrels that the package build generates, so they are the map for the rewrite.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'fs';
import path from 'path';
import { BARRELS, DEMO, GENERATED, HARNESS } from './paths.js';

if ( !fs.existsSync( path.join( BARRELS, 'sim.ts' ) ) ) {
  throw new Error( `${BARRELS} has no entry points; run "npm run build" in projects/scenerystack first` );
}
if ( !fs.existsSync( path.join( HARNESS, 'node_modules/vite' ) ) ) {
  throw new Error( `Vite is not installed; run "npm install" in ${HARNESS} first` );
}

fs.rmSync( GENERATED, { recursive: true, force: true } );
fs.cpSync( path.join( DEMO, 'src' ), path.join( GENERATED, 'src' ), { recursive: true } );
fs.copyFileSync( path.join( DEMO, 'tsconfig.json' ), path.join( GENERATED, 'tsconfig.json' ) );

// entry point name => { names: exported name => { file, original, isType }, files: every file the barrel names }
const barrels = {};
const loadBarrel = entry => {
  if ( !barrels[ entry ] ) {
    const text = fs.readFileSync( path.join( BARRELS, `${entry}.ts` ), 'utf8' );
    const barrel = { names: {}, files: new Set() };
    for ( const match of text.matchAll( /export (type )?\{([^}]*)\} from '\.\/([^']+)';/g ) ) {
      for ( const part of match[ 2 ].split( ',' ).map( s => s.trim() ).filter( Boolean ) ) {
        const nameMatch = part.match( /^(\w+)(?: as (\w+))?$/ );
        barrel.names[ nameMatch[ 2 ] || nameMatch[ 1 ] ] = { file: match[ 3 ], original: nameMatch[ 1 ], isType: !!match[ 1 ] };
      }
      barrel.files.add( match[ 3 ] );
    }
    for ( const match of text.matchAll( /^import '\.\/([^']+)';/gm ) ) {
      barrel.files.add( match[ 1 ] );
    }
    barrels[ entry ] = barrel;
  }
  return barrels[ entry ];
};

const sourceFiles = directory => fs.readdirSync( directory, { withFileTypes: true } ).flatMap( entry => {
  const file = path.join( directory, entry.name );
  return entry.isDirectory() ? sourceFiles( file ) : /\.tsx?$/.test( entry.name ) ? [ file ] : [];
} );

const unresolved = [];
let importCount = 0;

for ( const file of sourceFiles( path.join( GENERATED, 'src' ) ) ) {
  const before = fs.readFileSync( file, 'utf8' );

  // import { A, type B, C as D } from "scenerystack/<entry>";
  let after = before.replace( /import (type )?\{([^}]*)\} from ["']scenerystack\/([\w-]+)["'];?/g, ( all, isType, names, entry ) => {
    const barrel = loadBarrel( entry );
    return names.split( ',' ).map( s => s.trim() ).filter( Boolean ).map( part => {
      const nameMatch = part.match( /^(type )?(\w+)(?: as (\w+))?$/ );
      const exported = nameMatch[ 2 ];
      const local = nameMatch[ 3 ] || exported;
      const info = barrel.names[ exported ];
      if ( !info ) {
        unresolved.push( `${path.relative( GENERATED, file )}: ${exported} from scenerystack/${entry}` );
        return all;
      }
      importCount++;
      const type = ( isType || nameMatch[ 1 ] || info.isType ) ? 'type ' : '';
      const binding = info.original === 'default' ? local :
                      info.original === local ? `{ ${local} }` :
                      `{ ${info.original} as ${local} }`;
      return `import ${type}${binding} from "scenerystack/${info.file}";`;
    } ).join( '\n' );
  } );

  // import "scenerystack/<entry>";
  after = after.replace( /import ["']scenerystack\/([\w-]+)["'];?/g, ( all, entry ) => {
    return [ ...loadBarrel( entry ).files ].map( barrelFile => `import "scenerystack/${barrelFile}";` ).join( '\n' );
  } );

  if ( after !== before ) {
    fs.writeFileSync( file, after );
  }
}

if ( unresolved.length ) {
  throw new Error( `Imports that the entry points do not export:\n${unresolved.join( '\n' )}` );
}

console.log( `Copied demo-sim to ${path.relative( process.cwd(), GENERATED ) || '.'} with ${importCount} imports pointed at exact files` );
