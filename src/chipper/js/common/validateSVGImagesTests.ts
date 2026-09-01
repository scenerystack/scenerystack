// Copyright 2026, University of Colorado Boulder

/**
 * Tests for production SVG image validation.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import { validateSVGImage } from './validateSVGImages.mjs';

QUnit.module( 'validateSVGImages' );

QUnit.test( 'requires width and height on the root SVG tag', assert => {
  assert.expect( 4 );

  assert.ok( validateSVGImage( '<svg width="10" height="20"></svg>', 'valid.svg' ) === undefined );
  assert.ok( validateSVGImage( '<svg\n height = "20" viewBox="0 0 10 20" width = "10"></svg>', 'valid.svg' ) === undefined );
  assert.throws( () => validateSVGImage( '<svg viewBox="0 0 10 20"></svg>', 'missing-both.svg' ),
    /missing-both\.svg.*root width and height attributes/ );
  assert.throws( () => validateSVGImage( '<svg width="10"><rect height="20"/></svg>', 'missing-height.svg' ),
    /missing-height\.svg.*root width and height attributes/ );
} );
