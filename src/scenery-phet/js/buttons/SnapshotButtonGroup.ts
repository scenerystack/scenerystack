// Copyright 2026, University of Colorado Boulder

/**
 * SnapshotButtonGroup provides controls for capturing and viewing a limited number of snapshots. It includes an
 * indicator dot for each available snapshot slot and accessible content that reports the current snapshot count.
 * The group only observes numberOfSnapshotsProperty and never changes its value. The client is responsible for
 * updating its snapshot state in takeSnapshot so numberOfSnapshotsProperty reports the new count.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import DerivedProperty from '../../../axon/js/DerivedProperty.js';
import ReadOnlyProperty from '../../../axon/js/ReadOnlyProperty.js';
import type { TReadOnlyProperty } from '../../../axon/js/TReadOnlyProperty.js';
import Dimension2 from '../../../dot/js/Dimension2.js';
import type Shape from '../../../kite/js/Shape.js';
import affirm from '../../../perennial-alias/js/browser-and-node/affirm.js';
import optionize, { combineOptions } from '../../../phet-core/js/optionize.js';
import PickRequired from '../../../phet-core/js/types/PickRequired.js';
import StrictOmit from '../../../phet-core/js/types/StrictOmit.js';
import type { LayoutOrientation } from '../../../scenery/js/layout/LayoutOrientation.js';
import FlowBox from '../../../scenery/js/layout/nodes/FlowBox.js';
import HBox from '../../../scenery/js/layout/nodes/HBox.js';
import VBox from '../../../scenery/js/layout/nodes/VBox.js';
import Circle from '../../../scenery/js/nodes/Circle.js';
import Node, { type NodeOptions } from '../../../scenery/js/nodes/Node.js';
import Path from '../../../scenery/js/nodes/Path.js';
import type TColor from '../../../scenery/js/util/TColor.js';
import type TPaint from '../../../scenery/js/util/TPaint.js';
import pictureOShape from '../../../sherpa/js/fontawesome-4/pictureOShape.js';
import RectangularPushButton, { type RectangularPushButtonOptions } from '../../../sun/js/buttons/RectangularPushButton.js';
import nullSoundPlayer from '../../../tambo/js/nullSoundPlayer.js';
import sharedSoundPlayers from '../../../tambo/js/sharedSoundPlayers.js';
import sceneryPhet from '../sceneryPhet.js';
import SceneryPhetFluent from '../SceneryPhetFluent.js';
import CameraButton, { type CameraButtonOptions } from './CameraButton.js';

export type TakeSnapshotButtonOptions =
  StrictOmit<CameraButtonOptions,
    'enabled' | 'enabledProperty' | 'iconFill' | 'listener' | 'phetioEnabledPropertyInstrumented' |
    'phetioVisiblePropertyInstrumented' | 'size' | 'tandem'>;

export type ViewSnapshotsButtonOptions =
  StrictOmit<RectangularPushButtonOptions,
    'content' | 'enabled' | 'enabledProperty' | 'listener' | 'phetioEnabledPropertyInstrumented' |
    'phetioVisiblePropertyInstrumented' | 'size' | 'tandem'>;

// Options for the dots that indicate how many snapshots are currently stored.
export type SnapshotIndicatorOptions = {
  radius?: number;
  spacing?: number;
  lineWidth?: number;
  activeFill?: TPaint;
  inactiveFill?: TPaint;
  stroke?: TPaint;
};

type SelfOptions = {

  // Captures and stores a snapshot. This callback must update the client snapshot state so
  // numberOfSnapshotsProperty reports the new count; the group never changes the Property value.
  takeSnapshot: () => void;

  // Shows the stored snapshots, typically by opening a sim-specific dialog.
  viewSnapshots: () => void;

  // Options for the button that captures a snapshot.
  takeSnapshotButtonOptions?: TakeSnapshotButtonOptions;

  // Options for the button that shows saved snapshots.
  viewSnapshotsButtonOptions?: ViewSnapshotsButtonOptions;

  // Layout for the two buttons. Indicator dots are always directly above the take-snapshot button.
  orientation?: LayoutOrientation;

  // Space between the take-snapshot and view-snapshots buttons.
  buttonSpacing?: number;

  // Space between the indicator dots and the take-snapshot button.
  indicatorButtonSpacing?: number;

  // Options for the dots that indicate how many snapshots are stored.
  indicatorOptions?: SnapshotIndicatorOptions;

  // Fill applied to both button icons.
  iconFill?: TColor;

  // Shape for the view-snapshots button icon. This supports sim-specific icons with different licensing requirements.
  viewSnapshotsIconShape?: Shape;

  // Side length for both square buttons, excluding the stroke width.
  buttonSideLength?: number;
};

export type SnapshotButtonGroupOptions = SelfOptions &
  StrictOmit<NodeOptions, 'children' | 'isDisposable'> & PickRequired<NodeOptions, 'tandem'>;

export default class SnapshotButtonGroup extends Node {

  // Public so clients can manage focus when snapshot dialogs open or close.
  public readonly takeSnapshotButton: CameraButton;
  public readonly viewSnapshotsButton: RectangularPushButton;

  private readonly disposeSnapshotButtonGroup: () => void;

  /**
   * @param numberOfSnapshotsProperty - Number of snapshots currently stored. Observed but never modified by this group.
   * @param maxSnapshots - Maximum number of snapshots that may be stored.
   * @param providedOptions - Includes required callbacks for capturing and viewing snapshots.
   */
  public constructor(
    numberOfSnapshotsProperty: TReadOnlyProperty<number>,
    maxSnapshots: number,
    providedOptions: SnapshotButtonGroupOptions
  ) {

    affirm( Number.isInteger( maxSnapshots ) && maxSnapshots > 0,
      'maxSnapshots must be a positive integer.' );
    affirm( Number.isInteger( numberOfSnapshotsProperty.value ) &&
            numberOfSnapshotsProperty.value >= 0 &&
            numberOfSnapshotsProperty.value <= maxSnapshots,
      'The number of snapshots must be an integer in the supported range.' );

    const options = optionize<SnapshotButtonGroupOptions,
      StrictOmit<SelfOptions, 'takeSnapshotButtonOptions' | 'viewSnapshotsButtonOptions' | 'indicatorOptions'>,
      NodeOptions>()( {

      orientation: 'vertical',
      buttonSpacing: 4,
      indicatorButtonSpacing: 4,

      iconFill: 'black',
      viewSnapshotsIconShape: pictureOShape,
      buttonSideLength: 36,

      tandemNameSuffix: 'SnapshotButtonGroup',
      visiblePropertyOptions: {
        phetioFeatured: true
      }
    }, providedOptions );

    const indicatorOptions = optionize<SnapshotIndicatorOptions>()( {
      radius: 3,
      spacing: 3,
      lineWidth: 0.5,
      activeFill: '#555',
      inactiveFill: 'white',
      stroke: '#888'
    }, options.indicatorOptions );

    affirm( options.buttonSideLength > 0, 'buttonSideLength must be positive.' );
    const buttonSize = new Dimension2( options.buttonSideLength, options.buttonSideLength );

    const takeSnapshotButtonTandem = options.tandem.createTandem( 'takeSnapshotButton' );
    const viewSnapshotsButtonTandem = options.tandem.createTandem( 'viewSnapshotsButton' );

    const takeSnapshotButtonEnabledProperty = new DerivedProperty(
      [ numberOfSnapshotsProperty ],
      numberOfSnapshots => numberOfSnapshots < maxSnapshots
    );

    const viewSnapshotsButtonEnabledProperty = new DerivedProperty(
      [ numberOfSnapshotsProperty ],
      numberOfSnapshots => numberOfSnapshots > 0
    );

    // Avoid allocating default accessibility Properties when clients supply their own content.
    const takeSnapshotAccessibleHelpTextProperty =
      options.takeSnapshotButtonOptions?.accessibleHelpText === undefined ?
      SceneryPhetFluent.a11y.snapshotButtonGroup.takeSnapshotButton.accessibleHelpText.createProperty( {
        snapshotCount: numberOfSnapshotsProperty,
        maxSnapshots: maxSnapshots
      } ) : null;

    // Value for the default Fluent pattern describing snapshot capacity.
    const snapshotCapacityProperty =
      options.takeSnapshotButtonOptions?.accessibleContextResponse === undefined ?
      new DerivedProperty(
        [ numberOfSnapshotsProperty ],
        numberOfSnapshots => numberOfSnapshots === maxSnapshots ? 'maximumReached' as const : 'spaceAvailable' as const
      ) : null;

    const takeSnapshotAccessibleContextResponseProperty = snapshotCapacityProperty ?
                                                          SceneryPhetFluent.a11y.snapshotButtonGroup.takeSnapshotButton.accessibleContextResponse.createProperty( {
                                                            snapshotCapacity: snapshotCapacityProperty
                                                          } ) : null;

    const viewSnapshotsAccessibleHelpTextProperty =
      options.viewSnapshotsButtonOptions?.accessibleHelpText === undefined ?
      SceneryPhetFluent.a11y.snapshotButtonGroup.viewSnapshotsButton.accessibleHelpText.createProperty( {
        snapshotCount: numberOfSnapshotsProperty
      } ) : null;

    const takeSnapshotButton = new CameraButton( combineOptions<CameraButtonOptions>( {
      size: buttonSize,
      baseColor: 'white',
      xMargin: 5,
      yMargin: 4,
      iconFill: options.iconFill,
      listener: options.takeSnapshot,
      enabledProperty: takeSnapshotButtonEnabledProperty,
      accessibleName: SceneryPhetFluent.a11y.snapshotButtonGroup.takeSnapshotButton.accessibleNameStringProperty,
      accessibleHelpText: takeSnapshotAccessibleHelpTextProperty,
      accessibleContextResponse: takeSnapshotAccessibleContextResponseProperty,
      soundPlayer: sharedSoundPlayers.get( 'snapshotCaptured' ),
      phetioEnabledPropertyInstrumented: false,
      phetioVisiblePropertyInstrumented: false,
      tandem: takeSnapshotButtonTandem
    }, options.takeSnapshotButtonOptions ) );

    const viewSnapshotsIcon = new Path( options.viewSnapshotsIconShape, {
      fill: options.iconFill
    } );

    const viewSnapshotsButton = new RectangularPushButton( combineOptions<RectangularPushButtonOptions>( {
      size: buttonSize,
      baseColor: 'white',
      content: viewSnapshotsIcon,
      listener: options.viewSnapshots,
      enabledProperty: viewSnapshotsButtonEnabledProperty,
      accessibleName: SceneryPhetFluent.a11y.snapshotButtonGroup.viewSnapshotsButton.accessibleNameStringProperty,
      accessibleHelpText: viewSnapshotsAccessibleHelpTextProperty,

      // This button should not produce sound because it often opens a dialog which has its own open sound.
      soundPlayer: nullSoundPlayer,
      phetioEnabledPropertyInstrumented: false,
      phetioVisiblePropertyInstrumented: false,
      tandem: viewSnapshotsButtonTandem
    }, options.viewSnapshotsButtonOptions ) );

    const indicatorDots = _.times( maxSnapshots, () => new Circle( indicatorOptions.radius, {
      fill: indicatorOptions.inactiveFill,
      stroke: indicatorOptions.stroke,
      lineWidth: indicatorOptions.lineWidth
    } ) );

    const indicatorDotsNode = new HBox( {
      spacing: indicatorOptions.spacing,
      children: indicatorDots
    } );

    const updateIndicatorDots = ( numberOfSnapshots: number ): void => {
      affirm( Number.isInteger( numberOfSnapshots ) &&
              numberOfSnapshots >= 0 &&
              numberOfSnapshots <= maxSnapshots,
        'The number of snapshots must be an integer in the supported range.' );

      indicatorDots.forEach( ( indicatorDot, index ) => {
        indicatorDot.fill = index < numberOfSnapshots ?
                            indicatorOptions.activeFill :
                            indicatorOptions.inactiveFill;
      } );
    };
    numberOfSnapshotsProperty.link( updateIndicatorDots );

    const takeSnapshotButtonWithIndicators = new VBox( {
      spacing: options.indicatorButtonSpacing,
      align: 'center',
      children: [ indicatorDotsNode, takeSnapshotButton ]
    } );

    const buttonLayoutNode = new FlowBox( {
      orientation: options.orientation,
      spacing: options.buttonSpacing,
      align: options.orientation === 'horizontal' ? 'bottom' : 'center',
      children: [ takeSnapshotButtonWithIndicators, viewSnapshotsButton ]
    } );

    options.children = [ buttonLayoutNode ];

    super( options );

    this.takeSnapshotButton = takeSnapshotButton;
    this.viewSnapshotsButton = viewSnapshotsButton;

    if ( numberOfSnapshotsProperty instanceof ReadOnlyProperty ) {
      this.addLinkedElement( numberOfSnapshotsProperty, {
        tandemName: 'numberOfSnapshotsProperty'
      } );
    }

    this.disposeSnapshotButtonGroup = () => {
      numberOfSnapshotsProperty.unlink( updateIndicatorDots );

      takeSnapshotButton.dispose();
      viewSnapshotsButton.dispose();

      takeSnapshotButtonEnabledProperty.dispose();
      viewSnapshotsButtonEnabledProperty.dispose();

      snapshotCapacityProperty?.dispose();
      takeSnapshotAccessibleHelpTextProperty?.dispose();
      takeSnapshotAccessibleContextResponseProperty?.dispose();
      viewSnapshotsAccessibleHelpTextProperty?.dispose();

      buttonLayoutNode.dispose();
      takeSnapshotButtonWithIndicators.dispose();
      indicatorDotsNode.dispose();
    };
  }

  public override dispose(): void {
    this.disposeSnapshotButtonGroup();
    super.dispose();
  }
}

sceneryPhet.register( 'SnapshotButtonGroup', SnapshotButtonGroup );
