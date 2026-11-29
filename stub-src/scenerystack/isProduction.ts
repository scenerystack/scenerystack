// Copyright 2026, University of Colorado Boulder

/**
 * Whether this is the production variant of SceneryStack, which has assertions and logging stripped.
 *
 * The source is the development variant. The package build (js/build.ts) overwrites this file in its build directory
 * when it compiles the production variant.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

export const isProduction = false;
