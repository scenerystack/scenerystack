// Copyright 2026, University of Colorado Boulder

/**
 * Unit for meters squared (m^2).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const metersSquaredUnit = new PhetUnit<ReadOnlyProperty<string>>( 'm^2', {
  visualSymbolStringProperty: SceneryPhetFluent.units.metersSquared.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.metersSquared.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.metersSquared.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.metersSquared.symbolStringProperty
} );

sceneryPhet.register( 'metersSquaredUnit', metersSquaredUnit );
