// Copyright 2026, University of Colorado Boulder

/**
 * Validation shared by media checks, modulify, and tools that consume production SVG images before modulify runs.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'node:fs';
import path from 'node:path';

// Keep this list aligned with the production image directories consumed by modulify.
export const SVG_IMAGE_DIRECTORIES = [ 'images', 'phet/images', 'phet-io/images', 'adapted-from-phet/images' ];

/**
 * Validates the root tag attributes required to modulify an SVG image.
 *
 * @param fileContents - complete SVG source
 * @param filePath - path used to identify the SVG in an error message
 */
export const validateSVGImage = ( fileContents: string, filePath: string ): void => {
  const svgTag = fileContents.match( /<svg\b[\s\S]*?>/i )?.[ 0 ];
  const rootAttributes = svgTag ?
                         new Set( [ ...svgTag.matchAll( /\s([^\s=]+)\s*=/g ) ].map( match => match[ 1 ] ) ) :
                         new Set();

  if ( !rootAttributes.has( 'width' ) || !rootAttributes.has( 'height' ) ) {
    throw new Error( `SVG file ${filePath} does not contain root width and height attributes` );
  }
};

/**
 * Validates every SVG below a production image directory.
 *
 * @param imagesDirectory - absolute or working-directory-relative image directory
 * @returns number of SVG files validated
 */
export const validateSVGImagesInDirectory = ( imagesDirectory: string ): number => {
  if ( !fs.existsSync( imagesDirectory ) ) {
    return 0;
  }

  let count = 0;
  const visit = ( directory: string ): void => {
    for ( const entry of fs.readdirSync( directory, { withFileTypes: true } ) ) {
      const filePath = path.join( directory, entry.name );
      if ( entry.isDirectory() ) {
        visit( filePath );
      }
      else if ( entry.isFile() && entry.name.toLowerCase().endsWith( '.svg' ) ) {
        validateSVGImage( fs.readFileSync( filePath, 'utf8' ), filePath );
        count++;
      }
    }
  };

  visit( imagesDirectory );
  return count;
};
