// Copyright 2026, University of Colorado Boulder

/**
 * Workaround 3: the raw source calls a global `assert`, which PhET's development HTML preloads as a classic script.
 *
 * Real fix: assert as an import.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import path from 'path';
import { fsURL, SRC } from '../paths.js';

export default () => ( {
  name: 'workaround-3-assert-preload',
  transformIndexHtml: () => [
    { tag: 'script', attrs: { src: fsURL( path.join( SRC, 'assert/js/assert.js' ) ) }, injectTo: 'head' }
  ]
} );
