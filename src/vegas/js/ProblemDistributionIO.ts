// Copyright 2026, University of Colorado Boulder

/**
 * PhET-iO serialization of a ProblemDistribution: the value is exposed as its canonical state, so a PhET-iO client
 * (and a design's executable specification) reads exactly the generation rule a game level uses. A game model
 * exposes each level's distribution as a read-only Property of this type:
 *
 *   this.problemDistributionProperty = new Property( LEVEL_2_DISTRIBUTION, {
 *     tandem: tandem.createTandem( 'problemDistributionProperty' ),
 *     phetioValueType: ProblemDistributionIO,
 *     phetioReadOnly: true,
 *     valueComparisonStrategy: 'equalsFunction',
 *     phetioDocumentation: 'The exact distribution of puzzles this level poses.'
 *   } );
 *
 * Kept apart from ProblemDistribution.ts so that a sim's design module, which is evaluated under plain Node by the
 * design tooling, can import the algebra without importing tandem.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import IOType from '../../tandem/js/types/IOType.js';
import StateSchema from '../../tandem/js/types/StateSchema.js';
import ProblemDistribution, { type ProblemDistributionState } from './ProblemDistribution.js';

const ProblemDistributionIO = new IOType<ProblemDistribution<unknown>, ProblemDistributionState>( 'ProblemDistributionIO', {
  valueType: ProblemDistribution,
  documentation: 'An exact, finite probability distribution over the problems a game level poses, as the tree of ' +
                 'constructions (certain, weighted, draw, record, tuple, concat, repeat, dependent, dependentEach) that generates them.',
  stateSchema: StateSchema.asValue<ProblemDistribution<unknown>, ProblemDistributionState>( 'ProblemDistributionState', {
    isValidValue: ( value: unknown ) => ProblemDistribution.isState( value )
  } ),
  toStateObject: ( distribution: ProblemDistribution<unknown> ) => distribution.toStateObject(),
  fromStateObject: ( state: ProblemDistributionState ) => ProblemDistribution.fromStateObject( state )
} );

export default ProblemDistributionIO;
