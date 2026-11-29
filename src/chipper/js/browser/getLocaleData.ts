// Copyright 2026, University of Colorado Boulder

/**
 * Returns the locale data: for each locale, its names, text direction, BCP 47 tag and fallback locales. Library code
 * reads the locale data through this function and not from the phet.chipper.localeData global.
 *
 * Locale data is needed only for the locales that have strings, so it is supplied by whatever supplies the strings:
 * load-unbuilt-strings.js for PhET's development pages, chipper-initialization.js for built sims (a copy pruned to
 * the sim's locales) and the generated strings module for the SceneryStack package. Each of those sets
 * phet.chipper.localeData. When none has, only English strings can be present, so the data for English is enough.
 * This is the same fallback load-unbuilt-strings.js uses when it cannot find babel.
 *
 * The global is read on each call and not when this module loads, because the module that supplies it may load later.
 * The fallback is written back to the global for initialize-globals.js, which is a preload and cannot import this.
 * Its phet.chipper.checkAndRemapLocale reads the global each time localeProperty is set, and does nothing without it.
 *
 * See https://github.com/phetsims/totality/issues/833
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import { type LocaleData } from '../../../perennial-alias/js/browser-and-node/PerennialTypes.js';

const ENGLISH_ONLY_LOCALE_DATA: LocaleData = {
  en: { locale3: 'eng', englishName: 'English', localizedName: 'English', direction: 'ltr', bcp47: 'en' }
};

export default function getLocaleData(): LocaleData {
  phet.chipper.localeData = phet.chipper.localeData || ENGLISH_ONLY_LOCALE_DATA;
  return phet.chipper.localeData;
}
