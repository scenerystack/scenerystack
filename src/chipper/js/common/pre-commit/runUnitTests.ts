// Copyright 2026, University of Colorado Boulder

/**
 * Run browser QUnit tests (via playwright chromium) and `npm run test` for a repo, for `bin/check`.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import net from 'net';
import path from 'path';
import execute from '../../../../perennial-alias/js/common/execute.js';
import { npmCommand } from '../../../../perennial-alias/js/common/npmCommand.js';
import playwright from '../../../../perennial-alias/js/npm-dependencies/playwright.js';
import playwrightQUnit from '../../../../perennial-alias/js/test/playwrightQUnit.js';
import { getRepoDirectory, getRepoLocation } from '../../../../perennial-alias/js/common/repos/getRepoDirectory.js';

export type QUnitCounts = {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  todo: number;
};

export type QUnitAssertions = {
  total: number;
  passed: number;
  failed: number;
};

export type QUnitResult = {
  ok: boolean;
  time?: number;
  totalTests?: number;
  passed?: number;
  failed?: number;
  status?: string;
  tests?: QUnitCounts | null;
  assertions?: QUnitAssertions;
  errors?: string[];
};

export type RunUnitTestsResult = {
  ok: boolean;

  // True iff browser QUnit (playwright) actually ran.
  ranBrowserQUnit: boolean;

  // True iff `npm run test` actually ran.
  ranNpmTest: boolean;
};

// Ask the OS for a free ephemeral port by letting it bind :0, reading the port back, then closing.
// Race window before the caller binds is small and acceptable here.
function getFreePort(): Promise<number> {
  return new Promise( ( resolve, reject ) => {
    const s = net.createServer();
    s.unref();
    s.on( 'error', reject );
    s.listen( 0, () => {
      const port = ( s.address() as net.AddressInfo ).port;
      s.close( () => resolve( port ) );
    } );
  } );
}

/**
 * Spawn the chipper dev-server (which transpiles/bundles on-the-fly) on a free port and
 * resolve once it's listening. Returns the child process and the port.
 */
async function startDevServer( monorepoRoot: string ): Promise<{ child: ReturnType<typeof spawn>; port: number }> {
  const port = await getFreePort();
  const sageScript = path.join( getRepoDirectory( 'perennial-alias', monorepoRoot ), 'bin', 'sage' );
  const devServerScript = 'js/tasks/dev-server.ts';

  const child = spawn( 'bash', [ sageScript, 'run', devServerScript, `--port=${port}` ], {
    cwd: getRepoDirectory( 'chipper', monorepoRoot ),
    stdio: [ 'ignore', 'pipe', 'pipe' ]
  } );

  await new Promise<void>( ( resolve, reject ) => {
    let settled = false;
    const onData = ( chunk: Buffer ) => {
      if ( !settled && chunk.toString().includes( 'listening' ) ) {
        settled = true;
        resolve();
      }
    };
    child.stdout.on( 'data', onData );
    child.stderr.on( 'data', onData ); // some builds route the listening message to stderr
    child.on( 'error', error => {
      if ( !settled ) {
        settled = true;
        reject( error );
      }
    } );
    child.on( 'exit', code => {
      if ( !settled ) {
        settled = true;
        reject( new Error( `dev-server exited before becoming ready (code ${code})` ) );
      }
    } );
  } );

  return { child: child, port: port };
}

/**
 * Stop the dev-server started by startDevServer. The server runs as a tree of processes under the spawned bash.
 * Windows does not stop child processes with their parent, so the whole tree is killed there. Otherwise the server
 * keeps running and its esbuild service locks files in chipper's node_modules.
 * See https://github.com/phetsims/totality/issues/809.
 * @param devServer - the process returned by startDevServer
 */
function stopDevServer( devServer: ReturnType<typeof spawn> ): void {
  if ( process.platform === 'win32' && devServer.pid !== undefined ) {
    spawnSync( 'taskkill', [ '/pid', `${devServer.pid}`, '/T', '/F' ], { stdio: 'ignore' } );
  }
  else {
    devServer.kill();
  }
}

export default async function runUnitTests(
  repo: string,
  monorepoRoot: string,
  options?: { outputToConsole?: boolean; onQUnitResult?: ( result: QUnitResult ) => void }
): Promise<RunUnitTestsResult> {
  const outputToConsole = !!options?.outputToConsole;

  // scenery and phet-io-wrappers browser tests are too slow for pre-commit.
  // `npm run test` (node-side) still runs below if present.
  const runQUnit = repo !== 'scenery' && repo !== 'phet-io-wrappers';

  const qUnitOKPromise = ( async () => {
    if ( !runQUnit ) {
      return { ok: true, ran: false };
    }
    const testFilePath = `${getRepoLocation( repo, monorepoRoot )}/${repo}-tests.html`;
    const exists = fs.existsSync( path.join( monorepoRoot, testFilePath ) );
    if ( !exists ) {
      outputToConsole && console.log( 'unit-test: no browser unit tests detected' );
      return { ok: true, ran: false };
    }

    outputToConsole && console.log( 'unit-test: testing browser QUnit via dev-server' );

    // Launch the chipper dev-server so the browser gets freshly-bundled test code from source,
    // instead of reading stale chipper/dist/js/ from a previous build.
    const { child: devServer, port } = await startDevServer( monorepoRoot );

    const browser = await playwright.chromium.launch( {
      args: [ '--disable-gpu' ]
    } );

    let result: QUnitResult;
    try {
      result = await playwrightQUnit( browser, `http://localhost:${port}/${testFilePath}?ea&brand=phet-io` ) as QUnitResult;
    }
    finally {
      await browser.close();
      stopDevServer( devServer );
    }

    options?.onQUnitResult?.( result );
    outputToConsole && console.log( `unit-test: ${JSON.stringify( result, null, 2 )}` );
    if ( !result.ok ) {
      console.error( `unit tests failed in ${repo}`, result );
      return { ok: false, ran: true };
    }
    return { ok: true, ran: true };
  } )();

  const npmRunTestOkPromise = ( async () => {
    let hasNpmRunTest = false;
    try {
      const packageString = fs.readFileSync( path.join( getRepoDirectory( repo, monorepoRoot ), 'package.json' ), 'utf8' );
      const packageJSON = JSON.parse( packageString );
      if ( packageJSON.scripts?.hasOwnProperty( 'test' ) ) {
        hasNpmRunTest = true;
      }
    }
    catch{
      // no package.json or not parseable
    }
    if ( !hasNpmRunTest ) {
      return { ok: true, ran: false };
    }

    outputToConsole && console.log( 'unit-test: testing "npm run test" task' );
    const output = await execute( npmCommand, [ 'run', 'test' ], getRepoDirectory( repo, monorepoRoot ), { errors: 'resolve' } );
    const testPassed = output.code === 0;

    ( outputToConsole || !testPassed ) && output.stdout.length > 0 && console.log( output.stdout );
    ( outputToConsole || !testPassed ) && output.stderr.length > 0 && console.log( output.stderr );
    return { ok: testPassed, ran: true };
  } )();

  const [ qUnitOutcome, npmOutcome ] = await Promise.all( [ qUnitOKPromise, npmRunTestOkPromise ] );
  outputToConsole && console.log( `unit-test: QUnit browser success: ${qUnitOutcome.ok}` );
  outputToConsole && console.log( `unit-test: npm run test success: ${npmOutcome.ok}` );
  return {
    ok: qUnitOutcome.ok && npmOutcome.ok,
    ranBrowserQUnit: qUnitOutcome.ran,
    ranNpmTest: npmOutcome.ran
  };
}
