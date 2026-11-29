// Copyright 2026, University of Colorado Boulder

/**
 * Workaround 7: the raw source reads third-party libraries as globals (`_`, `window.FlatQueue`, ...), which PhET's
 * development HTML preloads from sherpa as classic scripts.
 *
 * Real fix: sherpa replaced by npm packages.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import path from 'path';
import { fsURL, SRC } from '../paths.js';

const LIBRARIES = [
  'lodash-4.17.4.js',
  'FileSaver-b8054a2.js',
  'linebreak-1.1.0.js',
  'flatqueue-1.2.1.js',
  'paper-js-0.12.17.js',
  'he-1.1.1.js',
  'seedrandom-2.4.2.js',
  'base64-js-1.2.0.js',
  'TextEncoderLite-3c9f6f0.js',
  'himalaya-1.1.0.js'
];

export default () => ( {
  name: 'workaround-7-sherpa-preloads',
  transformIndexHtml: () => LIBRARIES.map( library => ( {
    tag: 'script',
    attrs: { src: fsURL( path.join( SRC, 'sherpa/lib', library ) ) },
    injectTo: 'head'
  } ) )
} );
