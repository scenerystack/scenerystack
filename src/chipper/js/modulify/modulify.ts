// Copyright 2020-2026, University of Colorado Boulder

/**
 * Generates JS modules from resources such as images/strings/audio/etc.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import fs from 'fs';
// eslint-disable-next-line phet/default-import-match-filename
import fsPromises from 'fs/promises';
import _ from 'lodash';
import path from 'path';
import { listFilesRecursively } from '../../../perennial-alias/js/common/listFilesRecursively.js';
import { writeFileAndGitAdd } from '../../../perennial-alias/js/common/writeFileAndGitAdd.js';
import { asyncLoadFileAsDataURI } from '../common/loadFileAsDataURI.js';
import pascalCase from '../common/pascalCase.js';
import toLessEscapedString from '../common/toLessEscapedString.js';
import { SVG_IMAGE_DIRECTORIES as IMAGE_DIRECTORIES, validateSVGImage } from '../common/validateSVGImages.mjs';
import createMipmap from '../build-system/createMipmap.js';
import generateDevelopmentStrings, { getDevelopmentStringsContents } from '../build-system/generateDevelopmentStrings.js';
import getCopyrightLineFromFileContents from '../build-system/getCopyrightLineFromFileContents.js';
import convertStringsYamlToJson, { getJSONFromYamlStrings } from './convertStringsYamlToJson.js';
import createStringModule from './createStringModule.js';
import generateFluentTypes from './generateFluentTypes.js';
import getYamlStringFileGenerators from './getYamlStringFileGenerators.js';
import modulifyFluentFile, { getModulifiedFluentFile } from './modulifyFluentFile.js';
import { getRepoDirectory, getRepoFromPath, getRepoLocation } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';
import getGeneratedImportPath from './getGeneratedImportPath.js';

const svgo = require( 'svgo' );

// Source files used for a resulting modulified file are tracked, so that external services (i.e. launchpad) can
// determine when to re-modulify by checking timestamps/sizes of source files (or whether chipper/perennial-alias
// have changed).
export type ModulifiedFile = {
  content: string;
  usedRelativeFiles: string[];
};

const OFF = 'off';

// disable lint in compiled files, because it increases the linting time
const HEADER = '/* eslint-disable */\n/* @formatter:' + OFF + ' */\n';

// supported image types, not case-sensitive
const IMAGE_SUFFIXES = [ '.png', '.jpg', '.cur', '.svg' ];

const SVG_SUFFIXES = [ '.svg' ];
const OTHER_IMAGE_SUFFIXES = IMAGE_SUFFIXES.filter( suffix => !SVG_SUFFIXES.includes( suffix ) );

// supported sound file types, not case-sensitive
const SOUND_SUFFIXES = [ '.mp3', '.wav' ];

const FLUENT_SUFFIXES = [ '.ftl' ];

// Process images in various directories
const MIPMAP_DIRECTORIES = [ 'mipmaps', 'phet/mipmaps', 'phet-io/mipmaps', 'adapted-from-phet/mipmaps' ];
const SOUND_DIRECTORIES = [ 'sounds' ];
const STRING_DIRECTORIES = [ 'strings' ];

/**
 * String replacement
 * @param string - the string which will be searched
 * @param search - the text to be replaced
 * @param replacement - the new text
 */
export const replace = ( string: string, search: string, replacement: string ): string => string.split( search ).join( replacement );

/**
 * Normalizes a path to use forward slashes. Node yields platform-specific separators on Windows, but these relative
 * paths are embedded verbatim into generated source, where a backslash would be read as a string escape and silently
 * corrupt the value, and are also compared against forward-slash paths.
 *
 * @param relativePath - a relative path that may use backslash separators
 * @returns the same path with every backslash replaced by a forward slash
 */
const toForwardSlashes = ( relativePath: string ): string => relativePath.replaceAll( '\\', '/' );

/**
 * Turn a file into a TS file that loads the image.
 */
const getModulifiedImage = async ( repo: string, relativePath: string ): Promise<ModulifiedFile> => {
  const abspath = path.resolve( getRepoDirectory( repo ), relativePath );
  const dataURI = await asyncLoadFileAsDataURI( abspath );

  return {
    content: `${HEADER}
import asyncLoader from '${getGeneratedImportPath( repo, relativePath, 'phet-core', 'js/asyncLoader.js' )}';

const image = new Image();
const unlock = asyncLoader.createLock( image );
image.onload = unlock;
image.src = '${dataURI}';
export default image;`,
    usedRelativeFiles: [ `${getRepoLocation( repo )}/${relativePath}` ]
  };
};

/**
 * Turn a file into a TS file that loads the SVG image.
 */
const getModulifiedSVGImage = async ( repo: string, relativePath: string ): Promise<ModulifiedFile> => {
  const abspath = path.resolve( getRepoDirectory( repo ), relativePath );
  const fileContents = await fsPromises.readFile( abspath, 'utf-8' );

  validateSVGImage( fileContents, abspath );

  // Use SVGO to optimize the SVG contents, see https://github.com/phetsims/arithmetic/issues/201
  const optimizedContents = svgo.optimize( fileContents, {
    multipass: true,
    plugins: [
      {
        name: 'preset-default',
        params: {
          overrides: {
            // We can't scale things and get the right bounds if the view box is removed.
            removeViewBox: false
          }
        }
      }
    ]
  } ).data;

  return {
    content: `${HEADER}
import asyncLoader from '${getGeneratedImportPath( repo, relativePath, 'phet-core', 'js/asyncLoader.js' )}';

const image = new Image();
const unlock = asyncLoader.createLock( image );
image.onload = unlock;
image.src = \`data:image/svg+xml;base64,\${btoa(${toLessEscapedString( optimizedContents )})}\`;
export default image;`,
    usedRelativeFiles: [ `${getRepoLocation( repo )}/${relativePath}` ]
  };
};

/**
 * Turn a file into a TS file that loads the mipmap
 */
const getModulifiedMipmap = async ( repo: string, relativePath: string ): Promise<ModulifiedFile> => {
  // Defaults. NOTE: using the default settings because we have not run into a need, see
  // https://github.com/phetsims/chipper/issues/820 and https://github.com/phetsims/chipper/issues/945
  const config = {
    level: 4, // maximum level
    quality: 98
  };

  const abspath = path.resolve( getRepoDirectory( repo ), relativePath );
  const mipmapLevels = await createMipmap( abspath, config.level, config.quality );
  const entries = mipmapLevels.map( ( { width, height, url } ) => `  new MipmapElement( ${width}, ${height}, '${url}' )` );

  return {
    content: `${HEADER}
import MipmapElement from '${getGeneratedImportPath( repo, relativePath, 'chipper', 'js/browser/MipmapElement.js' )}';

// The levels in the mipmap. Specify explicit types rather than inferring to assist the type checker, for this boilerplate case.
const mipmaps = [
${entries.join( ',\n' )}
];

export default mipmaps;`,
    usedRelativeFiles: [ `${getRepoLocation( repo )}/${relativePath}` ]
  };
};

/**
 * Turn a file into a TS file that loads the sound
 */
const getModulifiedSound = async ( repo: string, relativePath: string ): Promise<ModulifiedFile> => {
  const abspath = path.resolve( getRepoDirectory( repo ), relativePath );

  // load the sound file
  const dataURI = await asyncLoadFileAsDataURI( abspath );

  // The fully path-namespaced asset identifier embedded in the artifact (e.g.
  // 'tambo/sounds/brightMarimba_mp3' — unambiguous across repos) so that tambo's sound-event observation
  // channel can identify sounds automatically — see tambo/js/soundEventEmitter.ts.
  const soundName = `${repo}/${convertSuffix( toForwardSlashes( relativePath ), '' )}`;

  // output the contents of the file that will define the sound in TS format
  return {
    content: `${HEADER}
import asyncLoader from '${getGeneratedImportPath( repo, relativePath, 'phet-core', 'js/asyncLoader.js' )}';
import base64SoundToByteArray from '${getGeneratedImportPath( repo, relativePath, 'tambo', 'js/base64SoundToByteArray.js' )}';
import WrappedAudioBuffer from '${getGeneratedImportPath( repo, relativePath, 'tambo', 'js/WrappedAudioBuffer.js' )}';
import phetAudioContext from '${getGeneratedImportPath( repo, relativePath, 'tambo', 'js/phetAudioContext.js' )}';

const soundURI = '${dataURI}';
const soundByteArray = base64SoundToByteArray( phetAudioContext, soundURI );
const unlock = asyncLoader.createLock( soundURI );
const wrappedAudioBuffer = new WrappedAudioBuffer( '${soundName}' );

// safe way to unlock
let unlocked = false;
const safeUnlock = () => {
  if ( !unlocked ) {
    unlock();
    unlocked = true;
  }
};

const onDecodeSuccess = ( decodedAudio: AudioBuffer ) => {
  if ( wrappedAudioBuffer.audioBufferProperty.value === null ) {
    wrappedAudioBuffer.audioBufferProperty.set( decodedAudio );
    safeUnlock();
  }
};
const onDecodeError = ( decodeError: DOMException ) => {
  console.warn( 'decode of audio data failed, using stubbed sound, error: ' + decodeError );
  wrappedAudioBuffer.audioBufferProperty.set( phetAudioContext.createBuffer( 1, 1, phetAudioContext.sampleRate ) );
  safeUnlock();
};
const decodePromise = phetAudioContext.decodeAudioData( soundByteArray.buffer as ArrayBuffer, onDecodeSuccess, onDecodeError );
if ( decodePromise ) {
  decodePromise
    .then( decodedAudio => {
      if ( wrappedAudioBuffer.audioBufferProperty.value === null ) {
        wrappedAudioBuffer.audioBufferProperty.set( decodedAudio );
        safeUnlock();
      }
    } )
    .catch( e => {
      console.warn( 'promise rejection caught for audio decode, error = ' + e );
      safeUnlock();
    } );
}
export default wrappedAudioBuffer;`,
    usedRelativeFiles: [ `${getRepoLocation( repo )}/${relativePath}` ]
  };
};

// the image module at js/${_.camelCase( repo )}Images.js for repos that need it.
const getImageModule = async ( repo: string, supportedRegionsAndCultures: string[] ): Promise<ModulifiedFile> => {
  const spec: Record<string, Record<string, string>> = JSON.parse( await fsPromises.readFile( `${getRepoDirectory( repo )}/${repo}-images.json`, 'utf8' ) );
  const namespace = _.camelCase( repo );
  const imageModuleName = `${pascalCase( repo )}Images`;
  const relativeImageModuleFile = `js/${imageModuleName}.ts`;

  const providedRegionsAndCultures = Object.keys( spec );

  // Ensure our regionAndCultures in the -images.json file match with the supportedRegionsAndCultures in the package.json
  supportedRegionsAndCultures.forEach( regionAndCulture => {
    if ( !providedRegionsAndCultures.includes( regionAndCulture ) ) {
      throw new Error( `regionAndCulture '${regionAndCulture}' is required, but not found in ${repo}-images.json` );
    }
  } );
  providedRegionsAndCultures.forEach( regionAndCulture => {
    if ( !supportedRegionsAndCultures.includes( regionAndCulture ) ) {
      throw new Error( `regionAndCulture '${regionAndCulture}' is not supported, but found in ${repo}-images.json` );
    }
  } );

  const imageNames: string[] = _.uniq( providedRegionsAndCultures.flatMap( regionAndCulture => {
    return Object.keys( spec[ regionAndCulture ] );
  } ) ).sort();

  const imageFiles: string[] = _.uniq( providedRegionsAndCultures.flatMap( regionAndCulture => {
    return Object.values( spec[ regionAndCulture ] );
  } ) ).sort();

  // Do images exist?
  imageFiles.forEach( imageFile => {
    if ( !fs.existsSync( `${getRepoDirectory( repo )}/${imageFile}` ) ) {
      throw new Error( `Image file ${imageFile} is referenced in ${repo}-images.json, but does not exist` );
    }
  } );

  // Ensure that all image names are provided for all regionAndCultures
  providedRegionsAndCultures.forEach( regionAndCulture => {
    imageNames.forEach( imageName => {
      if ( !spec[ regionAndCulture ].hasOwnProperty( imageName ) ) {
        throw new Error( `Image name ${imageName} is not provided for regionAndCulture ${regionAndCulture} (but provided for others)` );
      }
    } );
  } );

  const getImportName = ( imageFile: string ) => path.basename( imageFile, path.extname( imageFile ) );

  // Check that import names are unique
  // NOTE: we could disambiguate in the future in an automated way fairly easily, but should it be done?
  if ( _.uniq( imageFiles.map( getImportName ) ).length !== imageFiles.length ) {
    // Find and report the name collision
    const importNames = imageFiles.map( getImportName );
    const duplicates = importNames.filter( ( name, index ) => importNames.indexOf( name ) !== index );
    if ( duplicates.length ) { // sanity check!
      const firstDuplicate = duplicates[ 0 ];
      const originalNames = imageFiles.filter( imageFile => getImportName( imageFile ) === firstDuplicate );
      throw new Error( `Multiple images result in the same import name ${firstDuplicate}: ${originalNames.join( ', ' )}` );
    }
  }

  const copyrightLine = await getCopyrightLineFromFileContents( repo, relativeImageModuleFile );
  return {
    content: `${copyrightLine}
// AUTOMATICALLY GENERATED – DO NOT EDIT.
// Generated from ${repo}/images by modulify

/* eslint-disable */
/* @formatter:${OFF} */

import LocalizedImageProperty from '${getGeneratedImportPath( repo, relativeImageModuleFile, 'joist', 'js/i18n/LocalizedImageProperty.js' )}';
import ${namespace} from './${namespace}.js';
${imageFiles.map( imageFile => `import ${getImportName( imageFile )} from '../${imageFile.replace( '.ts', '.js' )}';` ).join( '\n' )}

const ${imageModuleName} = {
  ${imageNames.map( imageName =>
      `${imageName}ImageProperty: new LocalizedImageProperty( '${imageName}', {
    ${supportedRegionsAndCultures.map( regionAndCulture => `${regionAndCulture}: ${getImportName( spec[ regionAndCulture ][ imageName ] )}` ).join( ',\n    ' )}
  } )` ).join( ',\n  ' )}
};

${namespace}.register( '${imageModuleName}', ${imageModuleName} );

export default ${imageModuleName};
`,
    usedRelativeFiles: [
      `${getRepoLocation( repo )}/${repo}-images.json`,
      `${getRepoLocation( repo )}/package.json`
      // We don't actually do anything but error if the files aren't there, so we don't need them here
    ]
  };
};

/**
 * Transform an image file to a JS file that loads the image.
 * @param repo - repository name for the modulify command
 * @param relativePath - the relative path of the image file
 */
const modulifyImage = async ( repo: string, relativePath: string ) => {
  const contents = ( await getModulifiedImage( repo, relativePath ) ).content;

  const tsFilename = convertSuffix( relativePath, '.ts' );
  await writeFileAndGitAdd( `${getRepoLocation( repo )}/${tsFilename}`, contents );
};

/**
 * Transform an SVG image file to a JS file that loads the image.
 * @param repo - repository name for the modulify command
 * @param relativePath - the relative path of the SVG file
 */
const modulifySVG = async ( repo: string, relativePath: string ) => {
  const contents = ( await getModulifiedSVGImage( repo, relativePath ) ).content;

  const tsFilename = convertSuffix( relativePath, '.ts' );
  await writeFileAndGitAdd( `${getRepoLocation( repo )}/${tsFilename}`, contents );
};

/**
 * Transform an image file to a JS file that loads the image as a mipmap.
 * @param repo - repository name for the modulify command
 * @param relativePath - the relative path of the image file
 */
const modulifyMipmap = async ( repo: string, relativePath: string ) => {
  const contents = ( await getModulifiedMipmap( repo, relativePath ) ).content;

  const tsFilename = convertSuffix( relativePath, '.ts' );
  await writeFileAndGitAdd( `${getRepoLocation( repo )}/${tsFilename}`, contents );
};

/**
 * Decode a sound file into a Web Audio AudioBuffer.
 * @param repo - repository name for the modulify command
 * @param relativePath - the relative path of the sound file
 */
const modulifySound = async ( repo: string, relativePath: string ) => {
  const contents = ( await getModulifiedSound( repo, relativePath ) ).content;

  const tsFilename = convertSuffix( relativePath, '.ts' );
  await writeFileAndGitAdd( `${getRepoLocation( repo )}/${tsFilename}`, contents );
};

/**
 * Convert .png => _png.ts, etc.
 *
 * @param abspath - file name with a suffix or a path to it
 * @param suffix - the new suffix, such as '.ts'
 */
const convertSuffix = ( abspath: string, suffix: string ) => {
  const lastDotIndex = abspath.lastIndexOf( '.' );
  return `${abspath.substring( 0, lastDotIndex )}_${abspath.substring( lastDotIndex + 1 )}${suffix}`;
};

/**
 * Determines the suffix from a filename, everything after the final '.'
 */
const getSuffix = ( filename: string ) => {
  const index = filename.lastIndexOf( '.' );
  return filename.substring( index );
};

/**
 * Creates the image module at js/${_.camelCase( repo )}Images.js for repos that need it.
 */
const createImageModule = async ( repo: string, supportedRegionsAndCultures: string[] ): Promise<void> => {
  const imageModuleName = `${pascalCase( repo )}Images`;
  const relativeImageModuleFile = `js/${imageModuleName}.ts`;

  await writeFileAndGitAdd( `${getRepoLocation( repo )}/${relativeImageModuleFile}`, ( await getImageModule( repo, supportedRegionsAndCultures ) ).content );
};

/**
 * Entry point for modulify, which transforms all the resources in a repo to *.ts files.
 *
 * @param repo - the name of a repo, such as 'joist'
 * @param targets - the targets to process, or null for all
 */
export default async ( repo: string, targets: Array<'images' | 'strings' | 'shaders' | 'sounds'> | null ): Promise<void> => {
  const targetImages = targets === null || targets.includes( 'images' );
  const targetStrings = targets === null || targets.includes( 'strings' );
  const targetSounds = targets === null || targets.includes( 'sounds' );

  console.log( `modulifying ${repo} for targets: ${targets ? targets.join( ', ' ) : 'all'}` );

  const visitDirectories = async ( dirs: string[], suffixes: string[], processor: ( repo: string, relativePath: string ) => Promise<void> ) => {
    for ( const dir of dirs ) {
      const dirPath = `${getRepoDirectory( repo )}/${dir}`;
      if ( fs.existsSync( dirPath ) ) {
        const paths = listFilesRecursively( dirPath )
          .filter( relativePath => suffixes.includes( getSuffix( relativePath ) ) )
          .map( relativePath => `${dir}/${relativePath}` );

        // Run in a separate loop so processors can be awaited.
        for ( let i = 0; i < paths.length; i++ ) {
          await processor( repo, paths[ i ] );
        }
      }
    }
  };

  targetImages && await visitDirectories( IMAGE_DIRECTORIES, SVG_SUFFIXES, modulifySVG );
  targetImages && await visitDirectories( IMAGE_DIRECTORIES, OTHER_IMAGE_SUFFIXES, modulifyImage );
  targetImages && await visitDirectories( MIPMAP_DIRECTORIES, IMAGE_SUFFIXES, modulifyMipmap );
  targetSounds && await visitDirectories( SOUND_DIRECTORIES, SOUND_SUFFIXES, modulifySound );
  targetStrings && await visitDirectories( STRING_DIRECTORIES, FLUENT_SUFFIXES, modulifyFluentFile );

  const packageObject = JSON.parse( await fsPromises.readFile( `${getRepoDirectory( repo )}/package.json`, 'utf8' ) );

  // If the YAML strings file exists, transform it into the regular JSON file before going to the next step.
  if ( targetStrings && fs.existsSync( `${getRepoDirectory( repo )}/${repo}-strings_en.yaml` ) ) {
    await convertStringsYamlToJson( repo );
    await generateFluentTypes( repo );
  }

  // Strings module file
  if ( targetStrings && fs.existsSync( `${getRepoDirectory( repo )}/${repo}-strings_en.json` ) && packageObject.phet && packageObject.phet.requirejsNamespace ) {
    await createStringModule( repo );

    await generateDevelopmentStrings( repo );
  }

  // Images module file (localized images)
  if ( targetImages && fs.existsSync( `${getRepoDirectory( repo )}/${repo}-images.json` ) ) {
    const supportedRegionsAndCultures: string[] = packageObject?.phet?.simFeatures?.supportedRegionsAndCultures;

    if ( !supportedRegionsAndCultures ) {
      throw new Error( `supportedRegionsAndCultures is not defined in package.json, but ${repo}-images.json exists` );
    }

    if ( !supportedRegionsAndCultures.includes( 'usa' ) ) {
      throw new Error( 'regionAndCulture \'usa\' is required, but not found in supportedRegionsAndCultures' );
    }

    if ( supportedRegionsAndCultures.includes( 'multi' ) && supportedRegionsAndCultures.length < 3 ) {
      throw new Error( 'regionAndCulture \'multi\' is supported, but there are not enough regionAndCultures to support it' );
    }

    const concreteRegionsAndCultures = supportedRegionsAndCultures.filter( regionAndCulture => regionAndCulture !== 'random' );

    // Update the images module file
    await createImageModule( repo, concreteRegionsAndCultures );
  }
};

/**
 * Returns either the modulified file content (to be replaced), or null if the file is not a modulified (result) resource.
 *
 * @param relativePath - the relative path of the modulified file, from the project root, e.g. 'joist/images/foo_png.ts'
 */
export const getModulifiedFileString = async ( relativePath: string ): Promise<ModulifiedFile | null> => {
  const repo = getRepoFromPath( relativePath );
  if ( repo === null ) {
    return null;
  }
  const repoLocation = getRepoLocation( repo );
  const repoRelativePath = toForwardSlashes( path.relative( `${repoLocation}/`, relativePath ) );

  const pathWithSuffix = ( suffix: string, codeSuffix: string ) => {
    const nonDotSuffix = suffix.substring( 1 );

    return repoRelativePath.replace( `_${nonDotSuffix}${codeSuffix}`, suffix );
  };

  // Image (SVG/other) module files
  for ( const dir of IMAGE_DIRECTORIES ) {
    if ( relativePath.startsWith( `${repoLocation}/${dir}/` ) ) {
      const imageSuffix = `.${relativePath.match( /_(\w+)\.ts$/ )?.[ 1 ] ?? ''}`;

      if ( SVG_SUFFIXES.includes( imageSuffix ) ) {
        return getModulifiedSVGImage( repo, pathWithSuffix( imageSuffix, '.ts' ) );
      }
      else if ( OTHER_IMAGE_SUFFIXES.includes( imageSuffix ) ) {
        return getModulifiedImage( repo, pathWithSuffix( imageSuffix, '.ts' ) );
      }
    }
  }

  // Mipmap module files
  for ( const dir of MIPMAP_DIRECTORIES ) {
    if ( relativePath.startsWith( `${repoLocation}/${dir}/` ) ) {
      const mipmapSuffix = `.${relativePath.match( /_(\w+)\.ts$/ )?.[ 1 ] ?? ''}`;

      if ( IMAGE_SUFFIXES.includes( mipmapSuffix ) ) {
        return getModulifiedMipmap( repo, pathWithSuffix( mipmapSuffix, '.ts' ) );
      }
    }
  }

  // Sound module files
  for ( const dir of SOUND_DIRECTORIES ) {
    if ( relativePath.startsWith( `${repoLocation}/${dir}/` ) ) {
      const soundSuffix = `.${relativePath.match( /_(\w+)\.ts$/ )?.[ 1 ] ?? ''}`;

      if ( SOUND_SUFFIXES.includes( soundSuffix ) ) {
        return getModulifiedSound( repo, pathWithSuffix( soundSuffix, '.ts' ) );
      }
    }
  }

  // Fluent files
  if ( relativePath.startsWith( `${repoLocation}/js/strings/` ) && relativePath.endsWith( 'Messages.ts' ) ) {
    return getModulifiedFluentFile( repo, `strings/${path.basename( relativePath.replace( /Messages\.ts$/, '' ) )}_en.ftl` );
  }

  const getEnglishStringsModulifiedFile = async ( requestedRepo: string ): Promise<ModulifiedFile> => {
    const usedRelativeFiles: string[] = [
      `${getRepoLocation( requestedRepo )}/${requestedRepo}-strings_en.yaml`,
      `${getRepoLocation( requestedRepo )}/${requestedRepo}-strings_en.json`
    ];

    if ( fs.existsSync( `${getRepoDirectory( requestedRepo )}/${requestedRepo}-strings_en.yaml` ) ) {
      return {
        content: await getJSONFromYamlStrings( requestedRepo ),
        usedRelativeFiles: usedRelativeFiles
      };
    }
    else {
      return {
        content: await fsPromises.readFile( `${getRepoDirectory( requestedRepo )}/${requestedRepo}-strings_en.json`, 'utf8' ),
        usedRelativeFiles: usedRelativeFiles
      };
    }
  };

  // Files derived from YAML strings are generated on the fly, so they reflect the YAML even before it is modulified.
  const yamlStringFileGenerator = getYamlStringFileGenerators( repo )[ relativePath ];
  if ( yamlStringFileGenerator ) {
    return yamlStringFileGenerator();
  }

  // Babel development strings files
  if ( relativePath.startsWith( `${getRepoLocation( 'babel' )}/_generated_development_strings/` ) && relativePath.endsWith( '_all.json' ) ) {
    const requestedRepo = path.basename( relativePath ).split( '_' )[ 0 ];

    return getDevelopmentStringsContents( requestedRepo, await getEnglishStringsModulifiedFile( requestedRepo ) );
  }

  // Region-and-culture image module file
  if ( relativePath === `${repoLocation}/js/${pascalCase( repo )}Images.ts` ) {
    const packageObject = JSON.parse( await fsPromises.readFile( `${getRepoDirectory( repo )}/package.json`, 'utf8' ) );

    const supportedRegionsAndCultures: string[] = packageObject?.phet?.simFeatures?.supportedRegionsAndCultures;
    const concreteRegionsAndCultures = supportedRegionsAndCultures.filter( regionAndCulture => regionAndCulture !== 'random' );

    return getImageModule( repo, concreteRegionsAndCultures );
  }

  return null;
};
