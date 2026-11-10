// Copyright 2026, University of Colorado Boulder

/**
 * The IPC wire format between modulifyForkServer.ts (the forked child process) and its clients (e.g. launchpad's
 * modulifyAPI). Kept free of value imports, so clients can reference these types without pulling in the fork
 * server's dependency graph (the fork server module also runs top-level work on import, and must only ever execute
 * in the forked process).
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import type { SHA } from '../../../../perennial-alias/js/browser-and-node/PerennialTypes.js';

// Request type, for process.send()
export type ModulifyRequest = {
  type: 'modulifyRequest';
  id: number;
  file: string;
};

// Result type for errors
export type ErrorResponse = {
  type: 'error';
  id: number;
  message: string;
};

// Result type for successful modulification (needing modulification or not)
export type ModulifyResponse = {
  type: 'modulifyResponse';
  id: number;
} & ( {
  modulified: false;
} | {
  modulified: true;
  fileContents: string;
  sha: SHA;
  usedRelativeFiles: string[];
} );
