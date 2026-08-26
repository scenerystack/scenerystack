// Copyright 2026, University of Colorado Boulder

/**
 * A PreferencesControl with a label, a description, and a ToggleSwitch that sets a preference Property.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import type Property from '../../../axon/js/Property.js';
import type { TReadOnlyProperty } from '../../../axon/js/TReadOnlyProperty.js';
import optionize, { combineOptions } from '../../../phet-core/js/optionize.js';
import type StrictOmit from '../../../phet-core/js/types/StrictOmit.js';
import type WithRequired from '../../../phet-core/js/types/WithRequired.js';
import RichText from '../../../scenery/js/nodes/RichText.js';
import Text from '../../../scenery/js/nodes/Text.js';
import ToggleSwitch, { type ToggleSwitchOptions } from '../../../sun/js/ToggleSwitch.js';
import joist from '../joist.js';
import PreferencesControl, { type PreferencesControlOptions } from './PreferencesControl.js';
import PreferencesDialogConstants from './PreferencesDialogConstants.js';

type SelfOptions = {

  // Additional options for the switch, most commonly the accessible context responses announced when the switch
  // changes value. These cannot override the switch's accessible name or instrumentation, which this control manages.
  toggleSwitchOptions?: StrictOmit<ToggleSwitchOptions, 'tandem'>;
};
type ParentOptions = WithRequired<PreferencesControlOptions, 'tandem'>;

export type ToggleSwitchPreferencesControlOptions =
  SelfOptions & StrictOmit<ParentOptions, 'labelNode' | 'descriptionNode' | 'controlNode'>;

export default class ToggleSwitchPreferencesControl<T> extends PreferencesControl {
  private readonly disposeToggleSwitchPreferencesControl: () => void;

  /**
   * @param property - Preference Property that the switch sets. Added as a linked element so PhET-iO clients can
   *   navigate from this control to the Property it changes.
   * @param leftValue - Value assigned to property when the switch is in its left position.
   * @param rightValue - Value assigned to property when the switch is in its right position.
   * @param labelStringProperty - Localized label shown left of the switch, and the switch's accessible name.
   * @param descriptionStringProperty - Localized description shown beneath the label and switch.
   * @param providedOptions - PreferencesControl options and the required instrumentation tandem.
   */
  public constructor( property: Property<T>,
                      leftValue: T,
                      rightValue: T,
                      labelStringProperty: TReadOnlyProperty<string>,
                      descriptionStringProperty: TReadOnlyProperty<string>,
                      providedOptions: ToggleSwitchPreferencesControlOptions ) {

    // The final overrides must come after TOGGLE_SWITCH_OPTIONS, which specifies Tandem.OPT_OUT and would otherwise
    // leave the switch uninstrumented. Only the switch's visibility is redundant with the control's, so it is omitted.
    const toggleSwitch = new ToggleSwitch( property, leftValue, rightValue, combineOptions<ToggleSwitchOptions>(
      {},
      PreferencesDialogConstants.TOGGLE_SWITCH_OPTIONS,
      providedOptions.toggleSwitchOptions,
      {
        accessibleName: labelStringProperty,
        tandem: providedOptions.tandem.createTandem( 'toggleSwitch' ),
        phetioVisiblePropertyInstrumented: false
      }
    ) );

    const labelText = new Text( labelStringProperty, PreferencesDialogConstants.CONTROL_LABEL_OPTIONS );
    const descriptionText = new RichText( descriptionStringProperty, PreferencesDialogConstants.CONTROL_DESCRIPTION_OPTIONS );

    const options = optionize<ToggleSwitchPreferencesControlOptions, StrictOmit<SelfOptions, 'toggleSwitchOptions'>, ParentOptions>()( {
      labelNode: labelText,
      descriptionNode: descriptionText,
      controlNode: toggleSwitch,
      visiblePropertyOptions: {
        phetioFeatured: true
      }
    }, providedOptions );

    super( options );

    this.addLinkedElement( property );

    this.disposeToggleSwitchPreferencesControl = () => {
      toggleSwitch.dispose();
      labelText.dispose();
      descriptionText.dispose();
    };
  }

  /**
   * Releases references so that this control can be garbage collected.
   */
  public override dispose(): void {
    this.disposeToggleSwitchPreferencesControl();
    super.dispose();
  }
}

joist.register( 'ToggleSwitchPreferencesControl', ToggleSwitchPreferencesControl );