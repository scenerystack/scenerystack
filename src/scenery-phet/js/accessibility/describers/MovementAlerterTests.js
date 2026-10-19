// Copyright 2026, University of Colorado Boulder

/**
 * QUnit tests for MovementAlerter, covering the mapping from an angle of movement to a direction.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import MovementAlerter from './MovementAlerter.js';

QUnit.module( 'MovementAlerter' );

// The direction seen in a mirror across the horizontal axis, which swaps up and down.
const VERTICAL_MIRROR = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'LEFT',
  RIGHT: 'RIGHT',
  UP_LEFT: 'DOWN_LEFT',
  UP_RIGHT: 'DOWN_RIGHT',
  DOWN_LEFT: 'UP_LEFT',
  DOWN_RIGHT: 'UP_RIGHT'
};

// The direction seen in a mirror across the vertical axis, which swaps left and right.
const HORIZONTAL_MIRROR = {
  UP: 'UP',
  DOWN: 'DOWN',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
  UP_LEFT: 'UP_RIGHT',
  UP_RIGHT: 'UP_LEFT',
  DOWN_LEFT: 'DOWN_RIGHT',
  DOWN_RIGHT: 'DOWN_LEFT'
};

// Directions are enumeration value objects, so compare their names for strict equality and a readable failure.
const getDirectionName = angle => MovementAlerter.getDirectionEnumerableFromAngle( angle ).name;
const getDirection = degrees => getDirectionName( degrees * Math.PI / 180 );

QUnit.test( 'direction from angle is mirror symmetric', assert => {

  // Samples sit between whole degrees so that none lands on a boundary between two directions.
  for ( let degrees = 0.5; degrees < 180; degrees++ ) {
    assert.strictEqual( getDirection( -degrees ), VERTICAL_MIRROR[ getDirection( degrees ) ], `vertical mirror of ${degrees}°` );
    assert.strictEqual( getDirection( 180 - degrees ), HORIZONTAL_MIRROR[ getDirection( degrees ) ], `horizontal mirror of ${degrees}°` );
  }
} );

QUnit.test( 'straight left is LEFT for either sign of zero', assert => {

  // atan2 returns +PI or -PI for straight-left movement, depending on the sign of a zero y component.
  assert.strictEqual( getDirectionName( Math.atan2( 0, -1 ) ), 'LEFT', 'positive zero' );
  assert.strictEqual( getDirectionName( Math.atan2( -0, -1 ) ), 'LEFT', 'negative zero' );
} );
