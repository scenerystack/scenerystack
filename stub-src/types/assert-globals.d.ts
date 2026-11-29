// Copyright 2026, University of Colorado Boulder

/**
 * The assertion globals that the library reads and scenerystack/assert.ts defines. PhET declares them in
 * perennial-alias/js/browser-and-node/phet-types.d.ts, which the package does not include.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

/* eslint-disable no-var, @typescript-eslint/no-explicit-any */

declare var assert: undefined | ( ( x: any, ...messages: any[] ) => void );
declare var assertSlow: undefined | ( ( x: any, ...messages: any[] ) => void );
declare var assertions: {
  enableAssert: () => void;
  disableAssert: () => void;
  enableAssertSlow: () => void;
  disableAssertSlow: () => void;
  assertionHooks: Array<() => void>;
};
