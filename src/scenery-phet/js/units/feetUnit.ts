// Copyright 2026, University of Colorado Boulder

/**
 * Unit for feet (ft).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const feetUnit = new PhetUnit<ReadOnlyProperty<string>>( 'ft', {
  visualSymbolStringProperty: SceneryPhetFluent.units.feet.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.feet.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.feet.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.feet.symbolStringProperty
} );

sceneryPhet.register( 'feetUnit', feetUnit );
