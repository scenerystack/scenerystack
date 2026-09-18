// Copyright 2026, University of Colorado Boulder

/**
 * A NumberDisplay whose value can be edited by typing. A standard, hidden PDOM <input> is the real typing surface and
 * the accessible representation (native semantics: screen reader typing echo, value announcement, forms mode), while
 * Scenery draws everything visible. While the field is not being edited it looks and behaves exactly like its
 * NumberDisplay parent, with all of that class's formatting and styling. While focused, the formatted value is hidden
 * and the raw entry text is shown in its place inside the display's units pattern, so "12.5 cm" becomes "12.|5 cm"
 * with a blinking caret and selection highlight that mirror the hidden element's value and selection. The caret never
 * enters the units. Number formatting (decimal places, separators) returns when editing ends.
 *
 * This design deliberately avoids making the native element visible (explored on the 982-dom-input* branches),
 * which required invasive changes to PDOM styling, stacking, and input systems, and fought iOS keyboard behavior.
 * Scoping to numbers makes the mirror tractable: short strings, no IME, no wrapping.
 *
 * General text entry is out of scope, and this class should not be generalized into a text field. Numbers are a
 * narrow case that the Scenery-drawn mirror can handle, and each thing that makes text different would need the real
 * element on screen instead:
 * - The mobile soft keyboard. It is suppressed here because the sim cannot make room for it and iOS dismisses it when
 *   it cannot scroll the hidden element into view. Numbers have an on-screen keypad as a substitute, text does not.
 * - Text shaping. Digits, a sign, and a point map one character to one glyph, so caret positions can be measured
 *   from substring widths. Ligatures, combining marks, and bidirectional runs break that mapping, and right-to-left
 *   text puts the caret on the other side of the glyph it follows.
 * - Editing gestures. Word selection by double press, sentence selection, drag-to-reorder, and touch selection
 *   handles are provided by the browser for a visible element and would all have to be reimplemented here.
 * - Input method editors. Composition for languages such as Japanese and Chinese draws a candidate window anchored
 *   to the element and delivers text in composition events that the mirror does not model.
 * - Autocorrect, spellcheck, and autofill, which are disabled here but expected for text.
 * A sim that needs text entry should show the native element, which is a different project.
 *
 * Input routing:
 * - Desktop typing: Tab focuses the hidden element and selects its contents. A pointer press focuses it and places
 *   the caret at the pressed character, dragging selects a range, and a second press in quick succession selects
 *   all, matching native text inputs. Keystrokes edit the element natively, and Scenery-dispatched
 *   'input'/'keydown'/'keyup' events keep the mirror and caret in sync. The number Property updates only when the
 *   user commits (Enter or blur); Escape reverts to the value when editing began.
 * - Keyboard stepping: Up/Down arrows change the value by a step (Shift for a finer step, Page Up/Down for a coarser
 *   one) and commit immediately, like a native number input or spinbutton. Home and End keep their native caret
 *   movement.
 * - Touch/pen: the mobile soft keyboard is suppressed. The sim cannot accommodate it: it covers the interface, and
 *   iOS dismisses it when it cannot reveal the hidden element. So without a way to enter digits, a touch press does
 *   nothing visible by default: no focus and no caret, since a caret that cannot be typed into is a dead end. A field
 *   in a host with arrow buttons is then a readout that touch changes only through the arrows. With a keypadOverlay, a
 *   touch press begins a keypad edit and shows the overlay's keypad beside the field. focusOnTouch restores focusing
 *   for setups with a hardware keyboard. Screen reader touch activation focuses through the DOM and is unaffected.
 * - Keypad editing: insertText, deleteBackward, toggleSign, and commit let an on-screen keypad edit the field through
 *   the same path as typing, so the entry rules, caret, and selection behave identically. A keypad edit runs without
 *   DOM focus, and must: a touch tap moves the browser's focus to the body as part of the tap gesture, and canceling
 *   the pointer event does not stop it (only canceling the touch events would, which Scenery does not receive on
 *   pointer-event browsers). So a field focused by a tap loses focus on the very next tap, on the keypad or on the
 *   field itself. Editing without focus sidesteps that, and matches how on-screen keypads behave generally. The DOM
 *   selection is not touched while unfocused either, since select() and setSelectionRange() focus the element in
 *   Chromium. The field keeps its own selection for the caret and applies edits by writing the element's value. The
 *   field shows its editing visuals for the duration, beginKeypadEdit through endKeypadEdit or dismissKeypadEdit.
 *   This was tried the other way once (a tap focusing the field, the keypad among its focus-preserving Nodes) and it
 *   worked with a mouse and with touch emulation but not on a real touch screen, see the Sep 2026 history.
 * - Screen readers: the element is a real text input in the PDOM, so typing echoes character by character. It keeps
 *   the native textbox role rather than spinbutton: Safari reports every edit of a spinbutton's native value as a
 *   value change, and VoiceOver then re-reads the value on each keystroke. The role description tells users the
 *   field also steps. When Enter commits a value, the value with units is spoken as an object response on every
 *   platform, confirming what was committed after any rounding or clamping. Arrow steps are not announced by the
 *   field: Windows screen readers read the changed text natively, and adding a response as well would double it,
 *   while VoiceOver stays silent on programmatic text changes. A VoiceOver-specific step response could be added
 *   later. The range belongs in the accessible help text, since the range attributes are spinbutton-only.
 *   Known limitation: VoiceOver/TalkBack touch activation focuses the element without a pointer press, so it does
 *   not open a keypadOverlay, and with the soft keyboard suppressed those users cannot type.
 *
 * The caret/selection mirror reads element.selectionStart/End at deterministic sync points (input, keyup, focus,
 * pointer press and drag, and a frame after keydown for key-repeat) rather than relying on selectionchange event
 * support. Keyboard and this component's own calls are the only mutation sources - the hidden element receives no
 * pointer input, so pointer selection is translated into setSelectionRange calls here.
 *
 * Voicing mirrors the description responses: the committed value is voiced as an object response on Enter commits,
 * and the out-of-range message as a context response. Name, hint, and hover responses are the client's through the
 * usual Voicing options.
 *
 * PhET-iO sees this as a NumberDisplay whose value can also be typed: the committed value is the record, typed text
 * is not state, and nothing about the entry is instrumented. Locale decimal separators are not supported, entry is
 * digits, a point, and a sign, a deliberate deferral.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import BooleanProperty from '../../axon/js/BooleanProperty.js';
import DerivedProperty from '../../axon/js/DerivedProperty.js';
import Emitter from '../../axon/js/Emitter.js';
import stepTimer from '../../axon/js/stepTimer.js';
import type TEmitter from '../../axon/js/TEmitter.js';
import type { TimerListener } from '../../axon/js/Timer.js';
import TProperty from '../../axon/js/TProperty.js';
import { TReadOnlyProperty } from '../../axon/js/TReadOnlyProperty.js';
import Range from '../../dot/js/Range.js';
import { toFixed } from '../../dot/js/util/toFixed.js';
import Vector2 from '../../dot/js/Vector2.js';
import optionize, { combineOptions } from '../../phet-core/js/optionize.js';
import StrictOmit from '../../phet-core/js/types/StrictOmit.js';
import StringUtils from '../../phetcommon/js/util/StringUtils.js';
import type Focus from '../../scenery/js/accessibility/Focus.js';
import KeyboardUtils from '../../scenery/js/accessibility/KeyboardUtils.js';
import { pdomFocusProperty } from '../../scenery/js/accessibility/pdomFocusProperty.js';
import Voicing, { type VoicingOptions } from '../../scenery/js/accessibility/voicing/Voicing.js';
import DragListener from '../../scenery/js/listeners/DragListener.js';
import Rectangle from '../../scenery/js/nodes/Rectangle.js';
import RichText from '../../scenery/js/nodes/RichText.js';
import Text, { TextOptions } from '../../scenery/js/nodes/Text.js';
import TPaint from '../../scenery/js/util/TPaint.js';
import SunConstants from '../../sun/js/SunConstants.js';
import Tandem from '../../tandem/js/Tandem.js';
import type Key from './keypad/Key.js';
import type KeypadOverlay from './keypad/KeypadOverlay.js';
import type { KeypadPlacement, PositionKeypadFunction } from './keypad/KeypadOverlay.js';
import NumberDisplay, { NumberDisplayOptions } from './NumberDisplay.js';
import NumberEntryConstraint, { OutOfRangeBehavior } from './NumberEntryConstraint.js';
import sceneryPhet from './sceneryPhet.js';
import SceneryPhetFluent from './SceneryPhetFluent.js';

type SelfOptions = {

  // Digits allowed after the decimal point, for both the formatted display and typed entry. Committed and stepped
  // values are rounded to this many places, so the number the field holds always matches what it shows. Unlike
  // NumberDisplay this cannot be null: an editable field must know its precision, since unlimited decimals let
  // repeated fractional steps accumulate floating point drift and let a value grow past the display's width.
  //
  // For the same reason this field does not support NumberDisplay's numberFormatter. A formatter is opaque: the field
  // cannot tell which characters are the number and which are units, or how many decimals it produces, so units
  // would disappear while typing and the precision would be unknown. Use valuePattern (or a PhetUnit on the Property)
  // with this option instead, e.g. valuePattern: '{{value}} nm' with decimalPlaces: 2.
  decimalPlaces?: number;

  // What happens when a committed value is outside the range, see NumberEntryConstraint. Under 'flag', the field
  // keeps the entry and shows the error colors below until the user corrects it, presses Escape, or leaves the field.
  outOfRangeBehavior?: OutOfRangeBehavior;

  // Maps a committed or stepped number to an allowed one before rounding and the range behavior, see
  // NumberEntryConstraint. Named to match the slider option so a control can hand the same function to both.
  constrainValue?: ( value: number ) => number;

  // Colors while the field shows an out-of-range error, see outOfRangeBehavior. The fill and text sit inside the
  // border so they stay distinguishable from the focus highlight drawn around it. The normal colors come from the
  // NumberDisplay options.
  errorTextColor?: TPaint;
  errorBackgroundColor?: TPaint;
  errorBorderColor?: TPaint;

  // Fill of the selection highlight drawn behind selected entry text. The default is the usual light selection blue,
  // which suits a light background. A dark background wants a darker or translucent fill so the text stays readable.
  selectionFill?: TPaint;

  // Called with the committed (parsed, constrained, plain) text when the user commits: on Enter or blur.
  onSubmit?: ( ( value: string ) => void ) | null;

  // When true, focusing the field from the keyboard (Tab) or beginning a keypad edit selects its entire contents - the
  // common convention for fields whose value is usually replaced rather than edited. A pointer press always places
  // the caret where pressed instead, as native inputs do.
  selectOnFocus?: boolean;

  // Whether a touch or pen press focuses the element. Off by default: the soft keyboard is suppressed, so a focused
  // field on a touch screen would show a caret that nothing can type into. Turn on for a touch screen device that has
  // a hardware keyboard. Ignored when a keypadOverlay is provided, which never focuses on touch, see the header.
  focusOnTouch?: boolean;

  // An on-screen keypad shared by the fields of a screen, see KeypadOverlay. When provided, a touch press begins a
  // keypad edit and shows the keypad beside this field. When null, touch behaves per focusOnTouch. Providing the
  // overlay is the opt-in for a keypad: fields without one never show it.
  keypadOverlay?: KeypadOverlay | null;

  // Where the overlay places its keypad relative to this field. Defaults to centered above with a small gap.
  keypadPlacement?: KeypadPlacement;

  // Replaces keypadPlacement with full control over where the keypad panel goes, in the overlay's coordinate frame.
  positionKeypad?: PositionKeypadFunction | null;

  // How far Up/Down arrows move the value. Required, since no default suits every range and precision, and a step
  // that is not a deliberate choice is how a field ends up stepping by nothing or by too much. Named to match the
  // slider keyboard options so a control can hand the same values to both. Steps are rounded to decimalPlaces after
  // applying, and each must be at least one unit of that precision so that no step rounds away to nothing.
  keyboardStep: number;

  // How far Shift plus Up/Down and Page Up/Down move the value. Default to keyboardStep, so a field steps by one
  // amount unless a finer or coarser step is asked for. Shift may not exceed keyboardStep, Page may not be below it.
  shiftKeyboardStep?: number | null;
  pageKeyboardStep?: number | null;

  // Creates the accessible object response spoken when Enter commits a value. When null, the display's accessible
  // value string (the accessible pattern with units, when provided) is used.
  createAccessibleObjectResponse?: ( ( value: number ) => string ) | null;
};

// The display's formatter options are excluded, see decimalPlaces.
type ParentOptions = VoicingOptions &
  StrictOmit<NumberDisplayOptions, 'decimalPlaces' | 'numberFormatter' | 'numberFormatterDependencies'>;

export type NumberFieldOptions = SelfOptions & ParentOptions;

type RangeTextSelfOptions = {

  // Formats each end of the range for the label. Default to the field's plain entry formatting (decimalPlaces
  // applied, no units), so the label matches the number in the box. Separate functions so that, for example, a
  // minimum can drop its decimals while the maximum keeps them.
  formatMin?: ( min: number ) => string;
  formatMax?: ( max: number ) => string;
};

// The label's visibility is the field's, so the visibility options are not available: the label is part of the
// control and cannot be hidden on its own, by sim code or by PhET-iO clients. That was a design decision, and a
// separate control can be added later if asked for.
export type NumberFieldRangeTextOptions = RangeTextSelfOptions & StrictOmit<TextOptions, 'visibleProperty' | 'visible' | 'phetioVisiblePropertyInstrumented' | 'visiblePropertyOptions'>;

// The blink period of the caret while idle, matching typical operating system caret timing.
const CARET_BLINK_INTERVAL = 0.5; // seconds

// Two presses closer together than this select the whole entry, like a native double-click. Matches the typical
// operating system double-click interval.
const DOUBLE_PRESS_INTERVAL = 400; // ms

export default class NumberField extends Voicing( NumberDisplay ) {

  // The number synchronized with the field, updated on commit.
  private readonly numberProperty: TProperty<number>;

  // The allowed range, see the constructor.
  private readonly rangeProperty: TReadOnlyProperty<Range>;

  // Labels created by createRangeText that have not been disposed by their owners, disposed with the field.
  private readonly rangeTexts: Text[] = [];

  // Fires after a step (arrow key, or a host calling stepValue) changes the value. Lets a host play a sound or give
  // other feedback for stepping without routing the step through a button, so steps are not limited to what a button
  // press can do. Not fired for typed commits or for steps that leave the value unchanged at a range end.
  public readonly stepEmitter: TEmitter;

  // The entry rules built from the range, decimal places, and character limit. Decides which typed text is refused
  // and what a commit resolves to.
  private readonly constraint: NumberEntryConstraint;

  // Digits after the decimal point for plain entry text, see options.decimalPlaces.
  private readonly decimalPlaces: number;

  // Step sizes for keyboard stepping, see the matching options.
  private readonly keyboardStep: number;
  private readonly shiftKeyboardStep: number;
  private readonly pageKeyboardStep: number;

  // The client's commit callback, see options.onSubmit.
  private readonly onSubmitCallback: ( ( value: string ) => void ) | null;

  // The client's spoken value text, see options.createAccessibleObjectResponse.
  private readonly createAccessibleObjectResponse: ( ( value: number ) => string ) | null;

  // The display's own paints, captured so the error colors can be undone. The client may have supplied color
  // Properties, so these are held as paints rather than resolved colors.
  private readonly normalTextFill: TPaint;
  private readonly normalBackgroundFill: TPaint;
  private readonly normalBackgroundStroke: TPaint;

  // Error colors, see the matching options.
  private readonly errorTextColor: TPaint;
  private readonly errorBackgroundColor: TPaint;
  private readonly errorBorderColor: TPaint;

  // The entry text inside its units pattern, shown in place of the display's formatted value while the field is
  // focused. Uses the same font, fill, and text type as the formatted value so the swap is seamless, but may fill
  // the whole inner width of the background: the formatted value is limited to the longest value in the range,
  // while an entry can legitimately be longer.
  private readonly editText: Text | RichText;

  // The pattern the entry is shown inside while editing: the display's own value pattern, or a PhetUnit's symbol
  // pattern, so units stay visible. Its parts around the placeholder are recomputed whenever the pattern changes,
  // such as on a locale change.
  private readonly entryPatternProperty: TReadOnlyProperty<string>;
  private entryPrefix = '';
  private entrySuffix = '';

  // Highlights the selected character range while the element has a non-empty selection (e.g. select-on-focus).
  private readonly selectionNode: Rectangle;

  // The blinking caret, visible while the element is focused with an empty selection.
  private readonly caretNode: Rectangle;

  // Measures substring widths to convert a caret index into an x-position, reused to avoid per-sync Text creation.
  private readonly scratchText: Text | RichText;

  // A zero-width stand-in for the entry text while it is empty. Empty text has no bounds to align, so this is
  // aligned in its place to find where the caret belongs.
  private readonly emptyTextAnchor: Rectangle;

  // The text currently mirrored in editText - the single source for rendering and for commit when the element is
  // unavailable. Kept identical to the hidden element's value (asserted at sync points).
  private displayedText: string;

  // Whether the hidden element currently has real DOM focus, tracked through Scenery's focus/blur events.
  private elementFocused = false;

  // Whether a keypad edit is in progress: the field shows its editing visuals and accepts keypad input while the
  // element is not focused. Ends on endKeypadEdit or dismissKeypadEdit, or folds into a focused edit if the element
  // gains focus. A host shows its keypad while this is true.
  private readonly _keypadEditActiveProperty = new BooleanProperty( false );

  // The selection during a keypad edit, kept here rather than in the element because changing the element's selection
  // would focus it. Applied to the element if focus arrives. Null outside a keypad edit.
  private keypadSelection: { start: number; end: number } | null = null;

  // Dismisses a keypad edit when focus lands on anything else, the way blur ends a focused edit. Linked only while a
  // keypad edit is active.
  private readonly keypadFocusListener: ( focus: Focus | null ) => void;

  // Whether beginning an edit selects the whole entry, see options.selectOnFocus.
  private readonly selectOnFocus: boolean;

  // The value the field reverts to on Escape: the value when editing began, updated on each commit.
  private lastCommittedValue: string;

  // The active caret-blink interval, or null while not blinking. Null-guarded so blur and dispose can both clear.
  private blinkListener: TimerListener | null = null;

  // The character index where the current pointer press landed, which anchors a drag selection.
  private pressIndex = 0;

  // The selection a pointer press asked for, waiting for the focus that the press triggers. Focus arrives through
  // Scenery's batched input, possibly after the press handler has returned, and focusing would otherwise select all.
  // So the press records its intent here and the focus handler applies it. 'all' is a double press, a number is a
  // caret index, null is no pending pointer selection.
  private pendingPointerSelection: 'all' | number | null = null;

  // When the previous pointer press happened, from the DOM event, to detect a double press.
  private lastPressTime = Number.NEGATIVE_INFINITY;

  private readonly disposeNumberField: () => void;

  /**
   * @param numberProperty - the number synchronized with the field, updated on commit
   * @param rangeProperty - the allowed range, applied at commit and used to size the display
   * @param providedOptions
   */
  public constructor( numberProperty: TProperty<number>, rangeProperty: TReadOnlyProperty<Range>, providedOptions?: NumberFieldOptions ) {

    const options = optionize<NumberFieldOptions, StrictOmit<SelfOptions, 'keyboardStep'>, ParentOptions>()( {
      decimalPlaces: 0,
      outOfRangeBehavior: 'clamp',
      constrainValue: value => value,

      // A dark red for text keeps contrast high on the pale fill, and a medium red border reads as a warning
      // without competing with the magenta focus highlight the way an orange-red does.
      errorTextColor: 'rgb(161,28,22)',
      errorBackgroundColor: 'rgb(253,236,234)',
      errorBorderColor: 'rgb(206,55,47)',
      selectionFill: 'rgb(179,215,255)',
      onSubmit: null,
      selectOnFocus: true,
      focusOnTouch: false,
      keypadOverlay: null,
      keypadPlacement: {},
      positionKeypad: null,
      shiftKeyboardStep: null,
      pageKeyboardStep: null,
      createAccessibleObjectResponse: null,

      // Typing reads left to right, so the entry text anchors to the left edge unlike a readout.
      align: 'left',
      disabledOpacity: 0.5,

      // An interactive control, so PhET-iO clients can disable it, as they can a slider or a spinner.
      phetioEnabledPropertyInstrumented: true,

      // The hidden element is a real <input type="text"> - its native semantics are the accessible representation.
      // type="number" is avoided because it does not support the selection API that the caret mirror depends on,
      // reads back an empty value while the text is invalid, and filters keys differently across browsers.
      // inputmode is set below instead.
      tagName: 'input',
      inputType: 'text',
      focusable: true,
      cursor: 'text',

      // Spoken in place of the role name, so screen reader users learn the field steps with arrow keys as well as
      // taking typed input. Replaces the native "edit text" announcement entirely, so it must still convey that typing
      // works.
      accessibleRoleDescription: SceneryPhetFluent.a11y.numberField.accessibleRoleDescriptionStringProperty
    }, providedOptions );

    // The display sizes itself for the initial range. The entry rules follow the range as it changes.
    super( numberProperty, rangeProperty.value, options );

    this.decimalPlaces = options.decimalPlaces;

    // Entry may be as long as the longer end of the range written out in full, so a value can always be typed and a
    // default entry cannot outgrow the display. Follows the range. Programmatic values are not limited.
    const maxCharactersProperty = new DerivedProperty( [ rangeProperty ],
      range => Math.max( this.formatValue( range.min ).length, this.formatValue( range.max ).length ) );

    this.numberProperty = numberProperty;
    this.rangeProperty = rangeProperty;
    this.stepEmitter = new Emitter();
    this.selectOnFocus = options.selectOnFocus;

    // Focus arriving on this field folds the keypad edit into a focused edit instead, see the focus listener.
    this.keypadFocusListener = focus => {
      if ( focus && focus.trail.lastNode() !== this ) {
        this.dismissKeypadEdit();
      }
    };
    this.constraint = new NumberEntryConstraint( {
      rangeProperty: rangeProperty,
      decimalPlaces: options.decimalPlaces,
      maxCharactersProperty: maxCharactersProperty,
      outOfRangeBehavior: options.outOfRangeBehavior,
      constrainValue: options.constrainValue
    } );
    this.onSubmitCallback = options.onSubmit;
    this.createAccessibleObjectResponse = options.createAccessibleObjectResponse;
    this.keyboardStep = options.keyboardStep;
    this.shiftKeyboardStep = options.shiftKeyboardStep ?? options.keyboardStep;
    this.pageKeyboardStep = options.pageKeyboardStep ?? options.keyboardStep;

    // A step below the precision unit rounds back to the same value and looks like a broken key. The tolerance
    // absorbs the floating point representation of the unit.
    if ( assert ) {
      const precisionUnit = Math.pow( 10, -options.decimalPlaces ) - 1e-12;
      assert( this.keyboardStep >= precisionUnit, `keyboardStep is finer than decimalPlaces allows: ${this.keyboardStep}` );
      assert( this.shiftKeyboardStep >= precisionUnit, `shiftKeyboardStep is finer than decimalPlaces allows: ${this.shiftKeyboardStep}` );
      assert( this.pageKeyboardStep >= precisionUnit, `pageKeyboardStep is finer than decimalPlaces allows: ${this.pageKeyboardStep}` );
      assert( this.shiftKeyboardStep <= this.keyboardStep, 'shiftKeyboardStep is the finer step and may not exceed keyboardStep' );
      assert( this.pageKeyboardStep >= this.keyboardStep, 'pageKeyboardStep is the coarser step and may not be below keyboardStep' );
    }
    this.normalTextFill = this.valueText.fill;
    this.normalBackgroundFill = this.backgroundNode.fill;
    this.normalBackgroundStroke = this.backgroundNode.stroke;
    this.errorTextColor = options.errorTextColor;
    this.errorBackgroundColor = options.errorBackgroundColor;
    this.errorBorderColor = options.errorBorderColor;
    this.displayedText = this.formatValue( numberProperty.value );
    this.lastCommittedValue = this.displayedText;

    // Editing shows the units the display itself shows. Without a formatter the display always knows its pattern.
    assert && assert( this.visualValuePatternProperty, 'The display has no value pattern. Was a numberFormatter provided?' );
    this.entryPatternProperty = this.visualValuePatternProperty!;

    // The entry renders with the same kind of text as the display, so a pattern with markup (like a squared unit)
    // shows correctly during editing too.
    const EditTextConstructor = this.valueText instanceof RichText ? RichText : Text;
    this.editText = new EditTextConstructor( '', {
      font: this.valueText.font,
      fill: this.valueText.fill,
      maxWidth: this.getInnerWidth(),
      visible: false
    } );

    // Behind the text so glyphs stay readable.
    this.selectionNode = new Rectangle( 0, 0, 1, 1, {
      fill: options.selectionFill,
      visible: false
    } );

    this.caretNode = new Rectangle( 0, 0, 1.5, 1, {
      fill: this.valueText.fill,
      visible: false
    } );

    this.scratchText = new EditTextConstructor( '', { font: this.valueText.font } );
    this.emptyTextAnchor = new Rectangle( 0, 0, 0, 1, { visible: false } );

    this.addChild( this.emptyTextAnchor );
    this.addChild( this.selectionNode );
    this.addChild( this.editText );
    this.addChild( this.caretNode );

    // Split the pattern around the placeholder so the entry can be rendered inside it and the caret can be measured
    // from the end of the prefix.
    const entryPatternListener = ( pattern: string ) => {
      const parts = pattern.split( SunConstants.VALUE_NAMED_PLACEHOLDER );
      assert && assert( parts.length === 2, `The entry pattern must contain the value placeholder exactly once: ${pattern}` );

      this.entryPrefix = parts.length === 2 ? parts[ 0 ] : '';
      this.entrySuffix = parts.length === 2 ? parts[ 1 ] : '';
      this.renderEntry();
      this.isEditing && this.syncCaretFromElement();
    };
    this.entryPatternProperty.link( entryPatternListener );

    // The hidden element's persistent state. inputValue is always set imperatively with a primitive: a
    // Property-valued inputValue routes through a full PDOM content rebuild on every change, while the imperative
    // path is a granular element.value write (guarded against caret-collapsing rewrites in PDOMPeer).
    this.inputValue = this.displayedText;

    // Text entry is sim data, not web-form data, so suppress browser assistance that would obscure or alter it.
    // autocomplete also opts out of browser session restore, which would repopulate the field across page reloads.
    this.setPDOMAttribute( 'autocomplete', 'off' );
    this.setPDOMAttribute( 'spellcheck', false );
    this.setPDOMAttribute( 'autocapitalize', 'off' );

    // Keep the mobile soft keyboard closed when the element is focused by touch. The sim has no way to make room for
    // it, it covers the interface, and iOS dismisses it when it cannot scroll the hidden element into view. Touch
    // entry will come from an on-screen keypad instead.
    this.setPDOMAttribute( 'inputmode', 'none' );

    // Marks the element for EventContext.isDOMInputActive, which suppresses global hotkeys while typing here.
    this.setPDOMAttribute( 'data-scenery-allow-input', 'true' );

    // The browser enforces the entry limit natively for typing, paste, and drag-drop.
    const maxCharactersListener = ( maxCharacters: number ) => {
      this.setPDOMAttribute( 'maxlength', maxCharacters );
    };
    maxCharactersProperty.link( maxCharactersListener );

    const keypadPlacement = combineOptions<Required<KeypadPlacement>>( {
      side: 'above',
      align: 'center',
      spacing: 10,
      offset: Vector2.ZERO
    }, options.keypadPlacement );

    // A pointer press focuses the element and places the caret at the pressed character. Dragging extends a selection
    // from the pressed character, and a second press in quick succession selects everything. The hidden element
    // never sees the pointer, so its selection is set here from the Scenery-side text measurements.
    const pressListener = new DragListener( {
      pressCursor: 'text',

      // Not instrumented: the press only places the caret or selects text, and the committed value is the record.
      tandem: Tandem.OPT_OUT,
      press: event => {
        if ( !this.focusable ) {
          return;
        }

        const index = this.getCharacterIndexForX( this.globalToLocalPoint( event.pointer.point ).x );
        const pressTime = event.domEvent ? event.domEvent.timeStamp : Number.NEGATIVE_INFINITY;
        const isDoublePress = pressTime - this.lastPressTime < DOUBLE_PRESS_INTERVAL;
        this.lastPressTime = pressTime;
        this.pressIndex = index;
        const selection = isDoublePress ? 'all' : index;

        if ( event.pointer.isTouchLike() ) {
          const wasKeypadEditing = this.keypadEditActive;

          // With an overlay, the tap that begins a keypad edit shows the keypad and leaves the whole entry selected so
          // the first key replaces it. A tap on an already focused field keeps the focused edit. Never focus on touch
          // here, see the header.
          if ( options.keypadOverlay && !wasKeypadEditing && !this.elementFocused ) {
            this.beginKeypadEdit();
            options.keypadOverlay.showForField( this, keypadPlacement, options.positionKeypad );
            return;
          }

          // Without focus on touch, later taps during a keypad edit place the caret, and a touch has nothing to type
          // with otherwise, so by default it neither focuses nor places a caret.
          if ( options.keypadOverlay || !options.focusOnTouch ) {
            wasKeypadEditing && this.applySelection( selection );
            return;
          }
        }

        // A focused field applies the selection now. Otherwise the focus handler applies it when focus lands, and a
        // keypad edit in progress continues as a focused edit, since the mouse user now means to type.
        if ( this.elementFocused ) {
          this.applySelection( selection );
        }
        else {
          this.pendingPointerSelection = selection;
          this.focus();
        }
      },
      drag: event => {
        const element = this.inputElement;
        if ( element && this.elementFocused ) {
          const index = this.getCharacterIndexForX( this.globalToLocalPoint( event.pointer.point ).x );

          // The direction records which end is the active one, so keyboard extension continues from where the
          // pointer left off, as in a native input.
          element.setSelectionRange( Math.min( this.pressIndex, index ), Math.max( this.pressIndex, index ),
            index < this.pressIndex ? 'backward' : 'forward' );
          this.syncCaretFromElement();
        }
      }
    } );
    this.addInputListener( pressListener );

    this.addInputListener( {

      focus: () => {
        const element = this.inputElement;

        // A keypad edit already in progress continues as a focused edit, keeping its Escape baseline and carrying its
        // selection into the element now that focusing is no longer a concern.
        const continuingKeypadEdit = this.keypadEditActive;
        if ( continuingKeypadEdit ) {
          if ( element && this.keypadSelection ) {
            element.setSelectionRange( this.keypadSelection.start, this.keypadSelection.end );
          }
          this._keypadEditActiveProperty.value = false;
          pdomFocusProperty.unlink( this.keypadFocusListener );
        }
        else {
          this.lastCommittedValue = this.displayedText;
        }
        this.elementFocused = true;
        this.keypadSelection = null;
        this.setEditing( true );

        // A pointer press decides the selection when it caused the focus. Keyboard focus selects all when asked.
        if ( this.pendingPointerSelection !== null ) {
          this.applySelection( this.pendingPointerSelection );
          this.pendingPointerSelection = null;
        }
        else if ( element && options.selectOnFocus && !continuingKeypadEdit ) {
          element.select();
        }

        this.startCaretBlink();
        this.syncFromElement();
      },

      blur: () => {
        this.elementFocused = false;
        this.pendingPointerSelection = null;
        this.stopCaretBlink();
        this.commitText( this.displayedText, true );
        this.setEditing( false );

        this.caretNode.visible = false;
        this.selectionNode.visible = false;
      },

      // The element accumulated a user edit (typing, paste, cut, undo) - mirror it. Any edit is a step toward
      // correcting a flagged entry, so the error colors clear.
      input: () => {
        this.setErrorShown( false );
        this.syncFromElement();
      },

      keydown: event => {
        const domEvent = event.domEvent!;
        const key = domEvent.key;

        if ( key === 'Enter' ) {
          this.commitText( this.displayedText, false );
        }
        else if ( key === 'Escape' ) {

          // Revert to the value from when editing began. The browser only restores the previous value for Escape
          // in some contexts (e.g. inside a <form>), so handle it explicitly.
          this.setErrorShown( false );
          this.setElementText( this.lastCommittedValue );
          this.syncCaretFromElement();
        }
        else if ( key === 'ArrowUp' || key === 'ArrowDown' || key === 'PageUp' || key === 'PageDown' ) {

          // Stepping replaces the browser's default for these keys (moving the caret to the ends of the text, or
          // scrolling the page), and must not pan the zoomed-in sim.
          domEvent.preventDefault();
          event.pointer.reserveForKeyboardDrag();

          const step = ( key === 'PageUp' || key === 'PageDown' ) ? this.pageKeyboardStep :
                       domEvent.shiftKey ? this.shiftKeyboardStep :
                       this.keyboardStep;
          const direction = ( key === 'ArrowUp' || key === 'PageUp' ) ? 1 : -1;
          this.stepValue( direction * step );
        }
        else if ( KeyboardUtils.isArrowKey( domEvent ) ) {

          // Left/Right move the caret and must not pan the zoomed-in sim - the same intent mechanism
          // KeyboardListener uses to reserve keys for keyboard dragging.
          event.pointer.reserveForKeyboardDrag();
        }

        // The caret moves as the default action AFTER keydown dispatch, and key-repeat streams keydowns without
        // keyups - so sync a frame later to track held arrow keys.
        window.requestAnimationFrame( () => {
          !this.isDisposed && this.syncCaretFromElement();
        } );
      },

      keyup: () => this.syncCaretFromElement()
    } );

    // Refuse edits that would make the text structurally invalid (a second decimal point, a misplaced sign, too many
    // decimal digits), so such text never appears in the field. The whole proposed text is classified, not just the
    // inserted characters, which is what catches "1.1.1". beforeinput (rather than keydown) also covers paste and
    // drag-drop, and fires before the element changes so its selection still describes where the insertion lands.
    // Scenery does not dispatch beforeinput, so listen at the document level (which survives element recreation)
    // and match against the current element.
    const documentBeforeinputListener = ( event: InputEvent ) => {
      const element = this.inputElement;
      if ( event.target !== element || !element ) {
        return;
      }

      // Pasted text arrives through dataTransfer in some browsers. Deletions, undo, and redo carry no text and are
      // always allowed, since removing characters cannot make the grammar fail.
      const insertedText = event.data ?? event.dataTransfer?.getData( 'text/plain' ) ?? null;
      if ( insertedText === null ) {
        return;
      }

      const selectionStart = element.selectionStart ?? element.value.length;
      const selectionEnd = element.selectionEnd ?? selectionStart;
      const proposedText = element.value.slice( 0, selectionStart ) + insertedText + element.value.slice( selectionEnd );

      if ( this.constraint.classify( proposedText ) === 'invalid' ) {
        event.preventDefault();
      }
    };
    document.addEventListener( 'beforeinput', documentBeforeinputListener, true );

    // External changes to the number Property update the entry text, unless the user is mid-edit - their in-progress
    // text would be destroyed, and their own commit will resynchronize when editing ends.
    const numberPropertyListener = ( value: number ) => {
      if ( !this.isEditing ) {
        this.setElementText( this.formatValue( value ) );
        this.lastCommittedValue = this.displayedText;
      }
    };
    numberProperty.link( numberPropertyListener );

    // Block text entry while disabled with readOnly rather than the native disabled property - disabled would
    // remove the element from the browser's tab order, and PhET's convention keeps disabled components in traversal
    // order (Scenery already conveys the disabled state with aria-disabled, see ParallelDOM.pdomInputEnabledListener
    // and https://github.com/phetsims/sun/issues/519). A keypad edit in progress ends, as a press elsewhere would end
    // it, since its keys would no longer do anything.
    const enabledListener = ( enabled: boolean ) => {
      this.setPDOMAttribute( 'readOnly', !enabled, { type: 'property' } );
      !enabled && this.dismissKeypadEdit();
    };
    this.enabledProperty.link( enabledListener );

    this.disposeNumberField = () => {
      pressListener.dispose();
      document.removeEventListener( 'beforeinput', documentBeforeinputListener, true );
      this.entryPatternProperty.unlink( entryPatternListener );
      numberProperty.unlink( numberPropertyListener );
      this.enabledProperty.unlink( enabledListener );
      maxCharactersProperty.dispose();
      this.stopCaretBlink();
    };
  }

  /**
   * Changes the value by a step and commits immediately, like a native number input. Used by keyboard stepping, and
   * available to hosts such as a spinner so that arrow buttons and arrow keys share one path. The step starts from
   * the number currently in the field, or from the committed value when the field's text is not a number (empty,
   * or a lone sign). The result is rounded and clamped, so stepping never produces an out-of-range error, even under
   * the 'flag' behavior. The Escape baseline moves with each step, matching native behavior where arrow key changes
   * are not undone by Escape. Stepping does not count as a submit, and does nothing while the field is disabled.
   *
   * @param delta - the signed amount to add to the current value
   */
  public stepValue( delta: number ): void {
    if ( !this.enabledProperty.value ) {
      return;
    }

    const parsed = Number( this.displayedText.trim() );
    const base = this.displayedText.trim().length > 0 && !isNaN( parsed ) ? parsed : this.numberProperty.value;
    const previousValue = this.numberProperty.value;

    this.numberProperty.value = this.constraint.constrainSteppedValue( base + delta );

    this.setErrorShown( false );
    const formatted = this.formatValue( this.numberProperty.value );

    this.setElementText( formatted );
    this.lastCommittedValue = formatted;

    // Writing the element's value leaves the browser's caret at the end of the new text, which is also where a
    // native number input places it after a step.
    this.syncCaretFromElement();

    if ( this.numberProperty.value !== previousValue ) {
      this.stepEmitter.emit();
    }
  }

  /**
   * Releases references, timers, and DOM listeners.
   */
  public override dispose(): void {
    this.disposeNumberField();
    this.keypadEditActive && pdomFocusProperty.unlink( this.keypadFocusListener );
    this.rangeTexts.forEach( rangeText => !rangeText.isDisposed && rangeText.dispose() );
    this.stepEmitter.dispose();
    this._keypadEditActiveProperty.dispose();
    super.dispose();
  }

  /**
   * Begins a keypad edit: the field shows its entry text and caret and accepts keypad input, without focusing the
   * element (see the header for why). Selects the whole entry when selectOnFocus is set, so the first key replaces the
   * value, as a Tab focus would. Does nothing while the field is already being edited or is disabled. A host showing
   * a keypad for more than one field dismisses the previous field's edit first, see KeypadOverlay.
   */
  public beginKeypadEdit(): void {
    if ( this.isEditing || !this.enabledProperty.value ) {
      return;
    }

    this._keypadEditActiveProperty.value = true;
    this.lastCommittedValue = this.displayedText;
    this.setEditing( true );
    pdomFocusProperty.lazyLink( this.keypadFocusListener );

    const length = this.displayedText.length;
    this.keypadSelection = this.selectOnFocus ? { start: 0, end: length } : { start: length, end: length };

    this.startCaretBlink();
    this.syncCaretFromElement();
  }

  /**
   * Commits the entry and, when it commits, ends the keypad edit so the field returns to its formatted display. An
   * out-of-range entry under the 'flag' behavior does not commit, so the edit stays open with the error shown, exactly
   * as pressing Enter on the keyboard would. Does nothing unless a keypad edit is in progress.
   */
  public endKeypadEdit(): void {
    if ( this.keypadEditActive && this.commitText( this.displayedText, false ) ) {
      this.closeKeypadEdit();
    }
  }

  /**
   * Ends the keypad edit the way leaving a focused field does: the entry is committed as a final commit, so an
   * out-of-range value under the 'flag' behavior reverts rather than staying for correction, and the field returns to
   * its formatted display. For a press elsewhere, focus moving on, or a host closing its keypad. Does nothing unless a
   * keypad edit is in progress.
   */
  public dismissKeypadEdit(): void {
    if ( this.keypadEditActive ) {
      this.commitText( this.displayedText, true );
      this.closeKeypadEdit();
    }
  }

  /**
   * Returns the field from a keypad edit to its formatted display.
   */
  private closeKeypadEdit(): void {
    this._keypadEditActiveProperty.value = false;
    this.keypadSelection = null;
    pdomFocusProperty.unlink( this.keypadFocusListener );
    this.stopCaretBlink();
    this.setEditing( false );
    this.caretNode.visible = false;
    this.selectionNode.visible = false;
  }

  /**
   * Whether a keypad edit is in progress, see beginKeypadEdit. A host shows its keypad while this is true.
   */
  public get keypadEditActiveProperty(): TReadOnlyProperty<boolean> {
    return this._keypadEditActiveProperty;
  }

  /**
   * Inserts text at the caret, replacing any selection, the way a keystroke would: the result must be structurally
   * valid entry text or the insertion is refused. For an on-screen keypad. Begins a keypad edit if the field is not
   * already being edited.
   *
   * @param text - the characters to insert
   * @returns whether the insertion was accepted
   */
  public insertText( text: string ): boolean {
    this.beginKeypadEdit();
    const { start, end } = this.getEntrySelection();
    return this.replaceEntryRange( start, end, text, start + text.length );
  }

  /**
   * Deletes the selection, or the character before the caret when nothing is selected, the way Backspace would. For
   * an on-screen keypad. Begins a keypad edit if the field is not already being edited.
   */
  public deleteBackward(): void {
    this.beginKeypadEdit();
    const { start, end } = this.getEntrySelection();

    if ( start !== end ) {
      this.replaceEntryRange( start, end, '', start );
    }
    else if ( start > 0 ) {
      this.replaceEntryRange( start - 1, start, '', start - 1 );
    }
  }

  /**
   * Adds or removes the leading minus sign, keeping the caret on the same character. Refused when the entry rules do
   * not allow a negative value. For an on-screen keypad. Begins a keypad edit if the field is not already being edited.
   */
  public toggleSign(): void {
    this.beginKeypadEdit();
    const { start } = this.getEntrySelection();

    // The caret shifts with the characters before it, so it stays on the same digit.
    if ( this.displayedText.startsWith( '-' ) ) {
      this.replaceEntryRange( 0, 1, '', Math.max( 0, start - 1 ) );
    }
    else {
      this.replaceEntryRange( 0, 0, '-', start + 1 );
    }
  }

  /**
   * Commits the current entry as pressing Enter would: the field stays in its edit, and an out-of-range entry under
   * the 'flag' behavior shows its error instead of committing. For a host's own Enter button. A keypad edit that
   * should end on commit uses endKeypadEdit instead. Does nothing while the field is disabled.
   *
   * @returns whether the entry committed
   */
  public commit(): boolean {
    return this.enabledProperty.value && this.commitText( this.displayedText, false );
  }

  /**
   * Returns the keypad layout that offers exactly the keys this field's entry rules allow, for an on-screen keypad.
   */
  public getKeypadLayout(): ( Key | null )[][] {
    return this.constraint.getKeypadLayout();
  }

  /**
   * Creates a label showing the field's range, e.g. "0 – 100", for a design that displays the allowed range near the
   * field. The caller places it, typically below the box, so that the field's own bounds, focus highlight, and any
   * arrow buttons are unaffected. The label takes care of:
   *  - staying in sync with the range Property, updating whenever the range changes;
   *  - matching the field's number formatting by default, with formatMin and formatMax to adjust either end;
   *  - reading correctly in right-to-left locales, since the numeric label is wrapped as left-to-right text;
   *  - inheriting the field's font, with any Text options layered on top;
   *  - sharing the field's visibility, so a hidden field never leaves its range label behind, and the label cannot be
   *    hidden on its own, see the options type;
   *  - PhET-iO, in that a tandem passed in the options instruments the label like any Text, with its visibility a
   *    link to the field's;
   *  - disposal, since the label and its string Property are disposed with the field unless the caller disposes the
   *    label first.
   * The label shows bare numbers, no units. Units belong in the field's value pattern.
   *
   * @param providedOptions
   */
  public createRangeText( providedOptions?: NumberFieldRangeTextOptions ): Text {

    const options = optionize<NumberFieldRangeTextOptions, RangeTextSelfOptions, TextOptions>()( {
      formatMin: min => this.formatValue( min ),
      formatMax: max => this.formatValue( max ),
      font: this.valueText.font,

      // The label is part of the control, so it shows exactly when the field does.
      visibleProperty: this.visibleProperty
    }, providedOptions );

    // The label pattern, e.g. "0 – 100", follows the locale along with the range.
    const stringProperty = new DerivedProperty( [ this.rangeProperty, SceneryPhetFluent.numberField.rangePatternStringProperty ],
      ( range, pattern ) => StringUtils.wrapLTR( StringUtils.fillIn( pattern, {
        min: options.formatMin( range.min ),
        max: options.formatMax( range.max )
      } ) ) );

    const rangeText = new Text( stringProperty, options );
    rangeText.disposeEmitter.addListener( () => stringProperty.dispose() );
    this.rangeTexts.push( rangeText );
    return rangeText;
  }

  /**
   * Whether the field is showing its editing visuals, either because the element is focused or a keypad edit is in
   * progress.
   */
  private get isEditing(): boolean {
    return this.elementFocused || this.keypadEditActive;
  }

  /**
   * Whether a keypad edit is in progress, see beginKeypadEdit.
   */
  private get keypadEditActive(): boolean {
    return this._keypadEditActiveProperty.value;
  }

  /**
   * Returns the current selection of the entry text: the element's selection while it is focused, otherwise the
   * selection kept for the keypad edit, otherwise a caret at the end.
   */
  private getEntrySelection(): { start: number; end: number } {
    const element = this.inputElement;

    if ( this.elementFocused && element && element.selectionStart !== null ) {
      return { start: element.selectionStart, end: element.selectionEnd ?? element.selectionStart };
    }
    if ( this.keypadSelection ) {
      return this.keypadSelection;
    }
    return { start: this.displayedText.length, end: this.displayedText.length };
  }

  /**
   * Replaces a range of the entry text the way an edit would, refusing structurally invalid results, then places the
   * caret. A focused element is edited through its own selection API so the browser's undo history stays intact. An
   * unfocused element has its value written directly, since changing its selection would focus it. Refused while the
   * field is disabled, as typing is.
   *
   * @param start - first character index to replace
   * @param end - index after the last character to replace
   * @param text - the replacement, possibly empty
   * @param caretIndex - where the caret lands afterwards
   * @returns whether the edit was accepted
   */
  private replaceEntryRange( start: number, end: number, text: string, caretIndex: number ): boolean {
    const element = this.inputElement;
    if ( !element || !this.enabledProperty.value ) {
      return false;
    }

    const proposedText = this.displayedText.slice( 0, start ) + text + this.displayedText.slice( end );
    if ( this.constraint.classify( proposedText ) === 'invalid' ) {
      return false;
    }

    if ( this.elementFocused ) {
      element.setRangeText( text, start, end, 'end' );
      element.setSelectionRange( caretIndex, caretIndex );
    }
    else {
      this.setElementText( proposedText );
      this.keypadSelection = { start: caretIndex, end: caretIndex };
    }

    this.setErrorShown( false );
    this.syncFromElement();
    return true;
  }

  /**
   * Returns the hidden native input element (the PDOM primary sibling), or null when this Node is not displayed.
   * Must not be cached - Scenery recreates PDOM elements when accessible content changes, so look it up at each
   * point of use.
   */
  private get inputElement(): HTMLInputElement | null {
    return ( this.pdomInstances[ 0 ]?.peer?.primarySibling as HTMLInputElement | undefined ) || null;
  }

  /**
   * Swaps between the display's formatted value and the raw entry text. The formatted value stays in the scene graph
   * while hidden so the display's own layout is undisturbed. The entry text picks up the background's current inner
   * width on each swap, since the background resizes with the formatted strings.
   *
   * @param editing - whether the raw entry text is shown
   */
  private setEditing( editing: boolean ): void {
    this.valueText.visible = !editing;
    this.editText.visible = editing;

    if ( editing ) {
      this.editText.maxWidth = this.getInnerWidth();
      this.renderEntry();
    }
  }

  /**
   * Sets the field's text in all mirrored places: the entry text, the persistent inputValue (so Scenery restores
   * the text if the element is recreated), and the live element. The direct element write covers the case where the
   * inputValue setter short-circuits because the stored value is unchanged (e.g. reverting an uncommitted entry
   * back to the already-stored value).
   *
   * @param text - the text to show in the field
   */
  private setElementText( text: string ): void {
    this.displayedText = text;
    this.renderEntry();

    this.inputValue = text;

    const element = this.inputElement;
    if ( element && element.value !== text ) {
      element.value = text;
    }
  }

  /**
   * Shows the current entry inside the units pattern, positioned where the display places its formatted value.
   * Re-run after every entry or pattern change because maxWidth rescaling moves the text's bounds. Text that is
   * entirely empty (a bare placeholder pattern with no entry) has no bounds to position, and its caret position
   * comes from the empty-text anchor instead.
   */
  private renderEntry(): void {
    this.editText.string = this.entryPrefix + this.displayedText + this.entrySuffix;
    this.alignInBackground( this.editText );
  }

  /**
   * Mirrors the element's current value into the entry text and the persistent inputValue, then syncs the caret.
   * Called for Scenery-dispatched 'input' events and on focus.
   */
  private syncFromElement(): void {
    const element = this.inputElement;

    if ( element ) {
      if ( element.value !== this.displayedText ) {
        this.displayedText = element.value;
        this.renderEntry();

        // Persist for element recreation. The PDOMPeer equality guard makes this a no-op write to the element
        // itself, protecting the caret.
        this.inputValue = element.value;
      }

      this.syncCaretFromElement();
    }
  }

  /**
   * Mirrors the element's caret/selection into the Scenery rendering: a selection highlight while the selection is
   * non-empty, a (blink-reset) caret while it is empty and the element is focused. Called at every point the caret
   * can have moved: input, keyup, focus, and a frame after keydown.
   */
  private syncCaretFromElement(): void {
    const element = this.inputElement;

    if ( !element || !this.isEditing ) {
      return;
    }

    assert && assert( element.value === this.displayedText, 'Scenery mirror out of sync with the hidden element' );

    const { start: selectionStart, end: selectionEnd } = this.getEntrySelection();

    // The caret and highlight are as tall as a line of the entry text, centered on the background like the text.
    const textHeight = this.getTextHeight();
    const centerY = this.backgroundNode.centerY;

    if ( selectionStart !== selectionEnd ) {
      const startX = this.getXForCharacterIndex( selectionStart );
      const endX = this.getXForCharacterIndex( selectionEnd );

      this.selectionNode.setRect( startX, 0, endX - startX, textHeight );
      this.selectionNode.centerY = centerY;
      this.selectionNode.visible = true;
      this.caretNode.visible = false;
    }
    else {
      this.selectionNode.visible = false;
      this.caretNode.setRect( this.getXForCharacterIndex( selectionStart ), 0, 1.5, textHeight );
      this.caretNode.centerY = centerY;

      // A moving caret is always shown immediately, restarting the blink phase - matching native caret behavior.
      this.caretNode.visible = true;
      this.startCaretBlink();
    }
  }

  /**
   * Returns the height of a line of entry text in local coordinates, measured from a digit so that empty text still
   * has a height. Accounts for the scale that maxWidth may have applied to the entry text.
   */
  private getTextHeight(): number {
    this.scratchText.string = '0';
    return this.scratchText.height * this.editText.getScaleVector().y;
  }

  /**
   * Returns the x-position (in local coordinates) of the caret when placed before the entry character at the given
   * index, by measuring the width of the pattern prefix plus the preceding entry characters from the left edge of the
   * entry text. The caret therefore always lands within the entry, never in the units. Accounts for the scale that
   * maxWidth may have applied to the entry text.
   *
   * @param index - character index into the entry text, 0 through length
   */
  private getXForCharacterIndex( index: number ): number {
    this.scratchText.string = this.entryPrefix + this.displayedText.substring( 0, index );
    return this.getEditTextLeft() + this.scratchText.width * this.editText.getScaleVector().x;
  }

  /**
   * Applies a pointer's selection: the caret at a character index, or everything for 'all'. Goes to the element while
   * it is focused, and to the keypad edit's own selection otherwise, since selecting in an unfocused element would
   * focus it.
   *
   * @param selection - a caret index, or 'all'
   */
  private applySelection( selection: 'all' | number ): void {
    const element = this.inputElement;
    const length = this.displayedText.length;

    if ( this.elementFocused && element ) {
      selection === 'all' ? element.select() : element.setSelectionRange( selection, selection );
    }
    else {
      this.keypadSelection = selection === 'all' ? { start: 0, end: length } : { start: selection, end: selection };
    }
    this.syncCaretFromElement();
  }

  /**
   * Returns the entry character index whose boundary is nearest to an x-position, for placing the caret from a
   * pointer. The inverse of getXForCharacterIndex, by measuring each boundary in turn - entries are short, so the
   * linear scan is cheap. Positions before the entry map to 0 and positions past it (including over the units) map
   * to the end.
   *
   * @param x - an x-position in local coordinates
   */
  private getCharacterIndexForX( x: number ): number {
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for ( let index = 0; index <= this.displayedText.length; index++ ) {
      const distance = Math.abs( this.getXForCharacterIndex( index ) - x );
      if ( distance < nearestDistance ) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    }

    return nearestIndex;
  }

  /**
   * Returns the left edge of the entry text in local coordinates. Entirely empty text has no bounds, so a zero-width
   * anchor is aligned in its place to find where the first character would begin.
   */
  private getEditTextLeft(): number {
    if ( this.editText.bounds.isFinite() ) {
      return this.editText.left;
    }

    this.alignInBackground( this.emptyTextAnchor );
    return this.emptyTextAnchor.left;
  }

  /**
   * Starts (or restarts) the caret blink cycle, with the caret's current visibility as the starting phase.
   */
  private startCaretBlink(): void {
    this.stopCaretBlink();
    this.blinkListener = stepTimer.setInterval( () => {
      this.caretNode.visible = !this.caretNode.visible && !this.selectionNode.visible;
    }, CARET_BLINK_INTERVAL * 1000 );
  }

  /**
   * Stops the caret blink cycle. Safe to call while not blinking.
   */
  private stopCaretBlink(): void {
    if ( this.blinkListener !== null ) {
      stepTimer.clearInterval( this.blinkListener );
      this.blinkListener = null;
    }
  }

  /**
   * Applies a committed entry: resolves the text through the entry rules, updates the number Property when a value
   * results, and resets the entry text to the plain form of what was committed. Text that is not a number reverts
   * the field to the Property's current value. The client's onSubmit receives the plain text. Called on Enter and
   * blur.
   *
   * An out-of-range value (only reported under the 'flag' behavior) is not committed. While the edit continues,
   * the entry is left in place with the error colors and a spoken explanation so the user can correct it. When the
   * edit is ending there is no opportunity to correct it, so the field reverts instead.
   *
   * @param text - the raw entry at the time of the commit
   * @param editEnding - whether the edit session is ending with this commit (blur), as opposed to Enter pressed with
   *                     the field still in its edit
   * @returns whether the field settled on a committed value, false when an out-of-range entry was left for correction
   */
  private commitText( text: string, editEnding: boolean ): boolean {
    const resolution = this.constraint.resolveCommit( text );

    if ( resolution.type === 'outOfRange' && !editEnding ) {
      this.setErrorShown( true );
      const response = SceneryPhetFluent.a11y.numberField.outOfRangeContextResponse.format( {
        min: this.formatValue( this.constraint.range!.min ),
        max: this.formatValue( this.constraint.range!.max )
      } );
      this.addAccessibleContextResponse( response );
      this.voicingSpeakContextResponse( { contextResponse: response } );
      return false;
    }

    if ( resolution.type === 'value' ) {
      this.numberProperty.value = resolution.value;
    }

    this.setErrorShown( false );
    const formatted = this.formatValue( this.numberProperty.value );

    this.setElementText( formatted );
    this.lastCommittedValue = formatted;
    this.isEditing && this.syncCaretFromElement();

    // Confirm what was committed while the user is still in the field, since rounding or clamping may have changed
    // what they typed. A commit that ends the edit (blur) stays quiet, as focus has moved elsewhere.
    !editEnding && this.speakValue();

    this.onSubmitCallback && this.onSubmitCallback( formatted );
    return true;
  }

  /**
   * Speaks the committed value with its units as an object response, for description and for Voicing. Successive
   * description responses share a group, so repeated commits replace each other rather than queueing up.
   */
  private speakValue(): void {
    const response = this.getValueResponse();
    this.addAccessibleObjectResponse( response, { responseGroup: 'NumberField-value' } );
    this.voicingSpeakObjectResponse( { objectResponse: response } );
  }

  /**
   * Returns the spoken form of the committed value: the client's text when provided, otherwise the display's
   * accessible value string, which includes units when the display has them.
   */
  private getValueResponse(): string {
    return this.createAccessibleObjectResponse ?
           this.createAccessibleObjectResponse( this.numberProperty.value ) :
           this.accessibleValueStringProperty.value;
  }

  /**
   * Switches the field between its normal and out-of-range error colors.
   *
   * @param shown - whether the error colors are shown
   */
  private setErrorShown( shown: boolean ): void {
    this.editText.fill = shown ? this.errorTextColor : this.normalTextFill;
    this.setBackgroundFill( shown ? this.errorBackgroundColor : this.normalBackgroundFill );
    this.setBackgroundStroke( shown ? this.errorBorderColor : this.normalBackgroundStroke );
  }

  /**
   * Returns the plain entry text for a numeric value: digits, sign, and decimal point only, with the entry decimal
   * places applied. This is what the hidden element holds and what the user sees while editing. The display's own
   * formatting, with units and patterns, takes over when editing ends.
   *
   * @param value - the numeric value to format
   */
  private formatValue( value: number ): string {
    return toFixed( value, this.decimalPlaces );
  }
}

sceneryPhet.register( 'NumberField', NumberField );
