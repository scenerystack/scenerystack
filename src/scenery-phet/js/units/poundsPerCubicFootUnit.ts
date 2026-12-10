// Copyright 2026, University of Colorado Boulder

/**
 * Unit for pounds per cubic foot (lb/ft^3).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const poundsPerCubicFootUnit = new PhetUnit<ReadOnlyProperty<string>>( 'lb/ft^3', {
  visualSymbolStringProperty: SceneryPhetFluent.units.poundsPerCubicFoot.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.poundsPerCubicFoot.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.poundsPerCubicFoot.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.poundsPerCubicFoot.symbolStringProperty
} );

sceneryPhet.register( 'poundsPerCubicFootUnit', poundsPerCubicFootUnit );
