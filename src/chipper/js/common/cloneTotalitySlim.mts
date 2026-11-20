// Copyright 2026, University of Colorado Boulder

/**
 * Makes a slim clone of totality: a shallow, partial clone whose sparse checkout holds only what a set of sims needs
 * to type check, lint, modulify, run on the dev server, build for every brand and run unit tests. A sim and its
 * dependencies typically come to a few tens of megabytes, where all of totality is more than a gigabyte.
 *
 * The clone has one commit and no history, and file contents arrive only for the paths in its checkout. Any other
 * file at that commit can still be read, which fetches it from the source on demand. Pushing is disabled, so commits
 * stay local until someone deliberately configures a push URL.
 *
 * What the checkout holds is regenerated from the list of sims and repos that the clone records, so nobody maintains
 * the patterns. The sims are always whole. Their dependencies are included without what no tool reads (built files,
 * documentation, tests and design artwork), and of sherpa only the libraries that the included code refers to. Other
 * repos asked for by name are whole, unless they are also dependencies, which are trimmed in the same way. A
 * repo whose directory is added to the checkout by hand is kept from then on.
 *
 * The clone has the layout of totality itself: each repo sits in the directory of its group under projects/, such as
 * projects/simstack/sims/ or projects/scenerystack/src/. Where each repo is comes from the clone's own commit, since a
 * repo that is not checked out yet cannot be found by looking.
 *
 * The same regeneration can make any checkout of totality slim, such as one whose objects are borrowed from another
 * repository, without the clone itself.
 *
 * Translations come from babel, which is not part of totality. The clone gets its own shallow, partial clone of babel
 * holding the locale data and the development strings of the included repos.
 *
 * This is an ES module so that ES modules elsewhere in the monorepo can import its named exports.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import execute from '../../../perennial-alias/js/common/execute.js';
import { getProjectsPrefix } from '../../../perennial-alias/js/common/gitRoot.js';
import { REPO_GROUPS, ROOT_REPOS, UNTRACKED_REPO_GROUPS } from '../../../perennial-alias/js/common/repos/repoGroups.js';
import getPhetLibsModule from '../build-system/getPhetLibs.js';

// chipper is CommonJS, so the function arrives as the default export of the module's exports.
const getPhetLibs = getPhetLibsModule.default;

const TOTALITY_URL = 'https://github.com/phetsims/totality.git';
const BABEL_URL = 'https://github.com/phetsims/babel.git';

// Where a clone records what it holds, inside its git directory so that it is never committed.
const CONTENTS_FILE = path.join( '.git', 'info', 'clone-totality-slim.json' );

// The push URL of every slim clone. Pushing to it fails, which is the point: commits stay local by default.
const PUSH_DISABLED = 'push-disabled-for-slim-clones';

// Repos that are not included as directories. The patterns for each are made separately, and babel is not in totality.
const SEPARATELY_HANDLED_REPOS = [ 'babel', 'phet-io-sim-specific', 'sherpa' ];

// Design artwork, documents and archives, which no tool reads.
const UNREAD_EXTENSIONS = [ 'ai', 'blend', 'docx', 'key', 'pages', 'pdf', 'psd', 'sketch', 'xlsx', 'zip' ];

// A pattern naming a whole directory, as someone adds by hand.
const DIRECTORY_PATTERN = /^\/[^*!?[\]]+\/$/;

// Where the projects are in a checkout, from its top, with forward slashes.
const PROJECTS = getProjectsPrefix();

// The simstack project, which holds the monorepo's own scripts and the package.json the tooling installs from.
const SIMSTACK = `${PROJECTS}/simstack`;

// Where each repo of a checkout's commit is, from the top of the checkout with forward slashes, by its name.
type RepoPaths = Map<string, string>;

export type SlimCloneContents = {

  // Runnable repos. The clone holds each one whole, with its dependencies for every brand.
  sims: string[];

  // Repos the clone holds besides the sims' dependencies: whole, or trimmed when they are dependencies too.
  repos: string[];

  // Whether the clone has its own clone of babel.
  babel: boolean;
};

// What a clone records: its contents, the patterns last made from them, by which a directory added by hand is told
// apart from one the patterns named, and the paths in sherpa that the code referred to, which stay checked out while
// they are found again.
type ContentsRecord = SlimCloneContents & { patterns: string[]; sherpaReferences: string[] };

export type CloneTotalitySlimOptions = {

  // The sims and repos to include, and whether to clone babel (which defaults to true).
  sims: string[];
  repos?: string[];
  babel?: boolean;

  // Where to make the clone. It must not exist yet.
  directory: string;

  // A URL or a local path to clone from, by default totality on GitHub. A local repository must allow partial
  // fetches with uploadpack.allowFilter, or every file would be copied.
  source?: string;

  // The branch, tag or full commit SHA to check out, by default main.
  ref?: string;

  // The local branch to create at that commit. By default it is the ref itself, or a detached HEAD for a commit SHA.
  // Pass null for a detached HEAD in any case.
  branch?: string | null;

  // Receives a line for each step.
  log?: ( message: string ) => void;
};

/**
 * Runs one git command in a directory and reports how it ended, without throwing. A caller that runs git in a checkout
 * other people can write to passes one that ignores hooks and the host's configuration.
 */
export type GitRunner = ( directory: string, args: string[] ) => Promise<{ code: number; stdout: string; stderr: string }>;

export type SlimContentsOptions = {

  // Receives a line for each step.
  log?: ( message: string ) => void;

  // Runs git, by default plainly.
  git?: GitRunner;
};

export type SlimCloneResult = {

  // The commit the clone is on.
  sha: string;

  // Every repo the clone holds, whole or in part.
  repos: string[];
};

/**
 * Makes a slim clone of totality for the given sims, as described at the top of this file.
 *
 * @param options - see the type above
 * @returns the commit and the repos of the new clone
 */
export default async function cloneTotalitySlim( options: CloneTotalitySlimOptions ): Promise<SlimCloneResult> {
  const directory = path.resolve( options.directory );
  const ref = options.ref ?? 'main';
  const log = options.log ?? ( () => { /* quiet */ } );

  if ( fs.existsSync( directory ) ) {
    throw new Error( `The clone's directory already exists: ${directory}` );
  }

  const source = await toFetchableSource( options.source ?? TOTALITY_URL );

  log( `Fetching ${ref} from ${source}, without file contents` );
  fs.mkdirSync( directory, { recursive: true } );
  await git( directory, [ 'init', '--quiet' ] );
  await git( directory, [ 'remote', 'add', 'origin', source ] );
  await git( directory, [ 'remote', 'set-url', '--push', 'origin', PUSH_DISABLED ] );
  await fetchShallowPartial( directory, ref );

  // Check out the files at the root first, so that the dependencies can be read from the clone itself.
  await git( directory, [ 'sparse-checkout', 'set', '--no-cone', '/*', '!/*/' ] );
  const isCommit = /^[0-9a-f]{40}$/.test( ref );
  const branch = options.branch !== undefined ? options.branch : isCommit ? null : ref;
  if ( branch ) {
    await git( directory, [ 'checkout', '--quiet', '-B', branch, 'FETCH_HEAD' ] );

    // Lets a developer pull newer commits of the same branch. This fails harmlessly for a tag.
    if ( branch === ref ) {
      await execute( 'git', [ 'branch', '--quiet', '--set-upstream-to', `origin/${ref}` ], directory, { errors: 'resolve' } );
    }
  }
  else {
    await git( directory, [ 'checkout', '--quiet', '--detach', 'FETCH_HEAD' ] );
  }

  const repos = await setSlimContents( directory, {
    sims: options.sims,
    repos: options.repos ?? [],
    babel: options.babel ?? true
  }, { log: log } );

  return {
    sha: ( await git( directory, [ 'rev-parse', 'HEAD' ] ) ).trim(),
    repos: repos
  };
}

/**
 * Makes a checkout of totality hold exactly the given contents, as described at the top of this file, and records
 * them, so that the checkout can be added to later. Use this for a checkout made some other way than by cloning
 * here. The checkout must have a commit checked out and its sparse checkout in non-cone mode, with at least the files
 * at the root, and its objects must be at hand or fetchable.
 *
 * @param directory - the checkout
 * @param contents - what it should hold
 * @param [options] - how to report each step and how to run git
 * @returns every repo the checkout holds, whole or in part
 */
export async function setSlimContents( directory: string, contents: SlimCloneContents, options: SlimContentsOptions = {} ): Promise<string[]> {
  const log = options.log ?? ( () => { /* quiet */ } );
  const runner = options.git ?? plainGit;
  const sims = uniqueSorted( contents.sims );
  const paths = await getRepoPaths( directory, runner );
  const named = uniqueSorted( [ ...contents.repos, ...await getReposAddedByHand( directory, paths, runner ) ] );
  for ( const repo of [ ...sims, ...named ] ) {
    if ( !paths.has( repo ) && !SEPARATELY_HANDLED_REPOS.includes( repo ) ) {
      throw new Error( `${repo} is not a repo in totality at this commit` );
    }
  }

  // The dependencies are listed in each sim's package.json and in chipper's build.json, so those come first, with
  // chipper's package.json, by which the checkout's layout is recognized.
  await git( directory, [ 'sparse-checkout', 'add',
    `/${paths.get( 'chipper' )}/build.json`, `/${paths.get( 'chipper' )}/package.json`,
    ...sims.map( sim => `/${paths.get( sim )}/package.json` ) ], runner );
  for ( const sim of sims ) {
    if ( !fs.existsSync( path.join( directory, paths.get( sim )!, 'package.json' ) ) ) {
      throw new Error( `${sim} has no package.json in totality at this commit` );
    }
  }
  const dependencies = sims.flatMap( sim => getPhetLibs( sim, undefined, path.join( directory, PROJECTS ) ) ).filter( repo => !sims.includes( repo ) );
  const repos = uniqueSorted( [ ...sims, ...named, ...dependencies ] );
  const unknown = repos.filter( repo => !paths.has( repo ) && !SEPARATELY_HANDLED_REPOS.includes( repo ) );
  if ( unknown.length > 0 ) {
    throw new Error( `Not repos in totality at this commit: ${unknown.join( ', ' )}` );
  }
  const whole = uniqueSorted( [ ...sims, ...named.filter( repo => !dependencies.includes( repo ) ) ] );
  log( `Checking out ${repos.length} repos for ${sims.join( ', ' )}` );

  // Sherpa's libraries are found by reading the code that uses them, so that code has to be checked out first. The
  // libraries found last time stay checked out meanwhile, so that this first pass only adds files: a type check, dev
  // server or build running in the checkout at the same time would otherwise see the libraries vanish and return.
  const previousSherpaReferences = readRecord( directory )?.sherpaReferences ?? [];
  await setPatterns( directory, getPatterns( paths, repos, whole, previousSherpaReferences ), runner );
  const sherpaReferences = await getSherpaReferences( directory, paths, repos, runner );
  log( `Adding the ${sherpaReferences.length} sherpa files and directories that code refers to` );
  const patterns = getPatterns( paths, repos, whole, sherpaReferences );
  await setPatterns( directory, patterns, runner );

  if ( contents.babel ) {
    await updateBabel( directory, repos, log, runner );
  }

  const record: ContentsRecord = { sims: sims, repos: named, babel: contents.babel, patterns: patterns, sherpaReferences: sherpaReferences };
  fs.writeFileSync( path.join( directory, CONTENTS_FILE ), JSON.stringify( record, null, 2 ) );
  return repos;
}

/**
 * Adds sims or repos to a slim checkout, then regenerates what it holds. Use this rather than adding sparse-checkout
 * patterns directly, which would not bring along a sim's dependencies or the sherpa libraries the new code refers to.
 * With nothing to add, it brings the checkout up to date with the sims' dependencies as they are now.
 *
 * @param directory - the slim checkout
 * @param additions - sims to add with their dependencies, and repos to add
 * @param [options] - how to report each step and how to run git
 * @returns every repo the checkout now holds, whole or in part
 */
export async function addToSlimClone( directory: string, additions: { sims?: string[]; repos?: string[] }, options: SlimContentsOptions = {} ): Promise<string[]> {
  const contents = readContents( directory );
  return setSlimContents( directory, {
    sims: [ ...contents.sims, ...( additions.sims ?? [] ) ],
    repos: [ ...contents.repos, ...( additions.repos ?? [] ) ],
    babel: contents.babel
  }, options );
}

/**
 * Reads what a slim checkout holds, as recorded when it was made or last added to.
 *
 * @param directory - the slim checkout
 * @throws Error when the checkout has no record, so is not slim
 */
export function readContents( directory: string ): SlimCloneContents {
  const record = readRecord( directory );
  if ( record === null ) {
    throw new Error( `Not a slim checkout of totality (it has no record of its contents): ${path.resolve( directory )}` );
  }
  return { sims: record.sims, repos: record.repos, babel: record.babel };
}

/**
 * The checkout's record, or null when it has none.
 */
function readRecord( directory: string ): ContentsRecord | null {
  const file = path.join( directory, CONTENTS_FILE );
  return fs.existsSync( file ) ? JSON.parse( fs.readFileSync( file, 'utf8' ) ) : null;
}

/**
 * Where each repo is in the commit a checkout is on. Read from the commit rather than the working tree, which holds
 * only part of it.
 *
 * @param directory - the checkout
 * @param runner - how to run git
 */
async function getRepoPaths( directory: string, runner: GitRunner ): Promise<RepoPaths> {
  const listed = await git( directory, [ 'ls-tree', '-d', '--name-only', 'HEAD',
    ...REPO_GROUPS.map( group => `${PROJECTS}/${group}/` ), ...ROOT_REPOS.map( repo => `${PROJECTS}/${repo}` ) ], runner );
  const paths: RepoPaths = new Map( listed.split( '\n' ).map( line => line.trim() ).filter( line => line ).map( line => [ path.posix.basename( line ), line ] ) );
  if ( !paths.has( 'chipper' ) ) {
    throw new Error( `${path.resolve( directory )} is not a checkout of totality with its repos in groups under ${PROJECTS}/` );
  }
  return paths;
}

/**
 * The repos whose directories someone added to the checkout's patterns by hand since they were last made here.
 */
async function getReposAddedByHand( directory: string, paths: RepoPaths, runner: GitRunner ): Promise<string[]> {
  const record = readRecord( directory );
  if ( record === null ) {
    return [];
  }
  const current = ( await git( directory, [ 'sparse-checkout', 'list' ], runner ) ).split( '\n' ).map( line => line.trim() );
  const added = current.filter( pattern => DIRECTORY_PATTERN.test( pattern ) && !record.patterns.includes( pattern ) )
    .map( pattern => pattern.slice( 1, -1 ) );
  return [ ...paths ].filter( ( [ , repoPath ] ) => added.includes( repoPath ) ).map( ( [ repo ] ) => repo );
}

/**
 * The sparse-checkout patterns for the given repos. Later patterns take precedence over earlier ones, which is what
 * lets the exclusions trim the dependencies and lets the whole repos be whole again afterward.
 *
 * @param paths - where each repo is
 * @param repos - every repo to include
 * @param whole - the repos to include whole, despite the exclusions
 * @param sherpaReferences - the paths in sherpa that the included code refers to
 */
function getPatterns( paths: RepoPaths, repos: string[], whole: string[], sherpaReferences: string[] ): string[] {
  const directories = ( list: string[] ) => list.filter( repo => !SEPARATELY_HANDLED_REPOS.includes( repo ) ).map( repo => `/${paths.get( repo )}/` );
  const phetioSimSpecific = paths.get( 'phet-io-sim-specific' );
  const sherpa = paths.get( 'sherpa' );
  const phetio = paths.get( 'phet-io' );

  // The directories above the repos, whose own files are included without the directories in them.
  const parents = uniqueSorted( [ PROJECTS, SIMSTACK, ...[ ...paths.values() ].flatMap( repoPath => {
    const segments = repoPath.split( '/' ).slice( 0, -1 );
    return segments.map( ( segment, index ) => segments.slice( 0, index + 1 ).join( '/' ) );
  } ) ] );

  return [

    // The files at the root and in the directories above the repos, and the monorepo's own scripts.
    '/*',
    '!/*/',
    ...parents.flatMap( parent => [ `/${parent}/*`, `!/${parent}/*/` ] ),
    `/${SIMSTACK}/_totality/`,
    `/${SIMSTACK}/bin/`,

    ...directories( repos ),

    // Of the PhET-iO files, what the tooling reads besides the included repos' own.
    ...( phetioSimSpecific ? [
      `/${phetioSimSpecific}/*`,
      `!/${phetioSimSpecific}/*/`,
      `/${phetioSimSpecific}/js/`,
      `/${phetioSimSpecific}/client-guide-common/`,
      ...repos.map( repo => `/${phetioSimSpecific}/repos/${repo}/` )
    ] : [] ),

    // Of sherpa, its own code and the licenses the build reports, then whatever the included code refers to.
    ...( sherpa ? [
      `/${sherpa}/*`,
      `!/${sherpa}/*/`,
      `/${sherpa}/js/`,
      `/${sherpa}/licenses/`,

      // The blank module jsondiffpatch requires beside itself. Only code outside sherpa is searched for references,
      // so a library's own requires are not found, and without it anything that loads jsondiffpatch in Node fails.
      `/${sherpa}/lib/empty.js`,
      ...sherpaReferences.flatMap( reference => toSherpaPatterns( sherpa, reference ) )
    ] : [] ),

    // What no tool reads.
    ...directories( repos ).flatMap( directory => [ 'dist', 'doc', 'docs', 'tests' ].map( unread => `!${directory}${unread}/` ) ),
    ...UNREAD_EXTENSIONS.map( extension => `!*.${extension}` ),

    // The PhET-iO build publishes the wrapper documentation from phet-io's doc directory.
    ...( phetio && repos.includes( 'phet-io' ) ? [ `/${phetio}/doc/` ] : [] ),

    // Every file of a whole repo. Naming the directory again would not do: once a directory such as doc/ is excluded,
    // only a pattern that matches its files brings them back.
    ...directories( whole ).map( pattern => `${pattern}**` )
  ];
}

/**
 * Turns a path in sherpa that code refers to into patterns. A reference to a file also brings the files beside it
 * that share its name, which are its type declarations, its source map and, for an import of compiled JavaScript,
 * the TypeScript it is compiled from.
 *
 * @param sherpa - where sherpa is, from the top of the checkout
 * @param reference - the path the code names, which starts with sherpa/
 */
function toSherpaPatterns( sherpa: string, reference: string ): string[] {
  const file = `${sherpa}/${reference.slice( 'sherpa/'.length )}`;
  const extension = file.match( /\.(js|mjs|ts|css|json|wasm)$/ );
  return extension ? [ `/${file.slice( 0, -extension[ 0 ].length )}.*` ] : [ `/${file}` ];
}

/**
 * Finds the paths in sherpa that the checked-out code of the given repos refers to. A reference that names only a
 * top-level directory of sherpa, such as one assembled from a variable, is skipped, since it would include a whole
 * directory of libraries.
 */
async function getSherpaReferences( directory: string, paths: RepoPaths, repos: string[], runner: GitRunner ): Promise<string[]> {
  const pathspecs = repos.filter( repo => repo !== 'sherpa' && paths.has( repo ) ).map( repo => `:(top)${paths.get( repo )}/` );
  const result = await runner( directory, [ 'grep', '--no-color', '-h', '-o', '-E', 'sherpa/[A-Za-z0-9_.@+/-]+', '--', ...pathspecs, ':(exclude)*/dist/*' ] );

  // Grep reports no matches with an exit code of 1, and a real failure with a higher one.
  if ( result.code > 1 ) {
    throw new Error( `Could not search for sherpa references: ${result.stderr}` );
  }
  return uniqueSorted( result.stdout.split( '\n' )
    .map( reference => reference.replace( /[./]+$/, '' ) )
    .filter( reference => reference.split( '/' ).length >= 3 ) );
}

/**
 * Clones babel into its group, or updates the clone it already has, so that it holds the locale data and the
 * development strings of the given repos.
 */
async function updateBabel( directory: string, repos: string[], log: ( message: string ) => void, runner: GitRunner ): Promise<void> {
  const babel = path.join( directory, PROJECTS, UNTRACKED_REPO_GROUPS.babel, 'babel' );
  if ( !fs.existsSync( babel ) ) {
    log( `Fetching babel from ${BABEL_URL}, without file contents` );
    fs.mkdirSync( babel, { recursive: true } );
    await git( babel, [ 'init', '--quiet' ] );
    await git( babel, [ 'remote', 'add', 'origin', BABEL_URL ] );
    await git( babel, [ 'remote', 'set-url', '--push', 'origin', PUSH_DISABLED ] );
    await fetchShallowPartial( babel, 'main' );
    await git( babel, [ 'sparse-checkout', 'set', '--no-cone', '/localeData.json' ] );
    await git( babel, [ 'checkout', '--quiet', '-B', 'main', 'FETCH_HEAD' ] );
    await git( babel, [ 'branch', '--quiet', '--set-upstream-to', 'origin/main' ] );
  }
  await setPatterns( babel, [
    '/localeData.json',
    ...repos.map( repo => `/_generated_development_strings/${repo}_all.json` )
  ], runner );
}

/**
 * Fetches one commit with no history and no file contents.
 */
async function fetchShallowPartial( directory: string, ref: string ): Promise<void> {
  const result = await execute( 'git', [ 'fetch', '--quiet', '--depth', '1', '--filter=blob:none', 'origin', ref ], directory, { errors: 'resolve' } );
  if ( result.code !== 0 ) {
    throw new Error( `Could not fetch ${ref}: ${result.stderr}` );
  }

  // A source that does not allow partial fetches sends every file instead, with only a warning.
  if ( result.stderr.includes( 'filtering not recognized' ) ) {
    throw new Error( 'The source sent every file, since it does not allow partial fetches. Set uploadpack.allowFilter in its configuration.' );
  }
}

/**
 * Replaces the checkout's sparse-checkout patterns, which updates its working tree.
 */
async function setPatterns( directory: string, patterns: string[], runner: GitRunner ): Promise<void> {
  await git( directory, [ 'sparse-checkout', 'set', '--no-cone', ...patterns ], runner );
}

/**
 * A URL git can make a partial fetch from. Git copies a local path without honoring a filter, so a path becomes a
 * file URL, and a local repository that does not allow partial fetches is refused before anything is copied.
 */
async function toFetchableSource( source: string ): Promise<string> {
  if ( !fs.existsSync( source ) ) {
    return source;
  }
  const allowFilter = await execute( 'git', [ 'config', '--get', 'uploadpack.allowFilter' ], source, { errors: 'resolve' } );
  if ( allowFilter.stdout.trim() !== 'true' ) {
    throw new Error( `${source} does not allow partial fetches, so every file would be copied. Set uploadpack.allowFilter in its configuration.` );
  }
  return pathToFileURL( path.resolve( source ) ).href;
}

/**
 * Runs git plainly, as a person would in their own checkout.
 */
const plainGit: GitRunner = async ( directory, args ) => {
  const result = await execute( 'git', args, directory, { errors: 'resolve' } );
  return { code: result.code, stdout: result.stdout, stderr: result.stderr };
};

/**
 * Runs git with the given runner and returns its output.
 *
 * @throws Error with git's message when it fails
 */
async function git( directory: string, args: string[], runner: GitRunner = plainGit ): Promise<string> {
  const result = await runner( directory, args );
  if ( result.code !== 0 ) {
    throw new Error( `git ${args.join( ' ' )} in ${directory}: ${result.stderr.trim()}` );
  }
  return result.stdout;
}

/**
 * The given values without duplicates, in sorted order.
 */
function uniqueSorted( values: string[] ): string[] {
  return [ ...new Set( values ) ].sort();
}
