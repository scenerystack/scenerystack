// Copyright 2026, University of Colorado Boulder

/**
 * Unit for cubic feet per second (ft^3/s).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const cubicFeetPerSecondUnit = new PhetUnit<ReadOnlyProperty<string>>( 'ft^3/s', {
  visualSymbolStringProperty: SceneryPhetFluent.units.cubicFeetPerSecond.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.cubicFeetPerSecond.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.cubicFeetPerSecond.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.cubicFeetPerSecond.symbolStringProperty
} );

sceneryPhet.register( 'cubicFeetPerSecondUnit', cubicFeetPerSecondUnit );
