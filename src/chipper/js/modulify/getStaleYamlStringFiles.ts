// Copyright 2026, University of Colorado Boulder

/**
 * Generates a repo's YAML-derived strings files in memory and compares each with the file on disk, the way
 * writeFileIfChanged does: line endings are normalized and surrounding whitespace is ignored. Nothing is written.
 * bin/check reports the stale files, and the dev-server and bin/check --fix write them.
 *
 * See https://github.com/phetsims/totality/issues/674
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'fs';
import { fixEOL } from '../../../perennial-alias/js/common/fixEOL.js';
import { PROJECTS_ROOT } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';
import getYamlStringFileGenerators from './getYamlStringFileGenerators.js';

export type StaleYamlStringFile = {

  // Path from the monorepo root, e.g. 'simstack/sims/chains/chains-strings_en.json'
  relativePath: string;

  // What modulify would write for the file
  content: string;
};

/**
 * Every file is generated before any is compared, so a YAML mistake throws before anything is reported.
 *
 * @param repo - a repo, e.g. 'joist'
 * @returns the files that are missing or differ from what modulify would generate, with their generated content. Empty
 *          when the repo has no YAML strings.
 */
const getStaleYamlStringFiles = async ( repo: string ): Promise<StaleYamlStringFile[]> => {
  const files = await Promise.all( Object.entries( getYamlStringFileGenerators( repo ) ).map(
    async ( [ relativePath, generate ] ) => ( { relativePath: relativePath, content: ( await generate() ).content } )
  ) );

  return files.filter( file => {
    const absolutePath = `${PROJECTS_ROOT}/${file.relativePath}`;
    return !fs.existsSync( absolutePath ) ||
           fixEOL( fs.readFileSync( absolutePath, 'utf8' ) ).trim() !== fixEOL( file.content ).trim();
  } );
};

export default getStaleYamlStringFiles;
