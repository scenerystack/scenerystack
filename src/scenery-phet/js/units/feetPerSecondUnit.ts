// Copyright 2026, University of Colorado Boulder

/**
 * Unit for feet per second (ft/s).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const feetPerSecondUnit = new PhetUnit<ReadOnlyProperty<string>>( 'ft/s', {
  visualSymbolStringProperty: SceneryPhetFluent.units.feetPerSecond.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.feetPerSecond.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.feetPerSecond.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.feetPerSecond.symbolStringProperty
} );

sceneryPhet.register( 'feetPerSecondUnit', feetPerSecondUnit );
