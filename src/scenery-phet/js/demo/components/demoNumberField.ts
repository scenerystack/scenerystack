// Copyright 2026, University of Colorado Boulder

/**
 * Demo for NumberField and an editable NumberSpinner, in two views chosen by radio buttons. The grid view has one column
 * per out-of-range behavior, with an info button explaining it and the range the column uses, and one row per
 * component. Every cell has its own value and a readout of committed values and submits. The keypad view has two
 * fields edited by an on-screen keypad, the way a touch screen would enter a value. The demo also exercises the
 * integration points that make text entry tricky in Scenery. For example, pan and zoom (test with zoom, arrow keys
 * should move the caret, not pan), units that stay visible while editing, and enabled and disabled behavior.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import BooleanProperty from '../../../../axon/js/BooleanProperty.js';
import DerivedProperty from '../../../../axon/js/DerivedProperty.js';
import NumberProperty from '../../../../axon/js/NumberProperty.js';
import Property from '../../../../axon/js/Property.js';
import { TReadOnlyProperty } from '../../../../axon/js/TReadOnlyProperty.js';
import { Unit } from '../../../../axon/js/Unit.js';
import Bounds2 from '../../../../dot/js/Bounds2.js';
import Range from '../../../../dot/js/Range.js';
import { toFixed } from '../../../../dot/js/util/toFixed.js';
import Vector2 from '../../../../dot/js/Vector2.js';
import affirm from '../../../../perennial-alias/js/browser-and-node/affirm.js';
import { combineOptions } from '../../../../phet-core/js/optionize.js';
import AlignGroup from '../../../../scenery/js/layout/constraints/AlignGroup.js';
import GridBox from '../../../../scenery/js/layout/nodes/GridBox.js';
import HBox from '../../../../scenery/js/layout/nodes/HBox.js';
import HSeparator from '../../../../scenery/js/layout/nodes/HSeparator.js';
import VBox from '../../../../scenery/js/layout/nodes/VBox.js';
import VSeparator from '../../../../scenery/js/layout/nodes/VSeparator.js';
import Node from '../../../../scenery/js/nodes/Node.js';
import RichText from '../../../../scenery/js/nodes/RichText.js';
import Text from '../../../../scenery/js/nodes/Text.js';
import Color from '../../../../scenery/js/util/Color.js';
import RectangularRadioButtonGroup from '../../../../sun/js/buttons/RectangularRadioButtonGroup.js';
import { SunDemoOptions } from '../../../../sun/js/demo/DemosScreenView.js';
import NumberSpinner from '../../../../sun/js/NumberSpinner.js';
import Tandem from '../../../../tandem/js/Tandem.js';
import NullableIO from '../../../../tandem/js/types/NullableIO.js';
import NumberIO from '../../../../tandem/js/types/NumberIO.js';
import Checkbox from '../../../../sun/js/Checkbox.js';
import Dialog from '../../../../sun/js/Dialog.js';
import Panel from '../../../../sun/js/Panel.js';
import InfoButton from '../../buttons/InfoButton.js';
import KeypadOverlay, { KeypadPlacement } from '../../keypad/KeypadOverlay.js';
import { OutOfRangeBehavior } from '../../NumberEntryConstraint.js';
import NumberField, { NumberFieldOptions, NumberFieldRangeTextOptions } from '../../NumberField.js';
import PhetFont from '../../PhetFont.js';
import { centimetersUnit } from '../../units/centimetersUnit.js';

const FONT = new PhetFont( 20 );
const TITLE_FONT = new PhetFont( { size: 22, weight: 'bold' } );
const HEADING_FONT = new PhetFont( { size: 18, weight: 'bold' } );
const SMALL_FONT = new PhetFont( 14 );
const SELECTED_TAB_FILL = new Color( 225, 238, 252 );

// Secondary text (settings, readouts, notes) is muted so the fields and behavior names stand out.
const SECONDARY_FILL = 'rgb( 95, 95, 95 )';
const ACCENT_COLOR = 'rgb( 41, 106, 163 )';

// The rule under the header row is darker than the rules between component rows.
const HEADER_RULE_STROKE = 'rgb( 120, 120, 120 )';
const RULE_STROKE = 'rgb( 205, 205, 205 )';

// The two views of the demo.
type DemoMode = 'grid' | 'keypad';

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
// field, a PhetUnit on the Property and a value pattern. The settings description is the header's second line.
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
  settingsDescription: string;
};

const COLUMNS: BehaviorColumn[] = [
  {
    outOfRangeBehavior: 'clamp', range: new Range( 0, 100 ), decimalPlaces: 2, unit: centimetersUnit, valuePattern: null,
    accessibleUnits: null, step: 0.5, shiftStep: 0.1, settingsDescription: '2 decimals, cm from a PhetUnit'
  },
  {
    outOfRangeBehavior: 'reject', range: new Range( -50, 50 ), decimalPlaces: 0, unit: null, valuePattern: '{{value}}\u00B0',
    accessibleUnits: 'degrees', step: 1, shiftStep: null, settingsDescription: 'whole numbers, degrees from a pattern'
  },
  {
    outOfRangeBehavior: 'flag', range: new Range( 10, 200 ), decimalPlaces: 1, unit: null, valuePattern: null,
    accessibleUnits: null, step: 1, shiftStep: null, settingsDescription: '1 decimal, no units'
  }
];

// One row of the grid, a component and how to build it for a column. The accessible name is separate from the field
// options because the spinner takes it at the top level and forwards it to its field.
type ComponentRow = {
  label: string;

  // Completes the accessible name after the behavior. Avoids the class name, which is hard to tell apart from the
  // spoken role description.
  accessibleNameSuffix: string;

  // Completes the component's tandem name after the behavior. Components and their values are instrumented so the
  // tree a sim gets can be inspected in Studio. Nothing else in the demo is.
  tandemSuffix: string;
  create: ( numberProperty: NumberProperty, rangeProperty: TReadOnlyProperty<Range>, fieldOptions: NumberFieldOptions,
            accessibleName: string, step: number, tandem: Tandem ) => Node;
};

const ROWS: ComponentRow[] = [
  {
    label: 'NumberField',
    accessibleNameSuffix: 'value',
    tandemSuffix: 'NumberField',
    create: ( numberProperty, rangeProperty, fieldOptions, accessibleName, step, tandem ) => new NumberField( numberProperty, rangeProperty,
      combineOptions<NumberFieldOptions>( { accessibleName: accessibleName, tandem: tandem }, fieldOptions ) )
  },
  {
    label: 'NumberSpinner, textEditable',
    accessibleNameSuffix: 'value with arrows',
    tandemSuffix: 'Spinner',
    create: ( numberProperty, rangeProperty, fieldOptions, accessibleName, step, tandem ) => new NumberSpinner( numberProperty, rangeProperty, {
      textEditable: true,
      deltaValue: step,
      accessibleName: accessibleName,

      // The spinner takes the precision with its display options and the step as deltaValue.
      numberDisplayOptions: { decimalPlaces: fieldOptions.decimalPlaces },
      numberFieldOptions: _.omit( fieldOptions, 'keyboardStep', 'decimalPlaces' ),
      tandem: tandem
    } )
  }
];

export default function demoNumberField( layoutBounds: Bounds2, providedOptions: SunDemoOptions ): Node {

  affirm( providedOptions.tandem );
  const tandem = providedOptions.tandem;

  // Content occupies the even rows and columns. The odd rows and columns hold separators, so grid lines fall between
  // every header, label, and cell. Horizontal separators span the full width. Vertical separators are one per content
  // row, so no two separators claim the same grid cell where the lines cross.
  const gridColumnOf = ( contentColumn: number ) => 2 * contentColumn;
  const gridRowOf = ( contentRow: number ) => 2 * contentRow;
  const gridColumnCount = gridColumnOf( COLUMNS.length ) + 1;

  const gridBox = new GridBox( {
    xSpacing: 24,
    ySpacing: 14,
    xAlign: 'left',
    yAlign: 'top'
  } );

  // The header row is a label for the columns, then one header per behavior.
  gridBox.addChild( new Text( 'Out-of-range behavior', {
    font: HEADING_FONT,
    layoutOptions: { column: 0, row: 0, yAlign: 'center' }
  } ) );
  COLUMNS.forEach( ( column, columnIndex ) => {
    gridBox.addChild( createColumnHeader( column, gridColumnOf( columnIndex + 1 ) ) );
  } );

  // One row per component, with a row label in the first column.
  const firstRowComponents: Node[] = [];
  ROWS.forEach( ( row, rowIndex ) => {
    gridBox.addChild( new Text( row.label, {
      font: HEADING_FONT,
      layoutOptions: { column: 0, row: gridRowOf( rowIndex + 1 ), yAlign: 'center' }
    } ) );

    COLUMNS.forEach( ( column, columnIndex ) => {
      const cell = createCell( row, column, gridColumnOf( columnIndex + 1 ), gridRowOf( rowIndex + 1 ), tandem );
      gridBox.addChild( cell.node );
      rowIndex === 0 && firstRowComponents.push( cell.component );
    } );
  } );

  // Grid lines. Providing layoutOptions replaces the separator defaults, so stretch is restated or the lines would
  // have zero length. The rule under the header is darker so the header reads as a header.
  for ( let contentRow = 1; contentRow <= ROWS.length; contentRow++ ) {
    gridBox.addChild( new HSeparator( {
      stroke: contentRow === 1 ? HEADER_RULE_STROKE : RULE_STROKE,
      layoutOptions: { column: 0, row: gridRowOf( contentRow ) - 1, horizontalSpan: gridColumnCount, stretch: true }
    } ) );
  }
  for ( let contentColumn = 1; contentColumn <= COLUMNS.length; contentColumn++ ) {
    for ( let contentRow = 0; contentRow <= ROWS.length; contentRow++ ) {
      gridBox.addChild( new VSeparator( {
        stroke: RULE_STROKE,
        layoutOptions: { column: gridColumnOf( contentColumn ) - 1, row: gridRowOf( contentRow ), stretch: true }
      } ) );
    }
  }

  // Toggles enabled on the first row, to verify disabled appearance and removal from text entry and tab order.
  const enabledProperty = new BooleanProperty( true );
  enabledProperty.link( enabled => {
    firstRowComponents.forEach( component => {
      component.enabledProperty.value = enabled;
    } );
  } );
  const enabledCheckbox = new Checkbox( enabledProperty, new Text( 'First row enabled', { font: SMALL_FONT } ), {
    boxWidth: 16
  } );

  const title = new Text( 'NumberField out-of-range behaviors', { font: TITLE_FONT } );
  const subtitle = new Text( 'Each column is one behavior and each row is one component. Open an info button for the rules.', {
    font: SMALL_FONT,
    fill: SECONDARY_FILL
  } );

  const content = new VBox( {
    spacing: 18,
    align: 'left',
    children: [
      new VBox( { spacing: 4, align: 'left', children: [ title, subtitle ] } ),
      gridBox,
      new HSeparator( { stroke: RULE_STROKE } ),
      enabledCheckbox
    ]
  } );

  const gridPanel = new Panel( content, {
    fill: 'white',
    stroke: null,
    xMargin: 28,
    yMargin: 24
  } );

  // The keypad view replaces the grid rather than sitting beside it, so each view has the screen to itself.
  const modeProperty = new Property<DemoMode>( 'grid' );
  const modeRadioButtonGroup = new RectangularRadioButtonGroup( modeProperty, [
    { value: 'grid', createNode: () => new Text( 'Out of Range Behaviors', { font: SMALL_FONT } ), options: { accessibleName: 'Out of Range Behaviors' } },
    { value: 'keypad', createNode: () => new Text( 'Keypad', { font: SMALL_FONT } ), options: { accessibleName: 'Keypad' } }
  ], {
    orientation: 'horizontal',
    spacing: 8,
    accessibleName: 'Demo view',

    // Styled as a quiet tab bar. White buttons with a soft blue fill and stroke marking the selected view, and the
    // deselected label dimmed rather than the whole button, so both stay legible.
    radioButtonOptions: {
      xMargin: 18,
      yMargin: 8,
      cornerRadius: 6,
      baseColor: 'white',
      buttonAppearanceStrategyOptions: {
        selectedStroke: new Color( 90, 140, 210 ),
        selectedLineWidth: 2,
        deselectedStroke: new Color( 190, 190, 190 ),
        deselectedLineWidth: 1,
        deselectedButtonOpacity: 1,
        overButtonOpacity: 1,
        overStroke: new Color( 150, 150, 150 )
      },
      contentAppearanceStrategyOptions: {
        selectedContentOpacity: 1,
        deselectedContentOpacity: 0.55,
        overContentOpacity: 0.8
      }
    }
  } );

  // The selected button is filled to read as the active tab, with the fill following the selection.
  modeRadioButtonGroup.getButtonForValue( 'keypad' ).baseColor = new DerivedProperty( [ modeProperty ], mode => mode === 'keypad' ? SELECTED_TAB_FILL : Color.WHITE );
  modeRadioButtonGroup.getButtonForValue( 'grid' ).baseColor = new DerivedProperty( [ modeProperty ], mode => mode === 'grid' ? SELECTED_TAB_FILL : Color.WHITE );

  // Both views are given the same footprint so the radio buttons stay put when the view changes.
  const keypadOverlay = new KeypadOverlay();
  const keypadPanel = createKeypadDemo( keypadOverlay, tandem );
  const viewAlignGroup = new AlignGroup();
  const gridView = viewAlignGroup.createBox( gridPanel, { visibleProperty: new DerivedProperty( [ modeProperty ], mode => mode === 'grid' ) } );
  const keypadView = viewAlignGroup.createBox( keypadPanel, { visibleProperty: new DerivedProperty( [ modeProperty ], mode => mode === 'keypad' ) } );

  const demoNode = new VBox( {
    spacing: 8,
    children: [
      modeRadioButtonGroup,
      new Node( { children: [ gridView, keypadView ] } )
    ],
    center: layoutBounds.center
  } );

  // The overlay sits beside the laid-out content, not inside it, so the keypad it draws cannot move anything.
  return new Node( { children: [ demoNode, keypadOverlay ] } );
}

/**
 * Creates the keypad view, two fields sharing one KeypadOverlay, the way a screen would offer touch entry. A touch
 * press on a field begins a keypad edit and the overlay shows its keypad where that field's placement says. That is to
 * the left of the first field as in the design mockup, and to the right of and below the second, to exercise a
 * different placement. A mouse press focuses a field for typing as usual, so both entry paths can be compared. The
 * overlay is created here but added by the caller outside this view's layout, so the keypad panel it draws never
 * shifts the layout when it appears.
 *
 * @param keypadOverlay - the overlay shared by this view's fields
 * @param tandem - for the fields and their values
 */
function createKeypadDemo( keypadOverlay: KeypadOverlay, tandem: Tandem ): Node {

  // The time range reads "0 – 1000.0", as in the design mockup, with a whole-number minimum and a maximum at the
  // field's precision. The angle range uses the field's formatting for both ends, and the angle starts empty and may
  // be cleared, to exercise a field without a value.
  const timeEntry = createKeypadEntry( 'How much time has passed?', 2.5, new Range( 0, 1000 ), 1, keypadOverlay, {
    side: 'left',
    align: 'start',
    spacing: 48
  }, { formatMin: min => toFixed( min, 0 ) }, 'time', tandem );
  const angleEntry = createKeypadEntry( 'What is the angle?', null, new Range( -180, 180 ), 0, keypadOverlay, {
    side: 'right',
    align: 'end',
    spacing: 24,
    offset: new Vector2( 0, 40 )
  }, {}, 'angle', tandem );

  const instructions = new Text( 'Touch a field to open its keypad. Click a field to type instead.', {
    font: SMALL_FONT,
    fill: SECONDARY_FILL
  } );

  const content = new VBox( {
    spacing: 28,
    align: 'center',
    children: [ instructions, new VBox( { spacing: 36, align: 'left', children: [ timeEntry, angleEntry ] } ) ]
  } );

  return new Panel( content, {
    fill: 'white',
    stroke: null,
    xMargin: 28,
    yMargin: 24
  } );
}

/**
 * Creates one keypad-view entry, a prompt, a field wired to the shared overlay, and a readout of the committed value.
 *
 * @param prompt - the question above the field
 * @param initialValue - the value to start with, or null to start empty
 * @param range - the allowed range
 * @param decimalPlaces - the field's precision
 * @param keypadOverlay - the overlay shared by the view's fields
 * @param keypadPlacement - where the overlay puts this field's keypad
 * @param rangeTextOptions - formatting for the range label under the field
 * @param tandemPrefix - names the field and its value, e.g. 'time' for timeNumberField and timeValueProperty
 * @param tandem - parent of both
 */
function createKeypadEntry( prompt: string, initialValue: number | null, range: Range, decimalPlaces: number,
                            keypadOverlay: KeypadOverlay, keypadPlacement: KeypadPlacement,
                            rangeTextOptions: NumberFieldRangeTextOptions, tandemPrefix: string, tandem: Tandem ): Node {

  // A Property that accepts null, so the field can be empty.
  const numberProperty = new Property<number | null>( initialValue, {
    tandem: tandem.createTandem( `${tandemPrefix}ValueProperty` ),
    phetioValueType: NullableIO( NumberIO )
  } );
  const numberField = new NumberField( numberProperty, new Property( range ), {
    tandem: tandem.createTandem( `${tandemPrefix}NumberField` ),
    allowEmpty: true,
    decimalPlaces: decimalPlaces,
    keyboardStep: Math.pow( 10, -decimalPlaces ),
    keypadOverlay: keypadOverlay,
    keypadPlacement: keypadPlacement,
    align: 'right',
    textOptions: { font: SMALL_FONT },
    backgroundStroke: 'rgb(80,80,80)',
    cornerRadius: 3,
    minBackgroundWidth: 200,
    accessibleName: prompt,
    accessibleHelpText: `Enter a value from ${range.min} to ${range.max}.`
  } );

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
          new VBox( { spacing: 4, align: 'center', children: [ numberField, numberField.createRangeText( combineOptions<NumberFieldRangeTextOptions>( { font: SMALL_FONT, fill: SECONDARY_FILL }, rangeTextOptions ) ) ] } ),
          valueReadout
        ]
      } )
    ]
  } );
}

/**
 * Creates the header for a behavior column. It has the behavior name with an info button that opens a dialog
 * describing it, and the column's range settings.
 *
 * @param column - the behavior column
 * @param gridColumn - the column index in the grid
 */
function createColumnHeader( column: BehaviorColumn, gridColumn: number ): Node {

  // The dialog is created on first press, since most demo visits will never open it.
  let infoDialog: Dialog | null = null;
  const infoButton = new InfoButton( {
    iconFill: ACCENT_COLOR,
    scale: 0.45,
    accessibleName: `About ${column.outOfRangeBehavior}`,
    listener: () => {
      if ( !infoDialog ) {
        infoDialog = new Dialog( new RichText( `${BEHAVIOR_DESCRIPTIONS[ column.outOfRangeBehavior ]}<br><br>${SHARED_RULES_DESCRIPTION}`, {
          font: SMALL_FONT,
          lineWrap: 450
        } ), {
          title: new Text( column.outOfRangeBehavior, { font: FONT } )
        } );
      }
      infoDialog.show();
    }
  } );

  return new VBox( {
    spacing: 6,
    align: 'left',
    layoutOptions: { column: gridColumn, row: 0 },
    children: [
      new HBox( {
        spacing: 8,
        children: [ new Text( column.outOfRangeBehavior, { font: HEADING_FONT } ), infoButton ]
      } ),
      new Text( `range ${column.range.min} to ${column.range.max}, step ${column.step}`, {
        font: SMALL_FONT,
        fill: SECONDARY_FILL
      } ),
      new Text( column.settingsDescription, { font: SMALL_FONT, fill: SECONDARY_FILL } )
    ]
  } );
}

/**
 * Creates one grid cell, a component built for a behavior column, with readouts of its committed value and the
 * number of submits so the effect of each commit is visible.
 *
 * @param row - the component row
 * @param column - the behavior column
 * @param gridColumn - the column index in the grid
 * @param gridRow - the row index in the grid
 * @param tandem - for the component and its value
 */
function createCell( row: ComponentRow, column: BehaviorColumn, gridColumn: number, gridRow: number, tandem: Tandem ): { node: Node; component: Node } {

  const tandemName = `${column.outOfRangeBehavior}${row.tandemSuffix}`;
  const numberProperty = new NumberProperty( column.range.min, {
    units: column.unit,
    range: column.range,
    tandem: tandem.createTandem( `${tandemName}ValueProperty` )
  } );
  let submitCount = 0;

  // One muted line under the field with the committed value and how many commits produced it.
  const readout = new Text( '', { font: SMALL_FONT, fill: SECONDARY_FILL } );
  const updateReadout = () => {
    readout.string = `value ${numberProperty.value}   ·   submits ${submitCount}`;
  };
  numberProperty.link( updateReadout );
  const component = row.create( numberProperty, new Property( column.range ), {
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
    onSubmit: () => {
      submitCount++;
      updateReadout();
    }
  }, `${column.outOfRangeBehavior} ${row.accessibleNameSuffix}`, column.step, tandem.createTandem( tandemName ) );

  const node = new VBox( {
    spacing: 8,
    align: 'left',
    layoutOptions: { column: gridColumn, row: gridRow },
    children: [ component, readout ]
  } );

  return { node: node, component: component };
}
