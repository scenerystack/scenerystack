// Copyright 2024-2026, University of Colorado Boulder

/**
 * Types shared by library code and the tools that build it.
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

export type BranchVersion = string; // for release branches, e.g. '1.3' or '1.3-phetio'

export type Locale = string;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type IntentionalPerennialAny = any;

export type LocaleData = Record<Locale, {
  englishName: string;
  localizedName: string;
  direction: 'rtl' | 'ltr';
  bcp47: string;
  locale3?: string;
  fallbackLocales?: Locale[];
}>;
