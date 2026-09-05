// Copyright 2026, University of Colorado Boulder

/**
 * Demo for EditableNumberSpinner: one spinner per arrow layout, sharing a value so that a change made in any of them
 * (typed, arrow key, or arrow button) shows up in all. See https://github.com/phetsims/scenery-phet/issues/982.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import BooleanProperty from '../../../../axon/js/BooleanProperty.js';
import NumberProperty from '../../../../axon/js/NumberProperty.js';
import Property from '../../../../axon/js/Property.js';
import Bounds2 from '../../../../dot/js/Bounds2.js';
import Range from '../../../../dot/js/Range.js';
import HBox from '../../../../scenery/js/layout/nodes/HBox.js';
import VBox from '../../../../scenery/js/layout/nodes/VBox.js';
import Node from '../../../../scenery/js/nodes/Node.js';
import Text from '../../../../scenery/js/nodes/Text.js';
import Checkbox from '../../../../sun/js/Checkbox.js';
import EditableNumberSpinner, { EditableNumberSpinnerArrowsPosition } from '../../EditableNumberSpinner.js';
import PhetFont from '../../PhetFont.js';
import { centimetersUnit } from '../../units/centimetersUnit.js';

const FONT = new PhetFont( 20 );
const SMALL_FONT = new PhetFont( 14 );

export default function demoEditableNumberSpinner( layoutBounds: Bounds2 ): Node {

  const rangeProperty = new Property( new Range( 0, 10 ) );
  const numberProperty = new NumberProperty( 2.5, { units: centimetersUnit } );

  const valueReadout = new Text( '', { font: FONT } );
  numberProperty.link( value => {
    valueReadout.string = `value: ${value}`;
  } );

  const arrowsPositions: EditableNumberSpinnerArrowsPosition[] = [ 'bothRight', 'leftRight', 'topBottom', 'bothBottom' ];
  const spinners = arrowsPositions.map( arrowsPosition => new EditableNumberSpinner( numberProperty, rangeProperty, {
    arrowsPosition: arrowsPosition,
    deltaValue: 0.5,
    numberFieldOptions: {
      decimalPlaces: 1,
      textOptions: { font: FONT },
      accessibleName: `${arrowsPosition} spinner`
    }
  } ) );

  // Toggles enabled on the first spinner, to verify the field and both buttons follow.
  const enabledProperty = new BooleanProperty( true );
  enabledProperty.link( enabled => {
    spinners[ 0 ].enabledProperty.value = enabled;
  } );
  const enabledCheckbox = new Checkbox( enabledProperty, new Text( 'First spinner enabled', { font: FONT } ) );

  return new VBox( {
    spacing: 30,
    children: [
      new HBox( {
        spacing: 50,
        align: 'center',
        children: spinners.map( ( spinner, i ) => new VBox( {
          spacing: 10,
          children: [ new Text( arrowsPositions[ i ], { font: SMALL_FONT } ), spinner ]
        } ) )
      } ),
      valueReadout,
      new Text( 'range 0 to 10, 1 decimal, step 0.5, centimeters', { font: SMALL_FONT } ),
      enabledCheckbox
    ],
    center: layoutBounds.center
  } );
}
