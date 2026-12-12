// Copyright 2022-2026, University of Colorado Boulder

/**
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 * @author Sam Reid (PhET Interactive Simulations)
 */

import affirm from '../../../perennial-alias/js/browser-and-node/affirm.js';
import IOTypeCache from '../IOTypeCache.js';
import tandemNamespace from '../tandemNamespace.js';
import IOType, { AnyIOType } from './IOType.js';
import StateSchema from './StateSchema.js';
import { identity } from 'lodash-es';

// Cache each parameterized IOType so that it is only created once
const cache = new IOTypeCache<AnyIOType, readonly string[]>();

const StringUnionIO = <ParameterType extends readonly string[]>( unionValues: ParameterType ): IOType<ParameterType[number], ParameterType[number]> => {

  assert && assert( unionValues, 'StringUnionIO needs unionValues' );

  // These characters delimit the type name, so the migration stateSchema parser could not read the values back.
  unionValues.forEach( value => affirm( !/[<>|,]/.test( value ),
    `StringUnionIO values cannot contain <, >, | or ",": ${value}` ) );

  if ( !cache.has( unionValues ) ) {
    // FIXME: Think about using "sort()" here if we end up using a lot of StringUnionIOs
    const typeName = unionValues.join( ',' );
    cache.set( unionValues, new IOType<ParameterType[number], ParameterType[number]>( `StringUnionIO<${typeName}>`, {
      documentation: 'A PhET-iO Type validating on specific string values.',
      isValidValue: instance => unionValues.includes( instance ),

      // serializing strings here
      toStateObject: identity,
      fromStateObject: identity,

      // TODO: This is the only place that has IO suffix in StateSchema.asValue, see https://github.com/phetsims/tandem/issues/306
      stateSchema: StateSchema.asValue<ParameterType[number], ParameterType[number]>( `StringUnionIO<${typeName}>`, {
          isValidValue: value => unionValues.includes( value )
        }
      )
    } ) );
  }

  return cache.get( unionValues )! as IOType<ParameterType[number], ParameterType[number]>;
};

tandemNamespace.register( 'StringUnionIO', StringUnionIO );
export default StringUnionIO;
