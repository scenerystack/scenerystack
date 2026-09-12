// Copyright 2026, University of Colorado Boulder

/**
 * An exact, finite probability distribution over the problems a game level can pose, built from a small closed
 * algebra: a certain value, a weighted choice, a draw without replacement from a pool, an independent product (as a
 * record or a tuple), a concatenation of array-valued parts, an independent repetition, and a choice whose
 * distribution depends on an earlier choice through a finite table of cases, either on the whole of it or on each
 * element of an array-valued one (a numerator for each drawn denominator).
 *
 * WHY A VALUE RATHER THAN A SAMPLER. A single draw says nothing about the distribution it came from, so a design
 * that states "level 2 draws six of these seven fractions" cannot be verified by watching a sim play. When the
 * distribution is a value, the sim exposes it through PhET-iO, the design states the same value, and the two are
 * compared exactly; drawing one problem is then a single call on that value. The design viewer renders the same
 * value as sample problems and exact marginals.
 *
 * OUTCOMES ARE PLAIN DATA. An outcome is a JSON value: null, a boolean, a finite number, a string, an array of
 * outcomes, or a plain object of outcomes. Two outcomes are the same outcome when they serialize the same (object
 * keys are compared in sorted order), which is what lets equal values from different constructions merge.
 *
 * CANONICAL FORM. Every instance holds a canonical state: weighted entries are merged by value, sorted, and reduced
 * to the smallest integer weights; pools and record keys are sorted; and a construction whose result is certain
 * (a weighted choice with one value, a repetition of a certain value, a product of certain factors, an unordered
 * draw of a whole pool) collapses to that value. Two distributions are equal when their canonical states are equal, so distributions built in
 * different but structurally equivalent ways compare equal. Distributions that are the same in denotation but
 * differ in structure (a draw written as a table, say) compare unequal by design: the check is on the stated
 * generation rule, and an exact enumeration is available for the cases where the denotation is what matters.
 *
 * ORDER. A draw and a repetition are unordered by default and their outcome arrays are sorted, since the order a
 * game lays problems out in is usually the view's business; pass `ordered: true` where position carries meaning.
 *
 * NODE-SAFE ON PURPOSE. A sim's design module imports this to state its levels, and designs are evaluated under
 * plain Node by the design tooling, so this module reaches for nothing from the browser: no lodash, no global
 * assert, no scenery. Serialization for PhET-iO lives in ProblemDistributionIO.ts.
 *
 *   const level2 = ProblemDistribution.record( {
 *     pairs: ProblemDistribution.draw( [ '1/2', '1/3', '2/3', '2/4', '3/4', '2/6', '3/6' ], 6 ),
 *     scaleFactors: ProblemDistribution.repeat( ProblemDistribution.uniform( [ 1, 2 ] ), 6 )
 *   } );
 *   const puzzle = level2.sample( dotRandom );          // { pairs: [ … 6 … ], scaleFactors: [ … 6 … ] }
 *   level2.enumerate( 10000 );                          // exact table of every puzzle and its probability, or null
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import affirm from '../../perennial-alias/js/browser-and-node/affirm.js';

/** A problem, or part of one: plain JSON data. */
export type Outcome = null | boolean | number | string | Outcome[] | { [ key: string ]: Outcome };

/** The outcome type of a distribution. */
export type OutcomeOf<D> = D extends ProblemDistribution<infer T> ? T : never;

/** An exact probability, as a reduced fraction of non-negative integers. */
export type Probability = { numerator: bigint; denominator: bigint };

/** One row of an exact enumeration: a distinct outcome and its probability. */
export type WeightedOutcome<T> = { value: T; probability: Probability };

/** Whatever supplies uniform random numbers in [0, 1): dot's Random, or a seeded stand-in for tests and previews. */
export type ProblemRandomSource = { nextDouble(): number };

/** A weighted entry, as stated by a designer: a value and a positive integer weight. */
export type WeightedEntry<T> = { value: T; weight: number };

/**
 * The serialized, canonical form of a distribution: a tree of the algebra's constructions. This is what PhET-iO
 * state carries and what two distributions are compared by.
 */
export type ProblemDistributionState =
  { kind: 'certain'; value: Outcome } |
  { kind: 'weighted'; entries: { value: Outcome; weight: number }[] } |
  { kind: 'draw'; pool: Outcome[]; count: number; ordered: boolean } |
  { kind: 'record'; factors: Record<string, ProblemDistributionState> } |
  { kind: 'tuple'; factors: ProblemDistributionState[] } |
  { kind: 'concat'; parts: ProblemDistributionState[]; ordered: boolean } |
  { kind: 'repeat'; of: ProblemDistributionState; count: number; ordered: boolean } |
  { kind: 'dependent'; name: string; over: ProblemDistributionState; dependentName: string; cases: { given: Outcome; then: ProblemDistributionState }[] } |
  { kind: 'dependentEach'; name: string; over: ProblemDistributionState; dependentName: string; cases: { given: Outcome; then: ProblemDistributionState }[] };

type Rational = Probability;

//----------------------------------------------------------------------------------------------------------------------
// Outcomes and keys
//----------------------------------------------------------------------------------------------------------------------

const isPlainObject = ( value: unknown ): value is Record<string, unknown> => {
  if ( value === null || typeof value !== 'object' || Array.isArray( value ) ) {
    return false;
  }
  const prototype = Object.getPrototypeOf( value );
  return prototype === Object.prototype || prototype === null;
};

/**
 * Whether a value is plain JSON data of the kind an outcome may be.
 *
 * @param value - anything
 * @returns true for null, booleans, finite numbers, strings, and arrays or plain objects of the same
 */
export const isOutcome = ( value: unknown ): value is Outcome => {
  if ( value === null || typeof value === 'boolean' || typeof value === 'string' ) {
    return true;
  }
  if ( typeof value === 'number' ) {
    return Number.isFinite( value );
  }
  if ( Array.isArray( value ) ) {
    return value.every( isOutcome );
  }
  return isPlainObject( value ) && Object.values( value ).every( isOutcome );
};

/**
 * The identity of an outcome: its JSON with object keys in sorted order, so two outcomes are the same outcome exactly
 * when their keys are equal. Also the sort order of outcomes wherever order is not meaningful.
 *
 * @param value - an outcome
 * @returns its canonical key
 */
export const outcomeKey = ( value: unknown ): string => {
  if ( Array.isArray( value ) ) {
    return `[${value.map( outcomeKey ).join( ',' )}]`;
  }
  if ( isPlainObject( value ) ) {
    return `{${Object.keys( value ).sort().map( key => `${JSON.stringify( key )}:${outcomeKey( value[ key ] )}` ).join( ',' )}}`;
  }
  return JSON.stringify( value );
};

const compareKeys = ( a: unknown, b: unknown ): number => {
  const keyA = outcomeKey( a );
  const keyB = outcomeKey( b );
  return keyA < keyB ? -1 : keyA > keyB ? 1 : 0;
};

const sortedByKey = <T>( values: readonly T[] ): T[] => [ ...values ].sort( compareKeys );

const deepFreeze = <T>( value: T ): T => {
  if ( value !== null && typeof value === 'object' && !Object.isFrozen( value ) ) {
    Object.freeze( value );
    Object.values( value as object ).forEach( deepFreeze );
  }
  return value;
};

const deepCopy = <T>( value: T ): T => JSON.parse( JSON.stringify( value ) ) as T;

//----------------------------------------------------------------------------------------------------------------------
// Exact arithmetic
//----------------------------------------------------------------------------------------------------------------------

const gcd = ( a: bigint, b: bigint ): bigint => {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while ( y !== 0n ) {
    [ x, y ] = [ y, x % y ];
  }
  return x;
};

const rational = ( numerator: bigint, denominator: bigint ): Rational => {
  affirm( denominator > 0n, 'a probability needs a positive denominator' );
  const divisor = gcd( numerator, denominator ) || 1n;
  return { numerator: numerator / divisor, denominator: denominator / divisor };
};

const addRational = ( a: Rational, b: Rational ): Rational =>
  rational( a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator );

const multiplyRational = ( a: Rational, b: Rational ): Rational =>
  rational( a.numerator * b.numerator, a.denominator * b.denominator );

const ONE: Rational = { numerator: 1n, denominator: 1n };

/**
 * A probability as an ordinary number, for display and for sampling checks.
 *
 * @param probability - an exact probability
 * @returns the same probability as a floating-point number
 */
export const probabilityToNumber = ( probability: Probability ): number => Number( probability.numerator ) / Number( probability.denominator );

const factorialRatio = ( n: bigint, k: bigint ): bigint => {

  // n × (n-1) × … × (n-k+1): the number of ordered k-draws from n distinct positions.
  let result = 1n;
  for ( let i = 0n; i < k; i++ ) {
    result *= n - i;
  }
  return result;
};

const binomial = ( n: bigint, k: bigint ): bigint => {
  if ( k < 0n || k > n ) {
    return 0n;
  }
  let result = 1n;
  for ( let i = 1n; i <= k; i++ ) {
    result = result * ( n - k + i ) / i;
  }
  return result;
};

//----------------------------------------------------------------------------------------------------------------------
// Canonical form
//----------------------------------------------------------------------------------------------------------------------

const isCertain = ( state: ProblemDistributionState ): state is { kind: 'certain'; value: Outcome } => state.kind === 'certain';

/**
 * Merges weighted entries by outcome identity, drops nothing (weights are positive), sorts by key and reduces the
 * weights to the smallest integers with the same ratios.
 */
const canonicalWeighted = ( entries: readonly { value: Outcome; weight: number }[] ): ProblemDistributionState => {
  const merged = new Map<string, { value: Outcome; weight: number }>();
  for ( const entry of entries ) {
    affirm( Number.isInteger( entry.weight ) && entry.weight > 0, `a weight must be a positive integer, not ${entry.weight}` );
    const key = outcomeKey( entry.value );
    const existing = merged.get( key );
    if ( existing ) {
      existing.weight += entry.weight;
    }
    else {
      merged.set( key, { value: entry.value, weight: entry.weight } );
    }
  }
  const list = [ ...merged.values() ].sort( ( a, b ) => compareKeys( a.value, b.value ) );
  affirm( list.length > 0, 'a weighted choice needs at least one entry' );
  if ( list.length === 1 ) {
    return { kind: 'certain', value: list[ 0 ].value };
  }
  let divisor = 0n;
  for ( const entry of list ) {
    divisor = gcd( divisor, BigInt( entry.weight ) );
  }
  return { kind: 'weighted', entries: list.map( entry => ( { value: entry.value, weight: Number( BigInt( entry.weight ) / divisor ) } ) ) };
};

/**
 * The canonical form of a state, applying the folds documented in the module header. Idempotent.
 *
 * @param state - any well-formed state
 * @returns its canonical equivalent
 */
const canonicalize = ( state: ProblemDistributionState ): ProblemDistributionState => {
  switch( state.kind ) {
    case 'certain':
      affirm( isOutcome( state.value ), 'a certain value must be plain data' );
      return { kind: 'certain', value: state.value };

    case 'weighted':
      state.entries.forEach( entry => affirm( isOutcome( entry.value ), 'a weighted value must be plain data' ) );
      return canonicalWeighted( state.entries );

    case 'draw': {
      affirm( Number.isInteger( state.count ) && state.count >= 0 && state.count <= state.pool.length,
        `a draw of ${state.count} needs a pool of at least that many entries, but the pool has ${state.pool.length}` );
      state.pool.forEach( value => affirm( isOutcome( value ), 'a pool entry must be plain data' ) );
      if ( state.count === 0 ) {
        return { kind: 'certain', value: [] };
      }
      if ( state.count === state.pool.length && !state.ordered ) {
        return { kind: 'certain', value: sortedByKey( state.pool ) };
      }
      return { kind: 'draw', pool: sortedByKey( state.pool ), count: state.count, ordered: state.ordered };
    }

    case 'record': {
      const keys = Object.keys( state.factors ).sort();
      const factors: Record<string, ProblemDistributionState> = {};
      keys.forEach( key => { factors[ key ] = canonicalize( state.factors[ key ] ); } );
      if ( keys.every( key => isCertain( factors[ key ] ) ) ) {
        const value: Record<string, Outcome> = {};
        keys.forEach( key => { value[ key ] = ( factors[ key ] as { value: Outcome } ).value; } );
        return { kind: 'certain', value: value };
      }
      return { kind: 'record', factors: factors };
    }

    case 'tuple': {
      const factors = state.factors.map( canonicalize );
      if ( factors.every( isCertain ) ) {
        return { kind: 'certain', value: factors.map( factor => ( factor as { value: Outcome } ).value ) };
      }
      return { kind: 'tuple', factors: factors };
    }

    case 'concat': {
      const parts = state.parts.map( canonicalize );
      if ( parts.every( isCertain ) ) {
        const values = parts.flatMap( part => {
          const value = ( part as { value: Outcome } ).value;
          affirm( Array.isArray( value ), 'a concatenated part must be array-valued' );
          return value;
        } );
        return { kind: 'certain', value: state.ordered ? values : sortedByKey( values ) };
      }
      return { kind: 'concat', parts: parts, ordered: state.ordered };
    }

    case 'repeat': {
      affirm( Number.isInteger( state.count ) && state.count >= 0, `a repetition count must be a non-negative integer, not ${state.count}` );
      const of = canonicalize( state.of );
      if ( state.count === 0 ) {
        return { kind: 'certain', value: [] };
      }
      if ( isCertain( of ) ) {
        return { kind: 'certain', value: Array.from( { length: state.count }, () => of.value ) };
      }
      return { kind: 'repeat', of: of, count: state.count, ordered: state.ordered };
    }

    case 'dependent': {
      affirm( state.name !== state.dependentName, 'a dependent choice needs two different names' );
      const over = canonicalize( state.over );
      const cases = state.cases.map( entry => ( { given: entry.given, then: canonicalize( entry.then ) } ) );
      const byKey = new Map( cases.map( entry => [ outcomeKey( entry.given ), entry ] ) );
      affirm( byKey.size === cases.length, 'a dependent choice states each case once' );
      if ( isCertain( over ) ) {
        const only = byKey.get( outcomeKey( over.value ) );
        affirm( only, 'a dependent choice over a certain value needs a case for that value' );
        return canonicalize( { kind: 'record', factors: { [ state.name ]: over, [ state.dependentName ]: only.then } } );
      }
      const support = enumerateState( over, null )!.map( row => outcomeKey( row.value ) );
      support.forEach( key => affirm( byKey.has( key ), `a dependent choice needs a case for every possible value, missing ${key}` ) );
      const supportSet = new Set( support );
      const kept = cases.filter( entry => supportSet.has( outcomeKey( entry.given ) ) );
      kept.sort( ( a, b ) => compareKeys( a.given, b.given ) );
      return { kind: 'dependent', name: state.name, over: over, dependentName: state.dependentName, cases: kept };
    }

    case 'dependentEach': {
      affirm( state.name !== state.dependentName, 'a dependent choice needs two different names' );
      const over = canonicalize( state.over );
      const cases = state.cases.map( entry => ( { given: entry.given, then: canonicalize( entry.then ) } ) );
      const byKey = new Map( cases.map( entry => [ outcomeKey( entry.given ), entry ] ) );
      affirm( byKey.size === cases.length, 'a per-element dependent choice states each element once' );
      const elements = elementsOf( over );
      elements.forEach( key => affirm( byKey.has( key ), `a per-element dependent choice needs a case for every element that can be drawn, missing ${key}` ) );
      if ( isCertain( over ) ) {
        const thens = ( over.value as Outcome[] ).map( element => byKey.get( outcomeKey( element ) )!.then );
        return canonicalize( { kind: 'record', factors: { [ state.name ]: over, [ state.dependentName ]: { kind: 'tuple', factors: thens } } } );
      }
      const kept = cases.filter( entry => elements.has( outcomeKey( entry.given ) ) );
      kept.sort( ( a, b ) => compareKeys( a.given, b.given ) );
      return { kind: 'dependentEach', name: state.name, over: over, dependentName: state.dependentName, cases: kept };
    }

    default:
      throw new Error( `Unrecognized distribution kind: ${( state as { kind: string } ).kind}` );
  }
};

/**
 * The keys of every element that an array-valued distribution can produce, by enumerating it.
 *
 * @param state - canonical, array-valued state
 * @returns the element keys
 */
const elementsOf = ( state: ProblemDistributionState ): Set<string> => {
  const table = enumerateState( state, null )!;
  const keys = new Set<string>();
  for ( const row of table ) {
    affirm( Array.isArray( row.value ), 'a per-element dependent choice needs an array-valued first choice' );
    row.value.forEach( element => keys.add( outcomeKey( element ) ) );
  }
  return keys;
};

const caseFor = ( cases: readonly { given: Outcome; then: ProblemDistributionState }[], given: Outcome ): ProblemDistributionState => {
  const key = outcomeKey( given );
  const entry = cases.find( candidate => outcomeKey( candidate.given ) === key );
  affirm( entry, `no case for ${key}` );
  return entry.then;
};

//----------------------------------------------------------------------------------------------------------------------
// Support size, enumeration and sampling over states
//----------------------------------------------------------------------------------------------------------------------

/**
 * An upper bound on the number of distinct outcomes, cheap to compute: exact for a construction whose outcomes are
 * all distinct, and above the truth when a pool repeats a value or two constructions coincide.
 */
const supportBound = ( state: ProblemDistributionState ): bigint => {
  switch( state.kind ) {
    case 'certain':
      return 1n;
    case 'weighted':
      return BigInt( state.entries.length );
    case 'draw':
      return state.ordered ? factorialRatio( BigInt( state.pool.length ), BigInt( state.count ) ) : binomial( BigInt( state.pool.length ), BigInt( state.count ) );
    case 'record':
      return Object.values( state.factors ).reduce( ( product, factor ) => product * supportBound( factor ), 1n );
    case 'tuple':
      return state.factors.reduce( ( product, factor ) => product * supportBound( factor ), 1n );
    case 'concat':
      return state.parts.reduce( ( product, part ) => product * supportBound( part ), 1n );
    case 'repeat': {
      const size = supportBound( state.of );
      return state.ordered ? size ** BigInt( state.count ) : binomial( size + BigInt( state.count ) - 1n, BigInt( state.count ) );
    }
    case 'dependent':
      return state.cases.reduce( ( sum, entry ) => sum + supportBound( entry.then ), 0n );
    case 'dependentEach':
      return enumerateState( state.over, null )!.reduce( ( sum, row ) =>
        sum + ( row.value as Outcome[] ).reduce( ( product, element ) => product * supportBound( caseFor( state.cases, element ) ), 1n ), 0n );
    default:
      throw new Error( `Unrecognized distribution kind: ${( state as { kind: string } ).kind}` );
  }
};

type Table = WeightedOutcome<Outcome>[];

/** Merges rows with the same outcome, summing probabilities, and sorts them by key. */
const mergeTable = ( rows: Table ): Table => {
  const merged = new Map<string, WeightedOutcome<Outcome>>();
  for ( const row of rows ) {
    const key = outcomeKey( row.value );
    const existing = merged.get( key );
    if ( existing ) {
      existing.probability = addRational( existing.probability, row.probability );
    }
    else {
      merged.set( key, { value: row.value, probability: row.probability } );
    }
  }
  return [ ...merged.values() ].sort( ( a, b ) => compareKeys( a.value, b.value ) );
};

/** Every way to pick `count` indices from `size` positions, ordered or not. */
const indexSelections = ( size: number, count: number, ordered: boolean ): number[][] => {
  const results: number[][] = [];
  const visit = ( chosen: number[], used: boolean[] ): void => {
    if ( chosen.length === count ) {
      results.push( [ ...chosen ] );
      return;
    }
    const start = ordered || chosen.length === 0 ? 0 : chosen[ chosen.length - 1 ] + 1;
    for ( let index = start; index < size; index++ ) {
      if ( !used[ index ] ) {
        used[ index ] = true;
        chosen.push( index );
        visit( chosen, used );
        chosen.pop();
        used[ index ] = false;
      }
    }
  };
  visit( [], Array.from( { length: size }, () => false ) );
  return results;
};

/** The cartesian product of tables: one row per combination, probabilities multiplied. */
const productTable = ( tables: Table[] ): { values: Outcome[]; probability: Rational }[] => {
  let rows: { values: Outcome[]; probability: Rational }[] = [ { values: [], probability: ONE } ];
  for ( const table of tables ) {
    const next: { values: Outcome[]; probability: Rational }[] = [];
    for ( const row of rows ) {
      for ( const entry of table ) {
        next.push( { values: [ ...row.values, entry.value ], probability: multiplyRational( row.probability, entry.probability ) } );
      }
    }
    rows = next;
  }
  return rows;
};

/**
 * The exact table of every distinct outcome and its probability, or null when the support bound exceeds the limit.
 *
 * @param state - canonical state
 * @param limit - the most outcomes worth enumerating, or null for no limit
 */
const enumerateState = ( state: ProblemDistributionState, limit: bigint | null ): Table | null => {
  if ( limit !== null && supportBound( state ) > limit ) {
    return null;
  }
  switch( state.kind ) {
    case 'certain':
      return [ { value: state.value, probability: ONE } ];

    case 'weighted': {
      const total = state.entries.reduce( ( sum, entry ) => sum + BigInt( entry.weight ), 0n );
      return state.entries.map( entry => ( { value: entry.value, probability: rational( BigInt( entry.weight ), total ) } ) );
    }

    case 'draw': {
      const selections = indexSelections( state.pool.length, state.count, state.ordered );
      const each = rational( 1n, BigInt( selections.length ) );
      return mergeTable( selections.map( indices => {
        const values = indices.map( index => state.pool[ index ] );
        return { value: state.ordered ? values : sortedByKey( values ), probability: each };
      } ) );
    }

    case 'record': {
      const keys = Object.keys( state.factors );
      const tables = keys.map( key => enumerateState( state.factors[ key ], null )! );
      return mergeTable( productTable( tables ).map( row => {
        const value: Record<string, Outcome> = {};
        keys.forEach( ( key, index ) => { value[ key ] = row.values[ index ]; } );
        return { value: value, probability: row.probability };
      } ) );
    }

    case 'tuple':
      return mergeTable( productTable( state.factors.map( factor => enumerateState( factor, null )! ) ).map( row => ( { value: row.values, probability: row.probability } ) ) );

    case 'concat':
      return mergeTable( productTable( state.parts.map( part => enumerateState( part, null )! ) ).map( row => {
        const values = row.values.flatMap( part => {
          affirm( Array.isArray( part ), 'a concatenated part must be array-valued' );
          return part;
        } );
        return { value: state.ordered ? values : sortedByKey( values ), probability: row.probability };
      } ) );

    case 'repeat': {
      const table = enumerateState( state.of, null )!;
      return mergeTable( productTable( Array.from( { length: state.count }, () => table ) ).map( row => ( {
        value: state.ordered ? row.values : sortedByKey( row.values ), probability: row.probability
      } ) ) );
    }

    case 'dependent': {
      const rows: Table = [];
      for ( const overRow of enumerateState( state.over, null )! ) {
        for ( const thenRow of enumerateState( caseFor( state.cases, overRow.value ), null )! ) {
          rows.push( {
            value: { [ state.name ]: overRow.value, [ state.dependentName ]: thenRow.value },
            probability: multiplyRational( overRow.probability, thenRow.probability )
          } );
        }
      }
      return mergeTable( rows );
    }

    case 'dependentEach': {
      const rows: Table = [];
      for ( const overRow of enumerateState( state.over, null )! ) {
        const tables = ( overRow.value as Outcome[] ).map( element => enumerateState( caseFor( state.cases, element ), null )! );
        for ( const thenRow of productTable( tables ) ) {
          rows.push( {
            value: { [ state.name ]: overRow.value, [ state.dependentName ]: thenRow.values },
            probability: multiplyRational( overRow.probability, thenRow.probability )
          } );
        }
      }
      return mergeTable( rows );
    }

    default:
      throw new Error( `Unrecognized distribution kind: ${( state as { kind: string } ).kind}` );
  }
};

/** One draw from a canonical state. */
const sampleState = ( state: ProblemDistributionState, random: ProblemRandomSource ): Outcome => {
  const nextIndex = ( size: number ): number => Math.min( size - 1, Math.floor( random.nextDouble() * size ) );
  switch( state.kind ) {
    case 'certain':
      return deepCopy( state.value );

    case 'weighted': {
      const total = state.entries.reduce( ( sum, entry ) => sum + entry.weight, 0 );
      let cutoff = random.nextDouble() * total;
      for ( const entry of state.entries ) {
        cutoff -= entry.weight;
        if ( cutoff < 0 ) {
          return deepCopy( entry.value );
        }
      }
      return deepCopy( state.entries[ state.entries.length - 1 ].value );
    }

    case 'draw': {
      const pool = [ ...state.pool ];
      const drawn: Outcome[] = [];
      for ( let i = 0; i < state.count; i++ ) {
        const index = i + nextIndex( pool.length - i );
        [ pool[ i ], pool[ index ] ] = [ pool[ index ], pool[ i ] ];
        drawn.push( deepCopy( pool[ i ] ) );
      }
      return state.ordered ? drawn : sortedByKey( drawn );
    }

    case 'record': {
      const value: Record<string, Outcome> = {};
      Object.keys( state.factors ).forEach( key => { value[ key ] = sampleState( state.factors[ key ], random ); } );
      return value;
    }

    case 'tuple':
      return state.factors.map( factor => sampleState( factor, random ) );

    case 'concat': {
      const values = state.parts.flatMap( part => sampleState( part, random ) as Outcome[] );
      return state.ordered ? values : sortedByKey( values );
    }

    case 'repeat': {
      const values = Array.from( { length: state.count }, () => sampleState( state.of, random ) );
      return state.ordered ? values : sortedByKey( values );
    }

    case 'dependent': {
      const given = sampleState( state.over, random );
      return { [ state.name ]: given, [ state.dependentName ]: sampleState( caseFor( state.cases, given ), random ) };
    }

    case 'dependentEach': {
      const given = sampleState( state.over, random ) as Outcome[];
      return { [ state.name ]: given, [ state.dependentName ]: given.map( element => sampleState( caseFor( state.cases, element ), random ) ) };
    }

    default:
      throw new Error( `Unrecognized distribution kind: ${( state as { kind: string } ).kind}` );
  }
};

/**
 * Whether a value has the shape of a serialized distribution, checked recursively. Well-formedness beyond shape
 * (a draw count within its pool, positive weights) is checked when the state is deserialized.
 */
const isStateShape = ( value: unknown ): value is ProblemDistributionState => {
  if ( !isPlainObject( value ) || typeof value.kind !== 'string' ) {
    return false;
  }
  switch( value.kind ) {
    case 'certain':
      return isOutcome( value.value );
    case 'weighted':
      return Array.isArray( value.entries ) && value.entries.every( entry => isPlainObject( entry ) && isOutcome( entry.value ) && typeof entry.weight === 'number' );
    case 'draw':
      return Array.isArray( value.pool ) && value.pool.every( isOutcome ) && typeof value.count === 'number' && typeof value.ordered === 'boolean';
    case 'record':
      return isPlainObject( value.factors ) && Object.values( value.factors ).every( isStateShape );
    case 'tuple':
      return Array.isArray( value.factors ) && value.factors.every( isStateShape );
    case 'concat':
      return Array.isArray( value.parts ) && value.parts.every( isStateShape ) && typeof value.ordered === 'boolean';
    case 'repeat':
      return isStateShape( value.of ) && typeof value.count === 'number' && typeof value.ordered === 'boolean';
    case 'dependent':
    case 'dependentEach':
      return typeof value.name === 'string' && typeof value.dependentName === 'string' && isStateShape( value.over ) &&
             Array.isArray( value.cases ) && value.cases.every( entry => isPlainObject( entry ) && isOutcome( entry.given ) && isStateShape( entry.then ) );
    default:
      return false;
  }
};

//----------------------------------------------------------------------------------------------------------------------
// The class
//----------------------------------------------------------------------------------------------------------------------

export default class ProblemDistribution<T> {

  // The canonical, deeply frozen state. Everything else is computed from it.
  private readonly state: ProblemDistributionState;

  private constructor( state: ProblemDistributionState ) {
    this.state = deepFreeze( canonicalize( state ) );
  }

  /**
   * A distribution that always produces one value.
   *
   * @param value - the outcome
   */
  public static certain<T extends Outcome>( value: T ): ProblemDistribution<T> {
    return new ProblemDistribution<T>( { kind: 'certain', value: value } );
  }

  /**
   * An equally likely choice among values. A value listed twice is twice as likely, since entries merge by identity.
   *
   * @param values - the possible outcomes
   */
  public static uniform<T extends Outcome>( values: readonly T[] ): ProblemDistribution<T> {
    return new ProblemDistribution<T>( { kind: 'weighted', entries: values.map( value => ( { value: value, weight: 1 } ) ) } );
  }

  /**
   * A choice among values with stated positive integer weights.
   *
   * @param entries - values and their relative weights
   */
  public static weighted<T extends Outcome>( entries: readonly WeightedEntry<T>[] ): ProblemDistribution<T> {
    return new ProblemDistribution<T>( { kind: 'weighted', entries: entries.map( entry => ( { value: entry.value, weight: entry.weight } ) ) } );
  }

  /**
   * A uniform draw of `count` entries from a pool without replacement. The pool is a multiset: an entry listed twice
   * is two entries with the same value, both of which can be drawn. Unordered by default, in which case the outcome
   * array is sorted and the draw is a subset; ordered draws distinguish position.
   *
   * @param pool - the entries
   * @param count - how many to draw
   * @param options - whether the order of the drawn entries is meaningful
   */
  public static draw<T extends Outcome>( pool: readonly T[], count: number, options?: { ordered?: boolean } ): ProblemDistribution<T[]> {
    return new ProblemDistribution<T[]>( { kind: 'draw', pool: [ ...pool ], count: count, ordered: options?.ordered ?? false } );
  }

  /**
   * Independent choices, one per named factor, producing an object with those names.
   *
   * @param factors - a distribution per name
   */
  public static record<R extends Record<string, ProblemDistribution<unknown>>>( factors: R ): ProblemDistribution<{ [ K in keyof R ]: OutcomeOf<R[ K ]> }> {
    const states: Record<string, ProblemDistributionState> = {};
    Object.keys( factors ).forEach( key => { states[ key ] = factors[ key ].state; } );
    return new ProblemDistribution( { kind: 'record', factors: states } );
  }

  /**
   * Independent choices in fixed positions, producing an array with one element per factor.
   *
   * @param factors - a distribution per position
   */
  public static tuple<T>( factors: readonly ProblemDistribution<T>[] ): ProblemDistribution<T[]> {
    return new ProblemDistribution<T[]>( { kind: 'tuple', factors: factors.map( factor => factor.state ) } );
  }

  /**
   * The concatenation of independent array-valued parts: one draw from each part, joined into one array. Unordered
   * by default, in which case the joined array is sorted, so the result is the multiset union of the parts.
   *
   * @param parts - array-valued distributions
   * @param options - whether the order (parts in sequence, each in its own order) is meaningful
   */
  public static concat<T>( parts: readonly ProblemDistribution<T[]>[], options?: { ordered?: boolean } ): ProblemDistribution<T[]> {
    return new ProblemDistribution<T[]>( { kind: 'concat', parts: parts.map( part => part.state ), ordered: options?.ordered ?? false } );
  }

  /**
   * `count` independent draws from one distribution. Unordered by default, in which case the outcome array is sorted
   * and the result is a multiset of draws.
   *
   * @param of - the distribution drawn from
   * @param count - how many draws
   * @param options - whether position is meaningful
   */
  public static repeat<T>( of: ProblemDistribution<T>, count: number, options?: { ordered?: boolean } ): ProblemDistribution<T[]> {
    return new ProblemDistribution<T[]>( { kind: 'repeat', of: of.state, count: count, ordered: options?.ordered ?? false } );
  }

  /**
   * A choice whose distribution depends on an earlier choice. The dependence is stated as a function, but the result
   * is data: the function is applied once to every possible value of the first choice, and the resulting table of
   * cases is what the distribution holds, compares by and serializes. The first choice must therefore be enumerable.
   * The outcome is an object with both names.
   *
   * @param name - the outcome key of the first choice
   * @param over - the first choice
   * @param dependentName - the outcome key of the second choice
   * @param then - the second choice, given the first
   */
  public static dependent<N extends string, T, M extends string, U>( name: N, over: ProblemDistribution<T>, dependentName: M,
                                                                     then: ( given: T ) => ProblemDistribution<U> ): ProblemDistribution<Record<N, T> & Record<M, U>> {
    const support = enumerateState( over.state, null );
    affirm( support, 'a dependent choice needs an enumerable first choice' );
    const cases = support.map( row => ( { given: row.value, then: then( row.value as T ).state } ) );
    return new ProblemDistribution( { kind: 'dependent', name: name, over: over.state, dependentName: dependentName, cases: cases } );
  }

  /**
   * A choice made once for each element of an earlier array-valued choice, whose distribution depends on that
   * element: a numerator for each drawn denominator, a spelling for each drawn family. The dependence is stated as a
   * function of one element and held as a table with one case per element that can be drawn, which is far smaller
   * than a case per drawn array. The outcome is an object with both names, the second an array aligned with the first.
   *
   * @param name - the outcome key of the array-valued first choice
   * @param over - the first choice, whose every element must be enumerable
   * @param dependentName - the outcome key of the aligned second choices
   * @param then - the choice for one element
   */
  public static dependentEach<N extends string, T, M extends string, U>( name: N, over: ProblemDistribution<T[]>, dependentName: M,
                                                                         then: ( element: T ) => ProblemDistribution<U> ): ProblemDistribution<Record<N, T[]> & Record<M, U[]>> {
    const cases = [ ...elementsOf( over.state ) ].map( key => {
      const element = JSON.parse( key ) as T;
      return { given: element as Outcome, then: then( element ).state };
    } );
    return new ProblemDistribution( { kind: 'dependentEach', name: name, over: over.state, dependentName: dependentName, cases: cases } );
  }

  /**
   * The identity of an outcome: its JSON with object keys in sorted order. Offered as a static so that code importing
   * only this module's default export can reach it; under Node, a module of a repo without `"type": "module"` offers
   * an ES-module importer no named exports.
   *
   * @param value - an outcome
   * @returns its canonical key
   */
  public static outcomeKey( value: unknown ): string {
    return outcomeKey( value );
  }

  /**
   * A probability as an ordinary number, for display and for sampling checks. Offered as a static for the same
   * reason as the outcome identity above.
   *
   * @param probability - an exact probability
   * @returns the same probability as a floating-point number
   */
  public static probabilityToNumber( probability: Probability ): number {
    return probabilityToNumber( probability );
  }

  /**
   * Whether a value is a well-formed serialized distribution.
   *
   * @param value - anything, typically deserialized JSON
   */
  public static isState( value: unknown ): value is ProblemDistributionState {
    if ( !isStateShape( value ) ) {
      return false;
    }
    try {
      canonicalize( value );
      return true;
    }
    catch( e ) {
      return false;
    }
  }

  /**
   * Reconstructs a distribution from its serialized form.
   *
   * @param state - a serialized distribution
   */
  public static fromStateObject<T = Outcome>( state: ProblemDistributionState ): ProblemDistribution<T> {
    affirm( isStateShape( state ), 'not a serialized problem distribution' );
    return new ProblemDistribution<T>( deepCopy( state ) );
  }

  /**
   * The serialized, canonical form: a fresh copy, safe to hold or mutate.
   */
  public toStateObject(): ProblemDistributionState {
    return deepCopy( this.state );
  }

  /**
   * Whether two distributions state the same generation rule: equal canonical forms.
   *
   * @param other - another distribution
   */
  public equals( other: ProblemDistribution<unknown> ): boolean {
    return outcomeKey( this.state ) === outcomeKey( other.state );
  }

  /**
   * One problem, drawn at random. Sampling and enumeration agree: every value this can return appears in the exact
   * table with a positive probability, and in the long run with that frequency.
   *
   * @param random - the source of randomness, e.g. dotRandom
   * @returns a fresh outcome, safe to mutate
   */
  public sample( random: ProblemRandomSource ): T {
    return sampleState( this.state, random ) as T;
  }

  /**
   * An upper bound on how many distinct problems this can pose; exact when no two constructions coincide.
   */
  public supportBound(): bigint {
    return supportBound( this.state );
  }

  /**
   * Every distinct problem with its exact probability, sorted by outcome, or null when there are more than `limit`
   * to enumerate. Probabilities sum to one.
   *
   * @param limit - the most outcomes worth listing (default 10000)
   */
  public enumerate( limit = 10000 ): WeightedOutcome<T>[] | null {
    const table = enumerateState( this.state, BigInt( limit ) );
    return table ? table.map( row => ( { value: deepCopy( row.value ) as T, probability: row.probability } ) ) : null;
  }

  /**
   * The canonical state as compact JSON, for messages and debugging.
   */
  public toString(): string {
    return JSON.stringify( this.state );
  }
}
