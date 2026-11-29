// Copyright 2024-2026, University of Colorado Boulder

/**
 * Config for rollup (for standalone bundles)
 *
 * Each input is bundled once and written in both formats, so that the module graph is resolved and parsed once per
 * input rather than once per output file.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import terser from '@rollup/plugin-terser';

export default [ false, true ].map( minify => {
  return {
    input: `dist/${minify ? 'prod' : 'dev'}/standalone.js`,
    output: [ 'esm', 'umd' ].map( format => {
      return {
        file: `dist/scenerystack.${format}${minify ? '.min' : ''}.js`,
        format: format,
        name: 'scenerystack',
        sourcemap: true,
        plugins: minify ? [
          terser( {
            mangle: {
              toplevel: true, // Mangle top-level variable and function names
              properties: false // Do not mangle property names by default
            }
          } )
        ] : []
      };
    } ),
    plugins: [
      nodeResolve( {
        browser: true
      } ),
      commonjs()
    ]
  };
} );
