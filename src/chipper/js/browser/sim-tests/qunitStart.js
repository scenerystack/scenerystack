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

      // PhET-iO is outside of SceneryStack. How the engine gets loaded is undecided, see https://github.com/phetsims/totality/issues/831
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