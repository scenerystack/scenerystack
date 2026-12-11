// Copyright 2021-2026, University of Colorado Boulder

/**
 * ManualConstraint tests
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import Property from '../../../../axon/js/Property.js';
import Node from '../../nodes/Node.js';
import Rectangle from '../../nodes/Rectangle.js';
import ManualConstraint from './ManualConstraint.js';

QUnit.module( 'ManualConstraint' );

QUnit.test( 'Identity', assert => {
  const a = new Rectangle( 0, 0, 100, 50, { fill: 'red' } );
  const b = new Rectangle( 0, 0, 100, 50, { fill: 'blue' } );
  const aContainer = new Node( { children: [ a ] } );
  const bContainer = new Node( { children: [ b ] } );
  const root = new Node( { children: [ aContainer, bContainer ] } );

  ManualConstraint.create( root, [ a, b ], ( aProxy, bProxy ) => {
    bProxy.left = aProxy.right;
  } );

  root.validateBounds();
  assert.equal( b.x, 100, 'x' );

  a.x = 100;

  root.validateBounds();
  assert.equal( b.x, 200, 'x after 100' );
} );

QUnit.test( 'Translation', assert => {
  const a = new Rectangle( 0, 0, 100, 50, { fill: 'red' } );
  const b = new Rectangle( 0, 0, 100, 50, { fill: 'blue' } );
  const aContainer = new Node( { children: [ a ] } );
  const bContainer = new Node( { children: [ b ], x: 50 } );
  const root = new Node( { children: [ aContainer, bContainer ] } );

  ManualConstraint.create( root, [ a, b ], ( aProxy, bProxy ) => {
    bProxy.left = aProxy.right;
  } );

  root.validateBounds();
  assert.equal( b.x, 50, 'x' );

  a.x = 100;

  root.validateBounds();
  assert.equal( b.x, 150, 'x after 100' );
} );

QUnit.test( 'Scale', assert => {
  const a = new Rectangle( 0, 0, 100, 50, { fill: 'red' } );
  const b = new Rectangle( 0, 0, 100, 50, { fill: 'blue' } );
  const aContainer = new Node( { children: [ a ], scale: 2 } );
  const bContainer = new Node( { children: [ b ] } );
  const root = new Node( { children: [ aContainer, bContainer ] } );

  ManualConstraint.create( root, [ a, b ], ( aProxy, bProxy ) => {
    bProxy.left = aProxy.right;
  } );

  root.validateBounds();
  assert.equal( b.x, 200, 'x' );

  a.x = 100;

  root.validateBounds();
  assert.equal( b.x, 400, 'x after 100' );
} );

QUnit.test( 'Layout that never settles is detected', assert => {
  const a = new Rectangle( 0, 0, 100, 50, { fill: 'red' } );
  const root = new Node( { children: [ a ] } );

  // Every pass moves the node to a different position, so each layout requests another one.
  if ( window.assert ) {
    assert.throws( () => {
      ManualConstraint.create( root, [ a ], aProxy => {
        aProxy.left = aProxy.left === 0 ? 1 : 0;
      } );
    }, /Likely infinite loop detected/, 'layout that never settles should assert instead of hanging' );
  }
  else {
    assert.ok( true, 'detection requires assertions' );
  }
} );

QUnit.test( 'Property dependency', assert => {
  const a = new Rectangle( 0, 0, 100, 50, { fill: 'red' } );
  const b = new Rectangle( 0, 0, 100, 50, { fill: 'blue' } );
  const root = new Node( { children: [ a, b ] } );
  const spacingProperty = new Property( 10 );

  let layoutCount = 0;
  const constraint = ManualConstraint.create( root, [ a, spacingProperty, b ], ( aProxy, spacing, bProxy ) => {
    layoutCount++;
    bProxy.left = aProxy.right + spacing;
  } );

  assert.equal( b.x, 110, 'the callback gets the value of the Property' );

  spacingProperty.value = 25;
  assert.equal( b.x, 125, 'layout reruns when the Property changes' );

  a.x = 100;
  root.validateBounds();
  assert.equal( b.x, 225, 'layout still reruns when a Node changes' );

  constraint.dispose();
  const countAfterDispose = layoutCount;
  spacingProperty.value = 50;
  assert.equal( layoutCount, countAfterDispose, 'no layout after dispose' );
  assert.equal( b.x, 225, 'position unchanged after dispose' );
} );

QUnit.test( 'Property dependency only', assert => {
  const a = new Rectangle( 0, 0, 100, 50, { fill: 'red' } );
  const root = new Node( { children: [ a ] } );
  const leftProperty = new Property( 5 );

  // The Node is positioned from outside state only, like a ScreenView's visibleBoundsProperty
  ManualConstraint.create( root, [ a, leftProperty ], ( aProxy, left ) => {
    aProxy.left = left;
  } );

  assert.equal( a.left, 5, 'initial' );
  leftProperty.value = 40;
  assert.equal( a.left, 40, 'after change' );
} );

QUnit.test( 'Property dependency listed twice', assert => {
  const a = new Rectangle( 0, 0, 100, 50, { fill: 'red' } );
  const root = new Node( { children: [ a ] } );
  const offsetProperty = new Property( 5 );

  let layoutCount = 0;
  const constraint = ManualConstraint.create( root, [ a, offsetProperty, offsetProperty ], ( aProxy, x, y ) => {
    layoutCount++;
    aProxy.left = x;
    aProxy.top = y;
  } );

  assert.equal( a.left, 5, 'first argument for the Property' );
  assert.equal( a.top, 5, 'second argument for the Property' );

  // The layout moves the Node, which reruns the layout until it settles. Compare with a Property listed once, where
  // the same change costs the same number of passes.
  const single = new Rectangle( 0, 0, 100, 50, { fill: 'blue' } );
  const singleRoot = new Node( { children: [ single ] } );
  let singleLayoutCount = 0;
  ManualConstraint.create( singleRoot, [ single, offsetProperty ], ( singleProxy, offset ) => {
    singleLayoutCount++;
    singleProxy.left = offset;
    singleProxy.top = offset;
  } );

  layoutCount = 0;
  singleLayoutCount = 0;
  offsetProperty.value = 40;
  assert.equal( a.left, 40, 'left after change' );
  assert.equal( a.top, 40, 'top after change' );
  assert.equal( layoutCount, singleLayoutCount, 'a Property listed twice triggers layout as often as one listed once' );

  constraint.dispose();
  layoutCount = 0;
  offsetProperty.value = 60;
  assert.equal( layoutCount, 0, 'no layout after dispose' );
  assert.equal( a.left, 40, 'position unchanged after dispose' );
} );

QUnit.test( 'Node listed with one of its own Properties', assert => {
  const a = new Rectangle( 0, 0, 100, 50, { fill: 'red' } );
  const b = new Rectangle( 0, 0, 100, 50, { fill: 'blue' } );
  const root = new Node( { children: [ a, b ] } );

  // LayoutConstraint already listens to a.visibleProperty for a, so listing both must not add the same listener twice
  const constraint = ManualConstraint.create( root, [ a, b, a.visibleProperty ], ( aProxy, bProxy, aVisible ) => {
    bProxy.left = aVisible ? aProxy.right : aProxy.left;
  } );

  assert.equal( b.left, 100, 'initial' );
  a.visible = false;
  assert.equal( b.left, 0, 'layout reruns when the Node Property changes' );

  constraint.dispose();
  assert.ok( !a.visibleProperty.hasListener( constraint._updateLayoutListener ), 'Node listener removed on dispose' );
  assert.ok( !a.visibleProperty.hasListener( constraint.propertyListener ), 'Property listener removed on dispose' );
} );
