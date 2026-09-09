// Copyright 2026, University of Colorado Boulder

/**
 * Demo for NumberField and ArrowButtonNumberField, in two views chosen by radio buttons. The grid view has one column
 * per out-of-range behavior, with an info button explaining it and the range the column uses, and one row per
 * component. Every cell has its own value and a readout of committed values and submits. The keypad view has a single
 * field edited by an on-screen Keypad, the way a touch screen would enter a value. The demo also exercises the
 * integration points that make text entry tricky in Scenery: global hotkey suppression while typing (the J counter),
 * pan/zoom interop (test with zoom, arrow keys should move the caret, not pan), units that stay visible while editing,
 * and enabled/disabled behavior. See https://github.com/phetsims/scenery-phet/issues/982.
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
import { combineOptions } from '../../../../phet-core/js/optionize.js';
import GridBox from '../../../../scenery/js/layout/nodes/GridBox.js';
import HBox from '../../../../scenery/js/layout/nodes/HBox.js';
import HSeparator from '../../../../scenery/js/layout/nodes/HSeparator.js';
import VBox from '../../../../scenery/js/layout/nodes/VBox.js';
import VSeparator from '../../../../scenery/js/layout/nodes/VSeparator.js';
import KeyboardListener from '../../../../scenery/js/listeners/KeyboardListener.js';
import Node from '../../../../scenery/js/nodes/Node.js';
import RichText from '../../../../scenery/js/nodes/RichText.js';
import Text from '../../../../scenery/js/nodes/Text.js';
import RectangularPushButton from '../../../../sun/js/buttons/RectangularPushButton.js';
import Checkbox from '../../../../sun/js/Checkbox.js';
import Dialog from '../../../../sun/js/Dialog.js';
import HorizontalAquaRadioButtonGroup from '../../../../sun/js/HorizontalAquaRadioButtonGroup.js';
import Panel from '../../../../sun/js/Panel.js';
import InfoButton from '../../buttons/InfoButton.js';
import Keypad from '../../keypad/Keypad.js';
import NumberFieldKeyAccumulator from '../../keypad/NumberFieldKeyAccumulator.js';
import { OutOfRangeBehavior } from '../../NumberEntryConstraint.js';
import NumberField, { NumberFieldOptions } from '../../NumberField.js';
import ArrowButtonNumberField from '../../ArrowButtonNumberField.js';
import PhetFont from '../../PhetFont.js';
import { centimetersUnit } from '../../units/centimetersUnit.js';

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

// One column of the grid: an out-of-range behavior and the range settings that show it off. The ranges are chosen so
// the behaviors differ visibly: decimals for clamp, negatives for reject, and a minimum well above zero for flag so
// that typing a small number is intermediate rather than invalid. The first two also show the two ways units reach a
// field: a PhetUnit on the Property, and a value pattern. The settings description is the header's second line.
type BehaviorColumn = {
  outOfRangeBehavior: OutOfRangeBehavior;
  range: Range;
  decimalPlaces: number;
  unit: Unit | null;
  valuePattern: string | null;
  step: number;

  // The Shift arrow step, or null for the field's default, which is the step itself.
  shiftStep: number | null;
  settingsDescription: string;
};

const COLUMNS: BehaviorColumn[] = [
  {
    outOfRangeBehavior: 'clamp', range: new Range( 0, 100 ), decimalPlaces: 2, unit: centimetersUnit, valuePattern: null,
    step: 0.5, shiftStep: 0.1, settingsDescription: '2 decimals, cm from a PhetUnit'
  },
  {
    outOfRangeBehavior: 'reject', range: new Range( -50, 50 ), decimalPlaces: 0, unit: null, valuePattern: '{{value}}\u00B0',
    step: 1, shiftStep: null, settingsDescription: 'whole numbers, degrees from a pattern'
  },
  {
    outOfRangeBehavior: 'flag', range: new Range( 10, 200 ), decimalPlaces: 1, unit: null, valuePattern: null,
    step: 1, shiftStep: null, settingsDescription: '1 decimal, no units'
  }
];

// One row of the grid: a component and how to build it for a column. The accessible name is separate from the field
// options because the composite component takes it at the top level and forwards it to its field.
type ComponentRow = {
  label: string;

  // Completes the accessible name after the behavior. Avoids the class name, which is hard to tell apart from the
  // spoken role description.
  accessibleNameSuffix: string;
  create: ( numberProperty: NumberProperty, rangeProperty: TReadOnlyProperty<Range>, fieldOptions: NumberFieldOptions,
            accessibleName: string, step: number ) => Node;
};

const ROWS: ComponentRow[] = [
  {
    label: 'NumberField',
    accessibleNameSuffix: 'value',
    create: ( numberProperty, rangeProperty, fieldOptions, accessibleName ) => new NumberField( numberProperty, rangeProperty,
      combineOptions<NumberFieldOptions>( { accessibleName: accessibleName }, fieldOptions ) )
  },
  {
    label: 'ArrowButtonNumberField',
    accessibleNameSuffix: 'value with arrows',
    create: ( numberProperty, rangeProperty, fieldOptions, accessibleName, step ) => new ArrowButtonNumberField( numberProperty, rangeProperty, {
      deltaValue: step,
      accessibleName: accessibleName,
      numberFieldOptions: fieldOptions
    } )
  }
];

export default function demoNumberField( layoutBounds: Bounds2 ): Node {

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

  // Header row: a label for the columns, then one header per behavior.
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
      const cell = createCell( row, column, gridColumnOf( columnIndex + 1 ), gridRowOf( rowIndex + 1 ) );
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

  // A global hotkey that should fire freely while no field is focused and be suppressed while typing in one.
  let hotkeyCount = 0;
  const hotkeyReadout = new Text( '', { font: SMALL_FONT } );
  const updateHotkeyReadout = () => {
    hotkeyReadout.string = `J hotkey fires: ${hotkeyCount}`;
  };
  updateHotkeyReadout();
  const hotkeyNote = new Text( 'Press J anywhere. It is suppressed while typing in a field.', {
    font: SMALL_FONT,
    fill: SECONDARY_FILL
  } );

  // Footer: the enabled toggle on the left and the hotkey readout on the right, under a rule that matches the grid.
  const footer = new HBox( {
    spacing: 40,
    align: 'center',
    children: [
      enabledCheckbox,
      new HBox( { spacing: 12, children: [ hotkeyReadout, hotkeyNote ] } )
    ]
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
      footer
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
  const modeRadioButtonGroup = new HorizontalAquaRadioButtonGroup( modeProperty, [
    { value: 'grid', createNode: () => new Text( 'Behaviors grid', { font: SMALL_FONT } ), options: { accessibleName: 'Behaviors grid' } },
    { value: 'keypad', createNode: () => new Text( 'Keypad', { font: SMALL_FONT } ), options: { accessibleName: 'Keypad' } }
  ], {
    spacing: 24,
    accessibleName: 'Demo view'
  } );

  const keypadPanel = createKeypadDemo();
  gridPanel.visibleProperty = new DerivedProperty( [ modeProperty ], mode => mode === 'grid' );
  keypadPanel.visibleProperty = new DerivedProperty( [ modeProperty ], mode => mode === 'keypad' );

  const demoNode = new VBox( {
    spacing: 20,
    children: [
      modeRadioButtonGroup,
      new Node( { children: [ gridPanel, keypadPanel ], excludeInvisibleChildrenFromBounds: true } )
    ],
    center: layoutBounds.center
  } );
  KeyboardListener.createGlobal( demoNode, {
    keys: [ 'j' ],
    fire: () => {
      hotkeyCount++;
      updateHotkeyReadout();
    }
  } );

  return demoNode;
}

/**
 * Creates the keypad view: one field edited by an on-screen Keypad through the field's editing methods, with an Enter
 * button that commits and ends the edit. The keypad appears while a keypad edit is in progress and is pointer-only,
 * as is the Enter button, since keyboard and screen reader users type into the field directly. A touch press on the
 * field begins a keypad edit without focusing it, while a mouse press focuses it as usual, so both entry paths can be
 * compared side by side.
 */
function createKeypadDemo(): Node {

  const numberProperty = new NumberProperty( 2.5 );
  const rangeProperty = new Property( new Range( 0, 1000 ) );

  const numberField = new NumberField( numberProperty, rangeProperty, {
    decimalPlaces: 1,
    keyboardStep: 1,
    focusOnTouch: false,
    align: 'right',
    textOptions: { font: SMALL_FONT },
    backgroundStroke: 'rgb(80,80,80)',
    cornerRadius: 3,
    minBackgroundWidth: 200,
    accessibleName: 'time passed',
    accessibleHelpText: 'Enter a time from 0 to 1000.'
  } );
  numberField.touchPressEmitter.addListener( () => numberField.beginKeypadEdit() );

  const keypad = new Keypad( Keypad.PositiveFloatingPointLayout, {
    accumulator: new NumberFieldKeyAccumulator( numberField ),
    buttonWidth: 40,
    buttonHeight: 40,
    accessibleVisible: false
  } );

  const enterButton = new RectangularPushButton( {
    content: new Text( 'Enter', { font: HEADING_FONT } ),
    baseColor: 'white',
    xMargin: 22,
    yMargin: 8,
    accessibleVisible: false,
    listener: () => numberField.endKeypadEdit()
  } );

  const keypadHousing = new Panel( new VBox( { spacing: 14, children: [ keypad, enterButton ] } ), {
    fill: 'rgb(235,235,235)',
    stroke: 'rgb(120,120,120)',
    lineWidth: 2,
    cornerRadius: 12,
    xMargin: 16,
    yMargin: 16,
    visibleProperty: numberField.keypadEditActiveProperty
  } );

  const valueReadout = new Text( '', { font: SMALL_FONT, fill: SECONDARY_FILL } );
  numberProperty.link( value => {
    valueReadout.string = `value: ${value}`;
  } );

  const entryColumn = new VBox( {
    spacing: 28,
    align: 'left',
    children: [
      new Text( 'How much time has passed?', { font: FONT } ),
      numberField,
      valueReadout,
      new Text( 'Touch the field to begin a keypad edit. Click it to type instead.', { font: SMALL_FONT, fill: SECONDARY_FILL } )
    ]
  } );

  // The keypad's space is reserved while it is hidden, so the field does not jump when the keypad appears.
  return new Panel( new HBox( { spacing: 48, align: 'top', children: [ keypadHousing, entryColumn ], excludeInvisibleChildrenFromBounds: false } ), {
    fill: 'white',
    stroke: null,
    xMargin: 28,
    yMargin: 24
  } );
}

/**
 * Creates the header for a behavior column: the behavior name with an info button that opens a dialog describing
 * it, and the column's range settings.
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
 * Creates one grid cell: a component built for a behavior column, with readouts of its committed value and the
 * number of submits so the effect of each commit is visible.
 *
 * @param row - the component row
 * @param column - the behavior column
 * @param gridColumn - the column index in the grid
 * @param gridRow - the row index in the grid
 */
function createCell( row: ComponentRow, column: BehaviorColumn, gridColumn: number, gridRow: number ): { node: Node; component: Node } {

  const numberProperty = new NumberProperty( column.range.min, { units: column.unit } );
  let submitCount = 0;

  // One muted line under the field: the committed value and how many commits produced it.
  const readout = new Text( '', { font: SMALL_FONT, fill: SECONDARY_FILL } );
  const updateReadout = () => {
    readout.string = `value ${numberProperty.value}   ·   submits ${submitCount}`;
  };
  numberProperty.link( updateReadout );
  const component = row.create( numberProperty, new Property( column.range ), {
    decimalPlaces: column.decimalPlaces,
    valuePattern: column.valuePattern === null ? undefined : column.valuePattern,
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
  }, `${column.outOfRangeBehavior} ${row.accessibleNameSuffix}`, column.step );

  const node = new VBox( {
    spacing: 8,
    align: 'left',
    layoutOptions: { column: gridColumn, row: gridRow },
    children: [ component, readout ]
  } );

  return { node: node, component: component };
}
