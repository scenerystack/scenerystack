// Copyright 2021-2026, University of Colorado Boulder

/**
 * Provides a layout container with a control that can be decorated with a visual label and description.
 * To be used in the PreferencesDialog. The control is right justified and can be any Node.
 *
 * Two arrangements are available, chosen with the layout option. In the default arrangement the description sits
 * beneath both the label and the control, so text that grows longer through design or translation extends below
 * the control:
 * [[labelNode]]         [[controlNode]]
 * [[descriptionNode                   ]]
 *
 * In the other arrangement the label and description stack in the first column and the control spans both rows in
 * the second column, so the label/description pair and the control are vertically centered on each other. Use this
 * for controls that are taller than a line of text, such as a NumberControl:
 * [[labelNode]]            [[           ]]
 * [[descriptionNode]]      [[controlNode]]
 *                          [[           ]]
 *
 * The widthMode option decides how wide the whole component is, and therefore where the right-justified control lands.
 *
 * TODO: Although design for this component is still ongoing, we recommend that developers use it rather than creating
 *   their own. When this component is updated, all usages will be tested and confirmed to match the desired design.
 *   https://github.com/phetsims/joist/issues/842
 *
 * Accessibility is managed by the controlNode. However, PreferencesControl will set a default accessibleName,
 * and accessibleHelpText on the controlNode from the labelNode and descriptionNode if they are not already set.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 * @author Marla Schulz (PhET Interactive Simulations)
 */

import affirm from '../../../perennial-alias/js/browser-and-node/affirm.js';
import optionize from '../../../phet-core/js/optionize.js';
import type StrictOmit from '../../../phet-core/js/types/StrictOmit.js';
import { findStringProperty } from '../../../scenery/js/accessibility/pdom/findStringProperty.js';
import { RemoveParallelDOMOptions } from '../../../scenery/js/accessibility/pdom/ParallelDOM.js';
import GridBox, { type GridBoxOptions } from '../../../scenery/js/layout/nodes/GridBox.js';
import type TLayoutOptions from '../../../scenery/js/layout/TLayoutOptions.js';
import type Node from '../../../scenery/js/nodes/Node.js';
import SceneryConstants from '../../../scenery/js/SceneryConstants.js';
import joist from '../joist.js';

// How the label, description, and control are arranged in the two-column grid, see the class documentation.
export type PreferencesControlLayout = 'descriptionSpansColumns' | 'controlSpansRows';

// How the component sizes itself, and therefore where its right-justified control lands.
//   'alignWithOtherControls' - Stretches to the width of its parent container and enforces a minimum width, so that
//     the control is right aligned with the other controls in the dialog. The description spanning both columns is
//     what gives the component its minimum width, and it stretches to fill that width so that wrapped text uses
//     all of it.
//
//   'alignWithDescription' - No minimum width is enforced, so the component is only as wide as its content and the
//     control is right aligned with the description. A parent container may still stretch the component wider.
//
//   'heading' - Only for a control that acts as a heading for the controls beneath it, such as the switch that turns
//     off all audio.
export type PreferencesControlWidthMode = 'alignWithOtherControls' | 'alignWithDescription' | 'heading';

// Minimum width of the component when it aligns with other controls, so that the controls in a dialog line up even
// when their labels and descriptions are short.
const MINIMUM_CONTENT_WIDTH = 480;

const DEFAULT_LAYOUT: PreferencesControlLayout = 'descriptionSpansColumns';
const DEFAULT_WIDTH_MODE: PreferencesControlWidthMode = 'alignWithOtherControls';

type SelfOptions = {

  // If provided, a label to the left of the control.
  labelNode?: Node;

  // Horizontal spacing between the label column and the control column. When the description spans both columns and
  // stretches, the columns are already pushed apart and this only sets a minimum gap.
  labelSpacing?: number;

  // If provided, a description that describes the purpose of the control, see layout for where it goes.
  descriptionNode?: Node;

  // Vertical spacing between the rows of the grid.
  ySpacing?: number;

  // A UI component that is generally tied to a Property in Preferences. This can allow the user to change an aspect of
  // the sim's behavior or display
  controlNode?: Node;

  // How the label, description, and control are arranged, see the class documentation.
  layout?: PreferencesControlLayout;

  // How the component sizes itself, see PreferencesControlWidthMode.
  widthMode?: PreferencesControlWidthMode;
};

// Accessibility should be handled by the controlNode. However, default accessibleName and accessibleHelpText
// will be assigned to the controlNode from the labelNode and descriptionNode if they are not already set.
export type PreferencesControlOptions = SelfOptions & RemoveParallelDOMOptions<GridBoxOptions>;

class PreferencesControl extends GridBox {
  public constructor( providedOptions?: PreferencesControlOptions ) {

    // Resolved before the rest of the options because the component's own layoutOptions default depends on them.
    const layout = providedOptions?.layout || DEFAULT_LAYOUT;
    const widthMode = providedOptions?.widthMode || DEFAULT_WIDTH_MODE;

    // How this component behaves inside its parent layout container. It stretches to the parent's width as long as its
    // not a heading.
    const selfLayoutOptions: TLayoutOptions = {
      stretch: widthMode !== 'heading'
    };

    // When the description spans both columns, it carries the minimum width. When the control spans the
    // rows instead, the minimum width is applied to the component as a whole.
    if ( layout === 'controlSpansRows' && widthMode === 'alignWithOtherControls' ) {
      selfLayoutOptions.minContentWidth = MINIMUM_CONTENT_WIDTH;
    }

    const options = optionize<PreferencesControlOptions, StrictOmit<SelfOptions, 'labelNode' | 'descriptionNode' | 'controlNode'>, GridBoxOptions>()( {
      labelSpacing: 10,
      ySpacing: 5,
      layout: DEFAULT_LAYOUT,
      widthMode: DEFAULT_WIDTH_MODE,
      grow: 1,
      layoutOptions: selfLayoutOptions
    }, providedOptions );

    affirm( layout !== 'controlSpansRows' || ( options.labelNode && options.descriptionNode && options.controlNode ),
      'The control-spanning layout requires a labelNode, descriptionNode, and controlNode' );

    super( options );

    if ( options.controlNode ) {
      affirm( options.controlNode.layoutOptions === null, 'PreferencesControl will control layout' );
      this.enabledProperty.link( enabled => {
        options.controlNode!.enabled = enabled;
      } );

      if ( layout === 'descriptionSpansColumns' ) {
        options.controlNode.layoutOptions = {
          row: 0,
          column: 1,
          xAlign: 'right'
        };
      }
      else if ( layout === 'controlSpansRows' ) {
        options.controlNode.layoutOptions = {
          row: 0,
          column: 1,
          verticalSpan: 2,
          xAlign: 'right',
          yAlign: 'center',
          xGrow: 0 // The control column does not grow so that all extra width goes to the description column,
        };
      }
      else {
        throw new Error( `Unrecognized layout: ${layout}` );
      }

      this.addChild( options.controlNode );

      // If the controlNode has no accessibleName, default to content in the labelNode.
      if ( options.labelNode && options.controlNode.accessibleName === null ) {
        options.controlNode.accessibleName = findStringProperty( options.labelNode );
      }

      // If the controlNode has no accessibleHelpText, default to the content in the descriptionNode.
      if ( options.descriptionNode && options.controlNode.accessibleHelpText === null ) {
        options.controlNode.accessibleHelpText = findStringProperty( options.descriptionNode );
      }
    }

    if ( options.labelNode ) {
      affirm( options.labelNode.layoutOptions === null, 'PreferencesControl will control layout' );

      if ( layout === 'descriptionSpansColumns' || layout === 'controlSpansRows' ) {
        options.labelNode.layoutOptions = {
          row: 0,
          column: 0,
          xAlign: 'left',
          rightMargin: options.labelSpacing
        };
      }
      else {
        throw new Error( `Unrecognized layout: ${layout}` );
      }
      this.addChild( options.labelNode );
    }

    if ( options.descriptionNode && options.labelNode ) {
      affirm( options.descriptionNode.layoutOptions === null, 'PreferencesControl will control layout' );

      if ( layout === 'descriptionSpansColumns' ) {
        const layoutOptions: TLayoutOptions = {
          row: 1,
          column: 0,
          horizontalSpan: 2,
          xAlign: 'left'
        };

        if ( widthMode === 'alignWithOtherControls' ) {
          layoutOptions.minContentWidth = MINIMUM_CONTENT_WIDTH;
          layoutOptions.stretch = true;
        }
        options.descriptionNode.layoutOptions = layoutOptions;
      }
      else if ( layout === 'controlSpansRows' ) {

        // Stretches across the description column so that wrapped text runs right up to the control.
        options.descriptionNode.layoutOptions = {
          row: 1,
          column: 0,
          xAlign: 'left',
          xStretch: true,
          rightMargin: options.labelSpacing
        };
      }
      else {
        throw new Error( `Unrecognized layout: ${layout}` );
      }
      this.addChild( options.descriptionNode );
    }

    // Without a label, the description takes the first row.
    else if ( options.descriptionNode ) {
      affirm( options.descriptionNode.layoutOptions === null, 'PreferencesControl will control layout' );
      options.descriptionNode.layoutOptions = {
        row: 0,
        column: 0,
        xAlign: 'left'
      };
      this.addChild( options.descriptionNode );
    }

    // This component manages disabledOpacity, we don't want it to compound over subcomponents.
    this.disabledOpacity = SceneryConstants.DISABLED_OPACITY;
  }
}

joist.register( 'PreferencesControl', PreferencesControl );
export default PreferencesControl;