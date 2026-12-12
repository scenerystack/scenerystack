// Copyright 2021-2026, University of Colorado Boulder

/**
 * IOType that uses value semantics for toStateObject/fromStateObject
 * @author Sam Reid (PhET Interactive Simulations)
 */

import IntentionalAny from '../../../phet-core/js/types/IntentionalAny.js';
import tandemNamespace from '../tandemNamespace.js';
import IOType from './IOType.js';
import StateSchema from './StateSchema.js';
import { stubTrue } from 'lodash-es';

const ValueIO = new IOType<IntentionalAny, IntentionalAny>( 'ValueIO', {
  isValidValue: stubTrue,
  supertype: IOType.ObjectIO,
  toStateObject: coreObject => coreObject,
  fromStateObject: stateObject => stateObject,
  stateSchema: StateSchema.asValue( '*', { isValidValue: stubTrue } )
} );

tandemNamespace.register( 'ValueIO', ValueIO );
export default ValueIO;