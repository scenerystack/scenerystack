// Copyright 2026, University of Colorado Boulder

/**
 * ProblemDistribution tests: canonical equality, exact enumeration, sampling within the enumerated support, and
 * PhET-iO round trips.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import Random from '../../dot/js/Random.js';
import ProblemDistribution, { outcomeKey, probabilityToNumber, type WeightedOutcome } from './ProblemDistribution.js';
import ProblemDistributionIO from './ProblemDistributionIO.js';

QUnit.module( 'ProblemDistribution' );

const total = ( table: WeightedOutcome<unknown>[] ): number => table.reduce( ( sum, row ) => sum + probabilityToNumber( row.probability ), 0 );

// Probabilities are exact rationals; their floating-point images sum to one only within rounding.
const sumsToOne = ( assert: Assert, table: WeightedOutcome<unknown>[], message: string ): void => assert.ok( Math.abs( total( table ) - 1 ) < 1e-12, `${message}: sums to ${total( table )}` );

QUnit.test( 'canonical form merges, sorts and reduces weights, and folds certain constructions', assert => {
  const a = ProblemDistribution.weighted( [ { value: 'x', weight: 2 }, { value: 'y', weight: 4 }, { value: 'x', weight: 2 } ] );
  const b = ProblemDistribution.weighted( [ { value: 'y', weight: 1 }, { value: 'x', weight: 1 } ] );
  assert.ok( a.equals( b ), 'weights 4:4 reduce to 1:1 regardless of order' );
  assert.deepEqual( a.toStateObject(), { kind: 'weighted', entries: [ { value: 'x', weight: 1 }, { value: 'y', weight: 1 } ] } );

  assert.ok( ProblemDistribution.uniform( [ 7 ] ).equals( ProblemDistribution.certain( 7 ) ), 'a one-value choice is certain' );
  assert.ok( ProblemDistribution.repeat( ProblemDistribution.certain( 1 ), 3 ).equals( ProblemDistribution.certain( [ 1, 1, 1 ] ) ), 'repeating a certain value is certain' );
  assert.ok( ProblemDistribution.record( { a: ProblemDistribution.certain( 1 ), b: ProblemDistribution.certain( 'q' ) } ).equals( ProblemDistribution.certain( { b: 'q', a: 1 } ) ),
    'a record of certain factors is certain, whatever the key order' );
  assert.ok( ProblemDistribution.draw( [ 'b', 'a' ], 2 ).equals( ProblemDistribution.draw( [ 'a', 'b' ], 2 ) ), 'pool order is not part of the distribution' );
  assert.notOk( ProblemDistribution.draw( [ 'a', 'b' ], 1 ).equals( ProblemDistribution.uniform( [ [ 'a' ], [ 'b' ] ] ) ),
    'the same denotation written as a different construction is a different statement' );
} );

QUnit.test( 'uniform lists a repeated value with twice the weight, and a draw pool keeps it as two entries', assert => {
  assert.deepEqual( ProblemDistribution.uniform( [ 'a', 'b', 'a' ] ).toStateObject(), { kind: 'weighted', entries: [ { value: 'a', weight: 2 }, { value: 'b', weight: 1 } ] } );
  const draw = ProblemDistribution.draw( [ '13/7', '13/7', '6/3' ], 2 );
  const table = draw.enumerate()!;
  assert.deepEqual( table.map( row => row.value ), [ [ '13/7', '13/7' ], [ '13/7', '6/3' ] ] );
  assert.equal( probabilityToNumber( table[ 0 ].probability ), 1 / 3, 'one of the three entry pairs is the double' );
  assert.equal( probabilityToNumber( table[ 1 ].probability ), 2 / 3 );
} );

QUnit.test( 'exact enumeration of draws, products, concatenation, repetition and dependence sums to one', assert => {
  const unordered = ProblemDistribution.draw( [ 1, 2, 3, 4 ], 2 ).enumerate()!;
  assert.equal( unordered.length, 6, '4 choose 2' );
  sumsToOne( assert, unordered, 'unordered draw' );

  const ordered = ProblemDistribution.draw( [ 1, 2, 3, 4 ], 2, { ordered: true } ).enumerate()!;
  assert.equal( ordered.length, 12, '4 pick 2' );
  sumsToOne( assert, ordered, 'ordered draw' );

  const record = ProblemDistribution.record( { coin: ProblemDistribution.uniform( [ 'H', 'T' ] ), die: ProblemDistribution.uniform( [ 1, 2, 3 ] ) } ).enumerate()!;
  assert.equal( record.length, 6 );
  assert.ok( record.every( row => Math.abs( probabilityToNumber( row.probability ) - 1 / 6 ) < 1e-12 ) );

  const concat = ProblemDistribution.concat( [ ProblemDistribution.draw( [ 'w' ], 1 ), ProblemDistribution.draw( [ 'a', 'b', 'c' ], 2 ) ] ).enumerate()!;
  assert.deepEqual( concat.map( row => row.value ), [ [ 'a', 'b', 'w' ], [ 'a', 'c', 'w' ], [ 'b', 'c', 'w' ] ], 'unordered concatenation sorts the union' );

  const repeat = ProblemDistribution.repeat( ProblemDistribution.uniform( [ 0, 1 ] ), 2 ).enumerate()!;
  assert.deepEqual( repeat.map( row => [ row.value, probabilityToNumber( row.probability ) ] ), [ [ [ 0, 0 ], 0.25 ], [ [ 0, 1 ], 0.5 ], [ [ 1, 1 ], 0.25 ] ], 'unordered repetition merges permutations' );

  const dependent = ProblemDistribution.dependent( 'denominator', ProblemDistribution.uniform( [ 2, 3 ] ), 'numerator',
    denominator => ProblemDistribution.uniform( Array.from( { length: denominator }, ( _, i ) => i + 1 ) ) ).enumerate()!;
  assert.equal( dependent.length, 5, 'two numerators for halves plus three for thirds' );
  sumsToOne( assert, dependent, 'dependent choice' );
  const twoThirds = dependent.find( row => outcomeKey( row.value ) === outcomeKey( { denominator: 3, numerator: 2 } ) )!;
  assert.equal( probabilityToNumber( twoThirds.probability ), 1 / 6 );
  assert.equal( dependent.filter( row => ( row.value as { denominator: number } ).denominator === 2 ).length, 2 );
} );

QUnit.test( 'a per-element dependent choice holds one case per element and enumerates like the whole-array form', assert => {
  const numeratorFor = ( denominator: number ) => ProblemDistribution.uniform( Array.from( { length: denominator }, ( _, i ) => i + 1 ) );
  const each = ProblemDistribution.dependentEach( 'denominators', ProblemDistribution.draw( [ 2, 3, 4 ], 2 ), 'numerators', numeratorFor );
  const whole = ProblemDistribution.dependent( 'denominators', ProblemDistribution.draw( [ 2, 3, 4 ], 2 ), 'numerators',
    denominators => ProblemDistribution.tuple( denominators.map( numeratorFor ) ) );
  const state = each.toStateObject() as { kind: string; cases: unknown[] };
  assert.equal( state.kind, 'dependentEach' );
  assert.equal( state.cases.length, 3, 'one case per denominator, not per pair of denominators' );
  const tableEach = each.enumerate()!;
  const tableWhole = whole.enumerate()!;
  assert.deepEqual( tableEach.map( row => [ outcomeKey( row.value ), probabilityToNumber( row.probability ) ] ),
    tableWhole.map( row => [ outcomeKey( row.value ), probabilityToNumber( row.probability ) ] ), 'the same problems with the same probabilities' );
  assert.equal( tableEach.length, 2 * 3 + 2 * 4 + 3 * 4 );
  assert.equal( each.supportBound(), 26n );
  const sample = each.sample( new Random( { seed: 7 } ) );
  assert.equal( sample.denominators.length, 2 );
  assert.ok( sample.numerators.every( ( n, i ) => n >= 1 && n <= sample.denominators[ i ] ) );
} );

QUnit.test( 'enumeration declines beyond the limit while the support bound still reports the size', assert => {
  const large = ProblemDistribution.draw( Array.from( { length: 21 }, ( _, i ) => i ), 6, { ordered: true } );
  assert.equal( large.enumerate( 10000 ), null );
  assert.equal( large.supportBound(), 21n * 20n * 19n * 18n * 17n * 16n );
  assert.equal( ProblemDistribution.draw( [ 1, 2, 3, 4, 5 ], 2 ).supportBound(), 10n );
} );

QUnit.test( 'samples stay inside the enumerated support with roughly the enumerated frequencies', assert => {
  const random = new Random( { seed: 12345 } );
  const distribution = ProblemDistribution.record( {
    pairs: ProblemDistribution.draw( [ '1/2', '1/3', '2/3', '2/4' ], 2 ),
    factor: ProblemDistribution.weighted( [ { value: 1, weight: 3 }, { value: 2, weight: 1 } ] )
  } );
  const table = distribution.enumerate()!;
  const counts = new Map<string, number>( table.map( row => [ outcomeKey( row.value ), 0 ] ) );
  const draws = 6000;
  for ( let i = 0; i < draws; i++ ) {
    const key = outcomeKey( distribution.sample( random ) );
    assert.ok( counts.has( key ), `${key} is a listed outcome` );
    counts.set( key, counts.get( key )! + 1 );
  }
  for ( const row of table ) {
    const expected = probabilityToNumber( row.probability );
    const observed = counts.get( outcomeKey( row.value ) )! / draws;
    assert.ok( Math.abs( observed - expected ) < 0.03, `${outcomeKey( row.value )}: observed ${observed} vs exact ${expected}` );
  }
} );

QUnit.test( 'a sampled outcome is a fresh copy and does not alias the distribution', assert => {
  const distribution = ProblemDistribution.certain( { targets: [ '1/2' ] } );
  const first = distribution.sample( new Random( { seed: 1 } ) );
  first.targets.push( '9/9' );
  assert.deepEqual( distribution.sample( new Random( { seed: 1 } ) ), { targets: [ '1/2' ] } );
} );

QUnit.test( 'state round-trips through the PhET-iO type and rejects malformed state', assert => {
  const distribution = ProblemDistribution.dependent( 'denominators', ProblemDistribution.draw( [ 2, 3, 4 ], 2 ), 'numerators',
    denominators => ProblemDistribution.tuple( denominators.map( d => ProblemDistribution.uniform( Array.from( { length: d }, ( _, i ) => i + 1 ) ) ) ) );
  const state = ProblemDistributionIO.toStateObject( distribution );
  assert.ok( ProblemDistribution.isState( state ) );
  assert.ok( ProblemDistributionIO.fromStateObject( state ).equals( distribution ) );
  assert.deepEqual( JSON.parse( JSON.stringify( state ) ), state, 'state is plain JSON' );

  assert.notOk( ProblemDistribution.isState( { kind: 'draw', pool: [ 1 ], count: 5, ordered: false } ), 'a draw larger than its pool' );
  assert.notOk( ProblemDistribution.isState( { kind: 'weighted', entries: [ { value: 1, weight: 0 } ] } ), 'a zero weight' );
  assert.notOk( ProblemDistribution.isState( { kind: 'mystery' } ) );
  assert.notOk( ProblemDistribution.isState( 'nope' ) );
} );

QUnit.test( 'construction rejects what cannot be a distribution', assert => {
  window.assert && assert.throws( () => ProblemDistribution.draw( [ 1, 2 ], 3 ), 'drawing more than the pool holds' );
  window.assert && assert.throws( () => ProblemDistribution.weighted( [ { value: 1, weight: 1.5 } ] ), 'a fractional weight' );
  window.assert && assert.throws( () => ProblemDistribution.uniform( [] ), 'an empty choice' );
  assert.ok( true, 'reached the end' );
} );
