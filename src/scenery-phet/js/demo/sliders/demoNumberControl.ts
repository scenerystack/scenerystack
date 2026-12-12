// Copyright 2022-2026, University of Colorado Boulder

/**
 * Demo for NumberControl
 *
 * @author Chris Malley (PixelZoom, Inc.)
 */

import EnabledProperty from '../../../../axon/js/EnabledProperty.js';
import Property from '../../../../axon/js/Property.js';
import Bounds2 from '../../../../dot/js/Bounds2.js';
import Dimension2 from '../../../../dot/js/Dimension2.js';
import RangeWithValue from '../../../../dot/js/RangeWithValue.js';
import { combineOptions } from '../../../../phet-core/js/optionize.js';
import Orientation from '../../../../phet-core/js/Orientation.js';
import HBox from '../../../../scenery/js/layout/nodes/HBox.js';
import VBox from '../../../../scenery/js/layout/nodes/VBox.js';
import Node from '../../../../scenery/js/nodes/Node.js';
import Text from '../../../../scenery/js/nodes/Text.js';
import Checkbox from '../../../../sun/js/Checkbox.js';
import NumberControl, { NumberControlOptions } from '../../NumberControl.js';
import PhetFont from '../../PhetFont.js';
import { omit } from 'lodash-es';

export default function demoNumberControl( layoutBounds: Bounds2 ): Node {

  const weightRange = new RangeWithValue( 0, 300, 100 );

  // all NumberControls will be synchronized with these Properties
  const weightProperty = new Property( weightRange.defaultValue );
  const enabledProperty = new EnabledProperty( true );

  // A thinner track and smaller thumb than the defaults, so that all of the NumberControls fit on the screen
  const trackSize = new Dimension2( 180, 2 );
  const thumbSize = new Dimension2( 12, 24 );

  // Font for all text in the demo. The arrow buttons scale to match the height of the number display, so they follow it.
  const font = new PhetFont( 16 );

  // The weight's units, for the display whether or not it is editable.
  const valuePattern = '{0} lbs';

  // options shared by all NumberControls
  const numberControlOptions: NumberControlOptions = {
    enabledProperty: enabledProperty,
    titleNodeOptions: {
      font: font
    },
    numberDisplayOptions: {
      textOptions: {
        font: font
      },
      valuePattern: valuePattern
    },
    sliderOptions: {
      trackSize: trackSize,
      thumbSize: thumbSize,
      majorTicks: [
        { value: weightRange.min, label: new Text( weightRange.min, { font: font } ) },
        { value: weightRange.getCenter(), label: new Text( weightRange.getCenter(), { font: font } ) },
        { value: weightRange.max, label: new Text( weightRange.max, { font: font } ) }
      ],
      minorTickSpacing: 50
    }
  };

  // NumberControl with default layout
  const numberControl1 = new NumberControl( 'Weight:', weightProperty, weightRange, numberControlOptions );

  // NumberControl with a predefined alternate layout
  const numberControl2 = new NumberControl( 'Weight:', weightProperty, weightRange,
    combineOptions<NumberControlOptions>( {
      layoutFunction: NumberControl.createLayoutFunction2()
    }, numberControlOptions ) );

  // NumberControl with options provided for a predefined alternate layout
  const numberControl3 = new NumberControl( 'Weight:', weightProperty, weightRange,
    combineOptions<NumberControlOptions>( {
      layoutFunction: NumberControl.createLayoutFunction3( {
        alignTitle: 'left'
      } )
    }, numberControlOptions ) );

  // NumberControl with alternate layout provided by the client
  const numberControl4 = new NumberControl( 'Weight:', weightProperty, weightRange,
    combineOptions<NumberControlOptions>( {
      layoutFunction: ( titleNode, numberDisplay, slider, leftArrowButton, rightArrowButton ) => {
        assert && assert( leftArrowButton && rightArrowButton );
        return new HBox( {
          spacing: 8,
          resize: false, // prevent sliders from causing a resize when thumb is at min or max
          children: [ titleNode, numberDisplay, leftArrowButton!, slider, rightArrowButton! ]
        } );
      }
    }, numberControlOptions ) );

  const verticalNumberControl = new NumberControl( 'Weight', weightProperty, weightRange,
    combineOptions<NumberControlOptions>( {}, numberControlOptions, {
      sliderOptions: {
        orientation: Orientation.VERTICAL,
        trackSize: trackSize.swapped(),
        thumbSize: thumbSize.swapped()
      },
      layoutFunction: ( titleNode, numberDisplay, slider, leftArrowButton, rightArrowButton ) => {
        assert && assert( leftArrowButton && rightArrowButton );
        return new VBox( {
          spacing: 8,
          resize: false,
          align: 'center',
          children: [
            titleNode,
            new HBox( {
              children: [ leftArrowButton!, numberDisplay, rightArrowButton! ],
              spacing: 4
            } ),
            slider
          ]
        } );
      }
    } ) );

  // NumberControl whose value can also be typed, in its own labeled column so that the demo fits vertically
  const editableVBox = new VBox( {
    spacing: 15,
    align: 'left',
    resize: false,
    children: [
      new Text( 'Text editable', { font: new PhetFont( { size: 16, weight: 'bold' } ) } ),
      new NumberControl( 'Weight:', weightProperty, weightRange,
        combineOptions<NumberControlOptions>( {}, omit( numberControlOptions, 'numberDisplayOptions' ), {
          useNumberField: true,
          numberFieldOptions: {
            decimalPlaces: 0,
            textOptions: {
              font: font
            },
            valuePattern: valuePattern
          }
        } ) )
    ]
  } );

  // Checkbox that will disable all NumberControls
  const enabledCheckbox = new Checkbox( enabledProperty, new Text( 'enabled', { font: font } ) );

  const vBox = new VBox( {
    spacing: 30,
    resize: false, // prevent sliders from causing a resize when thumb is at min or max
    children: [ numberControl1, numberControl2, numberControl3, numberControl4, enabledCheckbox ]
  } );

  return new HBox( {
    spacing: 40,
    resize: false,
    align: 'top',
    children: [ verticalNumberControl, vBox, editableVBox ],
    center: layoutBounds.center
  } );
}
