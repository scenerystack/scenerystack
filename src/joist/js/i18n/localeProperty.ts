// Copyright 2022-2026, University of Colorado Boulder

/**
 * A universal locale Property that is accessible independently of the running Sim instance.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import Property, { type PropertyOptions } from '../../../axon/js/Property.js';
import { type ReadOnlyPropertyState } from '../../../axon/js/ReadOnlyProperty.js';
import optionize, { type EmptySelfOptions } from '../../../phet-core/js/optionize.js';
import type StrictOmit from '../../../phet-core/js/types/StrictOmit.js';
import StringUtils from '../../../phetcommon/js/util/StringUtils.js';
import globalKeyStateTracker from '../../../scenery/js/accessibility/globalKeyStateTracker.js';
import KeyboardUtils from '../../../scenery/js/accessibility/KeyboardUtils.js';
import Tandem from '../../../tandem/js/Tandem.js';
import IOType from '../../../tandem/js/types/IOType.js';
import StringIO from '../../../tandem/js/types/StringIO.js';
import { type Locale } from '../../../perennial-alias/js/browser-and-node/PerennialTypes.js';
import joist from '../joist.js';

assert && assert( phet.chipper.locale, 'phet.chipper.locale global expected' );
assert && assert( phet.chipper.strings, 'phet.chipper.strings global expected' );

// Sort these properly by their localized name (without using _.sortBy, since string comparison does not provide
// a good sorting experience). See https://github.com/phetsims/joist/issues/965
const availableRuntimeLocales = Object.keys( phet.chipper.strings ).sort( ( a, b ) => {
  const lowerCaseA = StringUtils.localeToLocalizedName( a ).toLowerCase();
  const lowerCaseB = StringUtils.localeToLocalizedName( b ).toLowerCase();
  return lowerCaseA.localeCompare( lowerCaseB, 'en-US', { sensitivity: 'base' } );
} );

type SelfOptions = EmptySelfOptions;
type LocalePropertyOptions = SelfOptions & StrictOmit<PropertyOptions<Locale>, 'valueType' | 'phetioValueType'>;

export class LocaleProperty extends Property<Locale> {

  public readonly availableRuntimeLocales: Locale[] = availableRuntimeLocales;

  private _isLocaleChanging = false;

  public constructor( value: Locale, providedOptions?: LocalePropertyOptions ) {

    const options = optionize<LocalePropertyOptions, SelfOptions, PropertyOptions<Locale>>()( {
      valueType: 'string',
      phetioValueType: StringIO
    }, providedOptions );

    super( value, options );
  }

  /**
   * True when the locale is in the process of changing, so that you can opt out of work while many strings are changing.
   */
  public get isLocaleChanging(): boolean {
    return this._isLocaleChanging;
  }

  // Override to provide grace and support for the full definition of allowed locales (aligned with the query parameter
  // schema). For example three letter values, and case insensitivity. See checkAndRemapLocale() for details. NOTE that
  // this will assert if the locale doesn't match the right format.
  protected override unguardedSet( value: Locale ): void {
    this._isLocaleChanging = true;

    // NOTE: updates phet.chipper.locale as a side-effect
    super.unguardedSet( phet.chipper.checkAndRemapLocale( value, true ) );

    this._isLocaleChanging = false;
  }

  // This improves the PhET-iO Studio interface, by giving available values, without triggering validation if you want
  // to use the more general locale schema (three digit/case-insensitive/etc).
  protected override toStateObject<StateType>(): ReadOnlyPropertyState<StateType> {
    const parentObject = super.toStateObject<StateType>();

    if ( IOType.isGettingStateForAPI() ) {

      // The available locales are the translations that exist today, which is not part of the design of a simulation,
      // so they are left out of the PhET-iO API. Otherwise the API of every simulation would change each time a new
      // locale is translated. See https://github.com/phetsims/totality/issues/863
      delete ( parentObject as Partial<ReadOnlyPropertyState<StateType>> ).validValues;
    }
    else {

      // Provide via validValues without forcing validation assertions if a different value is set.
      parentObject.validValues = [ ...this.availableRuntimeLocales ].sort() as StateType[];
    }
    return parentObject;
  }

  // Dynamic local switching is not supported if there is only one available runtime locale
  public get supportsDynamicLocale(): boolean {
    return this.availableRuntimeLocales.length > 1;
  }
}

const localeProperty = new LocaleProperty( phet.chipper.locale, {
  disableListenerLimit: true,
  tandem: Tandem.GENERAL_MODEL.createTandem( 'localeProperty' ),
  phetioFeatured: true,
  phetioDocumentation: 'Specifies language currently displayed in the simulation',

  // getStringModule leverages listener order dependencies to only update the Fluent bundle once when all strings change
  // due to a locale changing, see https://github.com/phetsims/chipper/issues/1588
  hasListenerOrderDependencies: true
} );

if ( window.phet?.chipper?.queryParameters?.keyboardLocaleSwitcher ) {

  // DUPLICATION ALERT: don't change these without consulting PHET_IO_WRAPPERS/PhetioClient.initializeKeyboardLocaleSwitcher()
  const FORWARD_KEY = KeyboardUtils.KEY_I;
  const BACKWARD_KEY = KeyboardUtils.KEY_U;

  globalKeyStateTracker.keydownEmitter.addListener( ( event: KeyboardEvent ) => {

    const bump = ( delta: number ) => {

      // Ctrl + u in Chrome on Windows is "view source" in a new tab
      event.preventDefault();

      const index = availableRuntimeLocales.indexOf( localeProperty.value );
      const nextIndex = ( index + delta + availableRuntimeLocales.length ) % availableRuntimeLocales.length;
      localeProperty.value = availableRuntimeLocales[ nextIndex ];

      // Indicate the new locale on the console
      console.log( localeProperty.value );
    };

    if ( event.ctrlKey && !event.shiftKey && !event.metaKey && !event.altKey ) {
      if ( KeyboardUtils.isKeyEvent( event, FORWARD_KEY ) ) {
        bump( +1 );
      }
      else if ( KeyboardUtils.isKeyEvent( event, BACKWARD_KEY ) ) {
        bump( -1 );
      }
    }
  } );
}

joist.register( 'localeProperty', localeProperty );

export default localeProperty;