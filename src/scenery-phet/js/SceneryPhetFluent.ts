// Copyright 2025-2026, University of Colorado Boulder
// AUTOMATICALLY GENERATED – DO NOT EDIT.
// Generated from scenery-phet-strings_en.yaml

/* eslint-disable */
/* @formatter:off */

import { TReadOnlyProperty } from '../../axon/js/TReadOnlyProperty.js';
import FluentLibrary from '../../chipper/js/browser-and-node/FluentLibrary.js';
import FluentComment from '../../chipper/js/browser/FluentComment.js';
import FluentConstant from '../../chipper/js/browser/FluentConstant.js';
import FluentContainer from '../../chipper/js/browser/FluentContainer.js';
import type { FluentVariable } from '../../chipper/js/browser/FluentPattern.js';
import FluentPattern from '../../chipper/js/browser/FluentPattern.js';
import sceneryPhet from './sceneryPhet.js';
import SceneryPhetStrings from './SceneryPhetStrings.js';
import { get } from 'lodash-es';

// This map is used to create the fluent file and link to all StringProperties.
// Accessing StringProperties is also critical for including them in the built sim.
// However, if strings are unused in Fluent system too, they will be fully excluded from
// the build. So we need to only add actually used strings.
const fluentKeyToStringPropertyMap = new Map();

const addToMapIfDefined = ( key: string, path: string ) => {
  const sp = get( SceneryPhetStrings, path );
  if ( sp ) {
    fluentKeyToStringPropertyMap.set( key, sp );
  }
};

addToMapIfDefined( 'scenery_phet_title', 'scenery-phet.titleStringProperty' );
addToMapIfDefined( 'screen_buttons', 'screen.buttonsStringProperty' );
addToMapIfDefined( 'screen_components', 'screen.componentsStringProperty' );
addToMapIfDefined( 'screen_dialogs', 'screen.dialogsStringProperty' );
addToMapIfDefined( 'screen_keyboard', 'screen.keyboardStringProperty' );
addToMapIfDefined( 'screen_sliders', 'screen.slidersStringProperty' );
addToMapIfDefined( 'screen_spinners', 'screen.spinnersStringProperty' );
addToMapIfDefined( 'units_nm', 'units_nmStringProperty' );
addToMapIfDefined( 'shortCircuit', 'shortCircuitStringProperty' );
addToMapIfDefined( 'heat', 'heatStringProperty' );
addToMapIfDefined( 'cool', 'coolStringProperty' );
addToMapIfDefined( 'key_tab', 'key.tabStringProperty' );
addToMapIfDefined( 'key_shift', 'key.shiftStringProperty' );
addToMapIfDefined( 'key_alt', 'key.altStringProperty' );
addToMapIfDefined( 'key_option', 'key.optionStringProperty' );
addToMapIfDefined( 'key_capsLock', 'key.capsLockStringProperty' );
addToMapIfDefined( 'key_enter', 'key.enterStringProperty' );
addToMapIfDefined( 'key_return', 'key.returnStringProperty' );
addToMapIfDefined( 'key_backspace', 'key.backspaceStringProperty' );
addToMapIfDefined( 'key_delete', 'key.deleteStringProperty' );
addToMapIfDefined( 'key_space', 'key.spaceStringProperty' );
addToMapIfDefined( 'key_esc', 'key.escStringProperty' );
addToMapIfDefined( 'key_fn', 'key.fnStringProperty' );
addToMapIfDefined( 'key_pageUp', 'key.pageUpStringProperty' );
addToMapIfDefined( 'key_pageDown', 'key.pageDownStringProperty' );
addToMapIfDefined( 'key_home', 'key.homeStringProperty' );
addToMapIfDefined( 'key_end', 'key.endStringProperty' );
addToMapIfDefined( 'key_a', 'key.aStringProperty' );
addToMapIfDefined( 'key_b', 'key.bStringProperty' );
addToMapIfDefined( 'key_c', 'key.cStringProperty' );
addToMapIfDefined( 'key_d', 'key.dStringProperty' );
addToMapIfDefined( 'key_e', 'key.eStringProperty' );
addToMapIfDefined( 'key_f', 'key.fStringProperty' );
addToMapIfDefined( 'key_g', 'key.gStringProperty' );
addToMapIfDefined( 'key_h', 'key.hStringProperty' );
addToMapIfDefined( 'key_i', 'key.iStringProperty' );
addToMapIfDefined( 'key_j', 'key.jStringProperty' );
addToMapIfDefined( 'key_k', 'key.kStringProperty' );
addToMapIfDefined( 'key_l', 'key.lStringProperty' );
addToMapIfDefined( 'key_m', 'key.mStringProperty' );
addToMapIfDefined( 'key_n', 'key.nStringProperty' );
addToMapIfDefined( 'key_o', 'key.oStringProperty' );
addToMapIfDefined( 'key_p', 'key.pStringProperty' );
addToMapIfDefined( 'key_q', 'key.qStringProperty' );
addToMapIfDefined( 'key_r', 'key.rStringProperty' );
addToMapIfDefined( 'key_s', 'key.sStringProperty' );
addToMapIfDefined( 'key_t', 'key.tStringProperty' );
addToMapIfDefined( 'key_u', 'key.uStringProperty' );
addToMapIfDefined( 'key_v', 'key.vStringProperty' );
addToMapIfDefined( 'key_w', 'key.wStringProperty' );
addToMapIfDefined( 'key_x', 'key.xStringProperty' );
addToMapIfDefined( 'key_y', 'key.yStringProperty' );
addToMapIfDefined( 'key_z', 'key.zStringProperty' );
addToMapIfDefined( 'key_zero', 'key.zeroStringProperty' );
addToMapIfDefined( 'key_one', 'key.oneStringProperty' );
addToMapIfDefined( 'key_two', 'key.twoStringProperty' );
addToMapIfDefined( 'key_three', 'key.threeStringProperty' );
addToMapIfDefined( 'key_four', 'key.fourStringProperty' );
addToMapIfDefined( 'key_five', 'key.fiveStringProperty' );
addToMapIfDefined( 'key_six', 'key.sixStringProperty' );
addToMapIfDefined( 'key_seven', 'key.sevenStringProperty' );
addToMapIfDefined( 'key_eight', 'key.eightStringProperty' );
addToMapIfDefined( 'key_nine', 'key.nineStringProperty' );
addToMapIfDefined( 'key_toGrabOrRelease', 'key.toGrabOrReleaseStringProperty' );
addToMapIfDefined( 'webglWarning_title', 'webglWarning.titleStringProperty' );
addToMapIfDefined( 'webglWarning_body', 'webglWarning.bodyStringProperty' );
addToMapIfDefined( 'webglWarning_contextLossFailure', 'webglWarning.contextLossFailureStringProperty' );
addToMapIfDefined( 'webglWarning_contextLossReload', 'webglWarning.contextLossReloadStringProperty' );
addToMapIfDefined( 'webglWarning_ie11StencilBody', 'webglWarning.ie11StencilBodyStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_sliderControls', 'keyboardHelpDialog.sliderControlsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_adjustSlider', 'keyboardHelpDialog.adjustSliderStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_spinnerControls', 'keyboardHelpDialog.spinnerControlsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_adjustInSmallerSteps', 'keyboardHelpDialog.adjustInSmallerStepsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_adjustInLargerSteps', 'keyboardHelpDialog.adjustInLargerStepsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_jumpToMinimum', 'keyboardHelpDialog.jumpToMinimumStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_jumpToMaximum', 'keyboardHelpDialog.jumpToMaximumStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_adjust', 'keyboardHelpDialog.adjustStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_slider', 'keyboardHelpDialog.sliderStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_spinner', 'keyboardHelpDialog.spinnerStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_heatCoolControls', 'keyboardHelpDialog.heatCoolControlsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_maximumHeat', 'keyboardHelpDialog.maximumHeatStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_maximumCool', 'keyboardHelpDialog.maximumCoolStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_heatCoolOff', 'keyboardHelpDialog.heatCoolOffStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_minimum', 'keyboardHelpDialog.minimumStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_maximum', 'keyboardHelpDialog.maximumStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_generalNavigation', 'keyboardHelpDialog.generalNavigationStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_basicActions', 'keyboardHelpDialog.basicActionsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_moveToNextItem', 'keyboardHelpDialog.moveToNextItemStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_moveToPreviousItem', 'keyboardHelpDialog.moveToPreviousItemStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_moveToNextItemOrGroup', 'keyboardHelpDialog.moveToNextItemOrGroupStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_moveToPreviousItemOrGroup', 'keyboardHelpDialog.moveToPreviousItemOrGroupStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_pressButtons', 'keyboardHelpDialog.pressButtonsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_moveBetweenItemsInAGroup', 'keyboardHelpDialog.moveBetweenItemsInAGroupStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_setValuesInKeypad', 'keyboardHelpDialog.setValuesInKeypadStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_resetAll', 'keyboardHelpDialog.resetAllStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_exitADialog', 'keyboardHelpDialog.exitADialogStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_toggleCheckboxes', 'keyboardHelpDialog.toggleCheckboxesStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_or', 'keyboardHelpDialog.orStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_hyphen', 'keyboardHelpDialog.hyphenStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_comboBox_headingString', 'keyboardHelpDialog.comboBox.headingStringStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_comboBox_closeWithoutChanging', 'keyboardHelpDialog.comboBox.closeWithoutChangingStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_comboBox_options', 'keyboardHelpDialog.comboBox.optionsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_comboBox_option', 'keyboardHelpDialog.comboBox.optionStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_moveDraggableItems', 'keyboardHelpDialog.moveDraggableItemsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_move', 'keyboardHelpDialog.moveStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_moveSlower', 'keyboardHelpDialog.moveSlowerStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_faucetControls_faucetControls', 'keyboardHelpDialog.faucetControls.faucetControlsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_faucetControls_adjustFaucetFlow', 'keyboardHelpDialog.faucetControls.adjustFaucetFlowStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_faucetControls_adjustInSmallerSteps', 'keyboardHelpDialog.faucetControls.adjustInSmallerStepsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_faucetControls_adjustInLargerSteps', 'keyboardHelpDialog.faucetControls.adjustInLargerStepsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_faucetControls_closeFaucet', 'keyboardHelpDialog.faucetControls.closeFaucetStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_faucetControls_openFaucetFully', 'keyboardHelpDialog.faucetControls.openFaucetFullyStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_faucetControls_openFaucetBriefly', 'keyboardHelpDialog.faucetControls.openFaucetBrieflyStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_timingControls_timingControls', 'keyboardHelpDialog.timingControls.timingControlsStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_timingControls_pauseOrPlayAction', 'keyboardHelpDialog.timingControls.pauseOrPlayActionStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_numberField_editableNumberField', 'keyboardHelpDialog.numberField.editableNumberFieldStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_numberField_enterNumberDirectly', 'keyboardHelpDialog.numberField.enterNumberDirectlyStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_numberField_adjustDisplayedNumber', 'keyboardHelpDialog.numberField.adjustDisplayedNumberStringProperty' );
addToMapIfDefined( 'keyboardHelpDialog_numberField_jumpToStartOrEndOfNumber', 'keyboardHelpDialog.numberField.jumpToStartOrEndOfNumberStringProperty' );
addToMapIfDefined( 'speed_normal', 'speed.normalStringProperty' );
addToMapIfDefined( 'speed_slow', 'speed.slowStringProperty' );
addToMapIfDefined( 'speed_fast', 'speed.fastStringProperty' );
addToMapIfDefined( 'symbol_ohms', 'symbol.ohmsStringProperty' );
addToMapIfDefined( 'symbol_resistivity', 'symbol.resistivityStringProperty' );
addToMapIfDefined( 'wavelength', 'wavelengthStringProperty' );
addToMapIfDefined( 'rulerCapitalized', 'rulerCapitalizedStringProperty' );
addToMapIfDefined( 'ruler', 'rulerStringProperty' );
addToMapIfDefined( 'zero', 'zeroStringProperty' );
addToMapIfDefined( 'one', 'oneStringProperty' );
addToMapIfDefined( 'two', 'twoStringProperty' );
addToMapIfDefined( 'three', 'threeStringProperty' );
addToMapIfDefined( 'four', 'fourStringProperty' );
addToMapIfDefined( 'five', 'fiveStringProperty' );
addToMapIfDefined( 'six', 'sixStringProperty' );
addToMapIfDefined( 'seven', 'sevenStringProperty' );
addToMapIfDefined( 'eight', 'eightStringProperty' );
addToMapIfDefined( 'nine', 'nineStringProperty' );
addToMapIfDefined( 'ten', 'tenStringProperty' );
addToMapIfDefined( 'offScaleIndicator_pointsOffScale', 'offScaleIndicator.pointsOffScaleStringProperty' );
addToMapIfDefined( 'ResetAllButton_name', 'ResetAllButton.nameStringProperty' );
addToMapIfDefined( 'ResetAllButton_name__comment', 'ResetAllButton.name__commentStringProperty' );
addToMapIfDefined( 'ResetAllButton_name__deprecated', 'ResetAllButton.name__deprecatedStringProperty' );
addToMapIfDefined( 'SoundToggleButton_name', 'SoundToggleButton.nameStringProperty' );
addToMapIfDefined( 'SoundToggleButton_name__comment', 'SoundToggleButton.name__commentStringProperty' );
addToMapIfDefined( 'SoundToggleButton_name__deprecated', 'SoundToggleButton.name__deprecatedStringProperty' );
addToMapIfDefined( 'units_centimeters_symbol', 'units.centimeters.symbolStringProperty' );
addToMapIfDefined( 'units_centimetersSquared_symbol', 'units.centimetersSquared.symbolStringProperty' );
addToMapIfDefined( 'units_hertz_symbol', 'units.hertz.symbolStringProperty' );
addToMapIfDefined( 'units_percent_symbol', 'units.percent.symbolStringProperty' );
addToMapIfDefined( 'units_seconds_symbol', 'units.seconds.symbolStringProperty' );
addToMapIfDefined( 'units_milliseconds_symbol', 'units.milliseconds.symbolStringProperty' );
addToMapIfDefined( 'units_microseconds_symbol', 'units.microseconds.symbolStringProperty' );
addToMapIfDefined( 'units_femtoseconds_symbol', 'units.femtoseconds.symbolStringProperty' );
addToMapIfDefined( 'units_amperes_symbol', 'units.amperes.symbolStringProperty' );
addToMapIfDefined( 'units_volts_symbol', 'units.volts.symbolStringProperty' );
addToMapIfDefined( 'units_newtons_symbol', 'units.newtons.symbolStringProperty' );
addToMapIfDefined( 'units_watts_symbol', 'units.watts.symbolStringProperty' );
addToMapIfDefined( 'units_joules_symbol', 'units.joules.symbolStringProperty' );
addToMapIfDefined( 'units_kelvin_symbol', 'units.kelvin.symbolStringProperty' );
addToMapIfDefined( 'units_degrees_symbol', 'units.degrees.symbolStringProperty' );
addToMapIfDefined( 'units_degreesCelsius_symbol', 'units.degreesCelsius.symbolStringProperty' );
addToMapIfDefined( 'units_degreesFahrenheit_symbol', 'units.degreesFahrenheit.symbolStringProperty' );
addToMapIfDefined( 'units_liters_symbol', 'units.liters.symbolStringProperty' );
addToMapIfDefined( 'units_litersPerSecond_symbol', 'units.litersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_meters_symbol', 'units.meters.symbolStringProperty' );
addToMapIfDefined( 'units_metersPerSecond_symbol', 'units.metersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_metersPerSecondSquared_symbol', 'units.metersPerSecondSquared.symbolStringProperty' );
addToMapIfDefined( 'units_metersPerSecondPerSecond_symbol', 'units.metersPerSecondPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_grams_symbol', 'units.grams.symbolStringProperty' );
addToMapIfDefined( 'units_kilograms_symbol', 'units.kilograms.symbolStringProperty' );
addToMapIfDefined( 'units_kilogramsPerLiter_symbol', 'units.kilogramsPerLiter.symbolStringProperty' );
addToMapIfDefined( 'units_kilogramsPerCubicMeter_symbol', 'units.kilogramsPerCubicMeter.symbolStringProperty' );
addToMapIfDefined( 'units_kilopascals_symbol', 'units.kilopascals.symbolStringProperty' );
addToMapIfDefined( 'units_nanometers_symbol', 'units.nanometers.symbolStringProperty' );
addToMapIfDefined( 'units_nanometersPerPicosecond_symbol', 'units.nanometersPerPicosecond.symbolStringProperty' );
addToMapIfDefined( 'units_kilometersPerSecond_symbol', 'units.kilometersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_picometers_symbol', 'units.picometers.symbolStringProperty' );
addToMapIfDefined( 'units_picometersPerSecond_symbol', 'units.picometersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_picometersPerSecondSquared_symbol', 'units.picometersPerSecondSquared.symbolStringProperty' );
addToMapIfDefined( 'units_nanoseconds_symbol', 'units.nanoseconds.symbolStringProperty' );
addToMapIfDefined( 'units_picoseconds_symbol', 'units.picoseconds.symbolStringProperty' );
addToMapIfDefined( 'units_molarAbsorptivity_symbol', 'units.molarAbsorptivity.symbolStringProperty' );
addToMapIfDefined( 'units_ohms_symbol', 'units.ohms.symbolStringProperty' );
addToMapIfDefined( 'units_ohmCentimeters_symbol', 'units.ohmCentimeters.symbolStringProperty' );
addToMapIfDefined( 'units_millivolts_symbol', 'units.millivolts.symbolStringProperty' );
addToMapIfDefined( 'units_milliamperes_symbol', 'units.milliamperes.symbolStringProperty' );
addToMapIfDefined( 'units_microamperes_symbol', 'units.microamperes.symbolStringProperty' );
addToMapIfDefined( 'units_farads_symbol', 'units.farads.symbolStringProperty' );
addToMapIfDefined( 'units_webers_symbol', 'units.webers.symbolStringProperty' );
addToMapIfDefined( 'units_gauss_symbol', 'units.gauss.symbolStringProperty' );
addToMapIfDefined( 'units_pascalSeconds_symbol', 'units.pascalSeconds.symbolStringProperty' );
addToMapIfDefined( 'units_newtonsPerMeter_symbol', 'units.newtonsPerMeter.symbolStringProperty' );
addToMapIfDefined( 'units_newtonSecondsPerMeter_symbol', 'units.newtonSecondsPerMeter.symbolStringProperty' );
addToMapIfDefined( 'units_moles_symbol', 'units.moles.symbolStringProperty' );
addToMapIfDefined( 'units_molesPerSecond_symbol', 'units.molesPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_molar_symbol', 'units.molar.symbolStringProperty' );
addToMapIfDefined( 'units_molesPerLiter_symbol', 'units.molesPerLiter.symbolStringProperty' );
addToMapIfDefined( 'units_radians_symbol', 'units.radians.symbolStringProperty' );
addToMapIfDefined( 'units_radiansPerSecond_symbol', 'units.radiansPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_radiansPerSecondSquared_symbol', 'units.radiansPerSecondSquared.symbolStringProperty' );
addToMapIfDefined( 'units_years_symbol', 'units.years.symbolStringProperty' );
addToMapIfDefined( 'units_astronomicalUnits_symbol', 'units.astronomicalUnits.symbolStringProperty' );
addToMapIfDefined( 'units_astronomicalUnitsSquared_symbol', 'units.astronomicalUnitsSquared.symbolStringProperty' );
addToMapIfDefined( 'units_viewCoordinatesPerSecond_symbol', 'units.viewCoordinatesPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_atomicMassUnits_symbol', 'units.atomicMassUnits.symbolStringProperty' );
addToMapIfDefined( 'units_coulombs_symbol', 'units.coulombs.symbolStringProperty' );
addToMapIfDefined( 'units_cubicMeters_symbol', 'units.cubicMeters.symbolStringProperty' );
addToMapIfDefined( 'units_cubicPicometers_symbol', 'units.cubicPicometers.symbolStringProperty' );
addToMapIfDefined( 'units_electronVolt_symbol', 'units.electronVolt.symbolStringProperty' );
addToMapIfDefined( 'units_millimeters_symbol', 'units.millimeters.symbolStringProperty' );
addToMapIfDefined( 'units_micrometers_symbol', 'units.micrometers.symbolStringProperty' );
addToMapIfDefined( 'units_particlesPerPicosecond_symbol', 'units.particlesPerPicosecond.symbolStringProperty' );
addToMapIfDefined( 'units_photonsPerSecond_symbol', 'units.photonsPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_revolutionsPerMinute_symbol', 'units.revolutionsPerMinute.symbolStringProperty' );
addToMapIfDefined( 'units_atmospheres_symbol', 'units.atmospheres.symbolStringProperty' );
addToMapIfDefined( 'units_kilogramMetersPerSecond_symbol', 'units.kilogramMetersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_picometersPerPicosecond_symbol', 'units.picometersPerPicosecond.symbolStringProperty' );
addToMapIfDefined( 'units_electronMasses_symbol', 'units.electronMasses.symbolStringProperty' );
addToMapIfDefined( 'units_electronVolts_symbol', 'units.electronVolts.symbolStringProperty' );
addToMapIfDefined( 'units_electronVoltsPerNanometerSquared_symbol', 'units.electronVoltsPerNanometerSquared.symbolStringProperty' );
addToMapIfDefined( 'units_inverseFemtoseconds_symbol', 'units.inverseFemtoseconds.symbolStringProperty' );
addToMapIfDefined( 'units_inverseNanometers_symbol', 'units.inverseNanometers.symbolStringProperty' );
addToMapIfDefined( 'units_inverseSquareRootNanometers_symbol', 'units.inverseSquareRootNanometers.symbolStringProperty' );
addToMapIfDefined( 'units_voltsPerNanometer_symbol', 'units.voltsPerNanometer.symbolStringProperty' );
addToMapIfDefined( 'units_feet_symbol', 'units.feet.symbolStringProperty' );
addToMapIfDefined( 'units_feetPerSecond_symbol', 'units.feetPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_feetPerSecondSquared_symbol', 'units.feetPerSecondSquared.symbolStringProperty' );
addToMapIfDefined( 'units_feetSquared_symbol', 'units.feetSquared.symbolStringProperty' );
addToMapIfDefined( 'units_cubicFeetPerSecond_symbol', 'units.cubicFeetPerSecond.symbolStringProperty' );
addToMapIfDefined( 'units_cubicFeetPerSecondPerFootSquared_symbol', 'units.cubicFeetPerSecondPerFootSquared.symbolStringProperty' );
addToMapIfDefined( 'units_litersPerSecondPerMeterSquared_symbol', 'units.litersPerSecondPerMeterSquared.symbolStringProperty' );
addToMapIfDefined( 'units_metersSquared_symbol', 'units.metersSquared.symbolStringProperty' );
addToMapIfDefined( 'units_pounds_symbol', 'units.pounds.symbolStringProperty' );
addToMapIfDefined( 'units_poundsPerCubicFoot_symbol', 'units.poundsPerCubicFoot.symbolStringProperty' );
addToMapIfDefined( 'units_poundsPerSquareInch_symbol', 'units.poundsPerSquareInch.symbolStringProperty' );
addToMapIfDefined( 'numberField_keypad_enter', 'numberField.keypad.enterStringProperty' );
addToMapIfDefined( 'a11y_simSection_screenSummary_keyboardShortcutsHint', 'a11y.simSection.screenSummary.keyboardShortcutsHintStringProperty' );
addToMapIfDefined( 'a11y_simSection_playArea', 'a11y.simSection.playAreaStringProperty' );
addToMapIfDefined( 'a11y_simSection_controlArea', 'a11y.simSection.controlAreaStringProperty' );
addToMapIfDefined( 'a11y_resetAll_accessibleName', 'a11y.resetAll.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_resetAll_accessibleContextResponse', 'a11y.resetAll.accessibleContextResponseStringProperty' );
addToMapIfDefined( 'a11y_snapshotButtonGroup_takeSnapshotButton_accessibleName', 'a11y.snapshotButtonGroup.takeSnapshotButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_snapshotButtonGroup_takeSnapshotButton_captureAndStoreHelpText', 'a11y.snapshotButtonGroup.takeSnapshotButton.captureAndStoreHelpTextStringProperty' );
addToMapIfDefined( 'a11y_snapshotButtonGroup_takeSnapshotButton_accessibleHelpText', 'a11y.snapshotButtonGroup.takeSnapshotButton.accessibleHelpTextStringProperty' );
addToMapIfDefined( 'a11y_snapshotButtonGroup_takeSnapshotButton_accessibleContextResponse', 'a11y.snapshotButtonGroup.takeSnapshotButton.accessibleContextResponseStringProperty' );
addToMapIfDefined( 'a11y_snapshotButtonGroup_viewSnapshotsButton_accessibleName', 'a11y.snapshotButtonGroup.viewSnapshotsButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_snapshotButtonGroup_viewSnapshotsButton_accessibleHelpText', 'a11y.snapshotButtonGroup.viewSnapshotsButton.accessibleHelpTextStringProperty' );
addToMapIfDefined( 'a11y_soundToggle_label', 'a11y.soundToggle.labelStringProperty' );
addToMapIfDefined( 'a11y_soundToggle_alert_simSoundOn', 'a11y.soundToggle.alert.simSoundOnStringProperty' );
addToMapIfDefined( 'a11y_soundToggle_alert_simSoundOff', 'a11y.soundToggle.alert.simSoundOffStringProperty' );
addToMapIfDefined( 'a11y_keyboardHelpDialog_general_setValuesInKeypadDescription', 'a11y.keyboardHelpDialog.general.setValuesInKeypadDescriptionStringProperty' );
addToMapIfDefined( 'a11y_keyboardHelpDialog_comboBox_closeWithoutChanging', 'a11y.keyboardHelpDialog.comboBox.closeWithoutChangingStringProperty' );
addToMapIfDefined( 'a11y_keyboardHelpDialog_numberField_enterNumberDirectly', 'a11y.keyboardHelpDialog.numberField.enterNumberDirectlyStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_actionStatement', 'a11y.keyboard.helpPatterns.actionStatementStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_actionWithKeys', 'a11y.keyboard.helpPatterns.actionWithKeysStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_modifiersPlusKeys', 'a11y.keyboard.helpPatterns.modifiersPlusKeysStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_singleKey', 'a11y.keyboard.helpPatterns.singleKeyStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_multipleKeys', 'a11y.keyboard.helpPatterns.multipleKeysStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_twoItemList', 'a11y.keyboard.helpPatterns.twoItemListStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_serialList', 'a11y.keyboard.helpPatterns.serialListStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_listSeparatorPattern', 'a11y.keyboard.helpPatterns.listSeparatorPatternStringProperty' );
addToMapIfDefined( 'a11y_keyboard_helpPatterns_modifierSeparatorPattern', 'a11y.keyboard.helpPatterns.modifierSeparatorPatternStringProperty' );
addToMapIfDefined( 'a11y_keyboard_key_leftArrow', 'a11y.keyboard.key.leftArrowStringProperty' );
addToMapIfDefined( 'a11y_keyboard_key_rightArrow', 'a11y.keyboard.key.rightArrowStringProperty' );
addToMapIfDefined( 'a11y_keyboard_key_upArrow', 'a11y.keyboard.key.upArrowStringProperty' );
addToMapIfDefined( 'a11y_keyboard_key_downArrow', 'a11y.keyboard.key.downArrowStringProperty' );
addToMapIfDefined( 'a11y_keyboard_key_pageUp', 'a11y.keyboard.key.pageUpStringProperty' );
addToMapIfDefined( 'a11y_keyboard_key_pageDown', 'a11y.keyboard.key.pageDownStringProperty' );
addToMapIfDefined( 'a11y_keyboard_key_escape', 'a11y.keyboard.key.escapeStringProperty' );
addToMapIfDefined( 'a11y_keyboard_key_control', 'a11y.keyboard.key.controlStringProperty' );
addToMapIfDefined( 'a11y_keySets_arrowOrWASD', 'a11y.keySets.arrowOrWASDStringProperty' );
addToMapIfDefined( 'a11y_keySets_arrow', 'a11y.keySets.arrowStringProperty' );
addToMapIfDefined( 'a11y_keySets_leftRightOrUpDownArrows', 'a11y.keySets.leftRightOrUpDownArrowsStringProperty' );
addToMapIfDefined( 'a11y_keySets_leftRightArrows', 'a11y.keySets.leftRightArrowsStringProperty' );
addToMapIfDefined( 'a11y_keySets_leftOrRightArrows', 'a11y.keySets.leftOrRightArrowsStringProperty' );
addToMapIfDefined( 'a11y_keySets_upDownArrows', 'a11y.keySets.upDownArrowsStringProperty' );
addToMapIfDefined( 'a11y_keySets_upOrDownArrows', 'a11y.keySets.upOrDownArrowsStringProperty' );
addToMapIfDefined( 'a11y_keySets_wasd', 'a11y.keySets.wasdStringProperty' );
addToMapIfDefined( 'a11y_keySets_ad', 'a11y.keySets.adStringProperty' );
addToMapIfDefined( 'a11y_keySets_ws', 'a11y.keySets.wsStringProperty' );
addToMapIfDefined( 'a11y_keySets_leftRightOrAD', 'a11y.keySets.leftRightOrADStringProperty' );
addToMapIfDefined( 'a11y_keySets_upDownOrWS', 'a11y.keySets.upDownOrWSStringProperty' );
addToMapIfDefined( 'a11y_eraserButton_accessibleName', 'a11y.eraserButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_timerToggleButton_accessibleNameOn', 'a11y.timerToggleButton.accessibleNameOnStringProperty' );
addToMapIfDefined( 'a11y_timerToggleButton_accessibleNameOff', 'a11y.timerToggleButton.accessibleNameOffStringProperty' );
addToMapIfDefined( 'a11y_playControlButton_play', 'a11y.playControlButton.playStringProperty' );
addToMapIfDefined( 'a11y_playControlButton_pause', 'a11y.playControlButton.pauseStringProperty' );
addToMapIfDefined( 'a11y_playControlButton_stop', 'a11y.playControlButton.stopStringProperty' );
addToMapIfDefined( 'a11y_playPauseButton_playingAccessibleContextResponse', 'a11y.playPauseButton.playingAccessibleContextResponseStringProperty' );
addToMapIfDefined( 'a11y_playPauseButton_pausedAccessibleContextResponse', 'a11y.playPauseButton.pausedAccessibleContextResponseStringProperty' );
addToMapIfDefined( 'a11y_stepBackwardButton_accessibleName', 'a11y.stepBackwardButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_stepBackwardButton_accessibleContextResponse', 'a11y.stepBackwardButton.accessibleContextResponseStringProperty' );
addToMapIfDefined( 'a11y_stepForwardButton_accessibleName', 'a11y.stepForwardButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_stepForwardButton_accessibleContextResponse', 'a11y.stepForwardButton.accessibleContextResponseStringProperty' );
addToMapIfDefined( 'a11y_stepButton_playingDescription', 'a11y.stepButton.playingDescriptionStringProperty' );
addToMapIfDefined( 'a11y_stepButton_pausedDescription', 'a11y.stepButton.pausedDescriptionStringProperty' );
addToMapIfDefined( 'a11y_timeControlNode_simSpeedDescription', 'a11y.timeControlNode.simSpeedDescriptionStringProperty' );
addToMapIfDefined( 'a11y_timeControlNode_accessibleHeading', 'a11y.timeControlNode.accessibleHeadingStringProperty' );
addToMapIfDefined( 'a11y_timeControlNode_simSpeeds', 'a11y.timeControlNode.simSpeedsStringProperty' );
addToMapIfDefined( 'a11y_playPauseStepButtonGroup_playingHelpText', 'a11y.playPauseStepButtonGroup.playingHelpTextStringProperty' );
addToMapIfDefined( 'a11y_playPauseStepButtonGroup_pausedHelpText', 'a11y.playPauseStepButtonGroup.pausedHelpTextStringProperty' );
addToMapIfDefined( 'a11y_restartButton_accessibleName', 'a11y.restartButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_zoomButtonGroup_zoomLevelResponse', 'a11y.zoomButtonGroup.zoomLevelResponseStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_down', 'a11y.movementAlerter.downStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_left', 'a11y.movementAlerter.leftStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_right', 'a11y.movementAlerter.rightStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_up', 'a11y.movementAlerter.upStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_upAndToTheRight', 'a11y.movementAlerter.upAndToTheRightStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_upAndToTheLeft', 'a11y.movementAlerter.upAndToTheLeftStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_downAndToTheRight', 'a11y.movementAlerter.downAndToTheRightStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_downAndToTheLeft', 'a11y.movementAlerter.downAndToTheLeftStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_leftBorderAlert', 'a11y.movementAlerter.leftBorderAlertStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_rightBorderAlert', 'a11y.movementAlerter.rightBorderAlertStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_topBorderAlert', 'a11y.movementAlerter.topBorderAlertStringProperty' );
addToMapIfDefined( 'a11y_movementAlerter_bottomBorderAlert', 'a11y.movementAlerter.bottomBorderAlertStringProperty' );
addToMapIfDefined( 'a11y_grabDrag_movable', 'a11y.grabDrag.movableStringProperty' );
addToMapIfDefined( 'a11y_grabDrag_button', 'a11y.grabDrag.buttonStringProperty' );
addToMapIfDefined( 'a11y_grabDrag_defaultObjectToGrab', 'a11y.grabDrag.defaultObjectToGrabStringProperty' );
addToMapIfDefined( 'a11y_grabDrag_released', 'a11y.grabDrag.releasedStringProperty' );
addToMapIfDefined( 'a11y_grabDrag_grabbed', 'a11y.grabDrag.grabbedStringProperty' );
addToMapIfDefined( 'a11y_grabDrag_spaceToGrabOrRelease', 'a11y.grabDrag.spaceToGrabOrReleaseStringProperty' );
addToMapIfDefined( 'a11y_groupSort_sortable', 'a11y.groupSort.sortableStringProperty' );
addToMapIfDefined( 'a11y_groupSort_navigable', 'a11y.groupSort.navigableStringProperty' );
addToMapIfDefined( 'a11y_groupSort_grabbedAccessibleObjectResponse', 'a11y.groupSort.grabbedAccessibleObjectResponseStringProperty' );
addToMapIfDefined( 'a11y_groupSort_releasedAccessibleObjectResponse', 'a11y.groupSort.releasedAccessibleObjectResponseStringProperty' );
addToMapIfDefined( 'a11y_voicing_grabbedAlert', 'a11y.voicing.grabbedAlertStringProperty' );
addToMapIfDefined( 'a11y_voicing_draggableAlert', 'a11y.voicing.draggableAlertStringProperty' );
addToMapIfDefined( 'a11y_close', 'a11y.closeStringProperty' );
addToMapIfDefined( 'a11y_zoomIn', 'a11y.zoomInStringProperty' );
addToMapIfDefined( 'a11y_zoomOut', 'a11y.zoomOutStringProperty' );
addToMapIfDefined( 'a11y_measuringTape_accessibleHeading', 'a11y.measuringTape.accessibleHeadingStringProperty' );
addToMapIfDefined( 'a11y_measuringTape_base_accessibleName', 'a11y.measuringTape.base.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_measuringTape_tip_accessibleName', 'a11y.measuringTape.tip.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_info', 'a11y.infoStringProperty' );
addToMapIfDefined( 'a11y_offScaleIndicator_pointsOffScaleUp', 'a11y.offScaleIndicator.pointsOffScaleUpStringProperty' );
addToMapIfDefined( 'a11y_offScaleIndicator_pointsOffScaleDown', 'a11y.offScaleIndicator.pointsOffScaleDownStringProperty' );
addToMapIfDefined( 'a11y_offScaleIndicator_pointsOffScaleLeft', 'a11y.offScaleIndicator.pointsOffScaleLeftStringProperty' );
addToMapIfDefined( 'a11y_offScaleIndicator_pointsOffScaleRight', 'a11y.offScaleIndicator.pointsOffScaleRightStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_accessibleHeading', 'a11y.stopwatch.accessibleHeadingStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_accessibleHelpText', 'a11y.stopwatch.accessibleHelpTextStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_accessibleName', 'a11y.stopwatch.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_units_seconds_seconds', 'a11y.stopwatch.units.seconds.secondsStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_units_seconds_pattern', 'a11y.stopwatch.units.seconds.patternStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_units_minutesAndSeconds_pattern', 'a11y.stopwatch.units.minutesAndSeconds.patternStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_units_valueUnits_pattern', 'a11y.stopwatch.units.valueUnits.patternStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_resetButton_accessibleName', 'a11y.stopwatch.resetButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_resetButton_accessibleContextResponse', 'a11y.stopwatch.resetButton.accessibleContextResponseStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_playButton_accessibleName', 'a11y.stopwatch.playButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_stopwatch_pauseButton_accessibleName', 'a11y.stopwatch.pauseButton.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_negativeNumber', 'a11y.negativeNumberStringProperty' );
addToMapIfDefined( 'a11y_scientificNotation', 'a11y.scientificNotationStringProperty' );
addToMapIfDefined( 'a11y_units_centimeters_symbol', 'a11y.units.centimeters.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_centimeters_pattern', 'a11y.units.centimeters.patternStringProperty' );
addToMapIfDefined( 'a11y_units_centimetersSquared_symbol', 'a11y.units.centimetersSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_centimetersSquared_pattern', 'a11y.units.centimetersSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_hertz_symbol', 'a11y.units.hertz.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_hertz_pattern', 'a11y.units.hertz.patternStringProperty' );
addToMapIfDefined( 'a11y_units_percent_symbol', 'a11y.units.percent.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_percent_pattern', 'a11y.units.percent.patternStringProperty' );
addToMapIfDefined( 'a11y_units_seconds_symbol', 'a11y.units.seconds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_seconds_pattern', 'a11y.units.seconds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_milliseconds_symbol', 'a11y.units.milliseconds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_milliseconds_pattern', 'a11y.units.milliseconds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_microseconds_symbol', 'a11y.units.microseconds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_microseconds_pattern', 'a11y.units.microseconds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_femtoseconds_symbol', 'a11y.units.femtoseconds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_femtoseconds_pattern', 'a11y.units.femtoseconds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_kilopascals_symbol', 'a11y.units.kilopascals.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_kilopascals_pattern', 'a11y.units.kilopascals.patternStringProperty' );
addToMapIfDefined( 'a11y_units_amperes_symbol', 'a11y.units.amperes.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_amperes_pattern', 'a11y.units.amperes.patternStringProperty' );
addToMapIfDefined( 'a11y_units_volts_symbol', 'a11y.units.volts.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_volts_pattern', 'a11y.units.volts.patternStringProperty' );
addToMapIfDefined( 'a11y_units_newtons_symbol', 'a11y.units.newtons.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_newtons_pattern', 'a11y.units.newtons.patternStringProperty' );
addToMapIfDefined( 'a11y_units_watts_symbol', 'a11y.units.watts.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_watts_pattern', 'a11y.units.watts.patternStringProperty' );
addToMapIfDefined( 'a11y_units_joules_symbol', 'a11y.units.joules.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_joules_pattern', 'a11y.units.joules.patternStringProperty' );
addToMapIfDefined( 'a11y_units_kelvin_symbol', 'a11y.units.kelvin.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_kelvin_pattern', 'a11y.units.kelvin.patternStringProperty' );
addToMapIfDefined( 'a11y_units_degrees_symbol', 'a11y.units.degrees.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_degrees_pattern', 'a11y.units.degrees.patternStringProperty' );
addToMapIfDefined( 'a11y_units_degreesCelsius_symbol', 'a11y.units.degreesCelsius.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_degreesCelsius_pattern', 'a11y.units.degreesCelsius.patternStringProperty' );
addToMapIfDefined( 'a11y_units_degreesFahrenheit_symbol', 'a11y.units.degreesFahrenheit.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_degreesFahrenheit_pattern', 'a11y.units.degreesFahrenheit.patternStringProperty' );
addToMapIfDefined( 'a11y_units_liters_symbol', 'a11y.units.liters.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_liters_pattern', 'a11y.units.liters.patternStringProperty' );
addToMapIfDefined( 'a11y_units_litersPerSecond_symbol', 'a11y.units.litersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_litersPerSecond_pattern', 'a11y.units.litersPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_meters_symbol', 'a11y.units.meters.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_meters_pattern', 'a11y.units.meters.patternStringProperty' );
addToMapIfDefined( 'a11y_units_metersPerSecond_symbol', 'a11y.units.metersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_metersPerSecond_pattern', 'a11y.units.metersPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_metersPerSecondSquared_symbol', 'a11y.units.metersPerSecondSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_metersPerSecondSquared_pattern', 'a11y.units.metersPerSecondSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_metersPerSecondPerSecond_symbol', 'a11y.units.metersPerSecondPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_metersPerSecondPerSecond_pattern', 'a11y.units.metersPerSecondPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_grams_symbol', 'a11y.units.grams.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_grams_pattern', 'a11y.units.grams.patternStringProperty' );
addToMapIfDefined( 'a11y_units_kilograms_symbol', 'a11y.units.kilograms.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_kilograms_pattern', 'a11y.units.kilograms.patternStringProperty' );
addToMapIfDefined( 'a11y_units_kilogramsPerLiter_symbol', 'a11y.units.kilogramsPerLiter.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_kilogramsPerLiter_pattern', 'a11y.units.kilogramsPerLiter.patternStringProperty' );
addToMapIfDefined( 'a11y_units_kilogramsPerCubicMeter_symbol', 'a11y.units.kilogramsPerCubicMeter.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_kilogramsPerCubicMeter_pattern', 'a11y.units.kilogramsPerCubicMeter.patternStringProperty' );
addToMapIfDefined( 'a11y_units_nanometers_symbol', 'a11y.units.nanometers.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_nanometers_pattern', 'a11y.units.nanometers.patternStringProperty' );
addToMapIfDefined( 'a11y_units_nanometersPerPicosecond_symbol', 'a11y.units.nanometersPerPicosecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_nanometersPerPicosecond_pattern', 'a11y.units.nanometersPerPicosecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_kilometersPerSecond_symbol', 'a11y.units.kilometersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_kilometersPerSecond_pattern', 'a11y.units.kilometersPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_picometers_symbol', 'a11y.units.picometers.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_picometers_pattern', 'a11y.units.picometers.patternStringProperty' );
addToMapIfDefined( 'a11y_units_picometersPerSecond_symbol', 'a11y.units.picometersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_picometersPerSecond_pattern', 'a11y.units.picometersPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_picometersPerSecondSquared_symbol', 'a11y.units.picometersPerSecondSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_picometersPerSecondSquared_pattern', 'a11y.units.picometersPerSecondSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_nanoseconds_symbol', 'a11y.units.nanoseconds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_nanoseconds_pattern', 'a11y.units.nanoseconds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_picoseconds_symbol', 'a11y.units.picoseconds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_picoseconds_pattern', 'a11y.units.picoseconds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_molarAbsorptivity_symbol', 'a11y.units.molarAbsorptivity.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_molarAbsorptivity_pattern', 'a11y.units.molarAbsorptivity.patternStringProperty' );
addToMapIfDefined( 'a11y_units_ohms_symbol', 'a11y.units.ohms.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_ohms_pattern', 'a11y.units.ohms.patternStringProperty' );
addToMapIfDefined( 'a11y_units_ohmCentimeters_symbol', 'a11y.units.ohmCentimeters.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_ohmCentimeters_pattern', 'a11y.units.ohmCentimeters.patternStringProperty' );
addToMapIfDefined( 'a11y_units_millivolts_symbol', 'a11y.units.millivolts.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_millivolts_pattern', 'a11y.units.millivolts.patternStringProperty' );
addToMapIfDefined( 'a11y_units_milliamperes_symbol', 'a11y.units.milliamperes.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_milliamperes_pattern', 'a11y.units.milliamperes.patternStringProperty' );
addToMapIfDefined( 'a11y_units_microamperes_symbol', 'a11y.units.microamperes.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_microamperes_pattern', 'a11y.units.microamperes.patternStringProperty' );
addToMapIfDefined( 'a11y_units_farads_symbol', 'a11y.units.farads.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_farads_pattern', 'a11y.units.farads.patternStringProperty' );
addToMapIfDefined( 'a11y_units_webers_symbol', 'a11y.units.webers.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_webers_pattern', 'a11y.units.webers.patternStringProperty' );
addToMapIfDefined( 'a11y_units_gauss_symbol', 'a11y.units.gauss.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_gauss_pattern', 'a11y.units.gauss.patternStringProperty' );
addToMapIfDefined( 'a11y_units_pascalSeconds_symbol', 'a11y.units.pascalSeconds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_pascalSeconds_pattern', 'a11y.units.pascalSeconds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_newtonsPerMeter_symbol', 'a11y.units.newtonsPerMeter.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_newtonsPerMeter_pattern', 'a11y.units.newtonsPerMeter.patternStringProperty' );
addToMapIfDefined( 'a11y_units_newtonSecondsPerMeter_symbol', 'a11y.units.newtonSecondsPerMeter.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_newtonSecondsPerMeter_pattern', 'a11y.units.newtonSecondsPerMeter.patternStringProperty' );
addToMapIfDefined( 'a11y_units_moles_symbol', 'a11y.units.moles.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_moles_pattern', 'a11y.units.moles.patternStringProperty' );
addToMapIfDefined( 'a11y_units_molesPerSecond_symbol', 'a11y.units.molesPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_molesPerSecond_pattern', 'a11y.units.molesPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_molar_symbol', 'a11y.units.molar.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_molar_pattern', 'a11y.units.molar.patternStringProperty' );
addToMapIfDefined( 'a11y_units_molesPerLiter_symbol', 'a11y.units.molesPerLiter.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_molesPerLiter_pattern', 'a11y.units.molesPerLiter.patternStringProperty' );
addToMapIfDefined( 'a11y_units_radians_symbol', 'a11y.units.radians.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_radians_pattern', 'a11y.units.radians.patternStringProperty' );
addToMapIfDefined( 'a11y_units_radiansPerSecond_symbol', 'a11y.units.radiansPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_radiansPerSecond_pattern', 'a11y.units.radiansPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_radiansPerSecondSquared_symbol', 'a11y.units.radiansPerSecondSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_radiansPerSecondSquared_pattern', 'a11y.units.radiansPerSecondSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_years_symbol', 'a11y.units.years.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_years_pattern', 'a11y.units.years.patternStringProperty' );
addToMapIfDefined( 'a11y_units_astronomicalUnits_symbol', 'a11y.units.astronomicalUnits.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_astronomicalUnits_pattern', 'a11y.units.astronomicalUnits.patternStringProperty' );
addToMapIfDefined( 'a11y_units_astronomicalUnitsSquared_symbol', 'a11y.units.astronomicalUnitsSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_astronomicalUnitsSquared_pattern', 'a11y.units.astronomicalUnitsSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_viewCoordinatesPerSecond_symbol', 'a11y.units.viewCoordinatesPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_viewCoordinatesPerSecond_pattern', 'a11y.units.viewCoordinatesPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_atomicMassUnits_symbol', 'a11y.units.atomicMassUnits.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_atomicMassUnits_pattern', 'a11y.units.atomicMassUnits.patternStringProperty' );
addToMapIfDefined( 'a11y_units_coulombs_symbol', 'a11y.units.coulombs.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_coulombs_pattern', 'a11y.units.coulombs.patternStringProperty' );
addToMapIfDefined( 'a11y_units_cubicMeters_symbol', 'a11y.units.cubicMeters.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_cubicMeters_pattern', 'a11y.units.cubicMeters.patternStringProperty' );
addToMapIfDefined( 'a11y_units_cubicPicometers_symbol', 'a11y.units.cubicPicometers.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_cubicPicometers_pattern', 'a11y.units.cubicPicometers.patternStringProperty' );
addToMapIfDefined( 'a11y_units_electronVolt_symbol', 'a11y.units.electronVolt.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_electronVolt_pattern', 'a11y.units.electronVolt.patternStringProperty' );
addToMapIfDefined( 'a11y_units_millimeters_symbol', 'a11y.units.millimeters.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_millimeters_pattern', 'a11y.units.millimeters.patternStringProperty' );
addToMapIfDefined( 'a11y_units_micrometers_symbol', 'a11y.units.micrometers.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_micrometers_pattern', 'a11y.units.micrometers.patternStringProperty' );
addToMapIfDefined( 'a11y_units_particlesPerPicosecond_symbol', 'a11y.units.particlesPerPicosecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_particlesPerPicosecond_pattern', 'a11y.units.particlesPerPicosecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_photonsPerSecond_symbol', 'a11y.units.photonsPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_photonsPerSecond_pattern', 'a11y.units.photonsPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_revolutionsPerMinute_symbol', 'a11y.units.revolutionsPerMinute.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_revolutionsPerMinute_pattern', 'a11y.units.revolutionsPerMinute.patternStringProperty' );
addToMapIfDefined( 'a11y_units_atmospheres_symbol', 'a11y.units.atmospheres.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_atmospheres_pattern', 'a11y.units.atmospheres.patternStringProperty' );
addToMapIfDefined( 'a11y_units_kilogramMetersPerSecond_symbol', 'a11y.units.kilogramMetersPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_kilogramMetersPerSecond_pattern', 'a11y.units.kilogramMetersPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_picometersPerPicosecond_symbol', 'a11y.units.picometersPerPicosecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_picometersPerPicosecond_pattern', 'a11y.units.picometersPerPicosecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_electronMasses_symbol', 'a11y.units.electronMasses.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_electronMasses_pattern', 'a11y.units.electronMasses.patternStringProperty' );
addToMapIfDefined( 'a11y_units_electronVolts_symbol', 'a11y.units.electronVolts.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_electronVolts_pattern', 'a11y.units.electronVolts.patternStringProperty' );
addToMapIfDefined( 'a11y_units_electronVoltsPerNanometerSquared_symbol', 'a11y.units.electronVoltsPerNanometerSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_electronVoltsPerNanometerSquared_pattern', 'a11y.units.electronVoltsPerNanometerSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_inverseFemtoseconds_symbol', 'a11y.units.inverseFemtoseconds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_inverseFemtoseconds_pattern', 'a11y.units.inverseFemtoseconds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_inverseNanometers_symbol', 'a11y.units.inverseNanometers.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_inverseNanometers_pattern', 'a11y.units.inverseNanometers.patternStringProperty' );
addToMapIfDefined( 'a11y_units_inverseSquareRootNanometers_symbol', 'a11y.units.inverseSquareRootNanometers.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_inverseSquareRootNanometers_pattern', 'a11y.units.inverseSquareRootNanometers.patternStringProperty' );
addToMapIfDefined( 'a11y_units_voltsPerNanometer_symbol', 'a11y.units.voltsPerNanometer.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_voltsPerNanometer_pattern', 'a11y.units.voltsPerNanometer.patternStringProperty' );
addToMapIfDefined( 'a11y_units_feet_symbol', 'a11y.units.feet.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_feet_pattern', 'a11y.units.feet.patternStringProperty' );
addToMapIfDefined( 'a11y_units_feetPerSecond_symbol', 'a11y.units.feetPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_feetPerSecond_pattern', 'a11y.units.feetPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_feetPerSecondSquared_symbol', 'a11y.units.feetPerSecondSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_feetPerSecondSquared_pattern', 'a11y.units.feetPerSecondSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_feetSquared_symbol', 'a11y.units.feetSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_feetSquared_pattern', 'a11y.units.feetSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_cubicFeetPerSecond_symbol', 'a11y.units.cubicFeetPerSecond.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_cubicFeetPerSecond_pattern', 'a11y.units.cubicFeetPerSecond.patternStringProperty' );
addToMapIfDefined( 'a11y_units_cubicFeetPerSecondPerFootSquared_symbol', 'a11y.units.cubicFeetPerSecondPerFootSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_cubicFeetPerSecondPerFootSquared_pattern', 'a11y.units.cubicFeetPerSecondPerFootSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_litersPerSecondPerMeterSquared_symbol', 'a11y.units.litersPerSecondPerMeterSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_litersPerSecondPerMeterSquared_pattern', 'a11y.units.litersPerSecondPerMeterSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_metersSquared_symbol', 'a11y.units.metersSquared.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_metersSquared_pattern', 'a11y.units.metersSquared.patternStringProperty' );
addToMapIfDefined( 'a11y_units_pounds_symbol', 'a11y.units.pounds.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_pounds_pattern', 'a11y.units.pounds.patternStringProperty' );
addToMapIfDefined( 'a11y_units_poundsPerCubicFoot_symbol', 'a11y.units.poundsPerCubicFoot.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_poundsPerCubicFoot_pattern', 'a11y.units.poundsPerCubicFoot.patternStringProperty' );
addToMapIfDefined( 'a11y_units_poundsPerSquareInch_symbol', 'a11y.units.poundsPerSquareInch.symbolStringProperty' );
addToMapIfDefined( 'a11y_units_poundsPerSquareInch_pattern', 'a11y.units.poundsPerSquareInch.patternStringProperty' );
addToMapIfDefined( 'a11y_numberField_accessibleRoleDescription', 'a11y.numberField.accessibleRoleDescriptionStringProperty' );
addToMapIfDefined( 'a11y_numberField_invalidEntryContextResponse', 'a11y.numberField.invalidEntryContextResponseStringProperty' );
addToMapIfDefined( 'a11y_numberField_rejectedEntryContextResponse', 'a11y.numberField.rejectedEntryContextResponseStringProperty' );
addToMapIfDefined( 'a11y_numberField_flaggedEntryContextResponse', 'a11y.numberField.flaggedEntryContextResponseStringProperty' );
addToMapIfDefined( 'a11y_numberField_clampedToMaxContextResponse', 'a11y.numberField.clampedToMaxContextResponseStringProperty' );
addToMapIfDefined( 'a11y_numberField_clampedToMinContextResponse', 'a11y.numberField.clampedToMinContextResponseStringProperty' );
addToMapIfDefined( 'a11y_numberField_emptyObjectResponse', 'a11y.numberField.emptyObjectResponseStringProperty' );

// A function that creates contents for a new Fluent file, which will be needed if any string changes.
const createFluentFile = (): string => {
  let ftl = '';
  for (const [key, stringProperty] of fluentKeyToStringPropertyMap.entries()) {
    ftl += `${key} = ${FluentLibrary.formatMultilineForFtl( stringProperty.value )}\n`;
  }
  return ftl;
};

const fluentSupport = new FluentContainer( createFluentFile, Array.from(fluentKeyToStringPropertyMap.values()) );

const SceneryPhetFluent = {
  "scenery-phet": {
    titleStringProperty: get( SceneryPhetStrings, 'scenery-phet.titleStringProperty' )
  },
  screen: {
    buttonsStringProperty: get( SceneryPhetStrings, 'screen.buttonsStringProperty' ),
    componentsStringProperty: get( SceneryPhetStrings, 'screen.componentsStringProperty' ),
    dialogsStringProperty: get( SceneryPhetStrings, 'screen.dialogsStringProperty' ),
    keyboardStringProperty: get( SceneryPhetStrings, 'screen.keyboardStringProperty' ),
    slidersStringProperty: get( SceneryPhetStrings, 'screen.slidersStringProperty' ),
    spinnersStringProperty: get( SceneryPhetStrings, 'screen.spinnersStringProperty' )
  },
  WavelengthSlider: {
    pattern_0wavelength_1unitsStringProperty: get( SceneryPhetStrings, 'WavelengthSlider.pattern_0wavelength_1unitsStringProperty' )
  },
  frequencyUnitsPatternStringProperty: get( SceneryPhetStrings, 'frequencyUnitsPatternStringProperty' ),
  stopwatchValueUnitsPatternStringProperty: get( SceneryPhetStrings, 'stopwatchValueUnitsPatternStringProperty' ),
  units_nmStringProperty: get( SceneryPhetStrings, 'units_nmStringProperty' ),
  shortCircuitStringProperty: get( SceneryPhetStrings, 'shortCircuitStringProperty' ),
  heatStringProperty: get( SceneryPhetStrings, 'heatStringProperty' ),
  coolStringProperty: get( SceneryPhetStrings, 'coolStringProperty' ),
  key: {
    tabStringProperty: get( SceneryPhetStrings, 'key.tabStringProperty' ),
    shiftStringProperty: get( SceneryPhetStrings, 'key.shiftStringProperty' ),
    altStringProperty: get( SceneryPhetStrings, 'key.altStringProperty' ),
    optionStringProperty: get( SceneryPhetStrings, 'key.optionStringProperty' ),
    capsLockStringProperty: get( SceneryPhetStrings, 'key.capsLockStringProperty' ),
    enterStringProperty: get( SceneryPhetStrings, 'key.enterStringProperty' ),
    returnStringProperty: get( SceneryPhetStrings, 'key.returnStringProperty' ),
    backspaceStringProperty: get( SceneryPhetStrings, 'key.backspaceStringProperty' ),
    deleteStringProperty: get( SceneryPhetStrings, 'key.deleteStringProperty' ),
    spaceStringProperty: get( SceneryPhetStrings, 'key.spaceStringProperty' ),
    escStringProperty: get( SceneryPhetStrings, 'key.escStringProperty' ),
    fnStringProperty: get( SceneryPhetStrings, 'key.fnStringProperty' ),
    pageUpStringProperty: get( SceneryPhetStrings, 'key.pageUpStringProperty' ),
    pageDownStringProperty: get( SceneryPhetStrings, 'key.pageDownStringProperty' ),
    homeStringProperty: get( SceneryPhetStrings, 'key.homeStringProperty' ),
    endStringProperty: get( SceneryPhetStrings, 'key.endStringProperty' ),
    aStringProperty: get( SceneryPhetStrings, 'key.aStringProperty' ),
    bStringProperty: get( SceneryPhetStrings, 'key.bStringProperty' ),
    cStringProperty: get( SceneryPhetStrings, 'key.cStringProperty' ),
    dStringProperty: get( SceneryPhetStrings, 'key.dStringProperty' ),
    eStringProperty: get( SceneryPhetStrings, 'key.eStringProperty' ),
    fStringProperty: get( SceneryPhetStrings, 'key.fStringProperty' ),
    gStringProperty: get( SceneryPhetStrings, 'key.gStringProperty' ),
    hStringProperty: get( SceneryPhetStrings, 'key.hStringProperty' ),
    iStringProperty: get( SceneryPhetStrings, 'key.iStringProperty' ),
    jStringProperty: get( SceneryPhetStrings, 'key.jStringProperty' ),
    kStringProperty: get( SceneryPhetStrings, 'key.kStringProperty' ),
    lStringProperty: get( SceneryPhetStrings, 'key.lStringProperty' ),
    mStringProperty: get( SceneryPhetStrings, 'key.mStringProperty' ),
    nStringProperty: get( SceneryPhetStrings, 'key.nStringProperty' ),
    oStringProperty: get( SceneryPhetStrings, 'key.oStringProperty' ),
    pStringProperty: get( SceneryPhetStrings, 'key.pStringProperty' ),
    qStringProperty: get( SceneryPhetStrings, 'key.qStringProperty' ),
    rStringProperty: get( SceneryPhetStrings, 'key.rStringProperty' ),
    sStringProperty: get( SceneryPhetStrings, 'key.sStringProperty' ),
    tStringProperty: get( SceneryPhetStrings, 'key.tStringProperty' ),
    uStringProperty: get( SceneryPhetStrings, 'key.uStringProperty' ),
    vStringProperty: get( SceneryPhetStrings, 'key.vStringProperty' ),
    wStringProperty: get( SceneryPhetStrings, 'key.wStringProperty' ),
    xStringProperty: get( SceneryPhetStrings, 'key.xStringProperty' ),
    yStringProperty: get( SceneryPhetStrings, 'key.yStringProperty' ),
    zStringProperty: get( SceneryPhetStrings, 'key.zStringProperty' ),
    zeroStringProperty: get( SceneryPhetStrings, 'key.zeroStringProperty' ),
    oneStringProperty: get( SceneryPhetStrings, 'key.oneStringProperty' ),
    twoStringProperty: get( SceneryPhetStrings, 'key.twoStringProperty' ),
    threeStringProperty: get( SceneryPhetStrings, 'key.threeStringProperty' ),
    fourStringProperty: get( SceneryPhetStrings, 'key.fourStringProperty' ),
    fiveStringProperty: get( SceneryPhetStrings, 'key.fiveStringProperty' ),
    sixStringProperty: get( SceneryPhetStrings, 'key.sixStringProperty' ),
    sevenStringProperty: get( SceneryPhetStrings, 'key.sevenStringProperty' ),
    eightStringProperty: get( SceneryPhetStrings, 'key.eightStringProperty' ),
    nineStringProperty: get( SceneryPhetStrings, 'key.nineStringProperty' ),
    toGrabOrReleaseStringProperty: get( SceneryPhetStrings, 'key.toGrabOrReleaseStringProperty' )
  },
  webglWarning: {
    titleStringProperty: get( SceneryPhetStrings, 'webglWarning.titleStringProperty' ),
    bodyStringProperty: get( SceneryPhetStrings, 'webglWarning.bodyStringProperty' ),
    contextLossFailureStringProperty: get( SceneryPhetStrings, 'webglWarning.contextLossFailureStringProperty' ),
    contextLossReloadStringProperty: get( SceneryPhetStrings, 'webglWarning.contextLossReloadStringProperty' ),
    ie11StencilBodyStringProperty: get( SceneryPhetStrings, 'webglWarning.ie11StencilBodyStringProperty' )
  },
  keyboardHelpDialog: {
    sliderControlsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.sliderControlsStringProperty' ),
    adjustSliderStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.adjustSliderStringProperty' ),
    spinnerControlsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.spinnerControlsStringProperty' ),
    adjustInSmallerStepsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.adjustInSmallerStepsStringProperty' ),
    adjustInLargerStepsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.adjustInLargerStepsStringProperty' ),
    jumpToMinimumStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.jumpToMinimumStringProperty' ),
    jumpToMaximumStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.jumpToMaximumStringProperty' ),
    adjustStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.adjustStringProperty' ),
    sliderStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.sliderStringProperty' ),
    spinnerStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.spinnerStringProperty' ),
    heatCoolControlsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.heatCoolControlsStringProperty' ),
    maximumHeatStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.maximumHeatStringProperty' ),
    maximumCoolStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.maximumCoolStringProperty' ),
    heatCoolOffStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.heatCoolOffStringProperty' ),
    verbSliderPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.verbSliderPatternStringProperty' ),
    verbInSmallerStepsPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.verbInSmallerStepsPatternStringProperty' ),
    verbInLargerStepsPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.verbInLargerStepsPatternStringProperty' ),
    minimumStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.minimumStringProperty' ),
    maximumStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.maximumStringProperty' ),
    jumpToMinimumPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.jumpToMinimumPatternStringProperty' ),
    jumpToMaximumPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.jumpToMaximumPatternStringProperty' ),
    generalNavigationStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.generalNavigationStringProperty' ),
    basicActionsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.basicActionsStringProperty' ),
    moveToNextItemStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.moveToNextItemStringProperty' ),
    moveToPreviousItemStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.moveToPreviousItemStringProperty' ),
    moveToNextItemOrGroupStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.moveToNextItemOrGroupStringProperty' ),
    moveToPreviousItemOrGroupStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.moveToPreviousItemOrGroupStringProperty' ),
    pressButtonsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.pressButtonsStringProperty' ),
    moveBetweenItemsInAGroupStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.moveBetweenItemsInAGroupStringProperty' ),
    setValuesInKeypadStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.setValuesInKeypadStringProperty' ),
    resetAllStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.resetAllStringProperty' ),
    exitADialogStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.exitADialogStringProperty' ),
    toggleCheckboxesStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.toggleCheckboxesStringProperty' ),
    orStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.orStringProperty' ),
    hyphenStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.hyphenStringProperty' ),
    grabOrReleaseHeadingPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.grabOrReleaseHeadingPatternStringProperty' ),
    grabOrReleaseLabelPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.grabOrReleaseLabelPatternStringProperty' ),
    comboBox: {
      chooseAThingPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.comboBox.chooseAThingPatternStringProperty' ),
      headingStringStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.comboBox.headingStringStringProperty' ),
      _comment_0: new FluentComment( {"comment":"These descriptions are the same as the visual, but without the numbers. The numbers need to be","associatedKey":"popUpListPattern"} ),
      _comment_1: new FluentComment( {"comment":"displayed visually, but included in the string so that formatting can be localized.","associatedKey":"popUpListPattern"} ),
      _comment_2: new FluentComment( {"comment":"For the accessible content, the numbers are implicit in the accessible markup, so they are not included","associatedKey":"popUpListPattern"} ),
      _comment_3: new FluentComment( {"comment":"in the accessible descriptions. Unfortunately, this means that the strings cannot be shared.","associatedKey":"popUpListPattern"} ),
      popUpListPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.comboBox.popUpListPatternStringProperty' ),
      moveThroughPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.comboBox.moveThroughPatternStringProperty' ),
      chooseNewPatternStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.comboBox.chooseNewPatternStringProperty' ),
      closeWithoutChangingStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.comboBox.closeWithoutChangingStringProperty' ),
      optionsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.comboBox.optionsStringProperty' ),
      optionStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.comboBox.optionStringProperty' )
    },
    moveDraggableItemsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.moveDraggableItemsStringProperty' ),
    moveStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.moveStringProperty' ),
    moveSlowerStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.moveSlowerStringProperty' ),
    faucetControls: {
      faucetControlsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.faucetControls.faucetControlsStringProperty' ),
      adjustFaucetFlowStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.faucetControls.adjustFaucetFlowStringProperty' ),
      adjustInSmallerStepsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.faucetControls.adjustInSmallerStepsStringProperty' ),
      adjustInLargerStepsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.faucetControls.adjustInLargerStepsStringProperty' ),
      closeFaucetStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.faucetControls.closeFaucetStringProperty' ),
      openFaucetFullyStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.faucetControls.openFaucetFullyStringProperty' ),
      openFaucetBrieflyStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.faucetControls.openFaucetBrieflyStringProperty' )
    },
    timingControls: {
      timingControlsStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.timingControls.timingControlsStringProperty' ),
      pauseOrPlayActionStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.timingControls.pauseOrPlayActionStringProperty' )
    },
    _comment_0: new FluentComment( {"comment":"NumberField's role description replaces the screen reader's \"edit text\" and hints that arrow keys step.","associatedKey":"numberField"} ),
    numberField: {
      editableNumberFieldStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.numberField.editableNumberFieldStringProperty' ),
      _comment_0: new FluentComment( {"comment":"The digit keys have no icon or generated key description, so the row carries its own description.","associatedKey":"enterNumberDirectly"} ),
      enterNumberDirectlyStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.numberField.enterNumberDirectlyStringProperty' ),
      adjustDisplayedNumberStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.numberField.adjustDisplayedNumberStringProperty' ),
      jumpToStartOrEndOfNumberStringProperty: get( SceneryPhetStrings, 'keyboardHelpDialog.numberField.jumpToStartOrEndOfNumberStringProperty' )
    }
  },
  speed: {
    normalStringProperty: get( SceneryPhetStrings, 'speed.normalStringProperty' ),
    slowStringProperty: get( SceneryPhetStrings, 'speed.slowStringProperty' ),
    fastStringProperty: get( SceneryPhetStrings, 'speed.fastStringProperty' )
  },
  symbol: {
    ohmsStringProperty: get( SceneryPhetStrings, 'symbol.ohmsStringProperty' ),
    resistivityStringProperty: get( SceneryPhetStrings, 'symbol.resistivityStringProperty' )
  },
  comboBoxDisplay: {
    valueUnitsStringProperty: get( SceneryPhetStrings, 'comboBoxDisplay.valueUnitsStringProperty' )
  },
  wavelengthNMValuePatternStringProperty: get( SceneryPhetStrings, 'wavelengthNMValuePatternStringProperty' ),
  measuringTapeReadoutPatternStringProperty: get( SceneryPhetStrings, 'measuringTapeReadoutPatternStringProperty' ),
  wavelengthStringProperty: get( SceneryPhetStrings, 'wavelengthStringProperty' ),
  rulerCapitalizedStringProperty: get( SceneryPhetStrings, 'rulerCapitalizedStringProperty' ),
  rulerStringProperty: get( SceneryPhetStrings, 'rulerStringProperty' ),
  zeroStringProperty: get( SceneryPhetStrings, 'zeroStringProperty' ),
  oneStringProperty: get( SceneryPhetStrings, 'oneStringProperty' ),
  twoStringProperty: get( SceneryPhetStrings, 'twoStringProperty' ),
  threeStringProperty: get( SceneryPhetStrings, 'threeStringProperty' ),
  fourStringProperty: get( SceneryPhetStrings, 'fourStringProperty' ),
  fiveStringProperty: get( SceneryPhetStrings, 'fiveStringProperty' ),
  sixStringProperty: get( SceneryPhetStrings, 'sixStringProperty' ),
  sevenStringProperty: get( SceneryPhetStrings, 'sevenStringProperty' ),
  eightStringProperty: get( SceneryPhetStrings, 'eightStringProperty' ),
  nineStringProperty: get( SceneryPhetStrings, 'nineStringProperty' ),
  tenStringProperty: get( SceneryPhetStrings, 'tenStringProperty' ),
  offScaleIndicator: {
    pointsOffScaleStringProperty: get( SceneryPhetStrings, 'offScaleIndicator.pointsOffScaleStringProperty' )
  },
  ResetAllButton: {
    nameStringProperty: get( SceneryPhetStrings, 'ResetAllButton.nameStringProperty' ),
    name__commentStringProperty: get( SceneryPhetStrings, 'ResetAllButton.name__commentStringProperty' ),
    name__deprecatedStringProperty: get( SceneryPhetStrings, 'ResetAllButton.name__deprecatedStringProperty' )
  },
  SoundToggleButton: {
    nameStringProperty: get( SceneryPhetStrings, 'SoundToggleButton.nameStringProperty' ),
    name__commentStringProperty: get( SceneryPhetStrings, 'SoundToggleButton.name__commentStringProperty' ),
    name__deprecatedStringProperty: get( SceneryPhetStrings, 'SoundToggleButton.name__deprecatedStringProperty' )
  },
  scientificNotationStringProperty: get( SceneryPhetStrings, 'scientificNotationStringProperty' ),
  units: {
    centimeters: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.centimeters.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.centimeters.symbolPatternStringProperty' )
    },
    centimetersSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.centimetersSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.centimetersSquared.symbolPatternStringProperty' )
    },
    hertz: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.hertz.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.hertz.symbolPatternStringProperty' )
    },
    percent: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.percent.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.percent.symbolPatternStringProperty' )
    },
    seconds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.seconds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.seconds.symbolPatternStringProperty' )
    },
    milliseconds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.milliseconds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.milliseconds.symbolPatternStringProperty' )
    },
    microseconds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.microseconds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.microseconds.symbolPatternStringProperty' )
    },
    femtoseconds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.femtoseconds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.femtoseconds.symbolPatternStringProperty' )
    },
    amperes: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.amperes.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.amperes.symbolPatternStringProperty' )
    },
    volts: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.volts.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.volts.symbolPatternStringProperty' )
    },
    newtons: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.newtons.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.newtons.symbolPatternStringProperty' )
    },
    watts: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.watts.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.watts.symbolPatternStringProperty' )
    },
    joules: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.joules.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.joules.symbolPatternStringProperty' )
    },
    kelvin: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.kelvin.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.kelvin.symbolPatternStringProperty' )
    },
    degrees: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.degrees.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.degrees.symbolPatternStringProperty' )
    },
    degreesCelsius: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.degreesCelsius.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.degreesCelsius.symbolPatternStringProperty' )
    },
    degreesFahrenheit: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.degreesFahrenheit.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.degreesFahrenheit.symbolPatternStringProperty' )
    },
    liters: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.liters.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.liters.symbolPatternStringProperty' )
    },
    litersPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.litersPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.litersPerSecond.symbolPatternStringProperty' )
    },
    meters: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.meters.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.meters.symbolPatternStringProperty' )
    },
    metersPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.metersPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.metersPerSecond.symbolPatternStringProperty' )
    },
    metersPerSecondSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.metersPerSecondSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.metersPerSecondSquared.symbolPatternStringProperty' )
    },
    metersPerSecondPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.metersPerSecondPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.metersPerSecondPerSecond.symbolPatternStringProperty' )
    },
    grams: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.grams.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.grams.symbolPatternStringProperty' )
    },
    kilograms: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.kilograms.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.kilograms.symbolPatternStringProperty' )
    },
    kilogramsPerLiter: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.kilogramsPerLiter.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.kilogramsPerLiter.symbolPatternStringProperty' )
    },
    kilogramsPerCubicMeter: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.kilogramsPerCubicMeter.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.kilogramsPerCubicMeter.symbolPatternStringProperty' )
    },
    kilopascals: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.kilopascals.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.kilopascals.symbolPatternStringProperty' )
    },
    nanometers: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.nanometers.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.nanometers.symbolPatternStringProperty' )
    },
    nanometersPerPicosecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.nanometersPerPicosecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.nanometersPerPicosecond.symbolPatternStringProperty' )
    },
    kilometersPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.kilometersPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.kilometersPerSecond.symbolPatternStringProperty' )
    },
    picometers: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.picometers.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.picometers.symbolPatternStringProperty' )
    },
    picometersPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.picometersPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.picometersPerSecond.symbolPatternStringProperty' )
    },
    picometersPerSecondSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.picometersPerSecondSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.picometersPerSecondSquared.symbolPatternStringProperty' )
    },
    nanoseconds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.nanoseconds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.nanoseconds.symbolPatternStringProperty' )
    },
    picoseconds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.picoseconds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.picoseconds.symbolPatternStringProperty' )
    },
    molarAbsorptivity: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.molarAbsorptivity.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.molarAbsorptivity.symbolPatternStringProperty' )
    },
    ohms: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.ohms.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.ohms.symbolPatternStringProperty' )
    },
    ohmCentimeters: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.ohmCentimeters.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.ohmCentimeters.symbolPatternStringProperty' )
    },
    millivolts: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.millivolts.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.millivolts.symbolPatternStringProperty' )
    },
    milliamperes: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.milliamperes.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.milliamperes.symbolPatternStringProperty' )
    },
    microamperes: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.microamperes.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.microamperes.symbolPatternStringProperty' )
    },
    farads: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.farads.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.farads.symbolPatternStringProperty' )
    },
    webers: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.webers.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.webers.symbolPatternStringProperty' )
    },
    gauss: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.gauss.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.gauss.symbolPatternStringProperty' )
    },
    pascalSeconds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.pascalSeconds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.pascalSeconds.symbolPatternStringProperty' )
    },
    newtonsPerMeter: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.newtonsPerMeter.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.newtonsPerMeter.symbolPatternStringProperty' )
    },
    newtonSecondsPerMeter: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.newtonSecondsPerMeter.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.newtonSecondsPerMeter.symbolPatternStringProperty' )
    },
    moles: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.moles.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.moles.symbolPatternStringProperty' )
    },
    molesPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.molesPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.molesPerSecond.symbolPatternStringProperty' )
    },
    molar: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.molar.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.molar.symbolPatternStringProperty' )
    },
    molesPerLiter: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.molesPerLiter.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.molesPerLiter.symbolPatternStringProperty' )
    },
    radians: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.radians.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.radians.symbolPatternStringProperty' )
    },
    radiansPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.radiansPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.radiansPerSecond.symbolPatternStringProperty' )
    },
    radiansPerSecondSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.radiansPerSecondSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.radiansPerSecondSquared.symbolPatternStringProperty' )
    },
    years: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.years.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.years.symbolPatternStringProperty' )
    },
    astronomicalUnits: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.astronomicalUnits.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.astronomicalUnits.symbolPatternStringProperty' )
    },
    astronomicalUnitsSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.astronomicalUnitsSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.astronomicalUnitsSquared.symbolPatternStringProperty' )
    },
    viewCoordinatesPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.viewCoordinatesPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.viewCoordinatesPerSecond.symbolPatternStringProperty' )
    },
    atomicMassUnits: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.atomicMassUnits.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.atomicMassUnits.symbolPatternStringProperty' )
    },
    coulombs: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.coulombs.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.coulombs.symbolPatternStringProperty' )
    },
    cubicMeters: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.cubicMeters.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.cubicMeters.symbolPatternStringProperty' )
    },
    cubicPicometers: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.cubicPicometers.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.cubicPicometers.symbolPatternStringProperty' )
    },
    electronVolt: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.electronVolt.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.electronVolt.symbolPatternStringProperty' )
    },
    millimeters: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.millimeters.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.millimeters.symbolPatternStringProperty' )
    },
    micrometers: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.micrometers.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.micrometers.symbolPatternStringProperty' )
    },
    particlesPerPicosecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.particlesPerPicosecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.particlesPerPicosecond.symbolPatternStringProperty' )
    },
    photonsPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.photonsPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.photonsPerSecond.symbolPatternStringProperty' )
    },
    revolutionsPerMinute: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.revolutionsPerMinute.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.revolutionsPerMinute.symbolPatternStringProperty' )
    },
    atmospheres: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.atmospheres.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.atmospheres.symbolPatternStringProperty' )
    },
    kilogramMetersPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.kilogramMetersPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.kilogramMetersPerSecond.symbolPatternStringProperty' )
    },
    picometersPerPicosecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.picometersPerPicosecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.picometersPerPicosecond.symbolPatternStringProperty' )
    },
    electronMasses: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.electronMasses.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.electronMasses.symbolPatternStringProperty' )
    },
    electronVolts: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.electronVolts.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.electronVolts.symbolPatternStringProperty' )
    },
    electronVoltsPerNanometerSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.electronVoltsPerNanometerSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.electronVoltsPerNanometerSquared.symbolPatternStringProperty' )
    },
    inverseFemtoseconds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.inverseFemtoseconds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.inverseFemtoseconds.symbolPatternStringProperty' )
    },
    inverseNanometers: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.inverseNanometers.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.inverseNanometers.symbolPatternStringProperty' )
    },
    inverseSquareRootNanometers: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.inverseSquareRootNanometers.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.inverseSquareRootNanometers.symbolPatternStringProperty' )
    },
    voltsPerNanometer: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.voltsPerNanometer.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.voltsPerNanometer.symbolPatternStringProperty' )
    },
    feet: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.feet.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.feet.symbolPatternStringProperty' )
    },
    feetPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.feetPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.feetPerSecond.symbolPatternStringProperty' )
    },
    feetPerSecondSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.feetPerSecondSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.feetPerSecondSquared.symbolPatternStringProperty' )
    },
    feetSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.feetSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.feetSquared.symbolPatternStringProperty' )
    },
    cubicFeetPerSecond: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.cubicFeetPerSecond.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.cubicFeetPerSecond.symbolPatternStringProperty' )
    },
    cubicFeetPerSecondPerFootSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.cubicFeetPerSecondPerFootSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.cubicFeetPerSecondPerFootSquared.symbolPatternStringProperty' )
    },
    litersPerSecondPerMeterSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.litersPerSecondPerMeterSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.litersPerSecondPerMeterSquared.symbolPatternStringProperty' )
    },
    metersSquared: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.metersSquared.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.metersSquared.symbolPatternStringProperty' )
    },
    pounds: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.pounds.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.pounds.symbolPatternStringProperty' )
    },
    poundsPerCubicFoot: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.poundsPerCubicFoot.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.poundsPerCubicFoot.symbolPatternStringProperty' )
    },
    poundsPerSquareInch: {
      symbolStringProperty: get( SceneryPhetStrings, 'units.poundsPerSquareInch.symbolStringProperty' ),
      symbolPatternStringProperty: get( SceneryPhetStrings, 'units.poundsPerSquareInch.symbolPatternStringProperty' )
    }
  },
  _comment_0: new FluentComment( {"comment":"NumberField's role description replaces the screen reader's \"edit text\" and hints that arrow keys step.","associatedKey":"numberField"} ),
  numberField: {
    _comment_0: new FluentComment( {"comment":"The label NumberField.createRangeText produces. min and max are the ends of the allowed range, already formatted.","associatedKey":"rangePattern"} ),
    rangePatternStringProperty: get( SceneryPhetStrings, 'numberField.rangePatternStringProperty' ),
    _comment_1: new FluentComment( {"comment":"The button below the on-screen keypad that submits the typed value. A touch screen action, not a keyboard key.","associatedKey":"keypad"} ),
    keypad: {
      enterStringProperty: get( SceneryPhetStrings, 'numberField.keypad.enterStringProperty' )
    }
  },
  a11y: {
    simSection: {
      screenSummary: {
        multiScreenIntroStringProperty: get( SceneryPhetStrings, 'a11y.simSection.screenSummary.multiScreenIntroStringProperty' ),
        singleScreenIntroPatternStringProperty: get( SceneryPhetStrings, 'a11y.simSection.screenSummary.singleScreenIntroPatternStringProperty' ),
        keyboardShortcutsHintStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_simSection_screenSummary_keyboardShortcutsHint', get( SceneryPhetStrings, 'a11y.simSection.screenSummary.keyboardShortcutsHintStringProperty' ) )
      },
      playAreaStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_simSection_playArea', get( SceneryPhetStrings, 'a11y.simSection.playAreaStringProperty' ) ),
      controlAreaStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_simSection_controlArea', get( SceneryPhetStrings, 'a11y.simSection.controlAreaStringProperty' ) )
    },
    resetAll: {
      accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_resetAll_accessibleName', get( SceneryPhetStrings, 'a11y.resetAll.accessibleNameStringProperty' ) ),
      accessibleContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_resetAll_accessibleContextResponse', get( SceneryPhetStrings, 'a11y.resetAll.accessibleContextResponseStringProperty' ) )
    },
    snapshotButtonGroup: {
      _comment_0: new FluentComment( {"comment":"snapshotCount is the number currently stored, maxSnapshots is the maximum that can be stored, and","associatedKey":"takeSnapshotButton"} ),
      _comment_1: new FluentComment( {"comment":"snapshotCapacity describes UI state after taking a snapshot.","associatedKey":"takeSnapshotButton"} ),
      takeSnapshotButton: {
        accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_snapshotButtonGroup_takeSnapshotButton_accessibleName', get( SceneryPhetStrings, 'a11y.snapshotButtonGroup.takeSnapshotButton.accessibleNameStringProperty' ) ),
        _comment_0: new FluentComment( {"comment":"Internal helper used only by accessibleHelpText below. Keeping the maximum-capacity phrase in one pattern","associatedKey":"captureAndStoreHelpText"} ),
        _comment_1: new FluentComment( {"comment":"avoids duplicating it in every snapshotCount branch. maxSnapshots is the maximum number that can be stored.","associatedKey":"captureAndStoreHelpText"} ),
        captureAndStoreHelpText: new FluentPattern<{ maxSnapshots: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_snapshotButtonGroup_takeSnapshotButton_captureAndStoreHelpText', get( SceneryPhetStrings, 'a11y.snapshotButtonGroup.takeSnapshotButton.captureAndStoreHelpTextStringProperty' ), [{"name":"maxSnapshots","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] ),
        accessibleHelpText: new FluentPattern<{ maxSnapshots: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'>, snapshotCount: 0 | number | 'one' | number | 'other' | TReadOnlyProperty<0 | number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_snapshotButtonGroup_takeSnapshotButton_accessibleHelpText', get( SceneryPhetStrings, 'a11y.snapshotButtonGroup.takeSnapshotButton.accessibleHelpTextStringProperty' ), [{"name":"maxSnapshots","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]},{"name":"snapshotCount","variants":[0,{"type":"number","value":"one"},{"type":"number","value":"other"}]}] ),
        accessibleContextResponse: new FluentPattern<{ snapshotCapacity: 'maximumReached' | 'spaceAvailable' | TReadOnlyProperty<'maximumReached' | 'spaceAvailable'> }>( fluentSupport.bundleProperty, 'a11y_snapshotButtonGroup_takeSnapshotButton_accessibleContextResponse', get( SceneryPhetStrings, 'a11y.snapshotButtonGroup.takeSnapshotButton.accessibleContextResponseStringProperty' ), [{"name":"snapshotCapacity","variants":["maximumReached","spaceAvailable"]}] )
      },
      _comment_2: new FluentComment( {"comment":"Accessible content for viewing snapshots. snapshotCount is the number currently stored, including zero while","associatedKey":"viewSnapshotsButton"} ),
      _comment_3: new FluentComment( {"comment":"this button is disabled.","associatedKey":"viewSnapshotsButton"} ),
      viewSnapshotsButton: {
        accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_snapshotButtonGroup_viewSnapshotsButton_accessibleName', get( SceneryPhetStrings, 'a11y.snapshotButtonGroup.viewSnapshotsButton.accessibleNameStringProperty' ) ),
        accessibleHelpText: new FluentPattern<{ snapshotCount: 0 | number | 'one' | number | 'other' | TReadOnlyProperty<0 | number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_snapshotButtonGroup_viewSnapshotsButton_accessibleHelpText', get( SceneryPhetStrings, 'a11y.snapshotButtonGroup.viewSnapshotsButton.accessibleHelpTextStringProperty' ), [{"name":"snapshotCount","variants":[0,{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      }
    },
    soundToggle: {
      labelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_soundToggle_label', get( SceneryPhetStrings, 'a11y.soundToggle.labelStringProperty' ) ),
      alert: {
        simSoundOnStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_soundToggle_alert_simSoundOn', get( SceneryPhetStrings, 'a11y.soundToggle.alert.simSoundOnStringProperty' ) ),
        simSoundOffStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_soundToggle_alert_simSoundOff', get( SceneryPhetStrings, 'a11y.soundToggle.alert.simSoundOffStringProperty' ) )
      }
    },
    keyboardHelpDialog: {
      general: {
        setValuesInKeypadDescriptionStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboardHelpDialog_general_setValuesInKeypadDescription', get( SceneryPhetStrings, 'a11y.keyboardHelpDialog.general.setValuesInKeypadDescriptionStringProperty' ) )
      },
      comboBox: {
        _comment_0: new FluentComment( {"comment":"These descriptions are the same as the visual, but without the numbers. The numbers need to be","associatedKey":"popUpListPattern"} ),
        _comment_1: new FluentComment( {"comment":"displayed visually, but included in the string so that formatting can be localized.","associatedKey":"popUpListPattern"} ),
        _comment_2: new FluentComment( {"comment":"For the accessible content, the numbers are implicit in the accessible markup, so they are not included","associatedKey":"popUpListPattern"} ),
        _comment_3: new FluentComment( {"comment":"in the accessible descriptions. Unfortunately, this means that the strings cannot be shared.","associatedKey":"popUpListPattern"} ),
        popUpListPatternStringProperty: get( SceneryPhetStrings, 'a11y.keyboardHelpDialog.comboBox.popUpListPatternStringProperty' ),
        moveThroughPatternStringProperty: get( SceneryPhetStrings, 'a11y.keyboardHelpDialog.comboBox.moveThroughPatternStringProperty' ),
        chooseNewPatternStringProperty: get( SceneryPhetStrings, 'a11y.keyboardHelpDialog.comboBox.chooseNewPatternStringProperty' ),
        closeWithoutChangingStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboardHelpDialog_comboBox_closeWithoutChanging', get( SceneryPhetStrings, 'a11y.keyboardHelpDialog.comboBox.closeWithoutChangingStringProperty' ) )
      },
      _comment_0: new FluentComment( {"comment":"NumberField's role description replaces the screen reader's \"edit text\" and hints that arrow keys step.","associatedKey":"numberField"} ),
      numberField: {
        _comment_0: new FluentComment( {"comment":"The digit keys have no icon or generated key description, so the row carries its own description.","associatedKey":"enterNumberDirectly"} ),
        enterNumberDirectlyStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboardHelpDialog_numberField_enterNumberDirectly', get( SceneryPhetStrings, 'a11y.keyboardHelpDialog.numberField.enterNumberDirectlyStringProperty' ) )
      }
    },
    keyboard: {
      helpPatterns: {
        _comment_0: new FluentComment( {"comment":"A standalone action statement without modifier keys. This should not be used, but is","associatedKey":"actionStatement"} ),
        _comment_1: new FluentComment( {"comment":"used as a fallback case.","associatedKey":"actionStatement"} ),
        actionStatement: new FluentPattern<{ action: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_actionStatement', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.actionStatementStringProperty' ), [{"name":"action"}] ),
        _comment_2: new FluentComment( {"comment":"Combines an action with keys/modifiers in a single sentence.","associatedKey":"actionWithKeys"} ),
        actionWithKeys: new FluentPattern<{ action: FluentVariable, keys: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_actionWithKeys', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.actionWithKeysStringProperty' ), [{"name":"action"},{"name":"keys"}] ),
        _comment_3: new FluentComment( {"comment":"Combines modifiers plus a list of keys.","associatedKey":"modifiersPlusKeys"} ),
        modifiersPlusKeys: new FluentPattern<{ keys: FluentVariable, modifiers: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_modifiersPlusKeys', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.modifiersPlusKeysStringProperty' ), [{"name":"keys"},{"name":"modifiers"}] ),
        _comment_4: new FluentComment( {"comment":"Describes a single key or multiple keys. Used in other patterns, no punctuation.","associatedKey":"singleKey"} ),
        singleKey: new FluentPattern<{ keyLabel: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_singleKey', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.singleKeyStringProperty' ), [{"name":"keyLabel"}] ),
        multipleKeys: new FluentPattern<{ keyLabels: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_multipleKeys', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.multipleKeysStringProperty' ), [{"name":"keyLabels"}] ),
        _comment_5: new FluentComment( {"comment":"Lists of items - when there are two items there is no comma in english.","associatedKey":"twoItemList"} ),
        twoItemList: new FluentPattern<{ first: FluentVariable, second: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_twoItemList', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.twoItemListStringProperty' ), [{"name":"first"},{"name":"second"}] ),
        _comment_6: new FluentComment( {"comment":"Lists of items - when there are 3+, items is the joined prefix list, last is the final item.","associatedKey":"serialList"} ),
        serialList: new FluentPattern<{ items: FluentVariable, last: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_serialList', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.serialListStringProperty' ), [{"name":"items"},{"name":"last"}] ),
        _comment_7: new FluentComment( {"comment":"Pattern for lists of keys so they can be combined into a format like: 'A, B, C, D'","associatedKey":"listSeparatorPattern"} ),
        listSeparatorPattern: new FluentPattern<{ first: FluentVariable, second: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_listSeparatorPattern', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.listSeparatorPatternStringProperty' ), [{"name":"first"},{"name":"second"}] ),
        _comment_8: new FluentComment( {"comment":"For combining arbitrary items with 'plus' in between.","associatedKey":"modifierSeparatorPattern"} ),
        modifierSeparatorPattern: new FluentPattern<{ first: FluentVariable, second: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_keyboard_helpPatterns_modifierSeparatorPattern', get( SceneryPhetStrings, 'a11y.keyboard.helpPatterns.modifierSeparatorPatternStringProperty' ), [{"name":"first"},{"name":"second"}] )
      },
      key: {
        leftArrowStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboard_key_leftArrow', get( SceneryPhetStrings, 'a11y.keyboard.key.leftArrowStringProperty' ) ),
        rightArrowStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboard_key_rightArrow', get( SceneryPhetStrings, 'a11y.keyboard.key.rightArrowStringProperty' ) ),
        upArrowStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboard_key_upArrow', get( SceneryPhetStrings, 'a11y.keyboard.key.upArrowStringProperty' ) ),
        downArrowStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboard_key_downArrow', get( SceneryPhetStrings, 'a11y.keyboard.key.downArrowStringProperty' ) ),
        pageUpStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboard_key_pageUp', get( SceneryPhetStrings, 'a11y.keyboard.key.pageUpStringProperty' ) ),
        pageDownStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboard_key_pageDown', get( SceneryPhetStrings, 'a11y.keyboard.key.pageDownStringProperty' ) ),
        escapeStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboard_key_escape', get( SceneryPhetStrings, 'a11y.keyboard.key.escapeStringProperty' ) ),
        controlStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboard_key_control', get( SceneryPhetStrings, 'a11y.keyboard.key.controlStringProperty' ) )
      }
    },
    keySets: {
      arrowOrWASDStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_arrowOrWASD', get( SceneryPhetStrings, 'a11y.keySets.arrowOrWASDStringProperty' ) ),
      arrowStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_arrow', get( SceneryPhetStrings, 'a11y.keySets.arrowStringProperty' ) ),
      leftRightOrUpDownArrowsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_leftRightOrUpDownArrows', get( SceneryPhetStrings, 'a11y.keySets.leftRightOrUpDownArrowsStringProperty' ) ),
      leftRightArrowsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_leftRightArrows', get( SceneryPhetStrings, 'a11y.keySets.leftRightArrowsStringProperty' ) ),
      leftOrRightArrowsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_leftOrRightArrows', get( SceneryPhetStrings, 'a11y.keySets.leftOrRightArrowsStringProperty' ) ),
      upDownArrowsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_upDownArrows', get( SceneryPhetStrings, 'a11y.keySets.upDownArrowsStringProperty' ) ),
      upOrDownArrowsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_upOrDownArrows', get( SceneryPhetStrings, 'a11y.keySets.upOrDownArrowsStringProperty' ) ),
      wasdStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_wasd', get( SceneryPhetStrings, 'a11y.keySets.wasdStringProperty' ) ),
      adStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_ad', get( SceneryPhetStrings, 'a11y.keySets.adStringProperty' ) ),
      wsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_ws', get( SceneryPhetStrings, 'a11y.keySets.wsStringProperty' ) ),
      leftRightOrADStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_leftRightOrAD', get( SceneryPhetStrings, 'a11y.keySets.leftRightOrADStringProperty' ) ),
      upDownOrWSStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keySets_upDownOrWS', get( SceneryPhetStrings, 'a11y.keySets.upDownOrWSStringProperty' ) )
    },
    eraserButton: {
      accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_eraserButton_accessibleName', get( SceneryPhetStrings, 'a11y.eraserButton.accessibleNameStringProperty' ) )
    },
    timerToggleButton: {
      accessibleNameOnStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_timerToggleButton_accessibleNameOn', get( SceneryPhetStrings, 'a11y.timerToggleButton.accessibleNameOnStringProperty' ) ),
      accessibleNameOffStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_timerToggleButton_accessibleNameOff', get( SceneryPhetStrings, 'a11y.timerToggleButton.accessibleNameOffStringProperty' ) )
    },
    playControlButton: {
      playStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_playControlButton_play', get( SceneryPhetStrings, 'a11y.playControlButton.playStringProperty' ) ),
      pauseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_playControlButton_pause', get( SceneryPhetStrings, 'a11y.playControlButton.pauseStringProperty' ) ),
      stopStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_playControlButton_stop', get( SceneryPhetStrings, 'a11y.playControlButton.stopStringProperty' ) )
    },
    playPauseButton: {
      playingAccessibleContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_playPauseButton_playingAccessibleContextResponse', get( SceneryPhetStrings, 'a11y.playPauseButton.playingAccessibleContextResponseStringProperty' ) ),
      pausedAccessibleContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_playPauseButton_pausedAccessibleContextResponse', get( SceneryPhetStrings, 'a11y.playPauseButton.pausedAccessibleContextResponseStringProperty' ) )
    },
    stepBackwardButton: {
      accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stepBackwardButton_accessibleName', get( SceneryPhetStrings, 'a11y.stepBackwardButton.accessibleNameStringProperty' ) ),
      accessibleContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stepBackwardButton_accessibleContextResponse', get( SceneryPhetStrings, 'a11y.stepBackwardButton.accessibleContextResponseStringProperty' ) )
    },
    stepForwardButton: {
      accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stepForwardButton_accessibleName', get( SceneryPhetStrings, 'a11y.stepForwardButton.accessibleNameStringProperty' ) ),
      accessibleContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stepForwardButton_accessibleContextResponse', get( SceneryPhetStrings, 'a11y.stepForwardButton.accessibleContextResponseStringProperty' ) )
    },
    stepButton: {
      playingDescriptionStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stepButton_playingDescription', get( SceneryPhetStrings, 'a11y.stepButton.playingDescriptionStringProperty' ) ),
      pausedDescriptionStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stepButton_pausedDescription', get( SceneryPhetStrings, 'a11y.stepButton.pausedDescriptionStringProperty' ) )
    },
    timeControlNode: {
      simSpeedDescriptionStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_timeControlNode_simSpeedDescription', get( SceneryPhetStrings, 'a11y.timeControlNode.simSpeedDescriptionStringProperty' ) ),
      accessibleHeadingStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_timeControlNode_accessibleHeading', get( SceneryPhetStrings, 'a11y.timeControlNode.accessibleHeadingStringProperty' ) ),
      simSpeedsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_timeControlNode_simSpeeds', get( SceneryPhetStrings, 'a11y.timeControlNode.simSpeedsStringProperty' ) )
    },
    playPauseStepButtonGroup: {
      playingHelpTextStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_playPauseStepButtonGroup_playingHelpText', get( SceneryPhetStrings, 'a11y.playPauseStepButtonGroup.playingHelpTextStringProperty' ) ),
      pausedHelpTextStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_playPauseStepButtonGroup_pausedHelpText', get( SceneryPhetStrings, 'a11y.playPauseStepButtonGroup.pausedHelpTextStringProperty' ) )
    },
    restartButton: {
      accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_restartButton_accessibleName', get( SceneryPhetStrings, 'a11y.restartButton.accessibleNameStringProperty' ) )
    },
    zoomButtonGroup: {
      _comment_0: new FluentComment( {"comment":"Default context response for both zoom buttons. Level 1 is the most zoomed-out.","associatedKey":"zoomLevelResponse"} ),
      zoomLevelResponse: new FluentPattern<{ level: FluentVariable, max: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_zoomButtonGroup_zoomLevelResponse', get( SceneryPhetStrings, 'a11y.zoomButtonGroup.zoomLevelResponseStringProperty' ), [{"name":"level"},{"name":"max"}] )
    },
    movementAlerter: {
      downStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_down', get( SceneryPhetStrings, 'a11y.movementAlerter.downStringProperty' ) ),
      leftStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_left', get( SceneryPhetStrings, 'a11y.movementAlerter.leftStringProperty' ) ),
      rightStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_right', get( SceneryPhetStrings, 'a11y.movementAlerter.rightStringProperty' ) ),
      upStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_up', get( SceneryPhetStrings, 'a11y.movementAlerter.upStringProperty' ) ),
      upAndToTheRightStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_upAndToTheRight', get( SceneryPhetStrings, 'a11y.movementAlerter.upAndToTheRightStringProperty' ) ),
      upAndToTheLeftStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_upAndToTheLeft', get( SceneryPhetStrings, 'a11y.movementAlerter.upAndToTheLeftStringProperty' ) ),
      downAndToTheRightStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_downAndToTheRight', get( SceneryPhetStrings, 'a11y.movementAlerter.downAndToTheRightStringProperty' ) ),
      downAndToTheLeftStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_downAndToTheLeft', get( SceneryPhetStrings, 'a11y.movementAlerter.downAndToTheLeftStringProperty' ) ),
      leftBorderAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_leftBorderAlert', get( SceneryPhetStrings, 'a11y.movementAlerter.leftBorderAlertStringProperty' ) ),
      rightBorderAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_rightBorderAlert', get( SceneryPhetStrings, 'a11y.movementAlerter.rightBorderAlertStringProperty' ) ),
      topBorderAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_topBorderAlert', get( SceneryPhetStrings, 'a11y.movementAlerter.topBorderAlertStringProperty' ) ),
      bottomBorderAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_movementAlerter_bottomBorderAlert', get( SceneryPhetStrings, 'a11y.movementAlerter.bottomBorderAlertStringProperty' ) )
    },
    grabDrag: {
      grabPatternStringProperty: get( SceneryPhetStrings, 'a11y.grabDrag.grabPatternStringProperty' ),
      movableStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_grabDrag_movable', get( SceneryPhetStrings, 'a11y.grabDrag.movableStringProperty' ) ),
      buttonStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_grabDrag_button', get( SceneryPhetStrings, 'a11y.grabDrag.buttonStringProperty' ) ),
      defaultObjectToGrabStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_grabDrag_defaultObjectToGrab', get( SceneryPhetStrings, 'a11y.grabDrag.defaultObjectToGrabStringProperty' ) ),
      releasedStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_grabDrag_released', get( SceneryPhetStrings, 'a11y.grabDrag.releasedStringProperty' ) ),
      grabbedStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_grabDrag_grabbed', get( SceneryPhetStrings, 'a11y.grabDrag.grabbedStringProperty' ) ),
      gestureHelpTextPatternStringProperty: get( SceneryPhetStrings, 'a11y.grabDrag.gestureHelpTextPatternStringProperty' ),
      spaceToGrabOrReleaseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_grabDrag_spaceToGrabOrRelease', get( SceneryPhetStrings, 'a11y.grabDrag.spaceToGrabOrReleaseStringProperty' ) )
    },
    groupSort: {
      sortableStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_groupSort_sortable', get( SceneryPhetStrings, 'a11y.groupSort.sortableStringProperty' ) ),
      navigableStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_groupSort_navigable', get( SceneryPhetStrings, 'a11y.groupSort.navigableStringProperty' ) ),
      grabbedAccessibleObjectResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_groupSort_grabbedAccessibleObjectResponse', get( SceneryPhetStrings, 'a11y.groupSort.grabbedAccessibleObjectResponseStringProperty' ) ),
      releasedAccessibleObjectResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_groupSort_releasedAccessibleObjectResponse', get( SceneryPhetStrings, 'a11y.groupSort.releasedAccessibleObjectResponseStringProperty' ) )
    },
    listItemPunctuation: {
      semicolonPatternStringProperty: get( SceneryPhetStrings, 'a11y.listItemPunctuation.semicolonPatternStringProperty' ),
      commaPatternStringProperty: get( SceneryPhetStrings, 'a11y.listItemPunctuation.commaPatternStringProperty' ),
      periodPatternStringProperty: get( SceneryPhetStrings, 'a11y.listItemPunctuation.periodPatternStringProperty' )
    },
    voicing: {
      simSection: {
        screenSummary: {
          singleScreenIntroPatternStringProperty: get( SceneryPhetStrings, 'a11y.voicing.simSection.screenSummary.singleScreenIntroPatternStringProperty' )
        }
      },
      grabDragHintPatternStringProperty: get( SceneryPhetStrings, 'a11y.voicing.grabDragHintPatternStringProperty' ),
      grabbedAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicing_grabbedAlert', get( SceneryPhetStrings, 'a11y.voicing.grabbedAlertStringProperty' ) ),
      draggableAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicing_draggableAlert', get( SceneryPhetStrings, 'a11y.voicing.draggableAlertStringProperty' ) )
    },
    closeStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_close', get( SceneryPhetStrings, 'a11y.closeStringProperty' ) ),
    zoomInStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_zoomIn', get( SceneryPhetStrings, 'a11y.zoomInStringProperty' ) ),
    zoomOutStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_zoomOut', get( SceneryPhetStrings, 'a11y.zoomOutStringProperty' ) ),
    measuringTape: {
      accessibleHeadingStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_measuringTape_accessibleHeading', get( SceneryPhetStrings, 'a11y.measuringTape.accessibleHeadingStringProperty' ) ),
      base: {
        accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_measuringTape_base_accessibleName', get( SceneryPhetStrings, 'a11y.measuringTape.base.accessibleNameStringProperty' ) )
      },
      tip: {
        accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_measuringTape_tip_accessibleName', get( SceneryPhetStrings, 'a11y.measuringTape.tip.accessibleNameStringProperty' ) )
      }
    },
    infoStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_info', get( SceneryPhetStrings, 'a11y.infoStringProperty' ) ),
    offScaleIndicator: {
      pointsOffScaleUpStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_offScaleIndicator_pointsOffScaleUp', get( SceneryPhetStrings, 'a11y.offScaleIndicator.pointsOffScaleUpStringProperty' ) ),
      pointsOffScaleDownStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_offScaleIndicator_pointsOffScaleDown', get( SceneryPhetStrings, 'a11y.offScaleIndicator.pointsOffScaleDownStringProperty' ) ),
      pointsOffScaleLeftStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_offScaleIndicator_pointsOffScaleLeft', get( SceneryPhetStrings, 'a11y.offScaleIndicator.pointsOffScaleLeftStringProperty' ) ),
      pointsOffScaleRightStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_offScaleIndicator_pointsOffScaleRight', get( SceneryPhetStrings, 'a11y.offScaleIndicator.pointsOffScaleRightStringProperty' ) )
    },
    stopwatch: {
      accessibleHeadingStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stopwatch_accessibleHeading', get( SceneryPhetStrings, 'a11y.stopwatch.accessibleHeadingStringProperty' ) ),
      accessibleHelpTextStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stopwatch_accessibleHelpText', get( SceneryPhetStrings, 'a11y.stopwatch.accessibleHelpTextStringProperty' ) ),
      accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stopwatch_accessibleName', get( SceneryPhetStrings, 'a11y.stopwatch.accessibleNameStringProperty' ) ),
      units: {
        seconds: {
          secondsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stopwatch_units_seconds_seconds', get( SceneryPhetStrings, 'a11y.stopwatch.units.seconds.secondsStringProperty' ) ),
          pattern: new FluentPattern<{ seconds: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_stopwatch_units_seconds_pattern', get( SceneryPhetStrings, 'a11y.stopwatch.units.seconds.patternStringProperty' ), [{"name":"seconds"}] )
        },
        minutesAndSeconds: {
          pattern: new FluentPattern<{ minutes: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'>, seconds: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_stopwatch_units_minutesAndSeconds_pattern', get( SceneryPhetStrings, 'a11y.stopwatch.units.minutesAndSeconds.patternStringProperty' ), [{"name":"minutes","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]},{"name":"seconds"}] )
        },
        valueUnits: {
          pattern: new FluentPattern<{ units: FluentVariable, value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_stopwatch_units_valueUnits_pattern', get( SceneryPhetStrings, 'a11y.stopwatch.units.valueUnits.patternStringProperty' ), [{"name":"units"},{"name":"value"}] )
        }
      },
      resetButton: {
        accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stopwatch_resetButton_accessibleName', get( SceneryPhetStrings, 'a11y.stopwatch.resetButton.accessibleNameStringProperty' ) ),
        accessibleContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stopwatch_resetButton_accessibleContextResponse', get( SceneryPhetStrings, 'a11y.stopwatch.resetButton.accessibleContextResponseStringProperty' ) )
      },
      playButton: {
        accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stopwatch_playButton_accessibleName', get( SceneryPhetStrings, 'a11y.stopwatch.playButton.accessibleNameStringProperty' ) )
      },
      pauseButton: {
        accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_stopwatch_pauseButton_accessibleName', get( SceneryPhetStrings, 'a11y.stopwatch.pauseButton.accessibleNameStringProperty' ) )
      }
    },
    negativeNumber: new FluentPattern<{ value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_negativeNumber', get( SceneryPhetStrings, 'a11y.negativeNumberStringProperty' ), [{"name":"value"}] ),
    scientificNotation: new FluentPattern<{ base: FluentVariable, exponent: FluentVariable, value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_scientificNotation', get( SceneryPhetStrings, 'a11y.scientificNotationStringProperty' ), [{"name":"base"},{"name":"exponent"},{"name":"value"}] ),
    units: {
      centimeters: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_centimeters_symbol', get( SceneryPhetStrings, 'a11y.units.centimeters.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_centimeters_pattern', get( SceneryPhetStrings, 'a11y.units.centimeters.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      centimetersSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_centimetersSquared_symbol', get( SceneryPhetStrings, 'a11y.units.centimetersSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_centimetersSquared_pattern', get( SceneryPhetStrings, 'a11y.units.centimetersSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      hertz: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_hertz_symbol', get( SceneryPhetStrings, 'a11y.units.hertz.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_units_hertz_pattern', get( SceneryPhetStrings, 'a11y.units.hertz.patternStringProperty' ), [{"name":"value"}] )
      },
      percent: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_percent_symbol', get( SceneryPhetStrings, 'a11y.units.percent.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_units_percent_pattern', get( SceneryPhetStrings, 'a11y.units.percent.patternStringProperty' ), [{"name":"value"}] )
      },
      seconds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_seconds_symbol', get( SceneryPhetStrings, 'a11y.units.seconds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_seconds_pattern', get( SceneryPhetStrings, 'a11y.units.seconds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      milliseconds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_milliseconds_symbol', get( SceneryPhetStrings, 'a11y.units.milliseconds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_milliseconds_pattern', get( SceneryPhetStrings, 'a11y.units.milliseconds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      microseconds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_microseconds_symbol', get( SceneryPhetStrings, 'a11y.units.microseconds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_microseconds_pattern', get( SceneryPhetStrings, 'a11y.units.microseconds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      femtoseconds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_femtoseconds_symbol', get( SceneryPhetStrings, 'a11y.units.femtoseconds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_femtoseconds_pattern', get( SceneryPhetStrings, 'a11y.units.femtoseconds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      kilopascals: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_kilopascals_symbol', get( SceneryPhetStrings, 'a11y.units.kilopascals.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_kilopascals_pattern', get( SceneryPhetStrings, 'a11y.units.kilopascals.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      amperes: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_amperes_symbol', get( SceneryPhetStrings, 'a11y.units.amperes.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_amperes_pattern', get( SceneryPhetStrings, 'a11y.units.amperes.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      volts: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_volts_symbol', get( SceneryPhetStrings, 'a11y.units.volts.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_volts_pattern', get( SceneryPhetStrings, 'a11y.units.volts.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      newtons: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_newtons_symbol', get( SceneryPhetStrings, 'a11y.units.newtons.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_newtons_pattern', get( SceneryPhetStrings, 'a11y.units.newtons.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      watts: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_watts_symbol', get( SceneryPhetStrings, 'a11y.units.watts.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_watts_pattern', get( SceneryPhetStrings, 'a11y.units.watts.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      joules: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_joules_symbol', get( SceneryPhetStrings, 'a11y.units.joules.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_joules_pattern', get( SceneryPhetStrings, 'a11y.units.joules.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      kelvin: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_kelvin_symbol', get( SceneryPhetStrings, 'a11y.units.kelvin.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_kelvin_pattern', get( SceneryPhetStrings, 'a11y.units.kelvin.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      degrees: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_degrees_symbol', get( SceneryPhetStrings, 'a11y.units.degrees.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_degrees_pattern', get( SceneryPhetStrings, 'a11y.units.degrees.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      degreesCelsius: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_degreesCelsius_symbol', get( SceneryPhetStrings, 'a11y.units.degreesCelsius.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_degreesCelsius_pattern', get( SceneryPhetStrings, 'a11y.units.degreesCelsius.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      degreesFahrenheit: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_degreesFahrenheit_symbol', get( SceneryPhetStrings, 'a11y.units.degreesFahrenheit.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_degreesFahrenheit_pattern', get( SceneryPhetStrings, 'a11y.units.degreesFahrenheit.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      liters: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_liters_symbol', get( SceneryPhetStrings, 'a11y.units.liters.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_liters_pattern', get( SceneryPhetStrings, 'a11y.units.liters.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      litersPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_litersPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.litersPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_litersPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.litersPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      meters: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_meters_symbol', get( SceneryPhetStrings, 'a11y.units.meters.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_meters_pattern', get( SceneryPhetStrings, 'a11y.units.meters.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      metersPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_metersPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.metersPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_metersPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.metersPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      metersPerSecondSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_metersPerSecondSquared_symbol', get( SceneryPhetStrings, 'a11y.units.metersPerSecondSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_metersPerSecondSquared_pattern', get( SceneryPhetStrings, 'a11y.units.metersPerSecondSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      metersPerSecondPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_metersPerSecondPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.metersPerSecondPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_metersPerSecondPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.metersPerSecondPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      grams: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_grams_symbol', get( SceneryPhetStrings, 'a11y.units.grams.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_grams_pattern', get( SceneryPhetStrings, 'a11y.units.grams.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      kilograms: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_kilograms_symbol', get( SceneryPhetStrings, 'a11y.units.kilograms.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_kilograms_pattern', get( SceneryPhetStrings, 'a11y.units.kilograms.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      kilogramsPerLiter: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_kilogramsPerLiter_symbol', get( SceneryPhetStrings, 'a11y.units.kilogramsPerLiter.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_kilogramsPerLiter_pattern', get( SceneryPhetStrings, 'a11y.units.kilogramsPerLiter.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      kilogramsPerCubicMeter: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_kilogramsPerCubicMeter_symbol', get( SceneryPhetStrings, 'a11y.units.kilogramsPerCubicMeter.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_kilogramsPerCubicMeter_pattern', get( SceneryPhetStrings, 'a11y.units.kilogramsPerCubicMeter.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      nanometers: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_nanometers_symbol', get( SceneryPhetStrings, 'a11y.units.nanometers.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_nanometers_pattern', get( SceneryPhetStrings, 'a11y.units.nanometers.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      nanometersPerPicosecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_nanometersPerPicosecond_symbol', get( SceneryPhetStrings, 'a11y.units.nanometersPerPicosecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_nanometersPerPicosecond_pattern', get( SceneryPhetStrings, 'a11y.units.nanometersPerPicosecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      kilometersPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_kilometersPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.kilometersPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_kilometersPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.kilometersPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      picometers: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_picometers_symbol', get( SceneryPhetStrings, 'a11y.units.picometers.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_picometers_pattern', get( SceneryPhetStrings, 'a11y.units.picometers.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      picometersPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_picometersPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.picometersPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_picometersPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.picometersPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      picometersPerSecondSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_picometersPerSecondSquared_symbol', get( SceneryPhetStrings, 'a11y.units.picometersPerSecondSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_picometersPerSecondSquared_pattern', get( SceneryPhetStrings, 'a11y.units.picometersPerSecondSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      nanoseconds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_nanoseconds_symbol', get( SceneryPhetStrings, 'a11y.units.nanoseconds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_nanoseconds_pattern', get( SceneryPhetStrings, 'a11y.units.nanoseconds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      picoseconds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_picoseconds_symbol', get( SceneryPhetStrings, 'a11y.units.picoseconds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_picoseconds_pattern', get( SceneryPhetStrings, 'a11y.units.picoseconds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      molarAbsorptivity: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_molarAbsorptivity_symbol', get( SceneryPhetStrings, 'a11y.units.molarAbsorptivity.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_units_molarAbsorptivity_pattern', get( SceneryPhetStrings, 'a11y.units.molarAbsorptivity.patternStringProperty' ), [{"name":"value"}] )
      },
      ohms: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_ohms_symbol', get( SceneryPhetStrings, 'a11y.units.ohms.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_ohms_pattern', get( SceneryPhetStrings, 'a11y.units.ohms.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      ohmCentimeters: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_ohmCentimeters_symbol', get( SceneryPhetStrings, 'a11y.units.ohmCentimeters.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_ohmCentimeters_pattern', get( SceneryPhetStrings, 'a11y.units.ohmCentimeters.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      millivolts: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_millivolts_symbol', get( SceneryPhetStrings, 'a11y.units.millivolts.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_millivolts_pattern', get( SceneryPhetStrings, 'a11y.units.millivolts.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      milliamperes: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_milliamperes_symbol', get( SceneryPhetStrings, 'a11y.units.milliamperes.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_milliamperes_pattern', get( SceneryPhetStrings, 'a11y.units.milliamperes.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      microamperes: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_microamperes_symbol', get( SceneryPhetStrings, 'a11y.units.microamperes.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_microamperes_pattern', get( SceneryPhetStrings, 'a11y.units.microamperes.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      farads: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_farads_symbol', get( SceneryPhetStrings, 'a11y.units.farads.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_farads_pattern', get( SceneryPhetStrings, 'a11y.units.farads.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      webers: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_webers_symbol', get( SceneryPhetStrings, 'a11y.units.webers.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_webers_pattern', get( SceneryPhetStrings, 'a11y.units.webers.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      gauss: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_gauss_symbol', get( SceneryPhetStrings, 'a11y.units.gauss.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_units_gauss_pattern', get( SceneryPhetStrings, 'a11y.units.gauss.patternStringProperty' ), [{"name":"value"}] )
      },
      pascalSeconds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_pascalSeconds_symbol', get( SceneryPhetStrings, 'a11y.units.pascalSeconds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_pascalSeconds_pattern', get( SceneryPhetStrings, 'a11y.units.pascalSeconds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      newtonsPerMeter: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_newtonsPerMeter_symbol', get( SceneryPhetStrings, 'a11y.units.newtonsPerMeter.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_newtonsPerMeter_pattern', get( SceneryPhetStrings, 'a11y.units.newtonsPerMeter.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      newtonSecondsPerMeter: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_newtonSecondsPerMeter_symbol', get( SceneryPhetStrings, 'a11y.units.newtonSecondsPerMeter.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_newtonSecondsPerMeter_pattern', get( SceneryPhetStrings, 'a11y.units.newtonSecondsPerMeter.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      moles: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_moles_symbol', get( SceneryPhetStrings, 'a11y.units.moles.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_moles_pattern', get( SceneryPhetStrings, 'a11y.units.moles.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      molesPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_molesPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.molesPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_molesPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.molesPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      molar: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_molar_symbol', get( SceneryPhetStrings, 'a11y.units.molar.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_units_molar_pattern', get( SceneryPhetStrings, 'a11y.units.molar.patternStringProperty' ), [{"name":"value"}] )
      },
      molesPerLiter: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_molesPerLiter_symbol', get( SceneryPhetStrings, 'a11y.units.molesPerLiter.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_molesPerLiter_pattern', get( SceneryPhetStrings, 'a11y.units.molesPerLiter.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      radians: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_radians_symbol', get( SceneryPhetStrings, 'a11y.units.radians.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_radians_pattern', get( SceneryPhetStrings, 'a11y.units.radians.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      radiansPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_radiansPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.radiansPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_radiansPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.radiansPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      radiansPerSecondSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_radiansPerSecondSquared_symbol', get( SceneryPhetStrings, 'a11y.units.radiansPerSecondSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_radiansPerSecondSquared_pattern', get( SceneryPhetStrings, 'a11y.units.radiansPerSecondSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      years: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_years_symbol', get( SceneryPhetStrings, 'a11y.units.years.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_years_pattern', get( SceneryPhetStrings, 'a11y.units.years.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      astronomicalUnits: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_astronomicalUnits_symbol', get( SceneryPhetStrings, 'a11y.units.astronomicalUnits.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_astronomicalUnits_pattern', get( SceneryPhetStrings, 'a11y.units.astronomicalUnits.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      astronomicalUnitsSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_astronomicalUnitsSquared_symbol', get( SceneryPhetStrings, 'a11y.units.astronomicalUnitsSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_astronomicalUnitsSquared_pattern', get( SceneryPhetStrings, 'a11y.units.astronomicalUnitsSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      viewCoordinatesPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_viewCoordinatesPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.viewCoordinatesPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_units_viewCoordinatesPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.viewCoordinatesPerSecond.patternStringProperty' ), [{"name":"value"}] )
      },
      atomicMassUnits: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_atomicMassUnits_symbol', get( SceneryPhetStrings, 'a11y.units.atomicMassUnits.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_atomicMassUnits_pattern', get( SceneryPhetStrings, 'a11y.units.atomicMassUnits.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      coulombs: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_coulombs_symbol', get( SceneryPhetStrings, 'a11y.units.coulombs.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_coulombs_pattern', get( SceneryPhetStrings, 'a11y.units.coulombs.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      cubicMeters: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_cubicMeters_symbol', get( SceneryPhetStrings, 'a11y.units.cubicMeters.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_cubicMeters_pattern', get( SceneryPhetStrings, 'a11y.units.cubicMeters.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      cubicPicometers: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_cubicPicometers_symbol', get( SceneryPhetStrings, 'a11y.units.cubicPicometers.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_cubicPicometers_pattern', get( SceneryPhetStrings, 'a11y.units.cubicPicometers.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      electronVolt: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_electronVolt_symbol', get( SceneryPhetStrings, 'a11y.units.electronVolt.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_electronVolt_pattern', get( SceneryPhetStrings, 'a11y.units.electronVolt.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      millimeters: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_millimeters_symbol', get( SceneryPhetStrings, 'a11y.units.millimeters.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_millimeters_pattern', get( SceneryPhetStrings, 'a11y.units.millimeters.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      micrometers: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_micrometers_symbol', get( SceneryPhetStrings, 'a11y.units.micrometers.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_micrometers_pattern', get( SceneryPhetStrings, 'a11y.units.micrometers.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      particlesPerPicosecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_particlesPerPicosecond_symbol', get( SceneryPhetStrings, 'a11y.units.particlesPerPicosecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_particlesPerPicosecond_pattern', get( SceneryPhetStrings, 'a11y.units.particlesPerPicosecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      photonsPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_photonsPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.photonsPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_photonsPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.photonsPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      revolutionsPerMinute: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_revolutionsPerMinute_symbol', get( SceneryPhetStrings, 'a11y.units.revolutionsPerMinute.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_revolutionsPerMinute_pattern', get( SceneryPhetStrings, 'a11y.units.revolutionsPerMinute.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      atmospheres: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_atmospheres_symbol', get( SceneryPhetStrings, 'a11y.units.atmospheres.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_atmospheres_pattern', get( SceneryPhetStrings, 'a11y.units.atmospheres.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      kilogramMetersPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_kilogramMetersPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.kilogramMetersPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_kilogramMetersPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.kilogramMetersPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      picometersPerPicosecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_picometersPerPicosecond_symbol', get( SceneryPhetStrings, 'a11y.units.picometersPerPicosecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_picometersPerPicosecond_pattern', get( SceneryPhetStrings, 'a11y.units.picometersPerPicosecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      electronMasses: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_electronMasses_symbol', get( SceneryPhetStrings, 'a11y.units.electronMasses.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_electronMasses_pattern', get( SceneryPhetStrings, 'a11y.units.electronMasses.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      electronVolts: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_electronVolts_symbol', get( SceneryPhetStrings, 'a11y.units.electronVolts.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_electronVolts_pattern', get( SceneryPhetStrings, 'a11y.units.electronVolts.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      electronVoltsPerNanometerSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_electronVoltsPerNanometerSquared_symbol', get( SceneryPhetStrings, 'a11y.units.electronVoltsPerNanometerSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_electronVoltsPerNanometerSquared_pattern', get( SceneryPhetStrings, 'a11y.units.electronVoltsPerNanometerSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      inverseFemtoseconds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_inverseFemtoseconds_symbol', get( SceneryPhetStrings, 'a11y.units.inverseFemtoseconds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_inverseFemtoseconds_pattern', get( SceneryPhetStrings, 'a11y.units.inverseFemtoseconds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      inverseNanometers: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_inverseNanometers_symbol', get( SceneryPhetStrings, 'a11y.units.inverseNanometers.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_inverseNanometers_pattern', get( SceneryPhetStrings, 'a11y.units.inverseNanometers.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      inverseSquareRootNanometers: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_inverseSquareRootNanometers_symbol', get( SceneryPhetStrings, 'a11y.units.inverseSquareRootNanometers.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_inverseSquareRootNanometers_pattern', get( SceneryPhetStrings, 'a11y.units.inverseSquareRootNanometers.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      voltsPerNanometer: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_voltsPerNanometer_symbol', get( SceneryPhetStrings, 'a11y.units.voltsPerNanometer.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_voltsPerNanometer_pattern', get( SceneryPhetStrings, 'a11y.units.voltsPerNanometer.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      feet: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_feet_symbol', get( SceneryPhetStrings, 'a11y.units.feet.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_feet_pattern', get( SceneryPhetStrings, 'a11y.units.feet.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      feetPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_feetPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.feetPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_feetPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.feetPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      feetPerSecondSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_feetPerSecondSquared_symbol', get( SceneryPhetStrings, 'a11y.units.feetPerSecondSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_feetPerSecondSquared_pattern', get( SceneryPhetStrings, 'a11y.units.feetPerSecondSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      feetSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_feetSquared_symbol', get( SceneryPhetStrings, 'a11y.units.feetSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_feetSquared_pattern', get( SceneryPhetStrings, 'a11y.units.feetSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      cubicFeetPerSecond: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_cubicFeetPerSecond_symbol', get( SceneryPhetStrings, 'a11y.units.cubicFeetPerSecond.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_cubicFeetPerSecond_pattern', get( SceneryPhetStrings, 'a11y.units.cubicFeetPerSecond.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      cubicFeetPerSecondPerFootSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_cubicFeetPerSecondPerFootSquared_symbol', get( SceneryPhetStrings, 'a11y.units.cubicFeetPerSecondPerFootSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_cubicFeetPerSecondPerFootSquared_pattern', get( SceneryPhetStrings, 'a11y.units.cubicFeetPerSecondPerFootSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      litersPerSecondPerMeterSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_litersPerSecondPerMeterSquared_symbol', get( SceneryPhetStrings, 'a11y.units.litersPerSecondPerMeterSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_litersPerSecondPerMeterSquared_pattern', get( SceneryPhetStrings, 'a11y.units.litersPerSecondPerMeterSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      metersSquared: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_metersSquared_symbol', get( SceneryPhetStrings, 'a11y.units.metersSquared.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_metersSquared_pattern', get( SceneryPhetStrings, 'a11y.units.metersSquared.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      pounds: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_pounds_symbol', get( SceneryPhetStrings, 'a11y.units.pounds.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_pounds_pattern', get( SceneryPhetStrings, 'a11y.units.pounds.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      poundsPerCubicFoot: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_poundsPerCubicFoot_symbol', get( SceneryPhetStrings, 'a11y.units.poundsPerCubicFoot.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_poundsPerCubicFoot_pattern', get( SceneryPhetStrings, 'a11y.units.poundsPerCubicFoot.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      },
      poundsPerSquareInch: {
        symbolStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_units_poundsPerSquareInch_symbol', get( SceneryPhetStrings, 'a11y.units.poundsPerSquareInch.symbolStringProperty' ) ),
        pattern: new FluentPattern<{ value: number | 'one' | number | 'other' | TReadOnlyProperty<number | 'one' | number | 'other'> }>( fluentSupport.bundleProperty, 'a11y_units_poundsPerSquareInch_pattern', get( SceneryPhetStrings, 'a11y.units.poundsPerSquareInch.patternStringProperty' ), [{"name":"value","variants":[{"type":"number","value":"one"},{"type":"number","value":"other"}]}] )
      }
    },
    _comment_0: new FluentComment( {"comment":"NumberField's role description replaces the screen reader's \"edit text\" and hints that arrow keys step.","associatedKey":"numberField"} ),
    numberField: {
      accessibleRoleDescriptionStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_numberField_accessibleRoleDescription', get( SceneryPhetStrings, 'a11y.numberField.accessibleRoleDescriptionStringProperty' ) ),
      _comment_0: new FluentComment( {"comment":"Spoken when typing is refused because the text would not be a valid number.","associatedKey":"invalidEntryContextResponse"} ),
      invalidEntryContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_numberField_invalidEntryContextResponse', get( SceneryPhetStrings, 'a11y.numberField.invalidEntryContextResponseStringProperty' ) ),
      _comment_1: new FluentComment( {"comment":"Spoken when typing is refused because the number could never come back into range.","associatedKey":"rejectedEntryContextResponse"} ),
      rejectedEntryContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_numberField_rejectedEntryContextResponse', get( SceneryPhetStrings, 'a11y.numberField.rejectedEntryContextResponseStringProperty' ) ),
      _comment_2: new FluentComment( {"comment":"Spoken when a submitted number is outside the range and stays in the field as an error.","associatedKey":"flaggedEntryContextResponse"} ),
      flaggedEntryContextResponse: new FluentPattern<{ max: FluentVariable, min: FluentVariable }>( fluentSupport.bundleProperty, 'a11y_numberField_flaggedEntryContextResponse', get( SceneryPhetStrings, 'a11y.numberField.flaggedEntryContextResponseStringProperty' ), [{"name":"max"},{"name":"min"}] ),
      _comment_3: new FluentComment( {"comment":"Spoken when a submitted number is outside the range and is moved to the nearest end.","associatedKey":"clampedToMaxContextResponse"} ),
      clampedToMaxContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_numberField_clampedToMaxContextResponse', get( SceneryPhetStrings, 'a11y.numberField.clampedToMaxContextResponseStringProperty' ) ),
      clampedToMinContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_numberField_clampedToMinContextResponse', get( SceneryPhetStrings, 'a11y.numberField.clampedToMinContextResponseStringProperty' ) ),
      _comment_4: new FluentComment( {"comment":"Spoken in place of the value when a field commits with nothing entered.","associatedKey":"emptyObjectResponse"} ),
      emptyObjectResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_numberField_emptyObjectResponse', get( SceneryPhetStrings, 'a11y.numberField.emptyObjectResponseStringProperty' ) )
    }
  }
};

export default SceneryPhetFluent;

sceneryPhet.register('SceneryPhetFluent', SceneryPhetFluent);
