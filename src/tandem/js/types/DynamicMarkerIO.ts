// Copyright 2021-2026, University of Colorado Boulder

/**
 * DynamicMarkerIO makes sure that the phetioID for the element is in state. This is necessary for the state engine
 * to then trigger object creation for DynamicElements (via their container).
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import IntentionalAny from '../../../phet-core/js/types/IntentionalAny.js';
import tandemNamespace from '../tandemNamespace.js';
import IOType from './IOType.js';
import { noop, stubTrue } from 'lodash-es';

const DynamicMarkerIO = new IOType<IntentionalAny, object>( 'DynamicMarkerIO', {
  supertype: IOType.ObjectIO,
  applyState: noop,
  toStateObject: () => {
    return {}; // empty object just as a placeholder
  },
  isValidValue: stubTrue, // accepts any type.
  documentation: 'PhET-iO Type used as a place holder for dynamic elements to be created when set for state.'
} );

tandemNamespace.register( 'DynamicMarkerIO', DynamicMarkerIO );
export default DynamicMarkerIO;