// Copyright 2014-2026, University of Colorado Boulder

/**
 * A sphere in 3 dimensions (NOT a 3-sphere).
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import dot from './dot.js';
import Ray3 from './Ray3.js';
import Vector3 from './Vector3.js';

export type Sphere3Intersection = {

  // distance to the intersection point
  distance: number;

  // the intersection point
  hitPoint: Vector3;

  // the normal vector on the sphere at the point of intersection (points outwards from the sphere by convention)
  normal: Vector3;

  // whether the ray intersects the sphere from the outside (true) or from the inside (false)
  fromOutside: boolean;
};

class Sphere3 {

  // The location of the center of the sphere
  public center: Vector3;

  // The radius of the sphere
  public radius: number;

  /**
   * @param center - The center of the sphere
   * @param radius - The radius of the sphere
   */
  public constructor( center: Vector3, radius: number ) {
    this.center = center;
    this.radius = radius;

    assert && assert( radius >= 0, 'the radius of a sphere should be positive' );
  }

  /**
   * Determines if a ray (a half-line) intersects this sphere.
   * A successful intersection returns the closest intersection, see Sphere3Intersection.
   *
   * Returns null if the ray misses the sphere
   *
   * @param ray - The ray to intersect with the sphere
   * @param epsilon - A small varying-point value to be used to handle intersections tangent to the sphere
   */
  public intersect( ray: Ray3, epsilon: number ): Sphere3Intersection | null {
    const raydir = ray.direction;
    const pos = ray.position;
    const centerToRay = pos.minus( this.center );

    // basically, we can use the quadratic equation to solve for both possible hit points (both +- roots are the hit points)
    const tmp = raydir.dot( centerToRay );
    const centerToRayDistSq = centerToRay.magnitudeSquared;
    const det = 4 * tmp * tmp - 4 * ( centerToRayDistSq - this.radius * this.radius );
    if ( det < epsilon ) {
      // ray misses sphere entirely
      return null;
    }

    const base = raydir.dot( this.center ) - raydir.dot( pos );
    const sqt = Math.sqrt( det ) / 2;

    // the "first" entry point distance into the sphere. if we are inside the sphere, it is behind us
    const ta = base - sqt;

    // the "second" entry point distance
    const tb = base + sqt;

    if ( tb < epsilon ) {
      // sphere is behind ray, so don't return an intersection
      return null;
    }

    const hitPositionB = ray.pointAtDistance( tb );
    const normalB = hitPositionB.minus( this.center ).normalized();

    if ( ta < epsilon ) {
      // we are inside the sphere
      // in => out
      return {
        distance: tb,
        hitPoint: hitPositionB,
        normal: normalB.negated(),
        fromOutside: false
      };
    }
    else {
      // two possible hits
      const hitPositionA = ray.pointAtDistance( ta );
      const normalA = hitPositionA.minus( this.center ).normalized();

      // close hit, we have out => in
      return {
        distance: ta,
        hitPoint: hitPositionA,
        normal: normalA,
        fromOutside: true
      };
    }
  }

  /**
   * Returns the intersections of a ray with a sphere. There will be 0 or 2 intersections, with
   * the "proper" intersection first, if applicable (closest in front of the ray).
   * Note that this method makes the implicit assumptions that the ray's origin does not lie inside the sphere.
   *
   * @param ray - The ray to intersect with the sphere
   * @param epsilon - A small varying-point value to be used to handle intersections tangent to the sphere
   * @returns An array of intersection results, empty if the ray misses the sphere.
   */
  public intersections( ray: Ray3, epsilon: number ): Sphere3Intersection[] {
    const raydir = ray.direction;
    const pos = ray.position;
    const centerToRay = pos.minus( this.center );

    // basically, we can use the quadratic equation to solve for both possible hit points (both +- roots are the hit points)
    const tmp = raydir.dot( centerToRay );
    const centerToRayDistSq = centerToRay.magnitudeSquared;
    const det = 4 * tmp * tmp - 4 * ( centerToRayDistSq - this.radius * this.radius );
    if ( det < epsilon ) {
      // ray misses sphere entirely
      return [];
    }

    const base = raydir.dot( this.center ) - raydir.dot( pos );
    const sqt = Math.sqrt( det ) / 2;

    // the "first" entry point distance into the sphere. if we are inside the sphere, it is behind us
    const ta = base - sqt;

    // the "second" entry point distance
    const tb = base + sqt;

    if ( tb < epsilon ) {
      // sphere is behind ray, so don't return an intersection
      return [];
    }

    const hitPositionB = ray.pointAtDistance( tb );
    const normalB = hitPositionB.minus( this.center ).normalized();

    const hitPositionA = ray.pointAtDistance( ta );
    const normalA = hitPositionA.minus( this.center ).normalized();

    const resultB = {
      distance: tb,
      hitPoint: hitPositionB,
      normal: normalB.negated(),
      fromOutside: false
    };
    const resultA = {
      distance: ta,
      hitPoint: hitPositionA,
      normal: normalA,
      fromOutside: true
    };
    if ( ta < epsilon ) {
      // we are inside the sphere
      // in => out

      return [ resultB, resultA ];
    }
    else {
      // two possible hits

      // close hit, we have out => in
      return [ resultA, resultB ];
    }
  }
}

dot.register( 'Sphere3', Sphere3 );

export default Sphere3;
