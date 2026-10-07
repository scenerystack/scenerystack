// Copyright 2020-2026, University of Colorado Boulder

/**
 * QUnit tests for StopwatchNode
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import StopwatchNode from './StopwatchNode.js';

QUnit.module( 'StopwatchNode' );

QUnit.test( 'Decimal Formatting', assert => {
  assert.equal( StopwatchNode.getDecimalPlaces( 123.123, 1 ), '.1' );
  assert.equal( StopwatchNode.getDecimalPlaces( 9.114324529783822, 2 ), '.11' );
  assert.equal( StopwatchNode.getDecimalPlaces( 10.371315125053542, 1 ), '.4' );
  assert.equal( StopwatchNode.getDecimalPlaces( 7.644452643958845, 3 ), '.644' );
  assert.equal( StopwatchNode.getDecimalPlaces( 7.64455555, 3 ), '.645' );
  assert.equal( StopwatchNode.getDecimalPlaces( 5.245326003558443, 1 ), '.2' );
  assert.equal( StopwatchNode.getDecimalPlaces( 2.3999849450475925, 3 ), '.400' );
  assert.equal( StopwatchNode.getDecimalPlaces( 5.326367375905868, 3 ), '.326' );
  assert.equal( StopwatchNode.getDecimalPlaces( 5.357599160981993, 4 ), '.3576' );
  assert.equal( StopwatchNode.getDecimalPlaces( 7.5962564199877125, 2 ), '.60' );
  assert.equal( StopwatchNode.getDecimalPlaces( 10.6347712011732, 3 ), '.635' );
  assert.equal( StopwatchNode.getDecimalPlaces( 6.805918741130546, 4 ), '.8059' );
} );

QUnit.test( 'Rounding carries into whole seconds and minutes', assert => {
  assert.equal( StopwatchNode.PLAIN_TEXT_MINUTES_AND_SECONDS( 59.999 ), '01:00.00' );
  assert.equal( StopwatchNode.PLAIN_TEXT_MINUTES_AND_SECONDS( 12.996 ), '00:13.00' );

  const decimalFormatter = StopwatchNode.createRichTextNumberFormatter( { showAsMinutesAndSeconds: false } );
  assert.equal( decimalFormatter( 123.9999 ).accessibleString, '124.00' );

  const threePlaceFormatter = StopwatchNode.createRichTextNumberFormatter( { numberOfDecimalPlaces: 3 } );
  assert.ok( threePlaceFormatter( 59.996 ).visualString.includes( '00:59</span>' ) );
} );