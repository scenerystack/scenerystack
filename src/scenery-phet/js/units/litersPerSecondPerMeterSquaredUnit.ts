// Copyright 2026, University of Colorado Boulder

/**
 * Unit for liters per second per meter squared, a volumetric flux.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const litersPerSecondPerMeterSquaredUnit = new PhetUnit<ReadOnlyProperty<string>>( 'L/(m^2\u00b7s)', {
  visualSymbolStringProperty: SceneryPhetFluent.units.litersPerSecondPerMeterSquared.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.litersPerSecondPerMeterSquared.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.litersPerSecondPerMeterSquared.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.litersPerSecondPerMeterSquared.symbolStringProperty
} );

sceneryPhet.register( 'litersPerSecondPerMeterSquaredUnit', litersPerSecondPerMeterSquaredUnit );
