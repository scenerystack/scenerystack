// Copyright 2026, University of Colorado Boulder

/**
 * Unit for pounds (lb).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const poundsUnit = new PhetUnit<ReadOnlyProperty<string>>( 'lb', {
  visualSymbolStringProperty: SceneryPhetFluent.units.pounds.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.pounds.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.pounds.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.pounds.symbolStringProperty
} );

sceneryPhet.register( 'poundsUnit', poundsUnit );
