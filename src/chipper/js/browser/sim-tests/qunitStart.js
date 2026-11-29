// Copyright 2020-2026, University of Colorado Boulder

import isPhetioEnabled from '../../../../phet-core/js/isPhetioEnabled.js';
import { qunitStartImplementation } from './qunitStartWithoutPhetio.js';

/**
 * Start Qunit while all runtime modalities (phet-io/debugging/headless browser harness). Adding support
 * for phet-io when it is enabled
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */
const qunitStart = () => {
  qunitStartImplementation( () => {
    if ( isPhetioEnabled ) {

      // PhET-iO is outside of SceneryStack, and this is where its engine is loaded. A change to how sims are served or
      // built has to keep this working, see https://github.com/phetsims/totality/issues/823
      // eslint-disable-next-line phet/no-import-outside-scenerystack
      import( /* webpackMode: "eager" */ '../../../../../../simstack/phet-io/phet-io/js/phetioEngine.js' ).then( () => {

        // no API validation in unit tests
        phet.tandem.Tandem.apiValidationEnabled = false;
        phet.phetio.phetioEngine.flushPhetioObjectBuffer();
        QUnit.start();
      } );
    }
    else {
      QUnit.start();
    }
  } );
};
export default qunitStart;