// Copyright 2019-2026, University of Colorado Boulder

/**
 * A chart that visualizes vibration. Either "on" or "off", it produces a square wave to display vibration
 * over time.
 *
 * @author Jesse Greenberg
 */

import ChartRectangle from '../../../bamboo/js/ChartRectangle.js';
import ChartTransform from '../../../bamboo/js/ChartTransform.js';
import GridLineSet from '../../../bamboo/js/GridLineSet.js';
import LinePlot from '../../../bamboo/js/LinePlot.js';
import Range from '../../../dot/js/Range.js';
import Vector2 from '../../../dot/js/Vector2.js';
import merge from '../../../phet-core/js/merge.js';
import Orientation from '../../../phet-core/js/Orientation.js';
import PhetFont from '../../../scenery-phet/js/PhetFont.js';
import Node from '../../../scenery/js/nodes/Node.js';
import Text from '../../../scenery/js/nodes/Text.js';
import Panel from '../../../sun/js/Panel.js';

// constants
const MAX_TIME = 4; // seconds of plotted data, which is the width of the chart
const TIME_GRID_SPACING = 0.5; // seconds between vertical grid lines
const VERTICAL_RANGE = new Range( -1.5, 1.5 ); // "on" is plotted at 1 and "off" at -1
const LABEL_SPACING = 5;

class VibrationChart extends Node {

  /**
   * @param {BooleanProperty} vibratingProperty
   * @param {number} width
   * @param {number} height
   * @param {Object} [options]
   */
  constructor( vibratingProperty, width, height, options ) {

    // beware this also gets passed to mutate for the supertype later
    options = merge( {

      // font for the vibration/time labels
      labelFont: new PhetFont( 24 )
    }, options );

    super();

    // @private
    this.vibratingProperty = vibratingProperty;

    // @private {number} - amount of time that has elapsed in order to plot vibration against time
    this.time = 0;

    // @private {Vector2[]} - vibration against time, for the most recent MAX_TIME
    this.dataSet = [];

    // @private - the chart shows the most recent MAX_TIME, so its horizontal range moves as time passes
    this.chartTransform = new ChartTransform( {
      viewWidth: width,
      viewHeight: height,
      modelXRange: new Range( -MAX_TIME, 0 ),
      modelYRange: VERTICAL_RANGE
    } );

    const chartRectangle = new ChartRectangle( this.chartTransform, {
      fill: 'white',
      stroke: 'black'
    } );

    // Redrawn when the chartTransform changes, which happens on each step.
    const linePlot = new LinePlot( this.chartTransform, this.dataSet, {
      stroke: 'orange',
      lineWidth: 2
    } );

    // Grid lines and data are clipped to the chart. The vertical grid lines move with the data.
    const clippedNode = new Node( {
      clipArea: chartRectangle.getShape(),
      children: [
        new GridLineSet( this.chartTransform, Orientation.HORIZONTAL, TIME_GRID_SPACING, { stroke: 'lightGray' } ),
        new GridLineSet( this.chartTransform, Orientation.VERTICAL, VERTICAL_RANGE.getLength() / 4, { stroke: 'lightGray' } ),
        linePlot
      ]
    } );

    const verticalAxisTitleNode = new Text( 'Vibration', {
      rotation: -Math.PI / 2,
      font: options.labelFont,
      rightCenter: chartRectangle.leftCenter.plusXY( -LABEL_SPACING, 0 )
    } );
    const horizontalAxisTitleNode = new Text( 'Time (s)', {
      font: options.labelFont,
      centerTop: chartRectangle.centerBottom.plusXY( 0, LABEL_SPACING )
    } );

    // layout
    const labeledChartNode = new Node( {
      children: [ chartRectangle, clippedNode, verticalAxisTitleNode, horizontalAxisTitleNode ]
    } );

    // contain in a panel
    const panel = new Panel( labeledChartNode, {
      fill: 'lightgrey'
    } );
    this.addChild( panel );

    // mutate with options after bounds are defined
    this.mutate( options );
  }

  /**
   * Add data to the scrolling chart.
   * @public
   *
   * @param {number} dt - in seconds
   */
  step( dt ) {
    this.time += dt;

    this.dataSet.push( new Vector2( this.time, this.vibratingProperty.get() ? 1 : -1 ) );

    while ( this.dataSet[ 0 ].x < this.time - MAX_TIME ) {
      this.dataSet.shift();
    }

    // Changing the range also redraws the LinePlot.
    this.chartTransform.setModelXRange( new Range( this.time - MAX_TIME, this.time ) );
  }
}

export default VibrationChart;
