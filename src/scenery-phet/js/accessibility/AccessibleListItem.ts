// Copyright 2026, University of Colorado Boulder

/**
 * AccessibleListItem is one item in an AccessibleList. It pairs the string for the item with an optional Property
 * that controls whether the item is shown.
 *
 * Items are Disposable so they are easy to clean up when necessary. Add any Properties you create for the item so
 * they are disposed with it.
 *
 * Typical usage
 * --------------
 *   const countStringProperty = MyFluent.a11y.appleCount.createProperty( { count: countProperty } );
 *
 *   const appleItem = new AccessibleListItem( {
 *     stringProperty: countStringProperty,
 *     visibleProperty: applesVisibleProperty
 *   } );
 *   appleItem.addDisposable( countStringProperty );
 *
 *   // Later
 *   appleItem.dispose();
 * --------------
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
