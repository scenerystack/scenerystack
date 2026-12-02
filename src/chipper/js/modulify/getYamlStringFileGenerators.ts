// Copyright 2026, University of Colorado Boulder

/**
 * Lists the files that modulify derives from a repo's YAML strings, each with a function that generates its content
 * from the YAML without reading or writing any other generated file. Live modulification serves these from memory,
 * the dev-server writes them to disk when a sim loads its strings, and bin/check reports (or with --fix, rewrites) the
 * ones that are out of date.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'fs';
import pascalCase from '../common/pascalCase.js';
import { getJSONFromYamlStrings } from './convertStringsYamlToJson.js';
import { getStringModuleContents } from './createStringModule.js';
import { getFluentTypesFileContent } from './generateFluentTypes.js';
import type { ModulifiedFile } from './modulify.js';
import { getRepoDirectory, getRepoLocation, PROJECTS_ROOT } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';

/**
 * @param repo - a repo, e.g. 'joist'
 * @returns a map from each generated file's path relative to the monorepo root to a function that generates it. The map
 *          is empty when the repo has no YAML strings.
 */
const getYamlStringFileGenerators = ( repo: string ): Record<string, () => Promise<ModulifiedFile>> => {
  const repoLocation = getRepoLocation( repo );
  const yamlFile = `${repoLocation}/${repo}-strings_en.yaml`;
  if ( !fs.existsSync( `${PROJECTS_ROOT}/${yamlFile}` ) ) {
    return {};
  }

  const jsonFile = `${repoLocation}/${repo}-strings_en.json`;
  const generators: Record<string, () => Promise<ModulifiedFile>> = {
    [ jsonFile ]: async () => ( {
      content: await getJSONFromYamlStrings( repo ),
      usedRelativeFiles: [ yamlFile, jsonFile ]
    } ),
    [ `${repoLocation}/js/${pascalCase( repo )}Fluent.ts` ]: () => getFluentTypesFileContent( repo )
  };

  // Only repos with a namespace have a string module, as in modulify.
  const packageObject = JSON.parse( fs.readFileSync( `${getRepoDirectory( repo )}/package.json`, 'utf8' ) );
  if ( packageObject.phet?.requirejsNamespace ) {
    generators[ `${repoLocation}/js/${pascalCase( repo )}Strings.ts` ] =
      async () => getStringModuleContents( repo, await getJSONFromYamlStrings( repo ) );
  }

  return generators;
};

export default getYamlStringFileGenerators;
