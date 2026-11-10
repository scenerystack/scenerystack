// Copyright 2026, University of Colorado Boulder

/**
 * Returns the relative path that a generated module uses to import a file from another repo. The path depends on where
 * both repos sit, which differs between the flat layout and the grouped one, such as sims/ and scenerystack/src/. See
 * https://github.com/phetsims/totality/issues/151
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import path from 'path';
import { getRepoLocation } from '../../../perennial-alias/js/common/repos/getRepoDirectory.js';

/**
 * @param repo - the repo that holds the generated module
 * @param moduleRelativePath - the generated module, or any file in the same directory, relative to its repo
 * @param targetRepo - the repo that holds the imported file
 * @param targetRelativePath - the imported file, relative to its repo
 * @returns a path with forward slashes, such as ../../../scenerystack/src/phet-core/js/asyncLoader.js
 */
const getGeneratedImportPath = (
  repo: string,
  moduleRelativePath: string,
  targetRepo: string,
  targetRelativePath: string
): string => {
  // Climb out of the repo to the directory that holds it, even when the target is in the same repo, so that every
  // generated import has the same form.
  const toRepoParent = '../build-system/'.repeat( moduleRelativePath.replaceAll( '\\', '/' ).split( '/' ).length );
  const repoParent = path.posix.dirname( getRepoLocation( repo ) );

  return `${toRepoParent}${path.posix.relative( repoParent, getRepoLocation( targetRepo ) )}/${targetRelativePath}`;
};

export default getGeneratedImportPath;
