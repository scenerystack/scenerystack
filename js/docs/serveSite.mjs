// Copyright 2026, University of Colorado Boulder

/**
 * Preview the community site with MkDocs live reload. See https://github.com/phetsims/totality/issues/927
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { preview } from 'vite';

// MkDocs injects a long-polling live reload request into every HTML file. The 14 demo frames on a tutorial page
// exhaust the browser's connections. Serve the built frames directly, keeping them on the same origin as the editors.
const address = '127.0.0.1:8000';
const server = await preview( {
  appType: 'mpa',
  build: { outDir: 'community/docs' },
  preview: {
    host: '127.0.0.1',
    proxy: { '^/(?!demos/)': `http://${address}` }
  }
} );

const mkdocs = spawn( 'mkdocs', [ 'serve', '--dirtyreload', '--dev-addr', address, '-f', 'mkdocs.generated.yml' ], {
  cwd: 'community',
  stdio: [ 'inherit', 'inherit', 'pipe' ]
} );

// Show the URL that serves both the site and the frames when MkDocs announces it is ready.
createInterface( { input: mkdocs.stderr } ).on( 'line', line => {
  console.error( line.replace( `http://${address}/`, server.resolvedUrls.local[ 0 ] ) );
} );

process.on( 'exit', () => mkdocs.kill() );
mkdocs.on( 'close', code => {
  process.exitCode = code ?? 0;
  server.close();
} );
