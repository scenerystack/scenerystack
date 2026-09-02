// Copyright 2026, University of Colorado Boulder

/**
 * AccessibleListItem is one item in an AccessibleList. It pairs the string for the item with an optional Property
 * that controls whether the item is shown.
 *
 * It is Disposable so that lists associated with disposable UI components (like dialogs) can be cleaned up. The
 * code that creates an item knows which of its Properties it owns, so it registers those with addDisposable.
 * The list itself does not dispose its items, since one item may be shared by a template and a voicing string.
 *
 * @author Chris Malley (PixelZoom, Inc.)
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import Disposable, { DisposableOptions } from '../../../axon/js/Disposable.js';
import { TReadOnlyProperty } from '../../../axon/js/TReadOnlyProperty.js';
import sceneryPhet from '../sceneryPhet.js';

type SelfOptions = {

  // String for the list item.
  stringProperty: TReadOnlyProperty<string>;

  // Determines whether the list item is visible. If undefined, the item is always visible.
  visibleProperty?: TReadOnlyProperty<boolean>;
};

export type AccessibleListItemOptions = SelfOptions & DisposableOptions;

export default class AccessibleListItem extends Disposable {

  public readonly stringProperty: TReadOnlyProperty<string>;
  public readonly visibleProperty?: TReadOnlyProperty<boolean>;

  public constructor( providedOptions: AccessibleListItemOptions ) {
    super( providedOptions );
    this.stringProperty = providedOptions.stringProperty;
    this.visibleProperty = providedOptions.visibleProperty;
  }
}

sceneryPhet.register( 'AccessibleListItem', AccessibleListItem );
