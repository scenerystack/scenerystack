// Copyright 2020-2026, University of Colorado Boulder

/**
 * Creates the string module at js/${_.camelCase( repo )}Strings.js for repos that need it.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import assert from 'assert';
import fs, { readFileSync } from 'fs';
import _ from 'lodash';
import { writeFileAndGitAdd } from '../../../perennial-alias/js/common/writeFileAndGitAdd.js';
import IntentionalAny from '../../../phet-core/js/types/IntentionalAny.js';
import pascalCase from '../common/pascalCase.js';
import getCopyrightLineFromFileContents from '../build-system/getCopyrightLineFromFileContents.js';
import { ModulifiedFile, replace } from './modulify.js';
import { getRepoDirectory, getRepoLocation } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';
import getGeneratedImportPath from './getGeneratedImportPath.js';

const OFF = 'off';

export default async ( repo: string ): Promise<void> => {
  const stringModuleName = `${pascalCase( repo )}Strings`;
  const relativeStringModuleFile = `js/${stringModuleName}.ts`;

  await writeFileAndGitAdd( `${getRepoLocation( repo )}/${relativeStringModuleFile}`, ( await getStringModuleContents( repo ) ).content );
};

/**
 * Returns the content of the string module, which gives types to the English strings.
 *
 * @param repo - a repo with English strings, e.g. 'joist'
 * @param englishStringsJSON - the English strings JSON. By default it is read from disk. A caller that generated it from
 *                             the YAML can pass it in instead, so it need not be written first.
 */
export const getStringModuleContents = async (
  repo: string,
  englishStringsJSON = readFileSync( `${getRepoDirectory( repo )}/${repo}-strings_en.json`, 'utf8' )
): Promise<ModulifiedFile> => {
  const packageObject = JSON.parse( readFileSync( `${getRepoDirectory( repo )}/package.json`, 'utf8' ) );
  const stringModuleName = `${pascalCase( repo )}Strings`;
  const relativeStringModuleFile = `js/${stringModuleName}.ts`;
  const stringModuleFileJS = `${getRepoDirectory( repo )}/js/${stringModuleName}.js`;
  const namespace = _.camelCase( repo );

  if ( fs.existsSync( stringModuleFileJS ) ) {
    console.log( 'Found JS string file in TS repo.  It should be deleted manually.  ' + stringModuleFileJS );
  }

  const copyrightLine = await getCopyrightLineFromFileContents( repo, relativeStringModuleFile );
  return {
    content: `${copyrightLine}
// AUTOMATICALLY GENERATED – DO NOT EDIT.
// Generated from ${repo}-strings_en.${fs.existsSync( `${getRepoDirectory( repo )}/${repo}-strings_en.yaml` ) ? 'yaml' : 'json'} by modulify

/* eslint-disable */
/* @formatter:${OFF} */

import getStringModule from '${getGeneratedImportPath( repo, relativeStringModuleFile, 'chipper', 'js/browser/getStringModule.js' )}';
import type LocalizedStringProperty from '${getGeneratedImportPath( repo, relativeStringModuleFile, 'chipper', 'js/browser/LocalizedStringProperty.js' )}';
import ${namespace} from './${namespace}.js';

type StringsType = ${getStringTypes( repo, englishStringsJSON )};

const ${stringModuleName} = getStringModule( '${packageObject.phet.requirejsNamespace}' ) as StringsType;

${namespace}.register( '${stringModuleName}', ${stringModuleName} );

export default ${stringModuleName};
`,
    usedRelativeFiles: [
      `${getRepoLocation( repo )}/package.json`,
      `${getRepoLocation( repo )}/${repo}-strings_en.json`,
      `${getRepoLocation( repo )}/${repo}-strings_en.yaml`
    ]
  };
};

/**
 * Creates a *.d.ts file that represents the types of the strings for the repo.
 */
const getStringTypes = ( repo: string, englishStringsJSON: string ) => {
  const packageObject = JSON.parse( readFileSync( `${getRepoDirectory( repo )}/package.json`, 'utf8' ) );
  const json = JSON.parse( englishStringsJSON );

  // Track paths to all the keys with values.
  const all: IntentionalAny[] = [];

  // Recursively collect all of the paths to keys with values.
  const visit = ( level: IntentionalAny, path: string[] ) => {
    Object.keys( level ).forEach( key => {
      if ( key !== '_comment' ) {
        if ( level[ key ].value && typeof level[ key ].value === 'string' ) {

          // Deprecated means that it is used by release branches, but shouldn't be used in new code, so keep it out of the type.
          if ( !level[ key ].deprecated ) {
            all.push( { path: [ ...path, key ], value: level[ key ].value } );
          }
        }
        else {
          visit( level[ key ], [ ...path, key ] );
        }
      }
    } );
  };
  visit( json, [] );

  // Transform to a new structure that matches the types we access at runtime.
  const structure: IntentionalAny = {};
  for ( let i = 0; i < all.length; i++ ) {
    const allElement = all[ i ];
    const path = allElement.path;
    let level = structure;
    for ( let k = 0; k < path.length; k++ ) {
      const pathElement = path[ k ];
      const tokens = pathElement.split( '.' );
      for ( let m = 0; m < tokens.length; m++ ) {
        const token = tokens[ m ];

        assert( !token.includes( ';' ), `Token ${token} cannot include forbidden characters` );
        assert( !token.includes( ',' ), `Token ${token} cannot include forbidden characters` );
        assert( !token.includes( ' ' ), `Token ${token} cannot include forbidden characters` );

        if ( k === path.length - 1 && m === tokens.length - 1 ) {
          if ( !( packageObject.phet && packageObject.phet.simFeatures && packageObject.phet.simFeatures.supportsDynamicLocale ) ) {
            level[ token ] = '{{STRING}}'; // instead of value = allElement.value
          }
          level[ `${token}StringProperty` ] = '{{STRING_PROPERTY}}';
        }
        else {
          level[ token ] = level[ token ] || {};
          level = level[ token ];
        }
      }
    }
  }

  let text = JSON.stringify( structure, null, 2 );

  // Use single quotes instead of the double quotes from JSON
  text = replace( text, '"', '\'' );

  text = replace( text, '\'{{STRING}}\'', 'string' );
  text = replace( text, '\'{{STRING_PROPERTY}}\'', 'LocalizedStringProperty' );

  // Add ; to the last in the list
  text = replace( text, ': string\n', ': string;\n' );
  text = replace( text, ': LocalizedStringProperty\n', ': LocalizedStringProperty;\n' );

  // Use ; instead of ,
  text = replace( text, ',', ';' );

  return text;
};