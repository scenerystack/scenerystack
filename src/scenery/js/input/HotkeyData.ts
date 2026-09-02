// Copyright 2024-2026, University of Colorado Boulder

/**
 * Data pertaining to a hotkey, including keystrokes and associated metadata for documentation and the keyboard help
 * dialog.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import DerivedProperty from '../../../axon/js/DerivedProperty.js';
import Property from '../../../axon/js/Property.js';
import { isTReadOnlyProperty, TReadOnlyProperty } from '../../../axon/js/TReadOnlyProperty.js';
import InstanceRegistry from '../../../phet-core/js/documentation/InstanceRegistry.js';
import optionize from '../../../phet-core/js/optionize.js';
import EnglishStringKeyUtils from '../accessibility/EnglishStringKeyUtils.js';
import scenery from '../scenery.js';
import type { OneKeyStroke } from './KeyDescriptor.js';
import KeyDescriptor from './KeyDescriptor.js';

// The type for a serialized HotkeyData object for documentation (binder).
type SerializedHotkeyData = {
  keyStrings: string[];
  repoName: string;
  binderName: string;
  global: boolean;
};

export type HotkeyDataOptions = {

  // The list of keystrokes that will trigger the hotkey. Wrapping in a Property allows for i18n in the future.
  keys: Array<TReadOnlyProperty<OneKeyStroke> | OneKeyStroke>;

  // The visual label for this Hotkey in the Keyboard Help dialog. This will also be used as the label in
  // generated documentation, unless binderName is provided.
  keyboardHelpDialogLabelStringProperty?: TReadOnlyProperty<string> | null;

  // The description for this Hotkey in the Keyboard Help dialog.
  // Warning: You generally should not need this. This description can be automatically generated when using
  // KeyboardHelpSectionRow.fromHotkeyData().
  accessibleKeyboardHelpDialogDescriptionStringProperty?: TReadOnlyProperty<string> | null;

  // Data for binder (generated documentation).
  repoName: string; // Name of the repository where the hotkey is defined.

  // Is this Hotkey global (fires regardless of focus)? A global hotkey on a letter, number, or punctuation key must
  // include alt (or another non-printable modifier), and this is asserted. See https://github.com/phetsims/scenery/issues/1790.
  global?: boolean;

  // Opts a global hotkey out of the assertion that printable keys include a modifier. Avoid this unless absolutely
  // necessary. A global shortcut on a bare letter, number, or punctuation key is consumed by screen readers in most
  // contexts, collides with typing, and falls under WCAG 2.1.4, which requires such shortcuts to be configurable.
  allowGlobalWithoutModifier?: boolean;
  binderName?: string; // If there is no keyboardHelpDialogLabelStringProperty, this name will be used in documentation.
};

export default class HotkeyData {
  public readonly keyStringProperties: TReadOnlyProperty<OneKeyStroke>[];
  public readonly keyboardHelpDialogLabelStringProperty: TReadOnlyProperty<string> | null;
  public readonly accessibleKeyboardHelpDialogDescriptionStringProperty: TReadOnlyProperty<string> | null;

  // KeyDescriptors derived from keys.
  public readonly keyDescriptorsProperty: TReadOnlyProperty<KeyDescriptor[]>;

  private readonly repoName: string;
  private readonly global: boolean;
  private readonly binderName: string;

  public constructor( providedOptions: HotkeyDataOptions ) {
    assert && assert( providedOptions.binderName || providedOptions.keyboardHelpDialogLabelStringProperty,
      'You must provide some label for the hotkey. If not used in a keyboard help dialog, provide a binderName for' +
      'auto-generated team-internal documentation.' );

    const options = optionize<HotkeyDataOptions>()( {
      accessibleKeyboardHelpDialogDescriptionStringProperty: null,
      keyboardHelpDialogLabelStringProperty: null,
      global: false,
      allowGlobalWithoutModifier: false,
      binderName: ''
    }, providedOptions );

    this.keyboardHelpDialogLabelStringProperty = options.keyboardHelpDialogLabelStringProperty;
    this.accessibleKeyboardHelpDialogDescriptionStringProperty = options.accessibleKeyboardHelpDialogDescriptionStringProperty;

    this.repoName = options.repoName;
    this.global = options.global;
    this.binderName = options.binderName;

    // If the keys are provided as OneKeyStroke[], convert them to TReadOnlyProperty<OneKeyStroke>[].
    this.keyStringProperties = options.keys.map( keyStroke => {
      if ( isTReadOnlyProperty( keyStroke ) ) {
        return keyStroke;
      }
      else {
        return new Property<OneKeyStroke>( keyStroke );
      }
    } );

    this.keyDescriptorsProperty = DerivedProperty.deriveAny( this.keyStringProperties, () => {
      const keyDescriptors = this.keyStringProperties.map( keyStringProperty => {
        return KeyDescriptor.keyStrokeToKeyDescriptor( keyStringProperty.value );
      } );

      // A global shortcut on a printable key collides with typing and with screen reader commands, and a plain
      // character-key shortcut also needs a way to be turned off to meet WCAG 2.1.4. Requiring a non-printable modifier
      // avoids both. PhET's convention is alt, the modifier that was found to work while a screen reader is running.
      // See https://github.com/phetsims/scenery/issues/1790.
      if ( assert && this.global && !options.allowGlobalWithoutModifier ) {
        keyDescriptors.forEach( keyDescriptor => {
          assert && assert( HotkeyData.isAllowedGlobalKeyStroke( keyDescriptor ),
            `Global hotkey "${keyDescriptor.getHotkeyString()}" uses a printable key without alt. Global shortcuts on ` +
            'letter, number, or punctuation keys must include alt so they work with screen readers and do not ' +
            'collide with typing. See https://github.com/phetsims/scenery/issues/1790' );
        } );
      }

      return keyDescriptors;
    } );

    // Add this Hotkey to the binder registry for documentation. See documentation in the binder repository
    // for more information about how this is done.
    assert && window.phet?.chipper?.queryParameters?.binder && InstanceRegistry.registerHotkey( this );
  }

  /**
   * Returns true if any of the keys of this HotkeyData have the given keyStroke.
   */
  public hasKeyStroke( keyStroke: OneKeyStroke ): boolean {
    return this.keyStringProperties.some( keyStringProperty => keyStringProperty.value === keyStroke );
  }

  /**
   * Serialization for usage with binder (generated documentation).
   */
  public serialize(): SerializedHotkeyData {
    return {
      keyStrings: this.keyStringProperties.map( keyStringProperty => keyStringProperty.value ),
      binderName: ( this.binderName || this.keyboardHelpDialogLabelStringProperty?.value )!,
      repoName: this.repoName,
      global: this.global
    };
  }

  /**
   * Dispose of owned Properties to prevent memory leaks.
   */
  public dispose(): void {
    this.keyDescriptorsProperty.dispose();
  }

  /**
   * Combine the keys of an array of HotkeyData into a single array. Useful if you want to combine
   * multiple HotkeyData for a single KeyboardListener.
   */
  public static combineKeyStringProperties( hotkeyDataArray: HotkeyData[] ): TReadOnlyProperty<OneKeyStroke>[] {
    return hotkeyDataArray.reduce<TReadOnlyProperty<OneKeyStroke>[]>( ( accumulator, hotkeyData ) => {
      return accumulator.concat( hotkeyData.keyStringProperties );
    }, [] );
  }

  /**
   * Returns true if any of the HotkeyData in the array have the given keyStroke.
   */
  public static anyHaveKeyStroke( hotkeyDataArray: HotkeyData[], keyStroke: OneKeyStroke ): boolean {
    return hotkeyDataArray.some( hotkeyData => hotkeyData.hasKeyStroke( keyStroke ) );
  }

  /**
   * Returns true if the key stroke is acceptable for a global hotkey. A non-printable main key (like escape, delete,
   * or an arrow) is always acceptable. A printable main key is acceptable only when combined with a non-printable
   * modifier, which is what keeps it from colliding with typing and screen reader commands.
   * @param keyDescriptor - the parsed key stroke to check
   */
  private static isAllowedGlobalKeyStroke( keyDescriptor: KeyDescriptor ): boolean {
    return !EnglishStringKeyUtils.isPrintableKey( keyDescriptor.key ) ||
           keyDescriptor.modifierKeys.some( modifierKey => modifierKey === 'alt' || modifierKey === 'ctrl' || modifierKey === 'meta' );
  }
}

scenery.register( 'HotkeyData', HotkeyData );