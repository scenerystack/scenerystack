// Copyright 2026, University of Colorado Boulder

/**
 * Unit for pounds per square inch (psi).
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import PhetUnit from '../PhetUnit.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import sceneryPhet from '../sceneryPhet.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';

export const poundsPerSquareInchUnit = new PhetUnit<ReadOnlyProperty<string>>( 'psi', {
  visualSymbolStringProperty: SceneryPhetFluent.units.poundsPerSquareInch.symbolStringProperty,
  visualSymbolPatternStringProperty: SceneryPhetFluent.units.poundsPerSquareInch.symbolPatternStringProperty,
  accessiblePattern: SceneryPhetFluent.a11y.units.poundsPerSquareInch.pattern,
  accessibleSymbolStringProperty: SceneryPhetFluent.a11y.units.poundsPerSquareInch.symbolStringProperty
} );

sceneryPhet.register( 'poundsPerSquareInchUnit', poundsPerSquareInchUnit );
