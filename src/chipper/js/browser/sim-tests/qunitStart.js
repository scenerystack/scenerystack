// Copyright 2020-2026, University of Colorado Boulder

import { qunitStartImplementation } from './qunitStartWithoutPhetio.js';

/**
 * Starts QUnit in every way the tests are run (debugging, or the headless browser harness).
 *
 * A harness that needs to finish asynchronous work before the tests begin sets window.phet.chipper.prepareUnitTests
 * to a function that returns a Promise, before this is called. Nothing in SceneryStack sets it.
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */
const qunitStart = () => {
  qunitStartImplementation( () => {
    const prepareUnitTests = window.phet?.chipper?.prepareUnitTests;

    Promise.resolve( prepareUnitTests ? prepareUnitTests() : undefined ).then( () => QUnit.start() ).catch( err => {
      throw new Error( `Unit tests could not be prepared: ${err}` );
    } );
  } );
};
export default qunitStart;
