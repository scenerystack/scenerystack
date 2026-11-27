// Copyright 2025-2026, University of Colorado Boulder

/**
 * Writes out a dependencies.json-format file.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import fs from 'fs';
import execute from '../src/perennial-alias/js/common/execute.js';
import { scenerystackRepos } from './data/scenerystackRepos.js';

/**
 * @param sourceDirectory - the directory that holds the repos, relative to the working directory
 */
export const writeDependencies = async ( sourceDirectory: string ): Promise<void> => {
  // dependencies.json
  {
    const dependenciesJSON: Record<string, string | { sha: string | null; branch: string | null }> = {
      comment: `# ${new Date().toString()}`
    };

    for ( const repo of scenerystackRepos ) {
      if ( !fs.existsSync( `${sourceDirectory}/${repo}` ) ) {
        throw new Error( `repo not found: ${repo}` );
      }

      let sha = null;
      let branch = null;

      try {
        sha = ( await execute( 'git', [ 'rev-parse', 'HEAD' ], `${sourceDirectory}/${repo}` ) ).trim();
        branch = ( await execute( 'git', [ 'rev-parse', '--abbrev-ref', 'HEAD' ], `${sourceDirectory}/${repo}` ) ).trim();
      }
      catch( e ) {
        // We support repos that are not git repositories, see https://github.com/phetsims/chipper/issues/1011
        console.log( `Did not find git information for ${repo}` );
      }

      dependenciesJSON[ repo ] = { sha: sha, branch: branch };
    }

    fs.writeFileSync( './dependencies.json', JSON.stringify( dependenciesJSON, null, 2 ) );
  }
};