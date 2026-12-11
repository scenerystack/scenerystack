// Copyright 2025-2026, University of Colorado Boulder

/**
 * Writes out a dependencies.json-format file.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import fs from 'fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { scenerystackRepos } from './data/scenerystackRepos.js';

const execFileAsync = promisify( execFile );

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
        sha = ( await execFileAsync( 'git', [ 'rev-parse', 'HEAD' ], { cwd: `${sourceDirectory}/${repo}` } ) ).stdout.trim();
        branch = ( await execFileAsync( 'git', [ 'rev-parse', '--abbrev-ref', 'HEAD' ], { cwd: `${sourceDirectory}/${repo}` } ) ).stdout.trim();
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