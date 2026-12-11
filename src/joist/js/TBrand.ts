// Copyright 2022-2026, University of Colorado Boulder

/**
 * The branding information that joist shows, such as in the About dialog and on the PhET button. A brand registers an
 * object of this type as brand.Brand. PhET's own brands are in simstack/sim-common/brand.
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import type { TReadOnlyProperty } from '../../axon/js/TReadOnlyProperty.js';
import type { Locale } from '../../perennial-alias/js/browser-and-node/PerennialTypes.js';

// A link to show in the About dialog
export type LinkObject = {
  textStringProperty: TReadOnlyProperty<string>;
  url: string;
};

type TBrand = {

  // Nickname for the brand, such as 'phet'. It must match the brand given to the sim, with ?brand, the build's
  // --brands option or init's brand option. Joist uses it for brand-specific behavior, such as what to show in the About
  // dialog, the alignment of the logo on the PhET button, and whether to check for updates.
  id: string;

  // The name of the organization, shown at the top of the About dialog if not null. For example: 'My Company'
  name: string | null;

  // The copyright statement, shown in the About dialog if not null. {{year}} is replaced with the current year. For
  // example: 'Copyright © 2014, My Company'
  copyright: string | null;

  // License text for the About dialog, as HTML, and the same text without links
  license?: string;
  licenseWithoutLinks?: string;

  // The links to show in the About dialog, which may depend on the sim and the locale. For example:
  // [ { textStringProperty: new Property( 'My Company Support' ), url: 'https://www.mycompany.com/support' } ]
  getLinks: ( simName: string, locale: Locale ) => LinkObject[];

  // The logo for the navigation bar, on a black background and on a white background
  logoOnBlackBackground: HTMLImageElement;
  logoOnWhiteBackground: HTMLImageElement;
};

export default TBrand;
