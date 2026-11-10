// Copyright 2025-2026, University of Colorado Boulder

/**
 * A server designed to be spawned with fork() for fast modulification tasks (i.e. for launchpad).
 *
 * If forked similar to:
 *
 * const process = fork( path.resolve( __dirname, '../../../scenerystack/src/chipper/js/grunt/modulify/modulifyForkServer.ts' ), [], {
 *   stdio: [ 'inherit', 'inherit', 'inherit', 'ipc' ],
 *   execArgv: process.execArgv.length ? process.execArgv : [ '-r', 'tsx' ]
 * } );
 *
 * Then process.send( ModulifyRequest ) can send modulify requests, listend to for process.on( 'message', ... )
 * which can receive the responses.
 *
 * It will in-memory modulify a single file, or essentially no-op if it doesn't need modulification.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import { getModulifiedFileString } from './modulify.js';
import { gitRevParse } from '../../../../perennial-alias/js/common/git/gitRevParse.js';
import type { SHA } from '../../../../perennial-alias/js/browser-and-node/PerennialTypes.js';

// The wire format lives in modulifyForkIPC.ts (free of value imports), so clients can reference the types without
// pulling in this module's dependency graph (or triggering its top-level work)
import type { ErrorResponse, ModulifyRequest, ModulifyResponse } from './modulifyForkIPC.js';
export type { ErrorResponse, ModulifyRequest, ModulifyResponse } from './modulifyForkIPC.js';

const shaPromise: Promise<SHA> = gitRevParse( 'HEAD' );

console.log( 'Started modulifyForkServer' );

process.on( 'message', async ( request: ModulifyRequest ) => {
  const send = <T>( message: T ): void => {
    ( process.send as ( message: T ) => void )( message );
  };

  try {
    const content = await getModulifiedFileString( request.file );

    const response: ModulifyResponse = content ? {
      type: 'modulifyResponse' as const,
      id: request.id,
      modulified: true,
      fileContents: content.content,
      sha: await shaPromise,
      usedRelativeFiles: content.usedRelativeFiles
    } : {
      type: 'modulifyResponse' as const,
      id: request.id,
      modulified: false
    };

    send( response );
  }
  catch( e: unknown ) {
    const response: ErrorResponse = {
      type: 'error' as const,
      id: request.id,
      message: String( ( e as { message?: string } )?.message ?? e )
    };

    send( response );
  }
} );

// exit quickly if parent dies
process.on( 'disconnect', () => process.exit( 0 ) );