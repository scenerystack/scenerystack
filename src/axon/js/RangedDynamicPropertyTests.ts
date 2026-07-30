// Copyright 2026, University of Colorado Boulder

/**
 * QUnit tests for RangedDynamicProperty
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import Range from '../../dot/js/Range.js';
import NumberProperty from './NumberProperty.js';
import Property from './Property.js';
import RangedDynamicProperty from './RangedDynamicProperty.js';

QUnit.module( 'RangedDynamicProperty' );

QUnit.test( 'Static range with mapped value', assert => {
  const innerProperty = new NumberProperty( 0 );
  const propertyProperty = new Property( innerProperty );
  const dynamicProperty = new RangedDynamicProperty<NumberProperty>( propertyProperty, {
    bidirectional: true,
    map: ( y: number ) => -y / 2,
    inverseMap: ( y: number ) => -y * 2,
    range: new Range( -3, 3 )
  } );

  assert.equal( dynamicProperty.value, 0 );
  assert.ok( dynamicProperty.range.equals( new Range( -3, 3 ) ) );

  innerProperty.value = -4;
  assert.equal( dynamicProperty.value, 2 );

  dynamicProperty.value = 1;
  assert.equal( innerProperty.value, -2 );

  dynamicProperty.dispose();

  // Setting a value outside the range should fail validation
  const outOfRangeProperty = new RangedDynamicProperty<NumberProperty>( new Property( new NumberProperty( 0 ) ), {
    bidirectional: true,
    range: new Range( 0, 1 )
  } );
  window.assert && assert.throws( () => {
    outOfRangeProperty.value = 5;
  }, 'value outside of range should fail validation' );
} );

QUnit.test( 'setValueAndRange with a static range', assert => {
  const innerProperty = new NumberProperty( 0 );
  const dynamicProperty = new RangedDynamicProperty<NumberProperty>( new Property( innerProperty ), {
    bidirectional: true,
    range: new Range( 0, 10 )
  } );

  // At every notification, the value and range must be mutually consistent
  dynamicProperty.lazyLink( value => assert.ok( dynamicProperty.range.contains( value ), `value ${value} should be within ${dynamicProperty.range}` ) );
  dynamicProperty.rangeProperty.lazyLink( range => assert.ok( range.contains( dynamicProperty.value ), `range ${range} should contain ${dynamicProperty.value}` ) );

  // Would fail validation if either the value or the range were set alone
  dynamicProperty.setValueAndRange( 50, new Range( 40, 60 ) );

  assert.equal( dynamicProperty.value, 50 );
  assert.equal( innerProperty.value, 50 );
  assert.ok( dynamicProperty.range.equals( new Range( 40, 60 ) ) );

  dynamicProperty.dispose();
} );

QUnit.test( 'deriveRange: switching the outer value updates value and range atomically', assert => {
  const sceneAProperty = new NumberProperty( 5, { range: new Range( 0, 10 ) } );
  const sceneBProperty = new NumberProperty( 100, { range: new Range( 50, 150 ) } );
  const sceneProperty = new Property( sceneAProperty );

  const dynamicProperty = new RangedDynamicProperty<NumberProperty>( sceneProperty, {
    bidirectional: true,
    deriveRange: scene => scene.rangeProperty
  } );

  assert.equal( dynamicProperty.value, 5 );
  assert.ok( dynamicProperty.range.equals( new Range( 0, 10 ) ) );

  dynamicProperty.lazyLink( value => assert.ok( dynamicProperty.range.contains( value ), `value ${value} should be within ${dynamicProperty.range}` ) );
  dynamicProperty.rangeProperty.lazyLink( range => assert.ok( range.contains( dynamicProperty.value ), `range ${range} should contain ${dynamicProperty.value}` ) );

  // sceneBProperty's value is outside sceneAProperty's range (and vice versa), so a non-atomic update would fail validation
  sceneProperty.value = sceneBProperty;
  assert.equal( dynamicProperty.value, 100 );
  assert.ok( dynamicProperty.range.equals( new Range( 50, 150 ) ) );

  sceneProperty.value = sceneAProperty;
  assert.equal( dynamicProperty.value, 5 );
  assert.ok( dynamicProperty.range.equals( new Range( 0, 10 ) ) );

  // An atomic inner change propagates atomically
  sceneAProperty.setValueAndRange( 500, new Range( 400, 600 ) );
  assert.equal( dynamicProperty.value, 500 );
  assert.ok( dynamicProperty.range.equals( new Range( 400, 600 ) ) );

  dynamicProperty.dispose();
} );

QUnit.test( 'deriveRange with mapped value and range, setValueAndRange in both directions', assert => {
  const metersProperty = new NumberProperty( 1, { range: new Range( 0, 2 ) } );
  const centimetersProperty = new RangedDynamicProperty<NumberProperty>( new Property( metersProperty ), {
    bidirectional: true,
    map: ( meters: number ) => meters * 100,
    inverseMap: ( centimeters: number ) => centimeters / 100,
    deriveRange: property => property.rangeProperty
  } );

  assert.equal( centimetersProperty.value, 100 );
  assert.ok( centimetersProperty.range.equals( new Range( 0, 200 ) ) );

  centimetersProperty.lazyLink( value => assert.ok( centimetersProperty.range.contains( value ), `value ${value} should be within ${centimetersProperty.range}` ) );
  centimetersProperty.rangeProperty.lazyLink( range => assert.ok( range.contains( centimetersProperty.value ), `range ${range} should contain ${centimetersProperty.value}` ) );

  // Outward: pushes down into the inner Properties atomically
  centimetersProperty.setValueAndRange( 500, new Range( 400, 600 ) );
  assert.equal( centimetersProperty.value, 500 );
  assert.ok( centimetersProperty.range.equals( new Range( 400, 600 ) ) );
  assert.equal( metersProperty.value, 5 );
  assert.ok( metersProperty.range.equals( new Range( 4, 6 ) ) );

  // Inward: an atomic inner change propagates atomically
  metersProperty.setValueAndRange( 8, new Range( 7, 9 ) );
  assert.equal( centimetersProperty.value, 800 );
  assert.ok( centimetersProperty.range.equals( new Range( 700, 900 ) ) );

  // An inner range-only change updates the mapped range
  metersProperty.rangeProperty.value = new Range( 6, 10 );
  assert.ok( centimetersProperty.range.equals( new Range( 600, 1000 ) ) );

  // An inner value-only change updates the mapped value, leaving the range untouched
  metersProperty.value = 7;
  assert.equal( centimetersProperty.value, 700 );
  assert.ok( centimetersProperty.range.equals( new Range( 600, 1000 ) ) );

  // An outer value-only change pushes down to the inner Property
  centimetersProperty.value = 900;
  assert.equal( metersProperty.value, 9 );

  centimetersProperty.dispose();
} );

QUnit.test( 'Externally provided range Property', assert => {
  const externalRangeProperty = new Property( new Range( 0, 10 ) );
  const innerProperty = new NumberProperty( 5 );
  const dynamicProperty = new RangedDynamicProperty<NumberProperty>( new Property( innerProperty ), {
    bidirectional: true,
    range: externalRangeProperty
  } );

  // The external Property is used by reference, not wrapped or copied
  assert.ok( dynamicProperty.rangeProperty === externalRangeProperty );
  assert.ok( dynamicProperty.range.equals( new Range( 0, 10 ) ) );

  // A range-only change through the external Property (keeping the current value valid)
  externalRangeProperty.value = new Range( 3, 8 );
  assert.ok( dynamicProperty.range.equals( new Range( 3, 8 ) ) );

  // A value-only change within the current range
  innerProperty.value = 4;
  assert.equal( dynamicProperty.value, 4 );

  // setValueAndRange writes through to the external Property
  dynamicProperty.setValueAndRange( 20, new Range( 15, 25 ) );
  assert.equal( dynamicProperty.value, 20 );
  assert.ok( externalRangeProperty.value.equals( new Range( 15, 25 ) ) );

  // A range-only change that invalidates the current value should fail validation
  window.assert && assert.throws( () => {
    externalRangeProperty.value = new Range( 0, 1 );
  }, 'range change leaving the value stranded should fail validation' );

  // The external Property is not disposed with this Property
  dynamicProperty.dispose();
  assert.ok( !externalRangeProperty.isDisposed );
} );

QUnit.test( 'Range mapping normalizes min/max for negating maps', assert => {
  const innerProperty = new NumberProperty( 0, { range: new Range( -6, 2 ) } );
  const dynamicProperty = new RangedDynamicProperty<NumberProperty>( new Property( innerProperty ), {
    map: ( y: number ) => -y / 2,
    inverseMap: ( y: number ) => -y * 2,
    deriveRange: property => property.rangeProperty
  } );

  // map( -6 ) = 3 and map( 2 ) = -1, so the normalized outer range is [ -1, 3 ]
  assert.ok( dynamicProperty.range.equals( new Range( -1, 3 ) ) );

  innerProperty.rangeProperty.value = new Range( -2, 0 );
  assert.ok( dynamicProperty.range.equals( new Range( 0, 1 ) ) );

  dynamicProperty.dispose();
} );
