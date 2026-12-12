// Copyright 2013-2026, University of Colorado Boulder

/**
 * SphereBucket is a model of a bucket that can be used to store spherical objects.  It manages the addition and removal
 * of the spheres, stacks them as they are added, and manages the stack as spheres are removed.
 *
 * This expects the spheres to have certain properties, please inspect the code to understand the 'contract' between the
 * bucket and the spheres.
 *
 * @author John Blanco
 */

import NumberProperty from '../../../axon/js/NumberProperty.js';
import TProperty from '../../../axon/js/TProperty.js';
import { roundSymmetric } from '../../../dot/js/util/roundSymmetric.js';
import Vector2 from '../../../dot/js/Vector2.js';
import affirm from '../../../perennial-alias/js/browser-and-node/affirm.js';
import cleanArray from '../../../phet-core/js/cleanArray.js';
import optionize from '../../../phet-core/js/optionize.js';
import IntentionalAny from '../../../phet-core/js/types/IntentionalAny.js';
import isSettingPhetioStateProperty from '../../../tandem/js/isSettingPhetioStateProperty.js';
import Tandem from '../../../tandem/js/Tandem.js';
import ArrayIO from '../../../tandem/js/types/ArrayIO.js';
import IOType from '../../../tandem/js/types/IOType.js';
import ReferenceIO from '../../../tandem/js/types/ReferenceIO.js';
import Bucket, { BucketOptions } from './Bucket.js';
import { ParticleContainer } from './ParticleContainer.js';
import { each, without } from 'lodash-es';

export type Spherical = {
  isDraggingProperty: TProperty<boolean>;
  positionProperty: TProperty<Vector2>;
  destinationProperty: TProperty<Vector2>;
  containerProperty: TProperty<ParticleContainer<Spherical> | null>;
};

const ReferenceObjectArrayIO = ArrayIO( ReferenceIO( IOType.ObjectIO ) );

type SelfOptions = {
  sphereRadius?: number;
  usableWidthProportion?: number;
  verticalParticleOffset?: number | null;
};
export type SphereBucketOptions = SelfOptions & BucketOptions;

class SphereBucket<Particle extends Spherical> extends Bucket implements ParticleContainer<Particle> {

  // The radius of the spheres that will be placed in this bucket.  This is used for determining how to stack them.
  private readonly sphereRadius: number;

  // The proportion of the bucket width that the spheres can occupy.  This is used for determining how to stack the
  // spheres, and can be used to adjust the appearance of the stack.
  private readonly usableWidthProportion: number;

  // empirically determined, for positioning particles inside the bucket
  private readonly verticalParticleOffset: number;

  // particles managed by this bucket
  private particles: Particle[] = [];

  // A count of the particles currently in the bucket.  This is useful for tracking when the bucket is empty and such.
  public readonly particleCountProperty: TProperty<number>;

  public constructor( providedOptions?: SphereBucketOptions ) {

    const options = optionize<SphereBucketOptions, SelfOptions, BucketOptions>()( {
      sphereRadius: 10,  // expected radius of the spheres that will be placed in this bucket
      usableWidthProportion: 1.0,  // proportion of the bucket width that the spheres can occupy
      tandem: Tandem.OPTIONAL,
      phetioType: SphereBucket.SphereBucketIO,
      verticalParticleOffset: null
    }, providedOptions );

    super( options );

    this.sphereRadius = options.sphereRadius;
    this.usableWidthProportion = options.usableWidthProportion;

    this.verticalParticleOffset = options.verticalParticleOffset === null ?
                                   -this.sphereRadius * 0.4 :
                                   options.verticalParticleOffset;

    this.particles = [];
    this.particleCountProperty = new NumberProperty( 0, {
      phetioReadOnly: true,
      tandem: options.tandem.createTandem( 'particleCountProperty' )
    } );
  }

  /**
   * add a particle to the first open position in the stacking order
   */
  public addParticleFirstOpen( particle: Particle, animate: boolean ): void {
    particle.destinationProperty.set( this.getFirstOpenPosition() );
    this.addParticle( particle, animate );
  }

  /**
   * add a particle to the nearest open position in the particle stack
   */
  public addParticleNearestOpen( particle: Particle, animate: boolean ): void {
    particle.destinationProperty.set( this.getNearestOpenPosition( particle.destinationProperty.get() ) );
    this.addParticle( particle, animate );
  }

  /**
   * Add a particle to the bucket and set up listeners for when the particle is removed.
   *
   * IMPORTANT: In this class, addParticle is generally not used directly, but rather one of the other methods for
   * adding particles are used.
   */
  public addParticle( particle: Particle, animate: boolean ): void {
    if ( !animate ) {
      particle.positionProperty.set( particle.destinationProperty.get() );
    }
    this.particles.push( particle );

    // The particle should not be in another container when it is added to this one.  The exception is when setting
    // phet-io state, in which case it may already be in this container.
    affirm(
      particle.containerProperty.value === null || isSettingPhetioStateProperty.value,
      'this particle is already in a container'
    );

    // Update the particle's container property so that it is associated with this bucket.
    particle.containerProperty.value = this;

    // Update the particle count.
    this.particleCountProperty.value = this.particles.length;
  }

  /**
   * Remove a particle from the bucket.  If specified, skip the layout of the particles in the bucket.
   */
  public removeParticle( particle: Particle, skipLayout = false ): void {
    affirm( this.containsParticle( particle ), 'attempt made to remove particle that is not in bucket' );

    // remove the particle from the array
    this.particles = without( this.particles, particle );

    // Clear the container property so that the particle is no longer associated with this bucket.
    particle.containerProperty.set( null );

    // redo the layout of the particles if enabled
    if ( !skipLayout ) {
      this.relayoutBucketParticles();
    }

    // Update the particle count.
    this.particleCountProperty.value = this.particles.length;
  }

  public includes( particle: Particle ): boolean {

    // Check if the particle is in the bucket.
    return this.particles.includes( particle );
  }

  public containsParticle( particle: Particle ): boolean {
    return this.particles.includes( particle );
  }

  /**
   * Extract the particle that is closest to the provided position from the bucket.  If the bucket is empty, null is
   * returned.
   */
  public extractClosestParticle( position: Vector2 ): Particle | null {
    let closestParticle: Particle | null = null;
    this.particles.forEach( particle => {
      if ( closestParticle === null ||
           closestParticle.positionProperty.get().distance( position ) > particle.positionProperty.get().distance( position ) ) {
        closestParticle = particle;
      }
    } );

    if ( closestParticle ) {
      this.removeParticle( closestParticle );
    }
    return closestParticle;
  }

  /**
   * Get the list of particles currently contained within this bucket.  This is a copy of the internal array, so that
   * mutation of the returned array does not affect the bucket's internal state.
   */
  public getParticleList(): Particle[] { return [ ...this.particles ]; }

  /**
   * Reset the bucket, removing all particles and clearing the bucket.
   */
  public reset(): void {
    this.particles.forEach( particle => {

      // Remove the particle from the bucket.
      this.removeParticle( particle, true );
    } );
    cleanArray( this.particles );
  }

  /**
   * check if the provided position is open, i.e. unoccupied by a particle
   */
  private isPositionOpen( position: Vector2 ): boolean {
    let positionOpen = true;
    for ( let i = 0; i < this.particles.length; i++ ) {
      const particle = this.particles[ i ];
      if ( particle.destinationProperty.get().equals( position ) ) {
        positionOpen = false;
        break;
      }
    }
    return positionOpen;
  }

  /**
   * Find the first open position in the stacking order, which is a triangular stack starting from the lower left.
   */
  private getFirstOpenPosition(): Vector2 {
    let openPosition = Vector2.ZERO;
    const usableWidth = this.size.width * this.usableWidthProportion - 2 * this.sphereRadius;
    let offsetFromBucketEdge = ( this.size.width - usableWidth ) / 2 + this.sphereRadius;
    let numParticlesInLayer = Math.floor( usableWidth / ( this.sphereRadius * 2 ) );
    let row = 0;
    let positionInLayer = 0;
    let found = false;
    while ( !found ) {
      const testPosition = new Vector2(
        this.position.x - this.size.width / 2 + offsetFromBucketEdge + positionInLayer * 2 * this.sphereRadius,
        this.getYPositionForLayer( row )
      );
      if ( this.isPositionOpen( testPosition ) ) {

        // We found a position that is open.
        openPosition = testPosition;
        found = true;
      }
      else {
        positionInLayer++;
        if ( positionInLayer >= numParticlesInLayer ) {

          // Move to the next layer.
          row++;
          positionInLayer = 0;
          numParticlesInLayer--;
          offsetFromBucketEdge += this.sphereRadius;
          if ( numParticlesInLayer === 0 ) {

            // This algorithm doesn't handle the situation where more particles are added than can be stacked into a
            // pyramid of the needed size, but so far it hasn't needed to.  If this requirement changes, the algorithm
            // will need to change too.
            numParticlesInLayer = 1;
            offsetFromBucketEdge -= this.sphereRadius;
          }
        }
      }
    }
    return openPosition;
  }

  /**
   * get the layer in the stacking order for the provided y (vertical) position
   */
  private getLayerForYPosition( yPosition: number ): number {
    return Math.abs( roundSymmetric( ( yPosition - ( this.position.y + this.verticalParticleOffset ) ) / ( this.sphereRadius * 2 * 0.866 ) ) );
  }

  /**
   * Get the nearest open position in the stacking order that would be supported if the particle were to be placed
   * there.  This is used for particle stacking.
   */
  private getNearestOpenPosition( position: Vector2 ): Vector2 {

    // Determine the highest occupied layer.  The bottom layer is 0.
    let highestOccupiedLayer = 0;
    each( this.particles, particle => {
      const layer = this.getLayerForYPosition( particle.destinationProperty.get().y );
      if ( layer > highestOccupiedLayer ) {
        highestOccupiedLayer = layer;
      }
    } );

    // Make a list of all open positions in the occupied layers.
    const openPositions = [];
    const usableWidth = this.size.width * this.usableWidthProportion - 2 * this.sphereRadius;
    let offsetFromBucketEdge = ( this.size.width - usableWidth ) / 2 + this.sphereRadius;
    let numParticlesInLayer = Math.floor( usableWidth / ( this.sphereRadius * 2 ) );

    // Loop, searching for open positions in the particle stack.
    for ( let layer = 0; layer <= highestOccupiedLayer + 1; layer++ ) {

      // Add all open positions in the current layer.
      for ( let positionInLayer = 0; positionInLayer < numParticlesInLayer; positionInLayer++ ) {
        const testPosition = new Vector2(
          this.position.x - this.size.width / 2 + offsetFromBucketEdge + positionInLayer * 2 * this.sphereRadius,
          this.getYPositionForLayer( layer )
        );
        if ( this.isPositionOpen( testPosition ) ) {

          // We found a position that is unoccupied.
          if ( layer === 0 || this.countSupportingParticles( testPosition ) === 2 ) {

            // This is a valid open position.
            openPositions.push( testPosition );
          }
        }
      }

      // Adjust variables for the next layer.
      numParticlesInLayer--;
      offsetFromBucketEdge += this.sphereRadius;
      if ( numParticlesInLayer === 0 ) {

        // If the stacking pyramid is full, meaning that there are no positions that are open within it, this algorithm
        // classifies the positions directly above the top of the pyramid as being open.  This would result in a stack
        // of particles with a pyramid base.  So far, this hasn't been a problem, but this limitation may limit
        // reusability of this algorithm.
        numParticlesInLayer = 1;
        offsetFromBucketEdge -= this.sphereRadius;
      }
    }

    // Find the closest open position to the provided current position. Only the X-component is used for this
    // determination, because if the Y-component is used the particles often appear to fall sideways when released above
    // the bucket, which just looks weird.
    let closestOpenPosition = openPositions[ 0 ] || Vector2.ZERO;

    each( openPositions, openPosition => {
      if ( openPosition.distance( position ) < closestOpenPosition.distance( position ) ) {

        // This openPosition is closer.
        closestOpenPosition = openPosition;
      }
    } );
    return closestOpenPosition;
  }

  /**
   * given a layer in the stack, calculate the corresponding Y position for a particle in that layer
   */
  private getYPositionForLayer( layer: number ): number {
    return this.position.y + this.verticalParticleOffset + layer * this.sphereRadius * 2 * 0.866;
  }

  /**
   * Determine whether a particle is 'dangling', i.e. hanging above an open space in the stack of particles.  Dangling
   * particles should be made to fall to a stable position.
   */
  private isDangling( particle: Particle ): boolean {
    const onBottomRow = particle.destinationProperty.get().y === this.position.y + this.verticalParticleOffset;
    return !onBottomRow && this.countSupportingParticles( particle.destinationProperty.get() ) < 2;
  }

  /**
   * count the number of particles that are positioned to support a particle in the provided position
   * @returns - a number from 0 to 2, inclusive
   */
  private countSupportingParticles( position: Vector2 ): number {
    let count = 0;
    for ( let i = 0; i < this.particles.length; i++ ) {
      const p = this.particles[ i ];
      if ( p.destinationProperty.get().y < position.y && // Must be in a lower layer
           p.destinationProperty.get().distance( position ) < this.sphereRadius * 3 ) {

        // Must be a supporting particle.
        count++;
      }
    }
    return count;
  }

  /**
   * Relayout the particles, generally done after a particle is removed and some other need to fall.
   */
  private relayoutBucketParticles(): void {
    let particleMoved;
    do {
      for ( let i = 0; i < this.particles.length; i++ ) {
        particleMoved = false;
        const particle = this.particles[ i ];
        if ( this.isDangling( particle ) ) {
          particle.destinationProperty.set( this.getNearestOpenPosition( particle.destinationProperty.get() ) );
          particleMoved = true;
          break;
        }
      }
    } while ( particleMoved );
  }

  public static SphereBucketIO = new IOType<IntentionalAny, IntentionalAny>( 'SphereBucketIO', {
    valueType: SphereBucket,
    documentation: 'A model of a bucket into which spherical objects can be placed.',
    stateSchema: {
      particles: ReferenceObjectArrayIO
    },
    toStateObject: sphereBucket => {
      return { particles: ReferenceObjectArrayIO.toStateObject( sphereBucket.particles ) };
    },
    applyState: ( sphereBucket, stateObject ) => {

      // remove all the particles from the observable arrays
      sphereBucket.reset();

      // Get the list of all particles that were in the state object.
      const particles = ReferenceObjectArrayIO.fromStateObject( stateObject.particles );

      // Add back the particles.
      for ( const particle of particles ) {
        sphereBucket.addParticle( particle );
      }
    }
  } );
}

export default SphereBucket;
