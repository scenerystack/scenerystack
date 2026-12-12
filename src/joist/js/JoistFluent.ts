// Copyright 2025-2026, University of Colorado Boulder
// AUTOMATICALLY GENERATED – DO NOT EDIT.
// Generated from joist-strings_en.yaml

/* eslint-disable */
/* @formatter:off */

import FluentLibrary from '../../chipper/js/browser-and-node/FluentLibrary.js';
import FluentConstant from '../../chipper/js/browser/FluentConstant.js';
import FluentContainer from '../../chipper/js/browser/FluentContainer.js';
import joist from './joist.js';
import JoistStrings from './JoistStrings.js';
import { get } from 'lodash-es';

// This map is used to create the fluent file and link to all StringProperties.
// Accessing StringProperties is also critical for including them in the built sim.
// However, if strings are unused in Fluent system too, they will be fully excluded from
// the build. So we need to only add actually used strings.
const fluentKeyToStringPropertyMap = new Map();

const addToMapIfDefined = ( key: string, path: string ) => {
  const sp = get( JoistStrings, path );
  if ( sp ) {
    fluentKeyToStringPropertyMap.set( key, sp );
  }
};

addToMapIfDefined( 'joist_title', 'joist.titleStringProperty' );
addToMapIfDefined( 'done', 'doneStringProperty' );
addToMapIfDefined( 'menuItem_options', 'menuItem.optionsStringProperty' );
addToMapIfDefined( 'menuItem_about', 'menuItem.aboutStringProperty' );
addToMapIfDefined( 'menuItem_outputLog', 'menuItem.outputLogStringProperty' );
addToMapIfDefined( 'menuItem_phetWebsite', 'menuItem.phetWebsiteStringProperty' );
addToMapIfDefined( 'menuItem_phetAccessibility', 'menuItem.phetAccessibilityStringProperty' );
addToMapIfDefined( 'menuItem_reportAProblem', 'menuItem.reportAProblemStringProperty' );
addToMapIfDefined( 'menuItem_screenshot', 'menuItem.screenshotStringProperty' );
addToMapIfDefined( 'menuItem_fullscreen', 'menuItem.fullscreenStringProperty' );
addToMapIfDefined( 'menuItem_getUpdate', 'menuItem.getUpdateStringProperty' );
addToMapIfDefined( 'menuItem_enhancedSound', 'menuItem.enhancedSoundStringProperty' );
addToMapIfDefined( 'menuItem_mailInputEventsLog', 'menuItem.mailInputEventsLogStringProperty' );
addToMapIfDefined( 'menuItem_mailInputEventsLog__deprecated', 'menuItem.mailInputEventsLog__deprecatedStringProperty' );
addToMapIfDefined( 'menuItem_outputInputEventsLog', 'menuItem.outputInputEventsLogStringProperty' );
addToMapIfDefined( 'menuItem_outputInputEventsLog__deprecated', 'menuItem.outputInputEventsLog__deprecatedStringProperty' );
addToMapIfDefined( 'menuItem_submitInputEventsLog', 'menuItem.submitInputEventsLogStringProperty' );
addToMapIfDefined( 'menuItem_submitInputEventsLog__deprecated', 'menuItem.submitInputEventsLog__deprecatedStringProperty' );
addToMapIfDefined( 'menuItem_settings', 'menuItem.settingsStringProperty' );
addToMapIfDefined( 'menuItem_settings__deprecated', 'menuItem.settings__deprecatedStringProperty' );
addToMapIfDefined( 'title_settings', 'title.settingsStringProperty' );
addToMapIfDefined( 'showPointers', 'showPointersStringProperty' );
addToMapIfDefined( 'termsPrivacyAndLicensing', 'termsPrivacyAndLicensingStringProperty' );
addToMapIfDefined( 'termsPrivacyAndLicensing__simMetadata_phetioReadOnly', 'termsPrivacyAndLicensing__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'privacyPolicy', 'privacyPolicyStringProperty' );
addToMapIfDefined( 'privacyPolicy__simMetadata_phetioReadOnly', 'privacyPolicy__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'donateToPhet', 'donateToPhetStringProperty' );
addToMapIfDefined( 'donateToPhet__simMetadata_phetioReadOnly', 'donateToPhet__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'license_title', 'license.titleStringProperty' );
addToMapIfDefined( 'license_title__simMetadata_phetioReadOnly', 'license.title__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_title', 'credits.titleStringProperty' );
addToMapIfDefined( 'credits_title__simMetadata_phetioReadOnly', 'credits.title__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_leadDesign__simMetadata_phetioReadOnly', 'credits.leadDesign__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_softwareDevelopment__simMetadata_phetioReadOnly', 'credits.softwareDevelopment__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_team__simMetadata_phetioReadOnly', 'credits.team__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_contributors__simMetadata_phetioReadOnly', 'credits.contributors__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_qualityAssurance__simMetadata_phetioReadOnly', 'credits.qualityAssurance__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_graphicArts__simMetadata_phetioReadOnly', 'credits.graphicArts__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_soundDesign__simMetadata_phetioReadOnly', 'credits.soundDesign__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_translation', 'credits.translationStringProperty' );
addToMapIfDefined( 'credits_translation__simMetadata_phetioReadOnly', 'credits.translation__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'credits_thanks', 'credits.thanksStringProperty' );
addToMapIfDefined( 'credits_thanks__simMetadata_phetioReadOnly', 'credits.thanks__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'options_title', 'options.titleStringProperty' );
addToMapIfDefined( 'options_title__simMetadata_phetioReadOnly', 'options.title__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'versionPattern__simMetadata_phetioReadOnly', 'versionPattern__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'updates_upToDate', 'updates.upToDateStringProperty' );
addToMapIfDefined( 'updates_outOfDate', 'updates.outOfDateStringProperty' );
addToMapIfDefined( 'updates_checking', 'updates.checkingStringProperty' );
addToMapIfDefined( 'updates_offline', 'updates.offlineStringProperty' );
addToMapIfDefined( 'updates_getUpdate', 'updates.getUpdateStringProperty' );
addToMapIfDefined( 'updates_noThanks', 'updates.noThanksStringProperty' );
addToMapIfDefined( 'translation_credits_link', 'translation.credits.linkStringProperty' );
addToMapIfDefined( 'translation_credits_link__simMetadata_phetioReadOnly', 'translation.credits.link__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'thirdParty_credits_link', 'thirdParty.credits.linkStringProperty' );
addToMapIfDefined( 'thirdParty_credits_link__simMetadata_phetioReadOnly', 'thirdParty.credits.link__simMetadata.phetioReadOnlyStringProperty' );
addToMapIfDefined( 'keyboardShortcuts_title', 'keyboardShortcuts.titleStringProperty' );
addToMapIfDefined( 'keyboardShortcuts_toGetStarted', 'keyboardShortcuts.toGetStartedStringProperty' );
addToMapIfDefined( 'simTitleWithScreenNamePattern__simMetadata_phetioDocumentation', 'simTitleWithScreenNamePattern__simMetadata.phetioDocumentationStringProperty' );
addToMapIfDefined( 'projectorMode', 'projectorModeStringProperty' );
addToMapIfDefined( 'queryParametersWarningDialog_invalidQueryParameters', 'queryParametersWarningDialog.invalidQueryParametersStringProperty' );
addToMapIfDefined( 'queryParametersWarningDialog_oneOrMoreQueryParameters', 'queryParametersWarningDialog.oneOrMoreQueryParametersStringProperty' );
addToMapIfDefined( 'queryParametersWarningDialog_theSimulationWillStart', 'queryParametersWarningDialog.theSimulationWillStartStringProperty' );
addToMapIfDefined( 'ieErrorPage_platformError', 'ieErrorPage.platformErrorStringProperty' );
addToMapIfDefined( 'ieErrorPage_ieIsNotSupported', 'ieErrorPage.ieIsNotSupportedStringProperty' );
addToMapIfDefined( 'ieErrorPage_useDifferentBrowser', 'ieErrorPage.useDifferentBrowserStringProperty' );
addToMapIfDefined( 'preferences_title', 'preferences.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_general_title', 'preferences.tabs.general.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_general_title__comment', 'preferences.tabs.general.title__commentStringProperty' );
addToMapIfDefined( 'preferences_tabs_overview_title', 'preferences.tabs.overview.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_general_accessibilityIntro', 'preferences.tabs.general.accessibilityIntroStringProperty' );
addToMapIfDefined( 'preferences_tabs_general_moreAccessibility', 'preferences.tabs.general.moreAccessibilityStringProperty' );
addToMapIfDefined( 'preferences_tabs_simulation_title', 'preferences.tabs.simulation.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_visual_title', 'preferences.tabs.visual.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_visual_interactiveHighlights', 'preferences.tabs.visual.interactiveHighlightsStringProperty' );
addToMapIfDefined( 'preferences_tabs_visual_interactiveHighlightsDescription', 'preferences.tabs.visual.interactiveHighlightsDescriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_visual_projectorModeDescription', 'preferences.tabs.visual.projectorModeDescriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_visual_patterns', 'preferences.tabs.visual.patternsStringProperty' );
addToMapIfDefined( 'preferences_tabs_visual_patternsDescription', 'preferences.tabs.visual.patternsDescriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_audio_title', 'preferences.tabs.audio.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_audio_voicing_titleEnglishOnly', 'preferences.tabs.audio.voicing.titleEnglishOnlyStringProperty' );
addToMapIfDefined( 'preferences_tabs_audio_voicing_description', 'preferences.tabs.audio.voicing.descriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_audio_sounds_title', 'preferences.tabs.audio.sounds.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_audio_sounds_extraSounds_title', 'preferences.tabs.audio.sounds.extraSounds.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_audio_audioFeatures_title', 'preferences.tabs.audio.audioFeatures.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_audio_sounds_description', 'preferences.tabs.audio.sounds.descriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_audio_sounds_extraSounds_description', 'preferences.tabs.audio.sounds.extraSounds.descriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_input_title', 'preferences.tabs.input.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_title', 'preferences.tabs.localization.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_languageSelection_title', 'preferences.tabs.localization.languageSelection.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_languageSelection_description', 'preferences.tabs.localization.languageSelection.descriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_title', 'preferences.tabs.localization.regionAndCulture.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_description', 'preferences.tabs.localization.regionAndCulture.descriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_africa', 'preferences.tabs.localization.regionAndCulture.africaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_africaModest', 'preferences.tabs.localization.regionAndCulture.africaModestStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_asia', 'preferences.tabs.localization.regionAndCulture.asiaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_latinAmerica', 'preferences.tabs.localization.regionAndCulture.latinAmericaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_oceania', 'preferences.tabs.localization.regionAndCulture.oceaniaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_random', 'preferences.tabs.localization.regionAndCulture.randomStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_unitedStatesOfAmerica', 'preferences.tabs.localization.regionAndCulture.unitedStatesOfAmericaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_africa', 'preferences.tabs.localization.regionAndCulture.portrayalSets.africaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_africa__deprecated', 'preferences.tabs.localization.regionAndCulture.portrayalSets.africa__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_africaModest', 'preferences.tabs.localization.regionAndCulture.portrayalSets.africaModestStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_africaModest__deprecated', 'preferences.tabs.localization.regionAndCulture.portrayalSets.africaModest__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_asia', 'preferences.tabs.localization.regionAndCulture.portrayalSets.asiaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_asia__deprecated', 'preferences.tabs.localization.regionAndCulture.portrayalSets.asia__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_latinAmerica', 'preferences.tabs.localization.regionAndCulture.portrayalSets.latinAmericaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_latinAmerica__deprecated', 'preferences.tabs.localization.regionAndCulture.portrayalSets.latinAmerica__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_oceania', 'preferences.tabs.localization.regionAndCulture.portrayalSets.oceaniaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_oceania__deprecated', 'preferences.tabs.localization.regionAndCulture.portrayalSets.oceania__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_multicultural', 'preferences.tabs.localization.regionAndCulture.portrayalSets.multiculturalStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_multicultural__deprecated', 'preferences.tabs.localization.regionAndCulture.portrayalSets.multicultural__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_unitedStatesOfAmerica', 'preferences.tabs.localization.regionAndCulture.portrayalSets.unitedStatesOfAmericaStringProperty' );
addToMapIfDefined( 'preferences_tabs_localization_regionAndCulture_portrayalSets_unitedStatesOfAmerica__deprecated', 'preferences.tabs.localization.regionAndCulture.portrayalSets.unitedStatesOfAmerica__deprecatedStringProperty' );
addToMapIfDefined( 'PhetButton_name', 'PhetButton.nameStringProperty' );
addToMapIfDefined( 'PhetButton_name__deprecated', 'PhetButton.name__deprecatedStringProperty' );
addToMapIfDefined( 'HomeButton_name', 'HomeButton.nameStringProperty' );
addToMapIfDefined( 'HomeButton_name__deprecated', 'HomeButton.name__deprecatedStringProperty' );
addToMapIfDefined( 'adaptedFrom', 'adaptedFromStringProperty' );
addToMapIfDefined( 'adaptedFrom__deprecated', 'adaptedFrom__deprecatedStringProperty' );
addToMapIfDefined( 'titlePattern__deprecated', 'titlePattern__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_input_gestureControls_title', 'preferences.tabs.input.gestureControls.titleStringProperty' );
addToMapIfDefined( 'preferences_tabs_input_gestureControls_title__deprecated', 'preferences.tabs.input.gestureControls.title__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_input_gestureControls_description', 'preferences.tabs.input.gestureControls.descriptionStringProperty' );
addToMapIfDefined( 'preferences_tabs_input_gestureControls_description__deprecated', 'preferences.tabs.input.gestureControls.description__deprecatedStringProperty' );
addToMapIfDefined( 'preferences_tabs_general_simulationSpecificSettings', 'preferences.tabs.general.simulationSpecificSettingsStringProperty' );
addToMapIfDefined( 'preferences_tabs_general_simulationSpecificSettings__deprecated', 'preferences.tabs.general.simulationSpecificSettings__deprecatedStringProperty' );
addToMapIfDefined( 'a11y_keyboardHelp_keyboardShortcuts', 'a11y.keyboardHelp.keyboardShortcutsStringProperty' );
addToMapIfDefined( 'a11y_keyboardHelp_tabToGetStarted_accessibleHelpText', 'a11y.keyboardHelp.tabToGetStarted.accessibleHelpTextStringProperty' );
addToMapIfDefined( 'a11y_keyboardHelp_tabToGetStarted_readingBlockNameResponse', 'a11y.keyboardHelp.tabToGetStarted.readingBlockNameResponseStringProperty' );
addToMapIfDefined( 'a11y_inPlayArea', 'a11y.inPlayAreaStringProperty' );
addToMapIfDefined( 'a11y_inControlArea', 'a11y.inControlAreaStringProperty' );
addToMapIfDefined( 'a11y_simScreens', 'a11y.simScreensStringProperty' );
addToMapIfDefined( 'a11y_simScreen', 'a11y.simScreenStringProperty' );
addToMapIfDefined( 'a11y_home', 'a11y.homeStringProperty' );
addToMapIfDefined( 'a11y_homeScreenHint', 'a11y.homeScreenHintStringProperty' );
addToMapIfDefined( 'a11y_simResources', 'a11y.simResourcesStringProperty' );
addToMapIfDefined( 'a11y_soundToggle_alert_simSoundOn', 'a11y.soundToggle.alert.simSoundOnStringProperty' );
addToMapIfDefined( 'a11y_soundToggle_alert_simSoundOff', 'a11y.soundToggle.alert.simSoundOffStringProperty' );
addToMapIfDefined( 'a11y_soundToggle_label', 'a11y.soundToggle.labelStringProperty' );
addToMapIfDefined( 'a11y_checkOutShortcuts', 'a11y.checkOutShortcutsStringProperty' );
addToMapIfDefined( 'a11y_phetMenu', 'a11y.phetMenuStringProperty' );
addToMapIfDefined( 'a11y_updateDialog_accessibleName', 'a11y.updateDialog.accessibleNameStringProperty' );
addToMapIfDefined( 'a11y_updateDialog_noThanksButton_accessibleContextResponse', 'a11y.updateDialog.noThanksButton.accessibleContextResponseStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_visual_interactiveHighlights_enabledAlert', 'a11y.preferences.tabs.visual.interactiveHighlights.enabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_visual_interactiveHighlights_disabledAlert', 'a11y.preferences.tabs.visual.interactiveHighlights.disabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_visual_patternsEnabledControl_accessibleContextResponseRightValue', 'a11y.preferences.tabs.visual.patternsEnabledControl.accessibleContextResponseRightValueStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_visual_patternsEnabledControl_accessibleContextResponseLeftValue', 'a11y.preferences.tabs.visual.patternsEnabledControl.accessibleContextResponseLeftValueStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_sounds_soundsOn', 'a11y.preferences.tabs.audio.sounds.soundsOnStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_sounds_soundsOff', 'a11y.preferences.tabs.audio.sounds.soundsOffStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_sounds_extraSounds_extraSoundsOn', 'a11y.preferences.tabs.audio.sounds.extraSounds.extraSoundsOnStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_sounds_extraSounds_extraSoundsOff', 'a11y.preferences.tabs.audio.sounds.extraSounds.extraSoundsOffStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_title', 'a11y.preferences.tabs.audio.voicing.titleStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_voicingOn', 'a11y.preferences.tabs.audio.voicing.voicingOnStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_voicingOff', 'a11y.preferences.tabs.audio.voicing.voicingOffStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_voicingOffOnlyAvailableInEnglish', 'a11y.preferences.tabs.audio.voicing.voicingOffOnlyAvailableInEnglishStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_voicingToolbar_title', 'a11y.preferences.tabs.audio.voicing.voicingToolbar.titleStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_voicingToolbar_toolbarAdded', 'a11y.preferences.tabs.audio.voicing.voicingToolbar.toolbarAddedStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_voicingToolbar_toolbarRemoved', 'a11y.preferences.tabs.audio.voicing.voicingToolbar.toolbarRemovedStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_title', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.titleStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_description', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.descriptionStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_objectDetails_label', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.objectDetails.labelStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_objectDetails_enabledAlert', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.objectDetails.enabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_objectDetails_disabledAlert', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.objectDetails.disabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_contextChanges_label', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.contextChanges.labelStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_contextChanges_enabledAlert', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.contextChanges.enabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_contextChanges_disabledAlert', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.contextChanges.disabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_helpfulHints_label', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.helpfulHints.labelStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_helpfulHints_enabledAlert', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.helpfulHints.enabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_helpfulHints_disabledAlert', 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.helpfulHints.disabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_title', 'a11y.preferences.tabs.audio.voicing.customizeVoice.titleStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_expandedAlert', 'a11y.preferences.tabs.audio.voicing.customizeVoice.expandedAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_collapsedAlert', 'a11y.preferences.tabs.audio.voicing.customizeVoice.collapsedAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_voice_title', 'a11y.preferences.tabs.audio.voicing.customizeVoice.voice.titleStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_voice_noVoicesAvailable', 'a11y.preferences.tabs.audio.voicing.customizeVoice.voice.noVoicesAvailableStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_title', 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.titleStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_labelString', 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.labelStringStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_low', 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.lowStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_normal', 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.normalStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_aboveNormal', 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.aboveNormalStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_high', 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.highStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_voiceRateNormal', 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.voiceRateNormalStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_audio_voicing_customizeVoice_pitch_title', 'a11y.preferences.tabs.audio.voicing.customizeVoice.pitch.titleStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_input_gestureControl_enabledAlert', 'a11y.preferences.tabs.input.gestureControl.enabledAlertStringProperty' );
addToMapIfDefined( 'a11y_preferences_tabs_input_gestureControl_disabledAlert', 'a11y.preferences.tabs.input.gestureControl.disabledAlertStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_title', 'a11y.voicingToolbar.titleStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_openToolbar', 'a11y.voicingToolbar.openToolbarStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_closeToolbar', 'a11y.voicingToolbar.closeToolbarStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_hideToolbar', 'a11y.voicingToolbar.hideToolbarStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_showToolbar', 'a11y.voicingToolbar.showToolbarStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_toolbarShown', 'a11y.voicingToolbar.toolbarShownStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_toolbarHidden', 'a11y.voicingToolbar.toolbarHiddenStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_title', 'a11y.voicingToolbar.voicing.titleStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_quickInfo', 'a11y.voicingToolbar.voicing.quickInfoStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_playOverviewLabel', 'a11y.voicingToolbar.voicing.playOverviewLabelStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_playDetailsLabel', 'a11y.voicingToolbar.voicing.playDetailsLabelStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_playHintLabel', 'a11y.voicingToolbar.voicing.playHintLabelStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_overviewLabel', 'a11y.voicingToolbar.voicing.overviewLabelStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_detailsLabel', 'a11y.voicingToolbar.voicing.detailsLabelStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_hintLabel', 'a11y.voicingToolbar.voicing.hintLabelStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_simVoicingOnAlert', 'a11y.voicingToolbar.voicing.simVoicingOnAlertStringProperty' );
addToMapIfDefined( 'a11y_voicingToolbar_voicing_simVoicingOffAlert', 'a11y.voicingToolbar.voicing.simVoicingOffAlertStringProperty' );

// A function that creates contents for a new Fluent file, which will be needed if any string changes.
const createFluentFile = (): string => {
  let ftl = '';
  for (const [key, stringProperty] of fluentKeyToStringPropertyMap.entries()) {
    ftl += `${key} = ${FluentLibrary.formatMultilineForFtl( stringProperty.value )}\n`;
  }
  return ftl;
};

const fluentSupport = new FluentContainer( createFluentFile, Array.from(fluentKeyToStringPropertyMap.values()) );

const JoistFluent = {
  joist: {
    titleStringProperty: get( JoistStrings, 'joist.titleStringProperty' )
  },
  doneStringProperty: get( JoistStrings, 'doneStringProperty' ),
  menuItem: {
    optionsStringProperty: get( JoistStrings, 'menuItem.optionsStringProperty' ),
    aboutStringProperty: get( JoistStrings, 'menuItem.aboutStringProperty' ),
    outputLogStringProperty: get( JoistStrings, 'menuItem.outputLogStringProperty' ),
    phetWebsiteStringProperty: get( JoistStrings, 'menuItem.phetWebsiteStringProperty' ),
    phetAccessibilityStringProperty: get( JoistStrings, 'menuItem.phetAccessibilityStringProperty' ),
    reportAProblemStringProperty: get( JoistStrings, 'menuItem.reportAProblemStringProperty' ),
    screenshotStringProperty: get( JoistStrings, 'menuItem.screenshotStringProperty' ),
    fullscreenStringProperty: get( JoistStrings, 'menuItem.fullscreenStringProperty' ),
    getUpdateStringProperty: get( JoistStrings, 'menuItem.getUpdateStringProperty' ),
    enhancedSoundStringProperty: get( JoistStrings, 'menuItem.enhancedSoundStringProperty' ),
    mailInputEventsLogStringProperty: get( JoistStrings, 'menuItem.mailInputEventsLogStringProperty' ),
    mailInputEventsLog__deprecatedStringProperty: get( JoistStrings, 'menuItem.mailInputEventsLog__deprecatedStringProperty' ),
    outputInputEventsLogStringProperty: get( JoistStrings, 'menuItem.outputInputEventsLogStringProperty' ),
    outputInputEventsLog__deprecatedStringProperty: get( JoistStrings, 'menuItem.outputInputEventsLog__deprecatedStringProperty' ),
    submitInputEventsLogStringProperty: get( JoistStrings, 'menuItem.submitInputEventsLogStringProperty' ),
    submitInputEventsLog__deprecatedStringProperty: get( JoistStrings, 'menuItem.submitInputEventsLog__deprecatedStringProperty' ),
    settingsStringProperty: get( JoistStrings, 'menuItem.settingsStringProperty' ),
    settings__deprecatedStringProperty: get( JoistStrings, 'menuItem.settings__deprecatedStringProperty' )
  },
  title: {
    settingsStringProperty: get( JoistStrings, 'title.settingsStringProperty' )
  },
  showPointersStringProperty: get( JoistStrings, 'showPointersStringProperty' ),
  termsPrivacyAndLicensingStringProperty: get( JoistStrings, 'termsPrivacyAndLicensingStringProperty' ),
  termsPrivacyAndLicensing__simMetadata: {
    phetioReadOnlyStringProperty: get( JoistStrings, 'termsPrivacyAndLicensing__simMetadata.phetioReadOnlyStringProperty' )
  },
  privacyPolicyStringProperty: get( JoistStrings, 'privacyPolicyStringProperty' ),
  privacyPolicy__simMetadata: {
    phetioReadOnlyStringProperty: get( JoistStrings, 'privacyPolicy__simMetadata.phetioReadOnlyStringProperty' )
  },
  donateToPhetStringProperty: get( JoistStrings, 'donateToPhetStringProperty' ),
  donateToPhet__simMetadata: {
    phetioReadOnlyStringProperty: get( JoistStrings, 'donateToPhet__simMetadata.phetioReadOnlyStringProperty' )
  },
  license: {
    titleStringProperty: get( JoistStrings, 'license.titleStringProperty' ),
    title__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'license.title__simMetadata.phetioReadOnlyStringProperty' )
    }
  },
  credits: {
    titleStringProperty: get( JoistStrings, 'credits.titleStringProperty' ),
    title__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.title__simMetadata.phetioReadOnlyStringProperty' )
    },
    leadDesignStringProperty: get( JoistStrings, 'credits.leadDesignStringProperty' ),
    leadDesign__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.leadDesign__simMetadata.phetioReadOnlyStringProperty' )
    },
    softwareDevelopmentStringProperty: get( JoistStrings, 'credits.softwareDevelopmentStringProperty' ),
    softwareDevelopment__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.softwareDevelopment__simMetadata.phetioReadOnlyStringProperty' )
    },
    teamStringProperty: get( JoistStrings, 'credits.teamStringProperty' ),
    team__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.team__simMetadata.phetioReadOnlyStringProperty' )
    },
    contributorsStringProperty: get( JoistStrings, 'credits.contributorsStringProperty' ),
    contributors__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.contributors__simMetadata.phetioReadOnlyStringProperty' )
    },
    qualityAssuranceStringProperty: get( JoistStrings, 'credits.qualityAssuranceStringProperty' ),
    qualityAssurance__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.qualityAssurance__simMetadata.phetioReadOnlyStringProperty' )
    },
    graphicArtsStringProperty: get( JoistStrings, 'credits.graphicArtsStringProperty' ),
    graphicArts__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.graphicArts__simMetadata.phetioReadOnlyStringProperty' )
    },
    soundDesignStringProperty: get( JoistStrings, 'credits.soundDesignStringProperty' ),
    soundDesign__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.soundDesign__simMetadata.phetioReadOnlyStringProperty' )
    },
    translationStringProperty: get( JoistStrings, 'credits.translationStringProperty' ),
    translation__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.translation__simMetadata.phetioReadOnlyStringProperty' )
    },
    thanksStringProperty: get( JoistStrings, 'credits.thanksStringProperty' ),
    thanks__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'credits.thanks__simMetadata.phetioReadOnlyStringProperty' )
    }
  },
  options: {
    titleStringProperty: get( JoistStrings, 'options.titleStringProperty' ),
    title__simMetadata: {
      phetioReadOnlyStringProperty: get( JoistStrings, 'options.title__simMetadata.phetioReadOnlyStringProperty' )
    }
  },
  versionPatternStringProperty: get( JoistStrings, 'versionPatternStringProperty' ),
  versionPattern__simMetadata: {
    phetioReadOnlyStringProperty: get( JoistStrings, 'versionPattern__simMetadata.phetioReadOnlyStringProperty' )
  },
  updates: {
    upToDateStringProperty: get( JoistStrings, 'updates.upToDateStringProperty' ),
    outOfDateStringProperty: get( JoistStrings, 'updates.outOfDateStringProperty' ),
    checkingStringProperty: get( JoistStrings, 'updates.checkingStringProperty' ),
    offlineStringProperty: get( JoistStrings, 'updates.offlineStringProperty' ),
    newVersionAvailableStringProperty: get( JoistStrings, 'updates.newVersionAvailableStringProperty' ),
    yourCurrentVersionStringProperty: get( JoistStrings, 'updates.yourCurrentVersionStringProperty' ),
    getUpdateStringProperty: get( JoistStrings, 'updates.getUpdateStringProperty' ),
    noThanksStringProperty: get( JoistStrings, 'updates.noThanksStringProperty' )
  },
  translation: {
    credits: {
      linkStringProperty: get( JoistStrings, 'translation.credits.linkStringProperty' ),
      link__simMetadata: {
        phetioReadOnlyStringProperty: get( JoistStrings, 'translation.credits.link__simMetadata.phetioReadOnlyStringProperty' )
      }
    }
  },
  thirdParty: {
    credits: {
      linkStringProperty: get( JoistStrings, 'thirdParty.credits.linkStringProperty' ),
      link__simMetadata: {
        phetioReadOnlyStringProperty: get( JoistStrings, 'thirdParty.credits.link__simMetadata.phetioReadOnlyStringProperty' )
      }
    }
  },
  keyboardShortcuts: {
    titleStringProperty: get( JoistStrings, 'keyboardShortcuts.titleStringProperty' ),
    toGetStartedStringProperty: get( JoistStrings, 'keyboardShortcuts.toGetStartedStringProperty' )
  },
  simTitleWithScreenNamePatternStringProperty: get( JoistStrings, 'simTitleWithScreenNamePatternStringProperty' ),
  simTitleWithScreenNamePattern__simMetadata: {
    phetioDocumentationStringProperty: get( JoistStrings, 'simTitleWithScreenNamePattern__simMetadata.phetioDocumentationStringProperty' )
  },
  projectorModeStringProperty: get( JoistStrings, 'projectorModeStringProperty' ),
  queryParametersWarningDialog: {
    invalidQueryParametersStringProperty: get( JoistStrings, 'queryParametersWarningDialog.invalidQueryParametersStringProperty' ),
    oneOrMoreQueryParametersStringProperty: get( JoistStrings, 'queryParametersWarningDialog.oneOrMoreQueryParametersStringProperty' ),
    theSimulationWillStartStringProperty: get( JoistStrings, 'queryParametersWarningDialog.theSimulationWillStartStringProperty' )
  },
  ieErrorPage: {
    platformErrorStringProperty: get( JoistStrings, 'ieErrorPage.platformErrorStringProperty' ),
    ieIsNotSupportedStringProperty: get( JoistStrings, 'ieErrorPage.ieIsNotSupportedStringProperty' ),
    useDifferentBrowserStringProperty: get( JoistStrings, 'ieErrorPage.useDifferentBrowserStringProperty' )
  },
  preferences: {
    titleStringProperty: get( JoistStrings, 'preferences.titleStringProperty' ),
    tabs: {
      general: {
        titleStringProperty: get( JoistStrings, 'preferences.tabs.general.titleStringProperty' ),
        title__commentStringProperty: get( JoistStrings, 'preferences.tabs.general.title__commentStringProperty' ),
        accessibilityIntroStringProperty: get( JoistStrings, 'preferences.tabs.general.accessibilityIntroStringProperty' ),
        moreAccessibilityStringProperty: get( JoistStrings, 'preferences.tabs.general.moreAccessibilityStringProperty' ),
        simulationSpecificSettingsStringProperty: get( JoistStrings, 'preferences.tabs.general.simulationSpecificSettingsStringProperty' ),
        simulationSpecificSettings__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.general.simulationSpecificSettings__deprecatedStringProperty' )
      },
      overview: {
        titleStringProperty: get( JoistStrings, 'preferences.tabs.overview.titleStringProperty' )
      },
      simulation: {
        titleStringProperty: get( JoistStrings, 'preferences.tabs.simulation.titleStringProperty' )
      },
      visual: {
        titleStringProperty: get( JoistStrings, 'preferences.tabs.visual.titleStringProperty' ),
        interactiveHighlightsStringProperty: get( JoistStrings, 'preferences.tabs.visual.interactiveHighlightsStringProperty' ),
        interactiveHighlightsDescriptionStringProperty: get( JoistStrings, 'preferences.tabs.visual.interactiveHighlightsDescriptionStringProperty' ),
        projectorModeDescriptionStringProperty: get( JoistStrings, 'preferences.tabs.visual.projectorModeDescriptionStringProperty' ),
        patternsStringProperty: get( JoistStrings, 'preferences.tabs.visual.patternsStringProperty' ),
        patternsDescriptionStringProperty: get( JoistStrings, 'preferences.tabs.visual.patternsDescriptionStringProperty' )
      },
      audio: {
        titleStringProperty: get( JoistStrings, 'preferences.tabs.audio.titleStringProperty' ),
        voicing: {
          titleEnglishOnlyStringProperty: get( JoistStrings, 'preferences.tabs.audio.voicing.titleEnglishOnlyStringProperty' ),
          descriptionStringProperty: get( JoistStrings, 'preferences.tabs.audio.voicing.descriptionStringProperty' )
        },
        sounds: {
          titleStringProperty: get( JoistStrings, 'preferences.tabs.audio.sounds.titleStringProperty' ),
          extraSounds: {
            titleStringProperty: get( JoistStrings, 'preferences.tabs.audio.sounds.extraSounds.titleStringProperty' ),
            descriptionStringProperty: get( JoistStrings, 'preferences.tabs.audio.sounds.extraSounds.descriptionStringProperty' )
          },
          descriptionStringProperty: get( JoistStrings, 'preferences.tabs.audio.sounds.descriptionStringProperty' )
        },
        audioFeatures: {
          titleStringProperty: get( JoistStrings, 'preferences.tabs.audio.audioFeatures.titleStringProperty' )
        }
      },
      input: {
        titleStringProperty: get( JoistStrings, 'preferences.tabs.input.titleStringProperty' ),
        gestureControls: {
          titleStringProperty: get( JoistStrings, 'preferences.tabs.input.gestureControls.titleStringProperty' ),
          title__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.input.gestureControls.title__deprecatedStringProperty' ),
          descriptionStringProperty: get( JoistStrings, 'preferences.tabs.input.gestureControls.descriptionStringProperty' ),
          description__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.input.gestureControls.description__deprecatedStringProperty' )
        }
      },
      localization: {
        titleStringProperty: get( JoistStrings, 'preferences.tabs.localization.titleStringProperty' ),
        languageSelection: {
          titleStringProperty: get( JoistStrings, 'preferences.tabs.localization.languageSelection.titleStringProperty' ),
          descriptionStringProperty: get( JoistStrings, 'preferences.tabs.localization.languageSelection.descriptionStringProperty' )
        },
        regionAndCulture: {
          titleStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.titleStringProperty' ),
          descriptionStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.descriptionStringProperty' ),
          africaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.africaStringProperty' ),
          africaModestStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.africaModestStringProperty' ),
          asiaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.asiaStringProperty' ),
          latinAmericaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.latinAmericaStringProperty' ),
          oceaniaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.oceaniaStringProperty' ),
          randomStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.randomStringProperty' ),
          unitedStatesOfAmericaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.unitedStatesOfAmericaStringProperty' ),
          portrayalSets: {
            africaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.africaStringProperty' ),
            africa__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.africa__deprecatedStringProperty' ),
            africaModestStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.africaModestStringProperty' ),
            africaModest__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.africaModest__deprecatedStringProperty' ),
            asiaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.asiaStringProperty' ),
            asia__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.asia__deprecatedStringProperty' ),
            latinAmericaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.latinAmericaStringProperty' ),
            latinAmerica__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.latinAmerica__deprecatedStringProperty' ),
            oceaniaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.oceaniaStringProperty' ),
            oceania__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.oceania__deprecatedStringProperty' ),
            multiculturalStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.multiculturalStringProperty' ),
            multicultural__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.multicultural__deprecatedStringProperty' ),
            unitedStatesOfAmericaStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.unitedStatesOfAmericaStringProperty' ),
            unitedStatesOfAmerica__deprecatedStringProperty: get( JoistStrings, 'preferences.tabs.localization.regionAndCulture.portrayalSets.unitedStatesOfAmerica__deprecatedStringProperty' )
          }
        }
      }
    }
  },
  PhetButton: {
    nameStringProperty: get( JoistStrings, 'PhetButton.nameStringProperty' ),
    name__deprecatedStringProperty: get( JoistStrings, 'PhetButton.name__deprecatedStringProperty' )
  },
  HomeButton: {
    nameStringProperty: get( JoistStrings, 'HomeButton.nameStringProperty' ),
    name__deprecatedStringProperty: get( JoistStrings, 'HomeButton.name__deprecatedStringProperty' )
  },
  adaptedFromStringProperty: get( JoistStrings, 'adaptedFromStringProperty' ),
  adaptedFrom__deprecatedStringProperty: get( JoistStrings, 'adaptedFrom__deprecatedStringProperty' ),
  titlePatternStringProperty: get( JoistStrings, 'titlePatternStringProperty' ),
  titlePattern__deprecatedStringProperty: get( JoistStrings, 'titlePattern__deprecatedStringProperty' ),
  a11y: {
    keyboardHelp: {
      keyboardShortcutsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboardHelp_keyboardShortcuts', get( JoistStrings, 'a11y.keyboardHelp.keyboardShortcutsStringProperty' ) ),
      tabToGetStarted: {
        accessibleHelpTextStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboardHelp_tabToGetStarted_accessibleHelpText', get( JoistStrings, 'a11y.keyboardHelp.tabToGetStarted.accessibleHelpTextStringProperty' ) ),
        readingBlockNameResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_keyboardHelp_tabToGetStarted_readingBlockNameResponse', get( JoistStrings, 'a11y.keyboardHelp.tabToGetStarted.readingBlockNameResponseStringProperty' ) )
      }
    },
    inPlayAreaStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_inPlayArea', get( JoistStrings, 'a11y.inPlayAreaStringProperty' ) ),
    inControlAreaStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_inControlArea', get( JoistStrings, 'a11y.inControlAreaStringProperty' ) ),
    simScreensStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_simScreens', get( JoistStrings, 'a11y.simScreensStringProperty' ) ),
    simScreenStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_simScreen', get( JoistStrings, 'a11y.simScreenStringProperty' ) ),
    screenNamePatternStringProperty: get( JoistStrings, 'a11y.screenNamePatternStringProperty' ),
    goToScreenPatternStringProperty: get( JoistStrings, 'a11y.goToScreenPatternStringProperty' ),
    screenSimPatternStringProperty: get( JoistStrings, 'a11y.screenSimPatternStringProperty' ),
    homeStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_home', get( JoistStrings, 'a11y.homeStringProperty' ) ),
    homeScreenDescriptionPatternStringProperty: get( JoistStrings, 'a11y.homeScreenDescriptionPatternStringProperty' ),
    homeScreenHintStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_homeScreenHint', get( JoistStrings, 'a11y.homeScreenHintStringProperty' ) ),
    homeScreenIntroPatternStringProperty: get( JoistStrings, 'a11y.homeScreenIntroPatternStringProperty' ),
    homeScreenButtonDetailsPatternStringProperty: get( JoistStrings, 'a11y.homeScreenButtonDetailsPatternStringProperty' ),
    simResourcesStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_simResources', get( JoistStrings, 'a11y.simResourcesStringProperty' ) ),
    soundToggle: {
      alert: {
        simSoundOnStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_soundToggle_alert_simSoundOn', get( JoistStrings, 'a11y.soundToggle.alert.simSoundOnStringProperty' ) ),
        simSoundOffStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_soundToggle_alert_simSoundOff', get( JoistStrings, 'a11y.soundToggle.alert.simSoundOffStringProperty' ) )
      },
      labelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_soundToggle_label', get( JoistStrings, 'a11y.soundToggle.labelStringProperty' ) )
    },
    checkOutShortcutsStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_checkOutShortcuts', get( JoistStrings, 'a11y.checkOutShortcutsStringProperty' ) ),
    phetMenuStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_phetMenu', get( JoistStrings, 'a11y.phetMenuStringProperty' ) ),
    updateDialog: {
      accessibleNameStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_updateDialog_accessibleName', get( JoistStrings, 'a11y.updateDialog.accessibleNameStringProperty' ) ),
      noThanksButton: {
        accessibleContextResponseStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_updateDialog_noThanksButton_accessibleContextResponse', get( JoistStrings, 'a11y.updateDialog.noThanksButton.accessibleContextResponseStringProperty' ) )
      }
    },
    preferences: {
      tabs: {
        labelledDescriptionPatternStringProperty: get( JoistStrings, 'a11y.preferences.tabs.labelledDescriptionPatternStringProperty' ),
        tabResponsePatternStringProperty: get( JoistStrings, 'a11y.preferences.tabs.tabResponsePatternStringProperty' ),
        visual: {
          interactiveHighlights: {
            enabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_visual_interactiveHighlights_enabledAlert', get( JoistStrings, 'a11y.preferences.tabs.visual.interactiveHighlights.enabledAlertStringProperty' ) ),
            disabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_visual_interactiveHighlights_disabledAlert', get( JoistStrings, 'a11y.preferences.tabs.visual.interactiveHighlights.disabledAlertStringProperty' ) )
          },
          patternsEnabledControl: {
            accessibleContextResponseRightValueStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_visual_patternsEnabledControl_accessibleContextResponseRightValue', get( JoistStrings, 'a11y.preferences.tabs.visual.patternsEnabledControl.accessibleContextResponseRightValueStringProperty' ) ),
            accessibleContextResponseLeftValueStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_visual_patternsEnabledControl_accessibleContextResponseLeftValue', get( JoistStrings, 'a11y.preferences.tabs.visual.patternsEnabledControl.accessibleContextResponseLeftValueStringProperty' ) )
          }
        },
        audio: {
          sounds: {
            soundsOnStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_sounds_soundsOn', get( JoistStrings, 'a11y.preferences.tabs.audio.sounds.soundsOnStringProperty' ) ),
            soundsOffStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_sounds_soundsOff', get( JoistStrings, 'a11y.preferences.tabs.audio.sounds.soundsOffStringProperty' ) ),
            extraSounds: {
              extraSoundsOnStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_sounds_extraSounds_extraSoundsOn', get( JoistStrings, 'a11y.preferences.tabs.audio.sounds.extraSounds.extraSoundsOnStringProperty' ) ),
              extraSoundsOffStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_sounds_extraSounds_extraSoundsOff', get( JoistStrings, 'a11y.preferences.tabs.audio.sounds.extraSounds.extraSoundsOffStringProperty' ) )
            }
          },
          voicing: {
            titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_title', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.titleStringProperty' ) ),
            voicingOnStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_voicingOn', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.voicingOnStringProperty' ) ),
            voicingOffStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_voicingOff', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.voicingOffStringProperty' ) ),
            voicingOffOnlyAvailableInEnglishStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_voicingOffOnlyAvailableInEnglish', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.voicingOffOnlyAvailableInEnglishStringProperty' ) ),
            voicingToolbar: {
              titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_voicingToolbar_title', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.voicingToolbar.titleStringProperty' ) ),
              toolbarAddedStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_voicingToolbar_toolbarAdded', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.voicingToolbar.toolbarAddedStringProperty' ) ),
              toolbarRemovedStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_voicingToolbar_toolbarRemoved', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.voicingToolbar.toolbarRemovedStringProperty' ) )
            },
            simVoicingOptions: {
              titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_title', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.titleStringProperty' ) ),
              descriptionStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_description', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.descriptionStringProperty' ) ),
              objectDetails: {
                labelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_objectDetails_label', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.objectDetails.labelStringProperty' ) ),
                enabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_objectDetails_enabledAlert', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.objectDetails.enabledAlertStringProperty' ) ),
                disabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_objectDetails_disabledAlert', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.objectDetails.disabledAlertStringProperty' ) )
              },
              contextChanges: {
                labelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_contextChanges_label', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.contextChanges.labelStringProperty' ) ),
                enabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_contextChanges_enabledAlert', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.contextChanges.enabledAlertStringProperty' ) ),
                disabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_contextChanges_disabledAlert', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.contextChanges.disabledAlertStringProperty' ) )
              },
              helpfulHints: {
                labelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_helpfulHints_label', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.helpfulHints.labelStringProperty' ) ),
                enabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_helpfulHints_enabledAlert', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.helpfulHints.enabledAlertStringProperty' ) ),
                disabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_simVoicingOptions_helpfulHints_disabledAlert', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.simVoicingOptions.helpfulHints.disabledAlertStringProperty' ) )
              }
            },
            customizeVoice: {
              titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_title', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.titleStringProperty' ) ),
              expandedAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_expandedAlert', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.expandedAlertStringProperty' ) ),
              collapsedAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_collapsedAlert', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.collapsedAlertStringProperty' ) ),
              variablesPatternStringProperty: get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.variablesPatternStringProperty' ),
              writtenVariablesPatternStringProperty: get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.writtenVariablesPatternStringProperty' ),
              voice: {
                titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_voice_title', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.voice.titleStringProperty' ) ),
                titlePatternStringProperty: get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.voice.titlePatternStringProperty' ),
                noVoicesAvailableStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_voice_noVoicesAvailable', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.voice.noVoicesAvailableStringProperty' ) )
              },
              rate: {
                titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_title', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.titleStringProperty' ) ),
                labelStringStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_labelString', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.labelStringStringProperty' ) ),
                rangeDescriptions: {
                  lowStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_low', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.lowStringProperty' ) ),
                  normalStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_normal', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.normalStringProperty' ) ),
                  aboveNormalStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_aboveNormal', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.aboveNormalStringProperty' ) ),
                  highStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_high', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.highStringProperty' ) ),
                  voiceRateNormalStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_rate_rangeDescriptions_voiceRateNormal', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.rate.rangeDescriptions.voiceRateNormalStringProperty' ) )
                }
              },
              pitch: {
                titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_audio_voicing_customizeVoice_pitch_title', get( JoistStrings, 'a11y.preferences.tabs.audio.voicing.customizeVoice.pitch.titleStringProperty' ) )
              }
            }
          }
        },
        input: {
          gestureControl: {
            enabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_input_gestureControl_enabledAlert', get( JoistStrings, 'a11y.preferences.tabs.input.gestureControl.enabledAlertStringProperty' ) ),
            disabledAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_preferences_tabs_input_gestureControl_disabledAlert', get( JoistStrings, 'a11y.preferences.tabs.input.gestureControl.disabledAlertStringProperty' ) )
          }
        },
        localization: {
          languageSelection: {
            languageChangeResponsePatternStringProperty: get( JoistStrings, 'a11y.preferences.tabs.localization.languageSelection.languageChangeResponsePatternStringProperty' )
          }
        }
      }
    },
    voicingToolbar: {
      titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_title', get( JoistStrings, 'a11y.voicingToolbar.titleStringProperty' ) ),
      openToolbarStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_openToolbar', get( JoistStrings, 'a11y.voicingToolbar.openToolbarStringProperty' ) ),
      closeToolbarStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_closeToolbar', get( JoistStrings, 'a11y.voicingToolbar.closeToolbarStringProperty' ) ),
      hideToolbarStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_hideToolbar', get( JoistStrings, 'a11y.voicingToolbar.hideToolbarStringProperty' ) ),
      showToolbarStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_showToolbar', get( JoistStrings, 'a11y.voicingToolbar.showToolbarStringProperty' ) ),
      toolbarShownStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_toolbarShown', get( JoistStrings, 'a11y.voicingToolbar.toolbarShownStringProperty' ) ),
      toolbarHiddenStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_toolbarHidden', get( JoistStrings, 'a11y.voicingToolbar.toolbarHiddenStringProperty' ) ),
      voicing: {
        titleStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_title', get( JoistStrings, 'a11y.voicingToolbar.voicing.titleStringProperty' ) ),
        quickInfoStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_quickInfo', get( JoistStrings, 'a11y.voicingToolbar.voicing.quickInfoStringProperty' ) ),
        playOverviewLabelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_playOverviewLabel', get( JoistStrings, 'a11y.voicingToolbar.voicing.playOverviewLabelStringProperty' ) ),
        playDetailsLabelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_playDetailsLabel', get( JoistStrings, 'a11y.voicingToolbar.voicing.playDetailsLabelStringProperty' ) ),
        playHintLabelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_playHintLabel', get( JoistStrings, 'a11y.voicingToolbar.voicing.playHintLabelStringProperty' ) ),
        overviewLabelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_overviewLabel', get( JoistStrings, 'a11y.voicingToolbar.voicing.overviewLabelStringProperty' ) ),
        detailsLabelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_detailsLabel', get( JoistStrings, 'a11y.voicingToolbar.voicing.detailsLabelStringProperty' ) ),
        hintLabelStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_hintLabel', get( JoistStrings, 'a11y.voicingToolbar.voicing.hintLabelStringProperty' ) ),
        simVoicingOnAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_simVoicingOnAlert', get( JoistStrings, 'a11y.voicingToolbar.voicing.simVoicingOnAlertStringProperty' ) ),
        simVoicingOffAlertStringProperty: new FluentConstant( fluentSupport.bundleProperty, 'a11y_voicingToolbar_voicing_simVoicingOffAlert', get( JoistStrings, 'a11y.voicingToolbar.voicing.simVoicingOffAlertStringProperty' ) )
      }
    }
  }
};

export default JoistFluent;

joist.register('JoistFluent', JoistFluent);
