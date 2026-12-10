// Copyright 2026, University of Colorado Boulder

/**
 * Unit for cubic feet per second per foot squared, a volumetric flux.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const cubicFeetPerSecondPerFootSquaredUnit = new PhetUnit<ReadOnlyProperty<string>>( 'ft^3/(ft^2\u00b7s)', {
  visualSymbolStringProperty: SceneryPhetFluent.units.cubicFeetPerSecondPerFootSquared.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.cubicFeetPerSecondPerFootSquared.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.cubicFeetPerSecondPerFootSquared.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.cubicFeetPerSecondPerFootSquared.symbolStringProperty
} );

sceneryPhet.register( 'cubicFeetPerSecondPerFootSquaredUnit', cubicFeetPerSecondPerFootSquaredUnit );
