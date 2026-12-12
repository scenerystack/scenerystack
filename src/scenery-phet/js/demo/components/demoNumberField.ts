// Copyright 2026, University of Colorado Boulder

/**
 * Demo for NumberField and an editable NumberSpinner. The grid view has one column per out-of-range behavior, with an
 * info button explaining it and the range the column uses, and one row per component. Every cell has its own value
 * and a readout of committed values and submits. The keypad view has two fields edited by an on-screen keypad, the
 * way a touch screen would enter a value.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import BooleanProperty from '../../../../axon/js/BooleanProperty.js';
import DerivedProperty from '../../../../axon/js/DerivedProperty.js';
import NumberProperty from '../../../../axon/js/NumberProperty.js';
import Property from '../../../../axon/js/Property.js';
import type { TReadOnlyProperty } from '../../../../axon/js/TReadOnlyProperty.js';
import type { Unit } from '../../../../axon/js/Unit.js';
import type Bounds2 from '../../../../dot/js/Bounds2.js';
import Range from '../../../../dot/js/Range.js';
import { toFixed } from '../../../../dot/js/util/toFixed.js';
import Vector2 from '../../../../dot/js/Vector2.js';
import affirm from '../../../../perennial-alias/js/browser-and-node/affirm.js';
import { combineOptions } from '../../../../phet-core/js/optionize.js';
import type PickRequired from '../../../../phet-core/js/types/PickRequired.js';
import AlignGroup from '../../../../scenery/js/layout/constraints/AlignGroup.js';
import GridBox from '../../../../scenery/js/layout/nodes/GridBox.js';
import HBox from '../../../../scenery/js/layout/nodes/HBox.js';
import HSeparator from '../../../../scenery/js/layout/nodes/HSeparator.js';
import VBox from '../../../../scenery/js/layout/nodes/VBox.js';
import VSeparator from '../../../../scenery/js/layout/nodes/VSeparator.js';
import Node from '../../../../scenery/js/nodes/Node.js';
import RichText from '../../../../scenery/js/nodes/RichText.js';
import Text from '../../../../scenery/js/nodes/Text.js';
import RectangularRadioButtonGroup from '../../../../sun/js/buttons/RectangularRadioButtonGroup.js';
import Checkbox from '../../../../sun/js/Checkbox.js';
import type { SunDemoOptions } from '../../../../sun/js/demo/DemosScreenView.js';
import Dialog from '../../../../sun/js/Dialog.js';
import NumberSpinner, { type NumberSpinnerOptions } from '../../../../sun/js/NumberSpinner.js';
import Panel, { type PanelOptions } from '../../../../sun/js/Panel.js';
import type Tandem from '../../../../tandem/js/Tandem.js';
import NullableIO from '../../../../tandem/js/types/NullableIO.js';
import NumberIO from '../../../../tandem/js/types/NumberIO.js';
import InfoButton from '../../buttons/InfoButton.js';
import KeypadOverlay, { type KeypadPlacement } from '../../keypad/KeypadOverlay.js';
import type { OutOfRangeBehavior } from '../../NumberEntryConstraint.js';
import NumberField, { type NumberFieldOptions, type NumberFieldRangeTextOptions } from '../../NumberField.js';
import PhetFont from '../../PhetFont.js';
import { centimetersUnit } from '../../units/centimetersUnit.js';
import { capitalize, omit, range as lodashRange } from 'lodash-es';

const FONT = new PhetFont( 20 );
const TITLE_FONT = new PhetFont( { size: 22, weight: 'bold' } );
const HEADING_FONT = new PhetFont( { size: 18, weight: 'bold' } );
const SMALL_FONT = new PhetFont( 14 );

// Secondary text (settings, readouts, notes) is muted so the fields and behavior names stand out.
const SECONDARY_FILL = 'rgb( 95, 95, 95 )';
const ACCENT_COLOR = 'rgb( 41, 106, 163 )';

// The rule under the header row is darker than the rules between component rows.
const HEADER_RULE_STROKE = 'rgb( 120, 120, 120 )';
const RULE_STROKE = 'rgb( 205, 205, 205 )';

const PANEL_OPTIONS: PanelOptions = {
  fill: 'white',
  stroke: null,
  xMargin: 28,
  yMargin: 24
};

// The two views of the demo.
type DemoView = 'grid' | 'keypad';

// Shown in every info dialog, since these rules apply regardless of the out-of-range behavior.
const SHARED_RULES_DESCRIPTION = 'All behaviors refuse structurally invalid text as it is typed. For example, a ' +
                                 'second decimal point, a misplaced sign, or more decimal digits than allowed. ' +
                                 'Leading zeros are allowed and normalize on commit. Up and Down arrows step the ' +
                                 'value (Shift for a finer step, Page Up and Page Down for a coarser one) and commit ' +
                                 'immediately, clamped to the range under every behavior. Units stay visible while ' +
                                 'editing and the caret never enters them.';

// How each out-of-range behavior treats a value outside the range, for the info dialogs.
const BEHAVIOR_DESCRIPTIONS: Record<OutOfRangeBehavior, string> = {
  clamp: 'Type any number. On Enter, or when the field loses focus, a value outside the range is moved to the ' +
         'nearest end of the range and committed.',
  reject: 'Typing that could never be in range is refused as it is typed. A magnitude past the largest ' +
          'allowed value, or a positive number in an all-negative range is rejected. A minimum cannot be checked per ' +
          'keystroke (5 is a prefix of 50), so a value below the minimum is clamped up on commit.',
  flag: 'Type any number. On Enter, a value outside the range is not committed. The field keeps the entry, switches ' +
        'to its error colors, and speaks the allowed range. Any edit or Escape clears the error. Leaving the field ' +
        'reverts to the last committed value.'
};

// One column of the grid, an out-of-range behavior and the range settings that show it off. The ranges are chosen so
// the behaviors differ visibly. Decimals for clamp, negatives for reject, and a minimum well above zero for flag so
// that typing a small number is intermediate rather than invalid. The first two also show the two ways units reach a
// field, a PhetUnit on the Property and a value pattern.
type BehaviorColumn = {
  outOfRangeBehavior: OutOfRangeBehavior;
  range: Range;
  decimalPlaces: number;
  unit: Unit | null;
  valuePattern: string | null;

  // The spoken unit name for a column whose units come from a pattern, or null to leave it to the field, which
  // speaks a PhetUnit's own name.
  accessibleUnits: string | null;
  step: number;

  // The Shift arrow step, or null for the field's default, which is the step itself.
  shiftStep: number | null;

  // The header's second line, describing the column's precision and units.
  settingsDescription: string;
  accessibleHelpText: string;
};

const COLUMNS: BehaviorColumn[] = [
  {
    outOfRangeBehavior: 'clamp',
    range: new Range( 0, 100 ),
    decimalPlaces: 2,
    unit: centimetersUnit,
    valuePattern: null,
    accessibleUnits: null,
    step: 0.5,
    shiftStep: 0.1,
    settingsDescription: '2 decimals, cm from a PhetUnit',
    accessibleHelpText: 'Enter or adjust the value in centimeters.'
  },
  {
    outOfRangeBehavior: 'reject',
    range: new Range( -50, 50 ),
    decimalPlaces: 0,
    unit: null,
    valuePattern: '{{value}}°',
    accessibleUnits: 'degrees',
    step: 1,
    shiftStep: null,
    settingsDescription: 'whole numbers, degrees from a pattern',
    accessibleHelpText: 'Enter or adjust the value in degrees.'
  },
  {
    outOfRangeBehavior: 'flag',
    range: new Range( 10, 200 ),
    decimalPlaces: 1,
    unit: null,
    valuePattern: null,
    accessibleUnits: null,
    step: 1,
    shiftStep: null,
    settingsDescription: '1 decimal, no units',
    accessibleHelpText: 'Enter or adjust the value.'
  }
];

// Options that a component takes at its top level. The spinner forwards them to its field, so they are kept apart from
// the field options.
type ComponentOptions = PickRequired<NumberFieldOptions, 'accessibleName' | 'accessibleHelpText' | 'enabledProperty'>;

// Creates a component for one grid cell, and hands back the field inside it so the cell can watch its submits.
type ComponentFactory = ( numberProperty: NumberProperty, rangeProperty: TReadOnlyProperty<Range>,
                          fieldOptions: NumberFieldOptions, componentOptions: ComponentOptions, tandem: Tandem ) =>
  { component: Node; numberField: NumberField };

// One row of the grid, a component and how to build it for a column.
type ComponentRow = {
  label: string;

  // Completes the accessible name after the behavior. Avoids the class name, which is hard to tell apart from the
  // spoken role description.
  accessibleNameSuffix: string;

  // Completes the component's tandem name after the behavior. Components and their values are instrumented so the
  // tree a sim gets can be inspected in Studio. Nothing else in the demo is.
  tandemSuffix: string;
  createComponent: ComponentFactory;

  // Where the keypad opens, so that it does not cover the other row.
  keypadPlacement: KeypadPlacement;
};

const ROWS: ComponentRow[] = [
  {
    label: 'NumberField',
    accessibleNameSuffix: 'Demo',
    tandemSuffix: 'NumberField',
    createComponent: createNumberField,
    keypadPlacement: { side: 'below' }
  },
  {
    label: 'NumberSpinner (editable)',
    accessibleNameSuffix: 'Demo with arrows',
    tandemSuffix: 'Spinner',
    createComponent: createEditableNumberSpinner,
    keypadPlacement: { side: 'above' }
  }
];

export default function demoNumberField( layoutBounds: Bounds2, providedOptions: SunDemoOptions ): Node {

  affirm( providedOptions.tandem );
  const tandem = providedOptions.tandem;

  // The keypad view replaces the grid rather than sitting beside it, so each view has the screen to itself.
  const viewProperty = new Property<DemoView>( 'grid' );
  const viewRadioButtonGroup = createViewRadioButtonGroup( viewProperty );

  // The overlay is added beside the laid-out content, not inside it, so the keypad it draws cannot move anything.
  const keypadOverlay = new KeypadOverlay();

  // Both views are given the same footprint so the radio buttons stay put when the view changes.
  const viewAlignGroup = new AlignGroup();
  const gridView = viewAlignGroup.createBox( createGridPanel( keypadOverlay, tandem ), {
    visibleProperty: new DerivedProperty( [ viewProperty ], view => view === 'grid' )
  } );
  const keypadView = viewAlignGroup.createBox( createKeypadPanel( keypadOverlay, tandem ), {
    visibleProperty: new DerivedProperty( [ viewProperty ], view => view === 'keypad' )
  } );

  const content = new VBox( {
    spacing: 8,
    children: [
      viewRadioButtonGroup,
      new Node( { children: [ gridView, keypadView ] } )
    ],
    center: layoutBounds.center
  } );

  return new Node( { children: [ content, keypadOverlay ] } );
}

/**
 * Creates the radio buttons that choose between the two views.
 */
function createViewRadioButtonGroup( viewProperty: Property<DemoView> ): Node {
  return new RectangularRadioButtonGroup( viewProperty, [
    {
      value: 'grid',
      createNode: () => new Text( 'Out of Range Behaviors', { font: SMALL_FONT } ),
      options: { accessibleName: 'Out of Range Behaviors' }
    },
    {
      value: 'keypad',
      createNode: () => new Text( 'Keypad', { font: SMALL_FONT } ),
      options: { accessibleName: 'Keypad' }
    }
  ], {
    orientation: 'horizontal',
    spacing: 8,
    accessibleName: 'Demo view',
    radioButtonOptions: {
      xMargin: 18,
      yMargin: 8,
      baseColor: 'white'
    }
  } );
}

/**
 * Creates the grid view. A title, the grid of components, and a checkbox that toggles enabled on the first row, to
 * verify disabled appearance and removal from text entry and tab order.
 *
 * @param keypadOverlay - the keypad for touch entry in the grid's fields
 * @param tandem - for the components and their values
 */
function createGridPanel( keypadOverlay: KeypadOverlay, tandem: Tandem ): Node {

  const title = new Text( 'NumberField out-of-range behaviors', { font: TITLE_FONT } );
  const subtitle = new Text( 'Each column is one behavior and each row is one component. Open an info button for the rules.', {
    font: SMALL_FONT,
    fill: SECONDARY_FILL
  } );

  const firstRowEnabledProperty = new BooleanProperty( true );
  const enabledCheckbox = new Checkbox( firstRowEnabledProperty, new Text( 'First row enabled', { font: SMALL_FONT } ), {
    boxWidth: 16
  } );

  const content = new VBox( {
    spacing: 18,
    align: 'left',
    children: [
      new VBox( { spacing: 4, align: 'left', children: [ title, subtitle ] } ),
      createGrid( firstRowEnabledProperty, keypadOverlay, tandem ),
      new HSeparator( { stroke: RULE_STROKE } ),
      enabledCheckbox
    ]
  } );

  return new Panel( content, PANEL_OPTIONS );
}

/**
 * Creates the grid. A header row with one column per behavior, then one row per component, with grid lines between
 * every header, label, and cell.
 *
 * @param firstRowEnabledProperty - whether the components in the first row are enabled
 * @param keypadOverlay - the keypad for touch entry in the grid's fields
 * @param tandem - for the components and their values
 */
function createGrid( firstRowEnabledProperty: TReadOnlyProperty<boolean>, keypadOverlay: KeypadOverlay, tandem: Tandem ): Node {

  // Content occupies the even rows and columns. The odd rows and columns hold the grid lines.
  const gridColumnOf = ( contentColumn: number ) => 2 * contentColumn;
  const gridRowOf = ( contentRow: number ) => 2 * contentRow;

  const cornerLabel = new Text( 'Out-of-range behavior', {
    font: HEADING_FONT,
    layoutOptions: { column: 0, row: 0, yAlign: 'center' }
  } );

  const columnHeaders = COLUMNS.map( ( column, columnIndex ) =>
    createColumnHeader( column, gridColumnOf( columnIndex + 1 ) ) );

  const rowLabels = ROWS.map( ( row, rowIndex ) => new Text( row.label, {
    font: HEADING_FONT,
    layoutOptions: { column: 0, row: gridRowOf( rowIndex + 1 ), yAlign: 'center' }
  } ) );

  const cells = ROWS.flatMap( ( row, rowIndex ) => COLUMNS.map( ( column, columnIndex ) =>
    createCell( row, column, gridColumnOf( columnIndex + 1 ), gridRowOf( rowIndex + 1 ),
      rowIndex === 0 ? firstRowEnabledProperty : new BooleanProperty( true ), keypadOverlay, tandem ) ) );

  // Horizontal lines span the full width. Vertical lines are one per content row, so no two lines claim the same
  // grid cell where they cross. Providing layoutOptions replaces the separator defaults, so stretch is restated or
  // the lines would have zero length.
  const gridColumnCount = gridColumnOf( COLUMNS.length ) + 1;
  const horizontalLines = lodashRange( 1, ROWS.length + 1 ).map( contentRow => new HSeparator( {
    stroke: contentRow === 1 ? HEADER_RULE_STROKE : RULE_STROKE,
    layoutOptions: { column: 0, row: gridRowOf( contentRow ) - 1, horizontalSpan: gridColumnCount, stretch: true }
  } ) );
  const verticalLines = lodashRange( 1, COLUMNS.length + 1 ).flatMap( contentColumn =>
    lodashRange( 0, ROWS.length + 1 ).map( contentRow => new VSeparator( {
      stroke: RULE_STROKE,
      layoutOptions: { column: gridColumnOf( contentColumn ) - 1, row: gridRowOf( contentRow ), stretch: true }
    } ) ) );

  return new GridBox( {
    xSpacing: 24,
    ySpacing: 14,
    xAlign: 'left',
    yAlign: 'top',
    children: [ cornerLabel, ...columnHeaders, ...rowLabels, ...cells, ...horizontalLines, ...verticalLines ]
  } );
}

/**
 * Creates the header for a behavior column. The behavior name with an info button that opens a dialog describing it,
 * and the column's range settings.
 *
 * @param column - the behavior column
 * @param gridColumn - the column index in the grid
 */
function createColumnHeader( column: BehaviorColumn, gridColumn: number ): Node {

  const nameAndInfo = new HBox( {
    spacing: 8,
    children: [
      new Text( column.outOfRangeBehavior, { font: HEADING_FONT } ),
      createInfoButton( column.outOfRangeBehavior )
    ]
  } );

  const rangeDescription = new Text( `range ${column.range.min} to ${column.range.max}, step ${column.step}`, {
    font: SMALL_FONT,
    fill: SECONDARY_FILL
  } );

  const settingsDescription = new Text( column.settingsDescription, {
    font: SMALL_FONT,
    fill: SECONDARY_FILL
  } );

  return new VBox( {
    spacing: 6,
    align: 'left',
    layoutOptions: { column: gridColumn, row: 0 },
    children: [ nameAndInfo, rangeDescription, settingsDescription ]
  } );
}

/**
 * Creates an info button that opens a dialog describing an out-of-range behavior. The dialog is created on first
 * press, since most demo visits will never open it.
 *
 * @param outOfRangeBehavior - the behavior to describe
 */
function createInfoButton( outOfRangeBehavior: OutOfRangeBehavior ): Node {

  let dialog: Dialog | null = null;

  return new InfoButton( {
    iconFill: ACCENT_COLOR,
    scale: 0.45,
    accessibleName: `About ${outOfRangeBehavior}`,
    listener: () => {
      if ( !dialog ) {
        const description = new RichText( `${BEHAVIOR_DESCRIPTIONS[ outOfRangeBehavior ]}<br><br>${SHARED_RULES_DESCRIPTION}`, {
          font: SMALL_FONT,
          lineWrap: 450
        } );
        dialog = new Dialog( description, {
          title: new Text( outOfRangeBehavior, { font: FONT } )
        } );
      }
      dialog.show();
    }
  } );
}

/**
 * Creates one grid cell, a component built for a behavior column, with a readout of its committed value and the
 * number of submits so the effect of each commit is visible.
 *
 * @param row - the component row
 * @param column - the behavior column
 * @param gridColumn - the column index in the grid
 * @param gridRow - the row index in the grid
 * @param enabledProperty - whether the component is enabled
 * @param keypadOverlay - the keypad for touch entry in the field
 * @param tandem - for the component and its value
 */
function createCell( row: ComponentRow, column: BehaviorColumn, gridColumn: number, gridRow: number,
                     enabledProperty: TReadOnlyProperty<boolean>, keypadOverlay: KeypadOverlay, tandem: Tandem ): Node {

  const tandemName = `${column.outOfRangeBehavior}${row.tandemSuffix}`;

  const numberProperty = new NumberProperty( column.range.min, {
    units: column.unit,
    range: column.range,
    tandem: tandem.createTandem( `${tandemName}ValueProperty` )
  } );

  // One muted line under the field with the committed value and how many commits produced it.
  let submitCount = 0;
  const readout = new Text( '', { font: SMALL_FONT, fill: SECONDARY_FILL } );
  const updateReadout = () => {
    readout.string = `value ${numberProperty.value}   ·   submits ${submitCount}`;
  };
  numberProperty.link( updateReadout );

  const fieldOptions: NumberFieldOptions = {
    decimalPlaces: column.decimalPlaces,
    valuePattern: column.valuePattern === null ? undefined : column.valuePattern,
    accessibleUnits: column.accessibleUnits,
    outOfRangeBehavior: column.outOfRangeBehavior,
    keyboardStep: column.step,
    shiftKeyboardStep: column.shiftStep,
    textOptions: { font: FONT },
    backgroundStroke: 'rgb( 120, 120, 120 )',
    cornerRadius: 4,
    minBackgroundWidth: 150,
    keypadOverlay: keypadOverlay,
    keypadPlacement: row.keypadPlacement
  };

  const componentOptions: ComponentOptions = {
    accessibleName: `${capitalize( column.outOfRangeBehavior )} ${row.accessibleNameSuffix}`,
    accessibleHelpText: column.accessibleHelpText,
    enabledProperty: enabledProperty
  };

  const { component, numberField } = row.createComponent( numberProperty, new Property( column.range ), fieldOptions,
    componentOptions, tandem.createTandem( tandemName ) );
  numberField.submitEmitter.addListener( () => {
    submitCount++;
    updateReadout();
  } );

  return new VBox( {
    spacing: 8,
    align: 'left',
    layoutOptions: { column: gridColumn, row: gridRow },
    children: [ component, readout ]
  } );
}

/**
 * Creates a NumberField for a grid cell.
 */
function createNumberField( numberProperty: NumberProperty, rangeProperty: TReadOnlyProperty<Range>,
                            fieldOptions: NumberFieldOptions, componentOptions: ComponentOptions, tandem: Tandem ): ReturnType<ComponentFactory> {
  const numberField = new NumberField( numberProperty, rangeProperty, combineOptions<NumberFieldOptions>( {
    tandem: tandem
  }, fieldOptions, componentOptions ) );
  return { component: numberField, numberField: numberField };
}

/**
 * Creates an editable NumberSpinner for a grid cell. The spinner takes the step as deltaValue and everything else
 * as its field options.
 */
function createEditableNumberSpinner( numberProperty: NumberProperty, rangeProperty: TReadOnlyProperty<Range>,
                                      fieldOptions: NumberFieldOptions, componentOptions: ComponentOptions, tandem: Tandem ): ReturnType<ComponentFactory> {
  const numberSpinner = new NumberSpinner( numberProperty, rangeProperty, combineOptions<NumberSpinnerOptions>( {
    useNumberField: true,
    deltaValue: fieldOptions.keyboardStep,
    numberFieldOptions: omit( fieldOptions, 'keyboardStep' ),
    tandem: tandem
  }, componentOptions ) );
  const numberField = numberSpinner.numberDisplay;
  affirm( numberField instanceof NumberField, 'an editable spinner displays a NumberField' );
  return { component: numberSpinner, numberField: numberField };
}

/**
 * Creates the keypad view, two fields sharing one KeypadOverlay, the way a screen would offer touch entry. A touch
 * press on a field begins a keypad edit and the overlay shows its keypad where that field's placement says. That is to
 * the left of the first field as in the design mockup, and to the right of and below the second, to exercise a
 * different placement. A mouse press focuses a field for typing as usual, so both entry paths can be compared.
 *
 * @param keypadOverlay - the overlay shared by this view's fields
 * @param tandem - for the fields and their values
 */
function createKeypadPanel( keypadOverlay: KeypadOverlay, tandem: Tandem ): Node {

  const instructions = new Text( 'Touch a field to open its keypad. Click a field to type instead.', {
    font: SMALL_FONT,
    fill: SECONDARY_FILL
  } );

  // The time range reads "0 – 1000.0", as in the design mockup, with a whole-number minimum and a maximum at the
  // field's precision. The angle range uses the field's formatting for both ends, and the angle starts empty and may
  // be cleared, to exercise a field without a value.
  const timeEntry = createKeypadEntry( 'How much time has passed?', 'Enter or adjust the value in seconds.', 2.5,
    new Range( 0, 1000 ), 1, keypadOverlay, {
      side: 'left',
      align: 'start',
      spacing: 48
    }, { formatMin: min => toFixed( min, 0 ) }, 'time', tandem );
  const angleEntry = createKeypadEntry( 'What is the angle?', 'Enter or adjust the value in degrees.', null,
    new Range( -180, 180 ), 0, keypadOverlay, {
      side: 'right',
      align: 'end',
      spacing: 24,
      offset: new Vector2( 0, 40 )
    }, {}, 'angle', tandem );

  const content = new VBox( {
    spacing: 28,
    align: 'center',
    children: [
      instructions,
      new VBox( { spacing: 36, align: 'left', children: [ timeEntry, angleEntry ] } )
    ]
  } );

  return new Panel( content, PANEL_OPTIONS );
}

/**
 * Creates one keypad-view entry, a prompt, a field wired to the shared overlay, and a readout of the committed value.
 *
 * @param prompt - the question above the field
 * @param accessibleHelpText - the field's help text
 * @param initialValue - the value to start with, or null to start empty
 * @param range - the allowed range
 * @param decimalPlaces - the field's precision
 * @param keypadOverlay - the overlay shared by the view's fields
 * @param keypadPlacement - where the overlay puts this field's keypad
 * @param rangeTextOptions - formatting for the range text under the field
 * @param tandemPrefix - names the field and its value, e.g. 'time' for timeNumberField and timeValueProperty
 * @param tandem - parent of both
 */
function createKeypadEntry( prompt: string, accessibleHelpText: string, initialValue: number | null, range: Range,
                            decimalPlaces: number, keypadOverlay: KeypadOverlay, keypadPlacement: KeypadPlacement,
                            rangeTextOptions: NumberFieldRangeTextOptions, tandemPrefix: string, tandem: Tandem ): Node {

  // A Property that accepts null, so the field can be empty.
  const numberProperty = new Property<number | null>( initialValue, {
    tandem: tandem.createTandem( `${tandemPrefix}ValueProperty` ),
    phetioValueType: NullableIO( NumberIO )
  } );

  const numberField = new NumberField( numberProperty, new Property( range ), {
    allowEmpty: true,
    decimalPlaces: decimalPlaces,
    keyboardStep: Math.pow( 10, -decimalPlaces ),
    keypadOverlay: keypadOverlay,
    keypadPlacement: keypadPlacement,
    align: 'right',
    textOptions: { font: SMALL_FONT },
    backgroundStroke: 'rgb( 80, 80, 80 )',
    cornerRadius: 3,
    minBackgroundWidth: 200,
    accessibleName: prompt,
    accessibleHelpText: accessibleHelpText,
    tandem: tandem.createTandem( `${tandemPrefix}NumberField` )
  } );

  const rangeText = numberField.createRangeText( combineOptions<NumberFieldRangeTextOptions>( {
    font: SMALL_FONT,
    fill: SECONDARY_FILL
  }, rangeTextOptions ) );

  const valueReadout = new Text( '', { font: SMALL_FONT, fill: SECONDARY_FILL } );
  numberProperty.link( value => {
    valueReadout.string = `value: ${value}`;
  } );

  return new VBox( {
    spacing: 16,
    align: 'left',
    children: [
      new Text( prompt, { font: FONT } ),
      new VBox( {
        spacing: 6,
        align: 'left',
        children: [
          new VBox( { spacing: 4, align: 'center', children: [ numberField, rangeText ] } ),
          valueReadout
        ]
      } )
    ]
  } );
}
