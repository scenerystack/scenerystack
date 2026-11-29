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

      // The engine is in the simstack project, which a checkout of SceneryStack alone does not have. The catch lets the
      // tests be bundled without it, as for the same import in simLauncher.ts, so that they still run when PhET-iO is
      // not enabled. See https://github.com/phetsims/totality/issues/838
      // eslint-disable-next-line phet/no-import-outside-scenerystack
      import( /* webpackMode: "eager" */ '../../../../../../simstack/phet-io/phet-io/js/phetioEngine.js' ).then( () => {

        // no API validation in unit tests
        phet.tandem.Tandem.apiValidationEnabled = false;
        phet.phetio.phetioEngine.flushPhetioObjectBuffer();
        QUnit.start();
      } ).catch( err => {
        throw new Error( `Unit tests with PhET-iO enabled need the PhET-iO engine: ${err}` );
      } );
    }
    else {
      QUnit.start();
    }
  } );
};
export default qunitStart;