// Copyright 2026, University of Colorado Boulder

/**
 * Unit for feet per second squared (ft/s^2).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const feetPerSecondSquaredUnit = new PhetUnit<ReadOnlyProperty<string>>( 'ft/s^2', {
  visualSymbolStringProperty: SceneryPhetFluent.units.feetPerSecondSquared.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.feetPerSecondSquared.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.feetPerSecondSquared.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.feetPerSecondSquared.symbolStringProperty
} );

sceneryPhet.register( 'feetPerSecondSquaredUnit', feetPerSecondSquaredUnit );
