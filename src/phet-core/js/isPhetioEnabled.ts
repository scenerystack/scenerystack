// Copyright 2024-2026, University of Colorado Boulder

/**
 * @author Sam Reid (PhET Interactive Simulations)
 */

import { hasIn } from 'lodash-es';

const isPhetioEnabled = hasIn( window, 'phet.preloads.phetio' );
export default isPhetioEnabled;