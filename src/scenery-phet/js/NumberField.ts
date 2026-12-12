// Copyright 2026, University of Colorado Boulder

/**
 * A NumberDisplay whose value can be edited by typing. Outside an edit the field is exactly a NumberDisplay, with all
 * of its formatting and styling. During an edit the formatted value is replaced by the raw entry text, shown inside
 * the display's units pattern with a caret and selection, so "12.5 cm" becomes "12.|5 cm". The caret never enters the
 * units, and the formatting returns when the edit ends.
 *
 * These terms are used throughout:
 * - An "edit" begins when the field gains focus or a keypad edit starts, and ends when focus leaves or the keypad edit
 *   ends.
 * - A "commit" resolves the entry text to a number and writes it to the number Property. Enter commits and keeps
 *   editing, leaving the field commits and ends the edit. A value outside the range is clamped, refused, or flagged as
 *   an error according to outOfRangeBehavior. Text that is not a number reverts to the current value. An empty entry
 *   commits null when the field allows empty, and otherwise reverts.
 * - A "flag" is the error state for an out-of-range entry under the 'flag' behavior. The entry stays in the field in
 *   the error colors until the user edits it or presses Escape. Leaving the field reverts a flagged entry, unless
 *   keepFlagOnBlur keeps it, in which case the number Property holds null for as long as the flag stands.
 * - A "submit" is the submitEmitter firing with the committed value when a typed entry commits.
 * - A "step" changes the value by a keyboard step and commits at once, from the arrow keys or from a host calling
 *   stepValue. Steps are rounded and clamped, never flagged. A step commits but does not submit, so submitEmitter
 *   only fires for typed entries.
 *
 * What may be typed, and the number a finished entry commits to, is decided by a NumberEntryConstraint built from
 * the range and the decimal places. The same constraint chooses which keys an on-screen keypad offers, so typing and
 * the keypad behave the same.
 *
 * Keyboard users Tab to the field, type, and press Enter. Up and Down step, with Shift for the finer step and Page Up
 * and Page Down for the coarser one. A mouse press places the caret, a drag selects, and a quick second press selects
 * all. Escape reverts the entry to the value from when the edit began. A touch press does nothing on its own, since
 * the mobile soft keyboard is suppressed, so touch needs one of two things. With a keypadOverlay, a touch press
 * begins a keypad edit, in which an on-screen keypad edits the field through NumberField methods like insertText.
 * Or a host such as NumberSpinner adds arrow buttons that step through stepValue, and passes a null keypadOverlay.
 *
 * A client can take part in editing through interceptEdit, for entry the field does not understand on its own, such as
 * a variable after a number. The client sees each typed character, Backspace, and keypad key before the field does, and
 * may consume it. What the client does with it, such as changing the value pattern, is up to the client.
 *
 * A client can also let the user type text after the number through entrySuffix, such as the "x²" of "3x²". The suffix
 * is part of the entry but not the value. The client decides what may be typed there and what it means, and the field
 * keeps the committed suffix in a Property the client provides. The display shows the committed suffix after the
 * number.
 *
 * Typing goes into a hidden native text input, and the field draws a mirror of its text, caret, and selection. With
 * a PDOM, that input is the field's primary sibling. Without one, as in a sim that does not support interactive
 * description, the field creates a hidden input of its own the first time it is used, see StandaloneTextInputElement.
 * Mouse, keyboard, and keypad entry behave the same either way, but Tab only reaches the field with a PDOM.
 *
 * For a screen reader, focus, typing echo, and caret movement are read by the screen reader natively and do not show
 * in the A11y View. The field speaks through the UtteranceQueue only for what the screen reader does not read on its
 * own. The committed value with units is an object response on Enter and after a step while the field is not
 * focused, followed by an optional context response. Leaving the field with a changed value speaks only the context
 * response. Refused typing, a value clamped on Enter, and an out-of-range entry under 'flag' are context responses.
 * Keyboard steps do not trigger a response, since NVDA reads the changed text natively and a custom response doubled
 * it. A spinbutton role was tried and
 * dropped, since Safari re-reads aria-valuetext on every keystroke and NVDA ignores it on a text input.
 *
 * PhET-iO sees a NumberDisplay whose value can also be typed. The committed value is the record, typed text is not
 * included in state, and nothing about the entry is instrumented.
 *
 * Entry is ASCII digits, a period, and a minus sign in every locale, followed by any suffix the client allows. A
 * decimal comma, native digits, or other grouping separators are not accepted. With the groupDigits number format
 * option, the entry is drawn with its digits grouped as the user types, while the hidden input keeps plain digits. In a
 * right-to-left locale the unit sits to the left of the digits, as it does in the formatted display.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import BooleanProperty from '../../axon/js/BooleanProperty.js';
import DerivedProperty from '../../axon/js/DerivedProperty.js';
import Emitter from '../../axon/js/Emitter.js';
import ReadOnlyProperty from '../../axon/js/ReadOnlyProperty.js';
import stepTimer from '../../axon/js/stepTimer.js';
import type TEmitter from '../../axon/js/TEmitter.js';
import type { TimerListener } from '../../axon/js/Timer.js';
import type TProperty from '../../axon/js/TProperty.js';
import Property from '../../axon/js/Property.js';
import { isTReadOnlyProperty, type TReadOnlyProperty } from '../../axon/js/TReadOnlyProperty.js';
import type Range from '../../dot/js/Range.js';
import { toFixed } from '../../dot/js/util/toFixed.js';
import Vector2 from '../../dot/js/Vector2.js';
import affirm from '../../perennial-alias/js/browser-and-node/affirm.js';
import optionize, { combineOptions } from '../../phet-core/js/optionize.js';
import type StrictOmit from '../../phet-core/js/types/StrictOmit.js';
import StringUtils from '../../phetcommon/js/util/StringUtils.js';
import type Focus from '../../scenery/js/accessibility/Focus.js';
import KeyboardUtils from '../../scenery/js/accessibility/KeyboardUtils.js';
import type { PDOMValueType } from '../../scenery/js/accessibility/pdom/ParallelDOM.js';
import PDOMPeer from '../../scenery/js/accessibility/pdom/PDOMPeer.js';
import { pdomFocusProperty } from '../../scenery/js/accessibility/pdomFocusProperty.js';
import Voicing, { type VoicingOptions } from '../../scenery/js/accessibility/voicing/Voicing.js';
import HotkeyData from '../../scenery/js/input/HotkeyData.js';
import type Pointer from '../../scenery/js/input/Pointer.js';
import DragListener from '../../scenery/js/listeners/DragListener.js';
import type { PressListenerEvent } from '../../scenery/js/listeners/PressListener.js';
import Rectangle from '../../scenery/js/nodes/Rectangle.js';
import RichText from '../../scenery/js/nodes/RichText.js';
import Text, { type TextOptions } from '../../scenery/js/nodes/Text.js';
import SceneryConstants from '../../scenery/js/SceneryConstants.js';
import type TPaint from '../../scenery/js/util/TPaint.js';
import SunConstants from '../../sun/js/SunConstants.js';
import sharedSoundPlayers from '../../tambo/js/sharedSoundPlayers.js';
import ValueChangeSoundPlayer, { type ValueChangeSoundPlayerOptions } from '../../tambo/js/sound-generators/ValueChangeSoundPlayer.js';
import type TSoundPlayer from '../../tambo/js/TSoundPlayer.js';
import phetioStateSetEmitter from '../../tandem/js/phetioStateSetEmitter.js';
import Tandem from '../../tandem/js/Tandem.js';
import Utterance, { type TAlertable } from '../../utterance-queue/js/Utterance.js';
import type Key from './keypad/Key.js';
import Keypad from './keypad/Keypad.js';
import type { KeyIDValue } from './keypad/KeyID.js';
import type KeypadOverlay from './keypad/KeypadOverlay.js';
import type { KeypadPlacement, PositionKeypadFunction } from './keypad/KeypadOverlay.js';
import NumberDisplay, { type NumberDisplayOptions } from './NumberDisplay.js';
import NumberEntryConstraint, { type EntryClassification, type OutOfRangeBehavior } from './NumberEntryConstraint.js';
import { DIGIT_GROUP_SEPARATOR, groupDigits } from './NumberFormatting.js';
import sceneryPhet from './sceneryPhet.js';
import SceneryPhetFluent from './SceneryPhetFluent.js';
import StandaloneTextInputElement from './StandaloneTextInputElement.js';
import { isEmpty } from 'lodash-es';

type SelfOptions = {

  // Digits allowed after the decimal point, for both the formatted display and typed entry. Committed and stepped
  // values are rounded to this many places, so the number the field holds always matches what it shows. Required,
  // and unlike NumberDisplay it cannot be null. An editable field must know its precision, since unlimited decimals
  // let repeated fractional steps accumulate floating point drift and let a value grow past the display's width.
  //
  // For the same reason this field does not support NumberDisplay's numberFormatter. With numberFormatter, we
  // cannot tell which characters are the number, which are units, or how many decimals it produces, so units
  // would disappear while typing and the precision would be unknown. Use valuePattern (or a PhetUnit on the Property)
  // with this option instead, such as a valuePattern of '{{value}} nm' with 2 decimalPlaces.
  decimalPlaces: number;

  // What happens when a committed value is outside the range, see NumberEntryConstraint. Under 'flag', the field
  // keeps the entry and shows the error colors below until the user corrects it, presses Escape, or leaves the field.
  outOfRangeBehavior?: OutOfRangeBehavior;

  // Under 'flag', whether a flagged entry outlasts the edit. Leaving the field keeps the entry and its error colors
  // instead of reverting, and speaks the out-of-range response if the user has not heard it yet. The flag clears on
  // the next edit, on Escape, or when the number Property changes. While the flag stands the number Property is null,
  // so a host can tell there is no acceptable value, and Escape restores the value it held before. Requires 'flag'
  // and a Property that allows null, which is asserted. Useful where a value left behind must not look accepted, as in
  // a game answer.
  keepFlagOnBlur?: boolean;

  // Maps a committed or stepped number to an allowed one before rounding and the range behavior, see
  // NumberEntryConstraint.
  constrainValue?: ( value: number ) => number;

  // Colors while the field shows an out-of-range error, see outOfRangeBehavior. Only relevant for "flag" behavior.
  // The fill and text sit inside the border so they stay distinguishable from the focus highlight drawn around it.
  // The normal colors come from the NumberDisplay options.
  errorTextColor?: TPaint;
  errorBackgroundColor?: TPaint;
  errorBorderColor?: TPaint;

  // Fill of the selection highlight drawn behind selected entry text. The default is the usual light selection blue,
  // which suits a light background. A dark background wants a darker or translucent fill so the text stays readable.
  selectionFill?: TPaint;

  // Whether an empty entry commits as a value of null, so the user can clear the field. When false, an empty entry
  // reverts to the current value. Requires a Property that allows null, which is asserted. A null Property value
  // shows an empty box either way.
  allowEmpty?: boolean;

  // How far Up/Down arrows move the value. Required, since no default suits every range and precision, and a step
  // that is not a deliberate choice is how a field ends up stepping by nothing or by too much. Named to match the
  // slider keyboard options so a control can hand the same values to both. Steps are rounded to decimalPlaces after
  // applying, and each must be at least one unit of that precision so that no step rounds away to nothing.
  keyboardStep: number;

  // How far Shift plus Up/Down and Page Up/Down move the value. Default to keyboardStep, so a field steps by one
  // amount unless a finer or coarser step is asked for. shiftKeyboardStep must be <= keyboardStep, and
  // pageKeyboardStep must be >= keyboardStep.
  shiftKeyboardStep?: number | null;
  pageKeyboardStep?: number | null;

  // The object response spoken when Enter commits a value, confirming what was committed after any rounding or
  // clamping, and after a step made while the field is not focused. A function or Property here reads the committed
  // value from the number Property. Defaults to the display's accessible value string, which is the accessible
  // pattern with units when there is one. Null speaks no object response, for a field whose context response already
  // says the value.
  accessibleObjectResponse?: TAlertable;

  // The context response spoken after the object response, when Enter commits a value and after a step made while the
  // field is not focused. It is also spoken alone when leaving the field commits a changed value. A function or
  // Property here reads the committed value from the number Property. Null, the default, speaks no context response.
  accessibleContextResponse?: TAlertable;

  // The context response spoken when a committed value is refused as out of range under the 'flag' behavior.
  // Defaults to a message naming the allowed range.
  outOfRangeContextResponse?: TAlertable;

  // The unit spoken after the value when the field is focused, e.g. "centimeters", so a user learns the unit before
  // typing. Usually not needed, since a PhetUnit on the number Property supplies its spoken symbol. This is the
  // override for a field whose units come from a valuePattern instead, or whose unit has no spoken symbol.
  accessibleUnits?: PDOMValueType;

  // An on-screen keypad shared by the fields of a screen, see KeypadOverlay. A touch press begins a keypad edit and
  // shows the keypad beside this field. Required so that every field is operable with touch. Pass null only when the
  // value can be changed with touch some other way, such as NumberSpinner's arrow buttons. With null a touch press
  // does nothing, since the soft keyboard is suppressed.
  keypadOverlay: KeypadOverlay | null;

  // Where the overlay places its keypad relative to this field, in the overlay's coordinate frame, which is the
  // ScreenView's when the overlay is its direct child. Defaults to just above the field, horizontally centered on it.
  keypadPlacement?: KeypadPlacement;

  // Replaces keypadPlacement with full control over where the keypad panel goes, in the same coordinate frame.
  positionKeypad?: PositionKeypadFunction | null;

  // Plays the sounds for a step, the same way a slider does, including a step onto either end of the range. If not
  // provided, the field creates one for its range. If null, steps make no sound.
  soundGenerator?: ValueChangeSoundPlayer | null;

  // Options for the default sound generator. These should only be provided when using the default.
  valueChangeSoundGeneratorOptions?: ValueChangeSoundPlayerOptions;

  // Played when Enter commits an entry. Leaving the field plays it only when the commit changes the value. Typed
  // commits play this wherever they land, never a range end sound. Null plays no sound.
  submitSoundPlayer?: TSoundPlayer | null;

  // Played when typed or keypad input is refused because it would make the entry invalid, and when a commit discards
  // an entry that cannot become a value. Null plays no sound.
  rejectedInputSoundPlayer?: TSoundPlayer | null;

  // Played when a commit is refused as out of range under the 'flag' behavior. Null plays no sound.
  outOfRangeSoundPlayer?: TSoundPlayer | null;

  // Offered each edit before the field applies it, see the header. Return true to consume the edit, so the field does
  // nothing more with it. Null leaves every edit to the field.
  interceptEdit?: ( ( edit: NumberFieldEdit ) => boolean ) | null;

  // Text the user may type after the number, see NumberFieldEntrySuffix. The display shows the committed suffix
  // through the value pattern, so the pattern must be a string or a Property, and units from the number Property are
  // not shown. Null allows only the number.
  entrySuffix?: NumberFieldEntrySuffix | null;
};

// Text typed after the number, which the field keeps as part of its entry but not its value, such as the "x²" of
// "3x²". The suffix is everything after the leading characters a number can contain.
export type NumberFieldEntrySuffix = {

  // The suffix of the committed entry. The field sets it when an entry commits or steps, and the client sets it to show
  // a new value. A client that sets both should set this before the number Property.
  suffixProperty: TProperty<string>;

  // Classifies in-progress suffix text the way the entry rules classify the number, see NumberEntryConstraint. Only
  // an acceptable suffix commits. An empty suffix is always acceptable and is not offered.
  classify: ( suffix: string ) => EntryClassification;

  // The length of the longest suffix, which the entry length limit makes room for.
  maxLength: number;

  // Returns the markup that draws a suffix, for a field with useRichText. It is also given each prefix of a suffix,
  // since the caret is measured from the drawn text before it. Null draws the suffix as typed.
  toMarkup?: ( ( suffix: string ) => string ) | null;
};

// What the user did in an edit. A typed character or the characters of a keypad key, Backspace from either, or a
// keypad key that has no characters of its own.
type NumberFieldEditAction = { type: 'insert'; text: string } | { type: 'deleteBackward' } |
  { type: 'keypadKey'; keyID: KeyIDValue };

// An edit offered to a client through interceptEdit. The selection tells the client where the edit would land.
export type NumberFieldEdit = {

  // What the user did.
  action: NumberFieldEditAction;

  // The entry text before the edit.
  entryText: string;

  selectionStart: number;
  selectionEnd: number;
};

// The patterns for a field with an entry suffix, see the entrySuffix option. The typed entry "3x²" already has its
// suffix, so it uses "{{value}}". The display only has the number 3, so it uses "{{value}}x²".
type SuffixPatterns = {

  // The client's value pattern, which an edit draws the entry inside.
  entryPatternProperty: TReadOnlyProperty<string>;

  // The client's value pattern with the committed suffix after the value, which the display formats with.
  displayPatternProperty: TReadOnlyProperty<string>;

  // Releases the Properties made for these patterns.
  dispose: () => void;
};

// The display's formatter options are excluded, see decimalPlaces. The accessible paragraph is the units, see
// accessibleUnits. The element is a focusable text input with a text cursor, and typing depends on that, so those
// options are fixed.
type ParentOptions = VoicingOptions &
  StrictOmit<NumberDisplayOptions, 'decimalPlaces' | 'numberFormatter' | 'numberFormatterDependencies' |
    'accessibleParagraph' | 'accessibleParagraphContent' | 'accessibleParagraphBehavior' | 'appendAccessibleParagraph' |
    'tagName' | 'inputType' | 'focusable' | 'cursor'>;

export type NumberFieldOptions = SelfOptions & ParentOptions;

type RangeTextSelfOptions = {

  // Formats each end of the range for the label. Default to the field's plain entry formatting (decimalPlaces
  // applied, no units), so the label matches the number in the box. Separate functions so that, for example, a
  // minimum can drop its decimals while the maximum keeps them.
  formatMin?: ( min: number ) => string;
  formatMax?: ( max: number ) => string;
};

// The range text's visibility is the field's, so the visibility options are not available. The range text is part
// of the control and cannot be hidden on its own, by sim code or by PhET-iO clients. That was a design decision, and a
// separate control can be added later if asked for. With nothing for a client to do with it, the range text is not
// instrumented, so a tandem is not available either.
export type NumberFieldRangeTextOptions = RangeTextSelfOptions &
  StrictOmit<TextOptions, 'visibleProperty' | 'visible' | 'phetioVisiblePropertyInstrumented' | 'visiblePropertyOptions' | 'tandem'>;

// The blink period of the caret while idle, matching typical operating system caret timing.
const CARET_BLINK_INTERVAL = 0.5; // seconds

// Width of the caret, in the field's local coordinates. Thin enough to sit between glyphs without covering them.
const CARET_WIDTH = 1.5;

// Two presses closer together than this select the whole entry, like a native double-click. Matches the typical
// operating system double-click interval.
const DOUBLE_PRESS_INTERVAL = 400; // ms

// The right-to-left embedding mark that begins every translated string in a right-to-left locale.
const RTL_EMBEDDING = '\u202b';

// Whether text contains a strong right-to-left letter, which makes the browser lay it out as a right-to-left run.
// Hebrew and Arabic letters are strong right-to-left, Latin letters are strong left-to-right, and symbols like "°"
// take the direction of their neighbors. These two scripts cover PhET's right-to-left locales, since Persian and
// Urdu are written in Arabic script.
const RTL_CHARACTERS = /[\p{Script=Hebrew}\p{Script=Arabic}]/u;

export default class NumberField extends Voicing( NumberDisplay ) {

  // The keys that step the value, for the keyboard help dialog. The field handles them in its own key listener
  // rather than through a KeyboardListener, see the constructor, so this is a description and not the binding.
  public static readonly ADJUST_VALUE_HOTKEY_DATA = new HotkeyData( {
    keys: [ 'arrowUp', 'arrowDown' ],
    repoName: sceneryPhet.name,
    keyboardHelpDialogLabelStringProperty: SceneryPhetFluent.keyboardHelpDialog.numberField.adjustDisplayedNumberStringProperty
  } );

  // The number synchronized with the field, updated on commit. Null shows an empty box.
  private readonly numberProperty: TProperty<number | null>;

  // The allowed range, see the constructor.
  private readonly rangeProperty: TReadOnlyProperty<Range>;

  // Fires with the committed value when a typed entry commits, on Enter or blur. Not fired when the entry was not a
  // number and the field reverted, or for keyboard steps, which are not submits.
  public readonly submitEmitter: TEmitter<[ number | null ]>;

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

  // Whether an empty entry commits as null, see options.allowEmpty.
  private readonly allowEmpty: boolean;

  // The responses spoken on commit and on an out-of-range refusal, see the matching options.
  private readonly accessibleObjectResponse: TAlertable;
  private readonly accessibleContextResponse: TAlertable;
  private readonly outOfRangeContextResponse: TAlertable;

  // Sounds, see the matching options.
  private readonly soundGenerator: ValueChangeSoundPlayer | null;
  private readonly submitSoundPlayer: TSoundPlayer | null;
  private readonly rejectedInputSoundPlayer: TSoundPlayer | null;
  private readonly outOfRangeSoundPlayer: TSoundPlayer | null;

  // The fills and stroke the display had before an error, so they can be put back when the error clears. The error
  // colors are set directly on the display's text and background, so the originals must be remembered here. They are
  // kept as the paints the client gave, which may be color Properties, rather than as resolved colors.
  private normalTextFill: TPaint;
  private readonly normalBackgroundFill: TPaint;
  private readonly normalBackgroundStroke: TPaint;

  // Error colors, see the matching options.
  private readonly errorTextColor: TPaint;
  private readonly errorBackgroundColor: TPaint;
  private readonly errorBorderColor: TPaint;

  // Whether a flagged entry outlasts the edit, see options.keepFlagOnBlur.
  private readonly keepFlagOnBlur: boolean;

  // Whether the field shows its out-of-range error colors.
  private errorShown = false;

  // Whether the number Property is null because of a flag, see options.keepFlagOnBlur. The value it held before is
  // kept so that Escape, or a revert, can put it back.
  private numberHeldForFlag = false;
  private valueBeforeFlag: number | null = null;

  // The entry text inside its units pattern, shown in place of the display's formatted value while the field is
  // focused. Uses the same font, fill, and text type as the formatted value so the swap is seamless, but may fill
  // the whole inner width of the background. The formatted value is limited to the longest value in the range,
  // while an entry can legitimately be longer.
  private readonly editText: Text | RichText;

  // The pattern the entry is shown inside while editing, so units stay visible. It is the display's own value
  // pattern, or a PhetUnit's symbol pattern. Its parts around the placeholder are recomputed whenever the pattern
  // changes, such as on a locale change.
  private readonly entryPatternProperty: TReadOnlyProperty<string>;
  private entryPrefix = '';
  private entrySuffix = '';

  // Whether the entry lays out right to left, with the unit to the left of the digits. True when the pattern is
  // wrapped in a right-to-left embedding and its unit is in a right-to-left script, since a Latin unit merges with
  // the digits into one left-to-right run even in that embedding.
  private rtlLayout = false;

  // Highlights the selected character range while the element has a non-empty selection (e.g. after Tab focus).
  private readonly selectionNode: Rectangle;

  // The blinking caret, visible while the element is focused with an empty selection.
  private readonly caretNode: Rectangle;

  // Measures substring widths to convert a caret index into an x-position, reused to avoid per-sync Text creation.
  private readonly scratchText: Text | RichText;

  // A zero-width stand-in for the entry text while it is empty. Empty text has no bounds to align, so this is
  // aligned in its place to find where the caret belongs.
  private readonly emptyTextAnchor: Rectangle;

  // The text currently shown as the entry, and the single source for rendering and for commit when the element is
  // unavailable.
  private displayedText: string;

  // Whether the entry is drawn with its digits grouped as the user types. The input element keeps plain digits so the
  // caret, selection, clipboard, and screen reader all work.
  private readonly groupEntryDigits: boolean;

  // Whether a keypad edit is in progress, in which the field shows its editing visuals and accepts keypad input while
  // the element is not focused. Ends on endKeypadEdit or dismissKeypadEdit, or folds into a focused edit if the element
  // gains focus. A host shows its keypad while this is true. The underscore is the convention for a private field
  // that a public getter of the same name exposes read-only.
  private readonly _keypadEditActiveProperty = new BooleanProperty( false );

  // Whether an edit is in progress, focused or keypad, see the header. Without a PDOM the field's focus is not visible
  // to a client through Scenery, so a client that reacts to editing observes this instead.
  private readonly _editingProperty = new BooleanProperty( false );

  // The selection during a keypad edit, kept here rather than in the element because changing the element's selection
  // would focus it. Applied to the element if focus arrives. Null outside a keypad edit.
  private keypadSelection: { start: number; end: number } | null = null;

  // Dismisses a keypad edit when focus lands on anything else, the way blur ends a focused edit. Linked only while a
  // keypad edit is active.
  private readonly keypadFocusListener: ( focus: Focus | null ) => void;

  // The value the field reverts to on Escape. This is the value when editing began, updated on each commit.
  private lastCommittedValue: string;

  // The active caret-blink interval, or null while not blinking. Null-guarded so blur and dispose can both clear.
  private blinkListener: TimerListener | null = null;

  // The character index where the current pointer press landed, which anchors a drag selection.
  private pressIndex = 0;

  // The selection a pointer press asked for, waiting for the focus that the press triggers. Focus arrives through
  // Scenery's batched input, possibly after the press handler has returned, and would otherwise leave the browser's selection.
  // So the press records its intent here and the focus handler applies it. 'all' is a double press, a number is a
  // caret index, null is no pending pointer selection.
  private pendingPointerSelection: 'all' | number | null = null;

  // When the previous pointer press happened, from the DOM event, to detect a double press.
  private lastPressTime = Number.NEGATIVE_INFINITY;

  // The keypad for touch entry, and where it puts the keypad, see the matching options.
  private readonly keypadOverlay: KeypadOverlay | null;
  private readonly keypadPlacement: Required<KeypadPlacement>;
  private readonly positionKeypad: PositionKeypadFunction | null;

  // See the matching options.
  private readonly interceptEditCallback: ( ( edit: NumberFieldEdit ) => boolean ) | null;
  private readonly entrySuffixRules: NumberFieldEntrySuffix | null;

  // The patterns made for an entry suffix, released with the field. Null without an entry suffix.
  private readonly suffixPatterns: SuffixPatterns | null;

  // The hidden input typed into when the field's Display has no PDOM, see the header. Created the first time the field
  // is used, since the field may not be on a Display when it is constructed. Null with a PDOM, and until first use.
  private standaloneTextInput: StandaloneTextInputElement | null = null;

  private readonly disposeNumberField: () => void;

  /**
   * @param numberProperty - the number synchronized with the field, updated on commit
   * @param rangeProperty - the allowed range, applied at commit and used to size the display
   * @param providedOptions
   */
  public constructor( numberProperty: TProperty<number | null>, rangeProperty: TReadOnlyProperty<Range>, providedOptions: NumberFieldOptions ) {

    const options = optionize<NumberFieldOptions, StrictOmit<SelfOptions, 'keyboardStep' | 'decimalPlaces' | 'keypadOverlay' | 'accessibleObjectResponse' | 'soundGenerator'>, ParentOptions>()( {
      outOfRangeBehavior: 'clamp',
      keepFlagOnBlur: false,
      constrainValue: value => value,

      // A dark red for text keeps contrast high on the pale fill, and a medium red border reads as a warning
      // without competing with the magenta focus highlight the way an orange-red does.
      errorTextColor: 'rgb(161,28,22)',
      errorBackgroundColor: 'rgb(253,236,234)',
      errorBorderColor: 'rgb(206,55,47)',
      selectionFill: 'rgb(179,215,255)',
      allowEmpty: false,
      keypadPlacement: {},
      positionKeypad: null,
      interceptEdit: null,
      entrySuffix: null,
      shiftKeyboardStep: null,
      pageKeyboardStep: null,
      accessibleContextResponse: null,
      outOfRangeContextResponse: null,
      accessibleUnits: null,
      valueChangeSoundGeneratorOptions: {},
      submitSoundPlayer: sharedSoundPlayers.get( 'generalClose' ),
      rejectedInputSoundPlayer: sharedSoundPlayers.get( 'boundaryReached' ),
      outOfRangeSoundPlayer: sharedSoundPlayers.get( 'generalWarning' ),

      // Typing reads left to right, so the entry text anchors to the left edge unlike a readout.
      align: 'left',

      // An empty field shows an empty box, not the default dash.
      noValueString: '',

      // Faded while disabled, like other controls. A Node's default is no change in opacity.
      disabledOpacity: SceneryConstants.DISABLED_OPACITY,

      // An interactive control, so PhET-iO clients can disable it, as they can a slider or a spinner.
      phetioEnabledPropertyInstrumented: true,

      // Spoken in place of the role name, so screen reader users learn the field steps with arrow keys as well as
      // taking typed input. Replaces the native "edit text" announcement entirely, so it must still convey that typing
      // works.
      accessibleRoleDescription: SceneryPhetFluent.a11y.numberField.accessibleRoleDescriptionStringProperty
    }, providedOptions );

    // The hidden element is a real <input type="text">, so its native semantics are the accessible representation.
    // type="number" is avoided because it does not support the selection API that the caret mirror depends on,
    // reads back an empty value while the text is invalid, and filters keys differently across browsers. inputmode is
    // set below instead. Typing depends on these, so they are fixed rather than options.
    const displayOptions = combineOptions<NumberDisplayOptions & VoicingOptions>( {
      tagName: 'input',
      inputType: 'text',
      focusable: true,
      cursor: 'text',

      // The unit follows the value, as the visual unit does.
      appendAccessibleParagraph: true
    }, options );

    // With an entry suffix, the display shows the committed suffix, so it formats with a pattern that includes it.
    const suffixPatterns = options.entrySuffix ? NumberField.createSuffixPatterns( options.valuePattern, options.entrySuffix ) : null;
    if ( suffixPatterns ) {
      displayOptions.valuePattern = suffixPatterns.displayPatternProperty;
    }

    // The display sizes itself for the initial range. The entry rules follow the range as it changes.
    super( numberProperty, rangeProperty.value, displayOptions );

    this.decimalPlaces = options.decimalPlaces;
    this.groupEntryDigits = options.numberFormatOptions?.groupDigits ?? false;
    affirm( !( this.groupEntryDigits && options.entrySuffix ), 'An entry suffix is not supported with grouped digits.' );
    this.entrySuffixRules = options.entrySuffix;
    this.suffixPatterns = suffixPatterns;

    // Entry may be as long as the longer end of the range written out in full, so a value can always be typed and a
    // default entry cannot outgrow the display. Follows the range. Programmatic values are not limited.
    const maxCharactersProperty = new DerivedProperty( [ rangeProperty ],
      range => Math.max( this.formatValue( range.min ).length, this.formatValue( range.max ).length ) );

    this.numberProperty = numberProperty;
    this.rangeProperty = rangeProperty;
    this.submitEmitter = new Emitter( { parameters: [ { valueType: [ 'number', null ] } ] } );
    this.stepEmitter = new Emitter();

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
    this.allowEmpty = options.allowEmpty;

    // The type cannot say whether the Property allows null, so ask its validators. A NumberProperty refuses null and
    // would fail on the first clear.
    affirm( !options.allowEmpty || !( numberProperty instanceof ReadOnlyProperty ) || numberProperty.isValueValid( null ),
      'allowEmpty requires a number Property that allows null' );

    this.keepFlagOnBlur = options.keepFlagOnBlur;
    affirm( !options.keepFlagOnBlur || options.outOfRangeBehavior === 'flag', 'keepFlagOnBlur requires the flag behavior' );
    affirm( !options.keepFlagOnBlur || !( numberProperty instanceof ReadOnlyProperty ) || numberProperty.isValueValid( null ),
      'keepFlagOnBlur requires a number Property that allows null' );

    // Null means no object response, so only a missing option gets the default. The default says when the field is
    // empty, since the display's own string for no value is a dash.
    this.accessibleObjectResponse = options.accessibleObjectResponse !== undefined ? options.accessibleObjectResponse : ( () => this.numberProperty.value === null ?
                                                                                SceneryPhetFluent.a11y.numberField.emptyObjectResponseStringProperty :
                                                                                this.accessibleValueStringProperty );
    this.accessibleContextResponse = options.accessibleContextResponse;

    // The range is read when spoken, so the message follows a changing range.
    this.outOfRangeContextResponse = options.outOfRangeContextResponse ?? ( () => SceneryPhetFluent.a11y.numberField.flaggedEntryContextResponse.format( {
      min: this.formatValue( this.constraint.range.min ),
      max: this.formatValue( this.constraint.range.max )
    } ) );

    affirm( options.soundGenerator === undefined || isEmpty( options.valueChangeSoundGeneratorOptions ),
      'valueChangeSoundGeneratorOptions should only be provided when using the default sound generator' );

    const ownsSoundGenerator = options.soundGenerator === undefined;
    this.soundGenerator = options.soundGenerator === undefined ?
                          new ValueChangeSoundPlayer( rangeProperty, options.valueChangeSoundGeneratorOptions ) :
                          options.soundGenerator;
    this.submitSoundPlayer = options.submitSoundPlayer;
    this.rejectedInputSoundPlayer = options.rejectedInputSoundPlayer;
    this.outOfRangeSoundPlayer = options.outOfRangeSoundPlayer;

    this.keyboardStep = options.keyboardStep;
    this.shiftKeyboardStep = options.shiftKeyboardStep ?? options.keyboardStep;
    this.pageKeyboardStep = options.pageKeyboardStep ?? options.keyboardStep;

    // A step below the precision unit rounds back to the same value and looks like a broken key. The tolerance
    // absorbs the floating point representation of the unit.
    const precisionUnit = Math.pow( 10, -options.decimalPlaces ) - 1e-12;
    affirm( this.keyboardStep >= precisionUnit, `keyboardStep is finer than decimalPlaces allows: ${this.keyboardStep}` );
    affirm( this.shiftKeyboardStep >= precisionUnit, `shiftKeyboardStep is finer than decimalPlaces allows: ${this.shiftKeyboardStep}` );
    affirm( this.pageKeyboardStep >= precisionUnit, `pageKeyboardStep is finer than decimalPlaces allows: ${this.pageKeyboardStep}` );
    affirm( this.shiftKeyboardStep <= this.keyboardStep, 'shiftKeyboardStep is the finer step and may not exceed keyboardStep' );
    affirm( this.pageKeyboardStep >= this.keyboardStep, 'pageKeyboardStep is the coarser step and may not be below keyboardStep' );

    this.normalTextFill = this.valueText.fill;
    this.normalBackgroundFill = this.backgroundNode.fill;
    this.normalBackgroundStroke = this.backgroundNode.stroke;
    this.errorTextColor = options.errorTextColor;
    this.errorBackgroundColor = options.errorBackgroundColor;
    this.errorBorderColor = options.errorBorderColor;
    this.displayedText = this.formatEntry( numberProperty.value );
    this.lastCommittedValue = this.displayedText;

    // The entry is drawn inside the display's pattern, "{{value}} cm" for example, so the field needs that pattern. The
    // display only knows it when it formats with a value pattern or a unit's symbol pattern. A numberFormatter hides
    // it, which is why that option is left out of this field's options. The assertion catches a formatter that arrived
    // through a cast.
    // With an entry suffix, the entry shows the typed suffix, so it is drawn inside the client's pattern instead.
    affirm( this.visualValuePatternProperty, 'The display has no value pattern. Was a numberFormatter provided?' );
    this.entryPatternProperty = suffixPatterns ? suffixPatterns.entryPatternProperty : this.visualValuePatternProperty;

    // The entry renders with the same kind of text as the display, so a pattern with markup (like a squared unit)
    // shows correctly during editing too.
    const EditTextConstructor = this.valueText instanceof RichText ? RichText : Text;
    this.editText = new EditTextConstructor( '', {
      font: this.valueText.font,
      fill: this.valueText.fill,
      maxWidth: this.getInnerWidth(),

      // Hidden with opacity, see note in setEditing.
      // Part of a workaround for https://github.com/phetsims/scenery-phet/issues/995
      opacity: 0
    } );

    // Layered behind so text stays readable.
    this.selectionNode = new Rectangle( 0, 0, 1, 1, {
      fill: options.selectionFill,
      visible: false
    } );

    this.caretNode = new Rectangle( 0, 0, CARET_WIDTH, 1, {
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
    // from the end of the prefix, or from the unit's right edge in a right-to-left layout.
    const entryPatternListener = ( pattern: string ) => {
      const parts = pattern.split( SunConstants.VALUE_NAMED_PLACEHOLDER );
      affirm( parts.length === 2, `The entry pattern must contain the value placeholder exactly once: ${pattern}` );

      this.entryPrefix = parts[ 0 ] ?? '';
      this.entrySuffix = parts[ 1 ] ?? '';
      this.rtlLayout = this.entryPrefix.startsWith( RTL_EMBEDDING ) && RTL_CHARACTERS.test( this.entryPrefix + this.entrySuffix );
      this.renderEntry();
      this.isEditing && this.syncCaretFromElement();
    };
    this.entryPatternProperty.link( entryPatternListener );

    // The element's value, kept in the Node so that Scenery restores it if it rebuilds the element. Always set as a
    // plain string. A Property here would rebuild the element on every change, which would lose the caret.
    this.inputValue = this.displayedText;

    // These features are helpful for forms, but not for simulations. Suppress browser assistance that would obscure
    // or alter it.
    this.setPDOMAttribute( 'autocomplete', 'off' );
    this.setPDOMAttribute( 'spellcheck', false );
    this.setPDOMAttribute( 'autocapitalize', 'off' );

    // Keep the mobile soft keyboard closed when the element is focused by touch. The sim has no way to make room for
    // it, it covers the interface, and iOS dismisses it when it cannot scroll the hidden element into view. Touch
    // entry will come from an on-screen keypad instead.
    this.setPDOMAttribute( 'inputmode', 'none' );

    // The unit is the accessible paragraph sibling, placed right after the input as the visual unit follows the value,
    // and the input is described by it. Set through the parent so the guard on the setters below does not fire.
    const accessibleUnits = options.accessibleUnits || this.getUnitAccessibleSymbol( numberProperty );
    if ( accessibleUnits ) {
      super.setAccessibleParagraphContent( accessibleUnits );
      this.addAriaDescribedbyAssociation( {
        otherNode: this,
        otherElementName: PDOMPeer.PARAGRAPH_SIBLING,
        thisElementName: PDOMPeer.PRIMARY_SIBLING
      } );
    }

    // The browser enforces the entry limit natively for typing, paste, and drag-drop, with room for the longest suffix.
    // Unlinked by disposing the Property.
    const maxSuffixLength = this.entrySuffixRules ? this.entrySuffixRules.maxLength : 0;
    maxCharactersProperty.link( maxCharacters => this.setInputAttribute( 'maxlength', maxCharacters + maxSuffixLength, 'attribute' ) );

    this.keypadOverlay = options.keypadOverlay;
    this.keypadPlacement = combineOptions<Required<KeypadPlacement>>( {
      side: 'above',
      align: 'center',
      spacing: 10,
      offset: Vector2.ZERO
    }, options.keypadPlacement );
    this.positionKeypad = options.positionKeypad;
    this.interceptEditCallback = options.interceptEdit;

    // The hidden element never sees the pointer, so presses and drags are handled here and set its selection from
    // the Scenery-side text measurements. Not instrumented. The press only places the caret or selects text, and the
    // committed value is the record.
    const pressListener = new DragListener( {
      pressCursor: 'text',
      tandem: Tandem.OPT_OUT,
      press: event => this.onPress( event ),
      drag: event => this.onDrag( event )
    } );
    this.addInputListener( pressListener );

    // A plain listener rather than a KeyboardListener. A KeyboardListener that watches any arrow key prevents the
    // browser default for every arrow key, which would stop Left and Right from moving the caret in the element. The
    // input and keyup events also need handling for every key, to keep the mirror in sync, which a key list cannot
    // express. Revisit if KeyboardListener narrows its default prevention to the keys it handles.
    this.addInputListener( {
      focus: () => this.onFocus(),
      blur: () => this.onBlur(),
      input: () => this.onInput(),
      keydown: event => this.onKeydown( event.domEvent!, event.pointer ),
      keyup: () => this.syncCaretFromElement(),
      beforeinput: event => this.onBeforeinput( event.domEvent! )
    } );

    // External changes to the number Property update the entry text, unless the user is mid-edit. Their in-progress
    // text would be destroyed, and their own commit will resynchronize when editing ends. An external change also
    // clears a flag kept after an edit. The null the field writes for that flag is its own, and the flag stays.
    const numberPropertyListener = ( value: number | null ) => {
      if ( !this.isEditing && !( value === null && this.numberHeldForFlag ) ) {
        this.showPropertyValue();
      }
    };
    numberProperty.link( numberPropertyListener );

    // Setting PhET-iO state shows the Property's value. Typed text is not in state, and a Property that is already
    // null does not notify, so a kept flag is cleared here.
    const stateSetListener = () => this.clearFlag();
    phetioStateSetEmitter.addListener( stateSetListener );

    // A client's change to the suffix updates the entry text in the same way.
    const suffixListener = () => numberPropertyListener( this.numberProperty.value );
    this.entrySuffixRules && this.entrySuffixRules.suffixProperty.lazyLink( suffixListener );

    // Disabling a Node stops Scenery from delivering input to it, but the browser still edits a focused native input
    // on every keystroke. readOnly is what stops the typing. The native disabled property is not used because it
    // would take the element out of the tab order, and PhET keeps disabled components in traversal order (Scenery
    // already conveys the state with aria-disabled, see https://github.com/phetsims/sun/issues/519). A keypad edit in
    // progress ends, as a press elsewhere would end it, since its keys would no longer do anything.
    const enabledListener = ( enabled: boolean ) => {
      this.setInputAttribute( 'readOnly', !enabled, 'property' );
      !enabled && this.dismissKeypadEdit();
    };
    this.enabledProperty.link( enabledListener );

    this.disposeNumberField = () => {
      pressListener.dispose();
      this.entryPatternProperty.unlink( entryPatternListener );
      numberProperty.unlink( numberPropertyListener );
      phetioStateSetEmitter.removeListener( stateSetListener );
      this.entrySuffixRules && this.entrySuffixRules.suffixProperty.unlink( suffixListener );
      this.enabledProperty.unlink( enabledListener );
      maxCharactersProperty.dispose();
      this.stopCaretBlink();
      this.standaloneTextInput?.dispose();
      ownsSoundGenerator && this.soundGenerator?.dispose();
    };
  }

  /**
   * A pointer press focuses the element and places the caret at the pressed character, or selects everything for a
   * second press in quick succession. A touch never focuses the field, see the header. With an overlay, the tap that
   * begins a keypad edit shows the keypad and leaves the whole entry selected so the first key replaces it, and later
   * taps during the edit place the caret. A tap on an already focused field keeps the focused edit. Without an
   * overlay a touch has nothing to type with, so it does nothing.
   *
   * @param event - the press
   */
  private onPress( event: PressListenerEvent ): void {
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
      if ( this.keypadOverlay && !wasKeypadEditing && !this.focused ) {
        this.beginKeypadEdit();
        this.keypadOverlay.showForField( this, this.keypadPlacement, this.positionKeypad );
      }
      else if ( wasKeypadEditing ) {
        this.applySelection( selection );
      }
      return;
    }

    // A focused field applies the selection now. Otherwise the focus handler applies it when focus lands, and a
    // keypad edit in progress continues as a focused edit, since the mouse user now means to type.
    if ( this.focused ) {
      this.applySelection( selection );
    }
    else {
      this.pendingPointerSelection = selection;
      this.focus();
    }
  }

  /**
   * A pointer drag extends the selection from the pressed character to the character under the pointer. The
   * direction records which end is the active one, so keyboard extension continues from where the pointer left off,
   * as in a native input.
   *
   * @param event - the drag
   */
  private onDrag( event: PressListenerEvent ): void {
    const element = this.inputElement;
    if ( element && this.focused ) {
      const index = this.getCharacterIndexForX( this.globalToLocalPoint( event.pointer.point ).x );
      element.setSelectionRange( Math.min( this.pressIndex, index ), Math.max( this.pressIndex, index ),
        index < this.pressIndex ? 'backward' : 'forward' );
      this.syncCaretFromElement();
    }
  }

  /**
   * Focus begins an edit. A keypad edit already in progress continues as a focused edit, keeping its Escape baseline
   * and carrying its selection into the element now that focusing is no longer a concern. A pointer press decides
   * the selection when it caused the focus. Keyboard focus keeps the browser's own selection, which selects the whole
   * entry. Selecting it again here made VoiceOver read the selection in place of the accessible name.
   */
  private onFocus(): void {
    const element = this.inputElement;

    const continuingKeypadEdit = this.keypadEditActive;
    if ( continuingKeypadEdit ) {
      if ( element && this.keypadSelection ) {
        element.setSelectionRange( this.keypadSelection.start, this.keypadSelection.end );
      }
      this._keypadEditActiveProperty.value = false;
      pdomFocusProperty.unlink( this.keypadFocusListener );
    }
    else if ( !this.errorShown ) {

      // A flagged entry kept from the last edit is not a value to revert to, so the baseline stays where it was.
      this.lastCommittedValue = this.displayedText;
    }
    this.keypadSelection = null;
    this.setEditing( true );

    if ( this.pendingPointerSelection !== null ) {
      this.applySelection( this.pendingPointerSelection );
      this.pendingPointerSelection = null;
    }

    this.startCaretBlink();
    this.syncFromElement();

    // Some browsers apply their focus selection after the focus event, so mirror the selection again on the next tick.
    stepTimer.runOnNextTick( () => {
      !this.isDisposed && this.syncCaretFromElement();
    } );
  }

  /**
   * Blur commits the entry and ends the edit. A flagged entry reverts, or stays flagged under keepFlagOnBlur.
   */
  private onBlur(): void {
    this.pendingPointerSelection = null;
    this.commitText( this.displayedText, true );
    this.setEditing( false );
  }

  /**
   * The element accumulated a user edit (typing, paste, cut, undo), so mirror it. Any edit is a step toward
   * correcting a flagged entry, so the error colors clear.
   */
  private onInput(): void {
    this.setErrorShown( false );
    this.syncFromElement();
  }

  /**
   * Enter commits, Escape reverts, Up and Down and Page Up and Page Down step, and the other arrow keys are left to
   * the browser to move the caret. The caret moves as the browser's default action after this dispatch, and a held
   * key repeats keydowns without keyups, so the caret is synced on the next tick to track a held arrow key.
   *
   * @param domEvent - the key press
   * @param pointer - the Scenery pointer for a key press dispatched through the PDOM, null for one from the hidden
   *                  input used without a PDOM. A pointer reserves the arrow keys so they do not pan the zoomed-in sim.
   *                  Without a PDOM, the pan and zoom listener ignores keys typed into a text input on its own.
   */
  private onKeydown( domEvent: KeyboardEvent, pointer: Pointer | null ): void {
    const key = domEvent.key;

    // A single character without a modifier is typed text. Modified keys are shortcuts like copy and paste.
    const isTypedCharacter = key.length === 1 && !domEvent.ctrlKey && !domEvent.metaKey && !domEvent.altKey;
    const action = key === 'Backspace' ? { type: 'deleteBackward' as const } :
                   isTypedCharacter ? { type: 'insert' as const, text: key } :
                   null;
    if ( action && this.offerEdit( action ) ) {
      domEvent.preventDefault();
      this.syncCaretFromElement();
      return;
    }

    if ( key === 'Enter' ) {
      this.commitText( this.displayedText, false );
    }
    else if ( key === 'Escape' ) {

      // Revert to the value from when editing began. The browser only restores the previous value for Escape
      // in some contexts (e.g. inside a <form>), so handle it explicitly.
      this.restoreValueBeforeFlag();
      this.setErrorShown( false );
      this.setElementText( this.lastCommittedValue );
      this.syncCaretFromElement();
    }
    else if ( key === 'ArrowUp' || key === 'ArrowDown' || key === 'PageUp' || key === 'PageDown' ) {

      // Stepping replaces the browser's default for these keys (moving the caret to the ends of the text, or
      // scrolling the page), and must not pan the zoomed-in sim.
      domEvent.preventDefault();
      pointer?.reserveForKeyboardDrag();

      const step = ( key === 'PageUp' || key === 'PageDown' ) ? this.pageKeyboardStep :
                   domEvent.shiftKey ? this.shiftKeyboardStep :
                   this.keyboardStep;
      const direction = ( key === 'ArrowUp' || key === 'PageUp' ) ? 1 : -1;
      this.stepValue( direction * step );
    }
    else if ( KeyboardUtils.isArrowKey( domEvent ) ) {

      // Left/Right move the caret and must not pan the zoomed-in sim. This is the same intent mechanism
      // KeyboardListener uses to reserve keys for keyboard dragging.
      pointer?.reserveForKeyboardDrag();
    }

    stepTimer.runOnNextTick( () => {
      !this.isDisposed && this.syncCaretFromElement();
    } );
  }

  /**
   * Refuses edits that would make the text structurally invalid (a second decimal point, a misplaced sign, too many
   * decimal digits), so such text never appears in the field. The whole proposed text is classified, not just the
   * inserted characters, which is what catches "1.1.1". beforeinput (rather than keydown) also covers paste and
   * drag-drop, and fires before the element changes so its selection still describes where the insertion lands.
   *
   * @param domEvent - the pending edit
   */
  private onBeforeinput( domEvent: InputEvent ): void {
    const element = this.inputElement;
    if ( !element ) {
      return;
    }

    // Pasted text arrives through dataTransfer in some browsers. Deletions, undo, and redo carry no text and are
    // always allowed, since removing characters cannot make the grammar fail.
    const insertedText = domEvent.data ?? domEvent.dataTransfer?.getData( 'text/plain' ) ?? null;
    if ( insertedText === null ) {
      return;
    }

    const selectionStart = element.selectionStart ?? element.value.length;
    const selectionEnd = element.selectionEnd ?? selectionStart;
    const proposedText = element.value.slice( 0, selectionStart ) + insertedText + element.value.slice( selectionEnd );

    if ( this.refusesEntry( proposedText ) ) {
      domEvent.preventDefault();
    }
  }

  /**
   * Changes the value by a step and commits immediately, like a native number input. Used by keyboard stepping, and
   * available to hosts such as a spinner so that arrow buttons and arrow keys share one path. The step starts from
   * the number currently in the field, or from the committed value when the field's text is not a number (a lone
   * sign), or from the range minimum when there is no value at all. The result is rounded and clamped, so stepping never produces an out-of-range error, even under
   * the 'flag' behavior. The Escape baseline moves with each step, matching native behavior where arrow key changes
   * are not undone by Escape. Stepping does not count as a submit, and does nothing while the field is disabled.
   *
   * @param delta - the signed amount to add to the current value
   */
  public stepValue( delta: number ): void {
    if ( !this.enabledProperty.value ) {
      return;
    }

    const { numberText, suffix } = this.splitEntry( this.displayedText.trim() );
    const parsed = Number( numberText );
    const base = numberText.length > 0 && !isNaN( parsed ) ? parsed :
                 this.numberProperty.value ?? this.constraint.range.min;
    const previousValue = this.numberProperty.value;
    const steppedValue = this.constraint.constrainSteppedValue( base + delta );

    // A step keeps a typed suffix, which commits with the stepped number when it is complete.
    if ( this.entrySuffixRules && this.classifySuffix( suffix ) === 'acceptable' ) {
      this.entrySuffixRules.suffixProperty.value = suffix;
    }

    this.numberProperty.value = steppedValue;

    // Writing the element's value leaves the browser's caret at the end of the new text, which is also where a
    // native number input places it after a step.
    this.showCommittedValue();

    if ( steppedValue !== previousValue ) {
      this.soundGenerator?.playSoundForValueChange( steppedValue, previousValue ?? base );
      this.stepEmitter.emit();

      // A step from outside the field, such as a pointer press on a host's arrow button, is spoken here. A keyboard
      // step is not, since the field is focused and the screen reader reads the changed text on its own.
      !this.isFocused() && this.speakValue();
    }
  }

  /**
   * Releases references, timers, and DOM listeners.
   */
  public override dispose(): void {

    // Ending the edit first lets a keypad host see it end and release its keypad.
    this.keypadEditActive && this.closeKeypadEdit();
    this.disposeNumberField();
    this.submitEmitter.dispose();
    this.stepEmitter.dispose();
    this._keypadEditActiveProperty.dispose();
    this._editingProperty.dispose();
    super.dispose();

    // After the display, which formats with the suffix patterns until it is disposed.
    this.suffixPatterns && this.suffixPatterns.dispose();
  }

  /**
   * Focuses the field, beginning an edit. Without a PDOM this focuses the field's own hidden input, so the field can
   * be focused whether or not the sim supports interactive description.
   */
  public override focus(): void {
    const standaloneTextInput = this.ensureStandaloneTextInput();
    if ( standaloneTextInput ) {
      affirm( this.focusable, 'trying to set focus on a NumberField that is not focusable' );
      standaloneTextInput.focus();
    }
    else {
      super.focus();
    }
  }

  /**
   * Removes focus from the field, which commits the entry and ends the edit. Works with or without a PDOM, see focus.
   */
  public override blur(): void {
    this.standaloneTextInput ? this.standaloneTextInput.blur() : super.blur();
  }

  /**
   * Whether the field has focus, through its PDOM element or, without a PDOM, through its own hidden input.
   */
  public override isFocused(): boolean {
    return super.isFocused() || !!this.standaloneTextInput?.focused;
  }

  /**
   * Offers an edit to the client through interceptEdit, see the header. Used for typed keys and by an on-screen keypad.
   *
   * @param action - what the user did
   * @returns whether the client consumed the edit, in which case the field must not apply it
   */
  public offerEdit( action: NumberFieldEditAction ): boolean {
    if ( !this.interceptEditCallback ) {
      return false;
    }

    const { start, end } = this.getEntrySelection();
    return this.interceptEditCallback( {
      action: action,
      entryText: this.displayedText,
      selectionStart: start,
      selectionEnd: end
    } );
  }

  /**
   * Begins a keypad edit without focusing the element, see the header. Does nothing while already editing or
   * disabled.
   *
   * @param selection - 'all' selects the entry so the first key replaces it, and 'end' puts the caret after it so keys
   *                    add to it
   */
  public beginKeypadEdit( selection: 'all' | 'end' = 'all' ): void {
    if ( this.isEditing || !this.enabledProperty.value ) {
      return;
    }

    // The keypad edits the element's text, so without a PDOM the hidden input must exist first.
    this.ensureStandaloneTextInput();

    this._keypadEditActiveProperty.value = true;

    // A flagged entry kept from the last edit is not a value to revert to, see the focus listener.
    if ( !this.errorShown ) {
      this.lastCommittedValue = this.displayedText;
    }
    this.setEditing( true );
    pdomFocusProperty.lazyLink( this.keypadFocusListener );

    const length = this.displayedText.length;
    this.keypadSelection = selection === 'all' ? { start: 0, end: length } : { start: length, end: length };

    this.startCaretBlink();
    this.syncCaretFromElement();
  }

  /**
   * Commits the entry and ends the keypad edit. Under 'flag' an out-of-range entry does not commit, so the edit stays
   * open with the error shown, as Enter would. Does nothing unless a keypad edit is in progress.
   */
  public endKeypadEdit(): void {
    if ( this.keypadEditActive && this.commitText( this.displayedText, false ) ) {
      this.closeKeypadEdit();
    }
  }

  /**
   * Ends the keypad edit as leaving a focused field would, so under 'flag' an out-of-range entry reverts, or stays
   * flagged under keepFlagOnBlur. For a press
   * elsewhere, focus moving on, or a host closing its keypad. Does nothing unless a keypad edit is in progress.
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
    this.setEditing( false );
  }

  /**
   * Whether a keypad edit is in progress, see beginKeypadEdit. A host shows its keypad while this is true.
   */
  public get keypadEditActiveProperty(): TReadOnlyProperty<boolean> {
    return this._keypadEditActiveProperty;
  }

  /**
   * Whether an edit is in progress, either focused or keypad. Becomes false once the edit ends and its entry has
   * committed or reverted. A client can use this to style the field's surroundings while it is edited.
   */
  public get editingProperty(): TReadOnlyProperty<boolean> {
    return this._editingProperty;
  }

  /**
   * Inserts text at the caret, replacing any selection, the way a keystroke would. The result must be structurally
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
   * Returns the keypad layout that offers exactly the keys this field's entry rules allow, for an on-screen keypad. A
   * sign key appears only when negatives are allowed, and a decimal point key only when decimals are allowed.
   */
  public getKeypadLayout(): ( Key | null )[][] {
    const allowsNegative = this.constraint.allowsNegative;
    const allowsDecimals = this.constraint.allowsDecimals;
    return allowsNegative && allowsDecimals ? Keypad.PositiveAndNegativeFloatingPointLayout :
           allowsNegative ? Keypad.PositiveAndNegativeIntegerLayout :
           allowsDecimals ? Keypad.PositiveFloatingPointLayout :
           Keypad.PositiveIntegerLayout;
  }

  /**
   * Creates a text showing the field's range, e.g. "0–100", for a design that displays the allowed range near the
   * field. The caller places it and owns it. It follows the range Property and the locale, uses the field's number
   * formatting unless formatMin or formatMax say otherwise, inherits the field's font, and shares the field's
   * visibility, see the options type. It shows bare numbers, no units. Units belong in the field's value pattern.
   *
   * @param providedOptions
   */
  public createRangeText( providedOptions?: NumberFieldRangeTextOptions ): Text {

    const options = optionize<NumberFieldRangeTextOptions, RangeTextSelfOptions, TextOptions>()( {
      formatMin: min => this.formatValue( min ),
      formatMax: max => this.formatValue( max ),
      font: this.valueText.font,

      // The range text is part of the control, so it shows exactly when the field does.
      visibleProperty: this.visibleProperty
    }, providedOptions );

    // The pattern, e.g. "0–100", follows the locale along with the range.
    const stringProperty = new DerivedProperty( [ this.rangeProperty, SceneryPhetFluent.numberField.rangePatternStringProperty ],
      ( range, pattern ) => StringUtils.wrapLTR( StringUtils.fillIn( pattern, {
        min: options.formatMin( range.min ),
        max: options.formatMax( range.max )
      } ) ) );

    const rangeText = new Text( stringProperty, options );
    rangeText.disposeEmitter.addListener( () => stringProperty.dispose() );
    return rangeText;
  }

  /**
   * Returns the spoken unit of the number Property's PhetUnit, when it has one and the display shows it. Units that
   * come from a valuePattern are not known here, see the accessibleUnits option.
   *
   * @param numberProperty - the Property whose units are spoken
   */
  private getUnitAccessibleSymbol( numberProperty: TProperty<number | null> ): TReadOnlyProperty<string> | null {
    const showsUnit = numberProperty instanceof ReadOnlyProperty && numberProperty.units !== null &&
                      typeof numberProperty.units !== 'string' && this.visualValuePatternProperty === numberProperty.units.visualSymbolPatternStringProperty;
    return showsUnit && numberProperty.units.accessibleSymbolStringProperty ? numberProperty.units.accessibleSymbolStringProperty : null;
  }

  /**
   * The accessible paragraph holds the units, see the accessibleUnits option, so it cannot be set from outside.
   */
  public override setAccessibleParagraph( accessibleParagraph: PDOMValueType ): void {
    affirm( false, 'NumberField uses the accessible paragraph for its units, see accessibleUnits' );
  }

  /**
   * The accessible paragraph holds the units, see the accessibleUnits option, so it cannot be set from outside.
   */
  public override setAccessibleParagraphContent( accessibleParagraphContent: PDOMValueType ): void {
    affirm( false, 'NumberField uses the accessible paragraph for its units, see accessibleUnits' );
  }

  /**
   * Sets the number text fill, for the formatted value and for the entry text and caret shown while editing, since a
   * native input draws its caret in the text color. Becomes the fill the error colors restore.
   */
  public override setNumberFill( fill: TPaint ): void {
    super.setNumberFill( fill );
    this.normalTextFill = fill;
    this.caretNode.fill = fill;
    if ( !this.errorShown ) {
      this.editText.fill = fill;
    }
  }

  /**
   * Whether the field is showing its editing visuals, either because the element is focused or a keypad edit is in
   * progress.
   */
  private get isEditing(): boolean {
    return this.focused || this.keypadEditActive;
  }

  /**
   * Whether a keypad edit is in progress, see beginKeypadEdit.
   */
  private get keypadEditActive(): boolean {
    return this._keypadEditActiveProperty.value;
  }

  /**
   * The entry as it is drawn, with its digits grouped when the field groups digits, and its suffix as markup.
   */
  private get drawnEntryText(): string {
    return this.groupEntryDigits ? groupDigits( this.displayedText ) : this.toEntryMarkup( this.displayedText );
  }

  /**
   * Returns the current selection of the entry text. This is the element's selection while it is focused, otherwise
   * the selection kept for the keypad edit, otherwise a caret at the end.
   */
  private getEntrySelection(): { start: number; end: number } {
    const element = this.inputElement;

    if ( this.focused && element && element.selectionStart !== null ) {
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
    if ( this.refusesEntry( proposedText ) ) {
      return false;
    }

    if ( this.focused ) {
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
   * Returns the hidden native input element. This is the PDOM primary sibling when there is one, otherwise the
   * field's own hidden input once it exists, otherwise null. The PDOM element must not be cached. Scenery recreates
   * PDOM elements when accessible content changes, so look it up at each point of use.
   */
  private get inputElement(): HTMLInputElement | null {
    return ( this.pdomInstances[ 0 ]?.peer?.primarySibling as HTMLInputElement | undefined ) ||
           this.standaloneTextInput?.element ||
           null;
  }

  /**
   * Returns the field's own hidden input, creating it the first time it is needed. Returns null when the field has a
   * PDOM element, or is not on any Display, or is on a Display that has a PDOM. Called when the field begins an edit,
   * since a field may not be on a Display when it is constructed. A Display's PDOM support is fixed when it is
   * created, so once the hidden input exists it stays.
   */
  private ensureStandaloneTextInput(): StandaloneTextInputElement | null {
    if ( this.standaloneTextInput || this.pdomInstances.length > 0 ) {
      return this.standaloneTextInput;
    }

    const displays = this.getConnectedDisplays();
    if ( displays.length === 0 || displays.some( display => display.isAccessible() ) ) {
      return null;
    }

    this.standaloneTextInput = new StandaloneTextInputElement( this, displays, {
      focus: () => this.onFocus(),
      blur: () => this.onBlur(),
      input: () => this.onInput(),
      keydown: event => this.onKeydown( event, null ),
      keyup: () => this.syncCaretFromElement(),
      beforeinput: event => this.onBeforeinput( event )
    } );
    return this.standaloneTextInput;
  }

  /**
   * Sets an attribute or JavaScript property on the hidden input element, whether that is the PDOM element or the
   * field's own hidden input.
   *
   * @param attribute - the attribute or property name
   * @param value - the value to set
   * @param type - whether to set an attribute or a JavaScript property
   */
  private setInputAttribute( attribute: string, value: string | boolean | number, type: 'attribute' | 'property' ): void {
    this.setPDOMAttribute( attribute, value, { type: type } );
    this.standaloneTextInput?.setAttribute( attribute, value, type );
  }

  /**
   * Swaps between the display's formatted value and the raw entry text. The formatted value stays in the scene graph
   * while hidden so the display's own layout is undisturbed. The entry text picks up the background's current inner
   * width on each swap, since the background resizes with the formatted strings. Leaving the edit also hides the
   * caret and selection and stops the blink. A flag kept after the edit keeps the entry text shown.
   *
   * @param editing - whether the field is being edited
   */
  private setEditing( editing: boolean ): void {
    this.setEntryShown( editing || this.errorShown );

    if ( editing ) {
      this.editText.maxWidth = this.getInnerWidth();
      this.renderEntry();
    }
    else {
      this.stopCaretBlink();
      this.caretNode.visible = false;
      this.selectionNode.visible = false;
    }

    this._editingProperty.value = editing;
  }

  /**
   * Sets the field's text in all mirrored places. These are the entry text, the persistent inputValue (so Scenery
   * restores the text if the element is recreated), and the live element. The direct element write covers the case
   * where the inputValue setter short-circuits because the stored value is unchanged (e.g. reverting an uncommitted
   * entry back to the already-stored value).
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
   * comes from the empty-text anchor instead. The digits are wrapped as a left-to-right run so that a trailing point
   * or a leading minus stays where it was typed in a right-to-left locale, where the bidi algorithm would otherwise
   * move a separator that is not between two digits to the other side of the number.
   */
  private renderEntry(): void {
    this.editText.string = this.entryPrefix + StringUtils.wrapLTR( this.drawnEntryText ) + this.entrySuffix;
    this.alignInBackground( this.editText, this.backgroundNode, this.align );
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
   * Mirrors the element's caret and selection into the Scenery rendering. A selection highlight is shown while the
   * selection is non-empty, and a caret with its blink restarted while it is empty. Called at every point the caret
   * can have moved, which is input, keyup, focus, and a tick after focus and keydown.
   */
  private syncCaretFromElement(): void {
    const element = this.inputElement;

    if ( !element || !this.isEditing ) {
      return;
    }

    affirm( element.value === this.displayedText, 'Scenery mirror out of sync with the hidden element' );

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
      this.caretNode.setRect( this.getXForCharacterIndex( selectionStart ), 0, CARET_WIDTH, textHeight );
      this.caretNode.centerY = centerY;

      // A moving caret is always shown immediately, restarting the blink phase, matching native caret behavior.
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
   * index. The digits are always a left-to-right run, so the caret is the width of the preceding digits from where
   * that run begins. In a left-to-right layout the run begins after the prefix. In a right-to-left layout the runs
   * are placed right to left, so the text after the digits in the string is drawn to their left and the run begins
   * after it. The caret therefore always lands within the entry, never in the units. When the digits are grouped, the
   * preceding digits are measured with their separators, and at a group boundary the caret sits before the separator.
   * Accounts for the scale that maxWidth may have applied to the entry text.
   *
   * @param index - character index into the entry text, 0 through length
   */
  private getXForCharacterIndex( index: number ): number {
    const scale = this.editText.getScaleVector().x;
    const drawnText = this.drawnEntryText;
    const digits = this.groupEntryDigits ? drawnText.substring( 0, NumberField.getGroupedIndex( drawnText, index ) ) :
                   this.toEntryMarkup( this.displayedText.substring( 0, index ) );

    if ( this.rtlLayout ) {

      // Measured inside the same embedding as the entry, so the neutral space beside the unit lands on the same side.
      this.scratchText.string = RTL_EMBEDDING + this.entrySuffix;
      const runLeft = this.getEditTextLeft() + this.scratchText.width * scale;
      this.scratchText.string = digits;
      return runLeft + this.scratchText.width * scale;
    }

    this.scratchText.string = this.entryPrefix + digits;
    return this.getEditTextLeft() + this.scratchText.width * scale;
  }

  /**
   * Returns where a caret in the entry's plain digits falls once its digits are grouped, so that the caret and selection
   * can be drawn in the grouped text. The caret follows the character before it, so at a group boundary it sits before
   * the separator.
   *
   * @param groupedText - the entry with its digits grouped
   * @param index - a caret index into the entry's plain digits, 0 through its length
   * @returns the caret index into the grouped text
   */
  private static getGroupedIndex( groupedText: string, index: number ): number {
    let groupedIndex = 0;
    for ( let plainIndex = 0; plainIndex < index && groupedIndex < groupedText.length; groupedIndex++ ) {
      if ( groupedText[ groupedIndex ] !== DIGIT_GROUP_SEPARATOR ) {
        plainIndex++;
      }
    }
    return groupedIndex;
  }

  /**
   * Applies a pointer's selection, either the caret at a character index or everything for 'all'. Goes to the element
   * while it is focused, and to the keypad edit's own selection otherwise, since selecting in an unfocused element
   * would focus it.
   *
   * @param selection - a caret index, or 'all'
   */
  private applySelection( selection: 'all' | number ): void {
    const element = this.inputElement;
    const length = this.displayedText.length;

    if ( this.focused && element ) {
      selection === 'all' ? element.select() : element.setSelectionRange( selection, selection );
    }
    else {
      this.keypadSelection = selection === 'all' ? { start: 0, end: length } : { start: selection, end: selection };
    }
    this.syncCaretFromElement();
  }

  /**
   * Returns the entry character index whose boundary is nearest to an x-position, for placing the caret from a
   * pointer. The inverse of getXForCharacterIndex, by measuring each boundary in turn. Entries are short, so the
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

    this.alignInBackground( this.emptyTextAnchor, this.backgroundNode, this.align );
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
   * Applies a committed entry. Resolves the text through the entry rules, updates the number Property when a value
   * results, and resets the entry text to the plain form of what was committed. Text that is not a number reverts
   * the field to the Property's current value without a submit, as does an empty entry when the field does not allow
   * empty. Called on Enter and blur.
   *
   * An out-of-range value (only reported under the 'flag' behavior) is not committed. While the edit continues,
   * the entry is left in place with the error colors and a spoken explanation so the user can correct it. When the
   * edit is ending there is no opportunity to correct it, so the field reverts instead, unless keepFlagOnBlur keeps
   * the flag. Under keepFlagOnBlur the number Property is null while the flag stands.
   *
   * @param text - the raw entry at the time of the commit
   * @param editEnding - whether the edit session is ending with this commit (blur), as opposed to Enter pressed with
   *                     the field still in its edit
   * @returns whether the field settled on a committed value, false when an out-of-range entry was left for correction
   */
  private commitText( text: string, editEnding: boolean ): boolean {

    // An incomplete suffix reverts, like text that is not a number.
    const { numberText, suffix } = this.splitEntry( text );
    const resolution = this.classifySuffix( suffix ) === 'acceptable' ? this.constraint.resolveCommit( numberText ) :
                       { type: 'revert' as const };

    if ( resolution.type === 'outOfRange' && ( !editEnding || this.keepFlagOnBlur ) ) {

      // Enter explains the refusal every time it is pressed. Leaving the field explains it only if the user has not
      // heard it for this entry, since it is the last chance before focus moves on. The sound follows the same rule.
      const explainsRefusal = !editEnding || !this.errorShown;
      this.setErrorShown( true );
      this.holdValueForFlag();

      if ( explainsRefusal ) {
        this.outOfRangeSoundPlayer?.play();
        this.speakContextResponse( this.outOfRangeContextResponse );
      }
      return false;
    }

    const valueBeforeCommit = this.numberProperty.value;
    const commits = resolution.type === 'value' || resolution.type === 'clamped' || ( resolution.type === 'empty' && this.allowEmpty );

    // The suffix is set first, so the number Property's listeners see the whole entry.
    if ( commits && this.entrySuffixRules ) {
      this.entrySuffixRules.suffixProperty.value = suffix;
    }
    if ( resolution.type === 'value' || resolution.type === 'clamped' ) {
      this.numberProperty.value = resolution.value;
    }
    else if ( commits ) {
      this.numberProperty.value = null;
    }
    else {

      // A revert goes back to the value from before a flag, not to the null held for it.
      this.restoreValueBeforeFlag();
    }
    this.showCommittedValue();

    // Confirm what was committed while the user is still in the field, since rounding or clamping may have changed
    // what they typed. Once focus has moved elsewhere, a changed value speaks only its context response.
    if ( !editEnding ) {
      this.speakValue();

      // Explain why the value differs from what was typed. Leaving the field stays quiet, since a response after
      // focus moves on is heard out of order.
      if ( resolution.type === 'clamped' ) {
        this.speakContextResponse( resolution.end === 'max' ?
                                   SceneryPhetFluent.a11y.numberField.clampedToMaxContextResponseStringProperty :
                                   SceneryPhetFluent.a11y.numberField.clampedToMinContextResponseStringProperty );
      }
    }
    else if ( this.accessibleContextResponse !== null && this.numberProperty.value !== valueBeforeCommit ) {
      this.addAccessibleContextResponse( this.accessibleContextResponse, { responseGroup: 'numberField-context' } );
      this.voicingSpeakContextResponse( { contextResponse: Utterance.alertableToText( this.accessibleContextResponse ) } );
    }

    // Enter plays the submit sound for every commit, as feedback for the key press. Leaving the field plays it only
    // when the value changes, so tabbing through the field stays quiet. An entry that cannot commit is discarded, so it
    // plays the sound for its refusal instead.
    if ( commits ) {
      ( !editEnding || this.numberProperty.value !== valueBeforeCommit ) && this.submitSoundPlayer?.play();
    }
    else {
      ( resolution.type === 'outOfRange' ? this.outOfRangeSoundPlayer : this.rejectedInputSoundPlayer )?.play();
    }

    commits && this.submitEmitter.emit( this.numberProperty.value );
    return true;
  }

  /**
   * Refuses entry text that the rules do not allow, with a sound and a context response that says why. Successive
   * refusals share a response group, so fast typing does not queue them up.
   *
   * @param proposedText - the entry text as it would read if the pending edit were applied
   * @returns whether the edit was refused
   */
  private refusesEntry( proposedText: string ): boolean {
    const classification = this.classifyEntry( proposedText );
    if ( classification !== 'invalid' && classification !== 'outOfRange' ) {
      return false;
    }

    this.rejectedInputSoundPlayer?.play();
    this.speakContextResponse( classification === 'outOfRange' ?
                               SceneryPhetFluent.a11y.numberField.rejectedEntryContextResponseStringProperty :
                               SceneryPhetFluent.a11y.numberField.invalidEntryContextResponseStringProperty,
      'numberField-refusal' );
    return true;
  }

  /**
   * Speaks a context response through description and voicing.
   *
   * @param contextResponse - the response to speak
   * @param responseGroup - successive description responses in the same group replace each other
   */
  private speakContextResponse( contextResponse: TAlertable, responseGroup?: string ): void {
    this.addAccessibleContextResponse( contextResponse, { responseGroup: responseGroup } );
    this.voicingSpeakContextResponse( { contextResponse: Utterance.alertableToText( contextResponse ) } );
  }

  /**
   * Speaks the object response for the committed value, and the context response when there is one, through
   * description and voicing. Successive description responses of each kind share a group, so repeated values replace
   * each other rather than queueing up.
   */
  private speakValue(): void {
    this.addAccessibleObjectResponse( this.accessibleObjectResponse, { responseGroup: 'numberField-value' } );
    if ( this.accessibleContextResponse !== null ) {
      this.addAccessibleContextResponse( this.accessibleContextResponse, { responseGroup: 'numberField-context' } );
    }
    this.voicingSpeakObjectResponse( {
      objectResponse: Utterance.alertableToText( this.accessibleObjectResponse ),
      contextResponse: this.accessibleContextResponse === null ? null : Utterance.alertableToText( this.accessibleContextResponse )
    } );
  }

  /**
   * Shows the committed value as the entry, clearing any error and making it the value Escape reverts to.
   */
  private showCommittedValue(): void {
    this.numberHeldForFlag = false;
    this.setErrorShown( false );
    const formatted = this.formatEntry( this.numberProperty.value );
    this.setElementText( formatted );
    this.lastCommittedValue = formatted;
    this.isEditing && this.syncCaretFromElement();
  }

  /**
   * Shows the number Property's value in place of any entry, clearing a flag. Unlike a commit, this does not move the
   * Property, so it is for when the Property changed from outside the field.
   */
  private showPropertyValue(): void {
    this.numberHeldForFlag = false;
    this.setErrorShown( false );
    this.setElementText( this.formatEntry( this.numberProperty.value ) );
    this.lastCommittedValue = this.displayedText;
    this.isEditing && this.syncCaretFromElement();
  }

  /**
   * Discards a flagged entry and shows the number Property's value. A change to the number Property clears a flag on
   * its own, but setting a Property to the value it already has does not notify. Call this when resetting or starting
   * over with a Property that may already be null, such as a game answer under keepFlagOnBlur. Does nothing when no
   * flag is shown.
   */
  public clearFlag(): void {
    this.errorShown && this.showPropertyValue();
  }

  /**
   * Sets the number Property to null for a flag under keepFlagOnBlur, remembering the value it held so that Escape or
   * a revert can put it back. Does nothing without keepFlagOnBlur, or when the Property is already held for a flag.
   */
  private holdValueForFlag(): void {
    if ( this.keepFlagOnBlur && !this.numberHeldForFlag ) {
      this.valueBeforeFlag = this.numberProperty.value;

      // Marked held before the write, so the Property listener knows this null is the field's own.
      this.numberHeldForFlag = true;
      this.numberProperty.value = null;
    }
  }

  /**
   * Puts back the value the number Property held before a flag set it to null. Does nothing when the Property is not
   * held for a flag.
   */
  private restoreValueBeforeFlag(): void {
    if ( this.numberHeldForFlag ) {
      this.numberHeldForFlag = false;
      this.numberProperty.value = this.valueBeforeFlag;
    }
  }

  /**
   * Switches the field between its normal and out-of-range error colors. Outside an edit, the entry text shows while
   * the error does, since the formatted value cannot show an entry that was not committed.
   *
   * @param shown - whether the error colors are shown
   */
  private setErrorShown( shown: boolean ): void {
    this.errorShown = shown;
    this.editText.fill = shown ? this.errorTextColor : this.normalTextFill;
    this.setBackgroundFill( shown ? this.errorBackgroundColor : this.normalBackgroundFill );
    this.setBackgroundStroke( shown ? this.errorBorderColor : this.normalBackgroundStroke );
    this.setEntryShown( this.isEditing || shown );
  }

  /**
   * Swaps between the display's formatted value and the entry text.
   *
   * @param shown - whether the entry text is shown in place of the formatted value
   */
  private setEntryShown( shown: boolean ): void {

    // Hide with opacity instead of visibility. Firefox does not repaint SVG text whose fill changed while it was hidden.
    // See https://github.com/phetsims/scenery-phet/issues/995
    this.valueText.opacity = shown ? 0 : 1;
    this.editText.opacity = shown ? 1 : 0;
  }

  /**
   * Returns the plain entry text for a numeric value, digits, sign, and decimal point only, with the entry decimal
   * places applied. This is what the hidden element holds and what the user sees while editing. The display's own
   * formatting, with units and patterns, takes over when editing ends.
   *
   * @param value - the numeric value to format, or null for no value
   */
  private formatValue( value: number | null ): string {
    return value === null ? '' : toFixed( value, this.decimalPlaces );
  }

  /**
   * Returns the entry text for a value, which is its plain number text followed by the committed suffix.
   *
   * @param value - the numeric value to format, or null for no value
   */
  private formatEntry( value: number | null ): string {
    return this.formatValue( value ) + ( this.entrySuffixRules ? this.entrySuffixRules.suffixProperty.value : '' );
  }

  /**
   * Splits entry text into the number the entry rules judge and the suffix after it. The number is the leading run of
   * characters a number can contain, so the suffix is empty for an entry of only a number. A lone minus sign before
   * a suffix belongs to the suffix, so a client can give it a meaning, like the -1 of "-x".
   *
   * @param text - the entry text
   */
  private splitEntry( text: string ): { numberText: string; suffix: string } {
    const numberText = /^[-\d.]*/.exec( text )![ 0 ];
    return numberText === '-' && text.length > 1 ? { numberText: '', suffix: text } :
           { numberText: numberText, suffix: text.slice( numberText.length ) };
  }

  /**
   * Classifies in-progress entry text, with the number judged by the entry rules and the suffix by the client. The
   * entry takes the more severe classification of its two parts.
   *
   * @param text - the entry text as it would read if the pending edit were applied
   */
  private classifyEntry( text: string ): EntryClassification {
    const { numberText, suffix } = this.splitEntry( text );
    const classifications = [ this.constraint.classify( numberText ), this.classifySuffix( suffix ) ];

    return classifications.includes( 'invalid' ) ? 'invalid' :
           classifications.includes( 'outOfRange' ) ? 'outOfRange' :
           classifications.includes( 'intermediate' ) ? 'intermediate' :
           'acceptable';
  }

  /**
   * Classifies the suffix of an entry. No suffix is always acceptable, and any suffix is invalid for a field that does
   * not allow one.
   *
   * @param suffix - the text after the number
   */
  private classifySuffix( suffix: string ): EntryClassification {
    return suffix.length === 0 ? 'acceptable' :
           this.entrySuffixRules ? this.entrySuffixRules.classify( suffix ) :
           'invalid';
  }

  /**
   * Returns the text that draws entry text, which is the number as typed followed by the suffix's markup.
   *
   * @param text - the entry text, or a prefix of it
   */
  private toEntryMarkup( text: string ): string {
    const toMarkup = this.entrySuffixRules?.toMarkup;
    if ( !toMarkup ) {
      return text;
    }

    const { numberText, suffix } = this.splitEntry( text );
    return suffix.length > 0 ? numberText + toMarkup( suffix ) : numberText;
  }

  /**
   * Creates the patterns for a field with an entry suffix. An edit draws the entry inside the client's value pattern.
   * The display formats with a pattern that adds the committed suffix after the value.
   *
   * @param valuePattern - the client's value pattern, or undefined for the bare placeholder
   * @param entrySuffix - the client's suffix rules
   */
  private static createSuffixPatterns( valuePattern: NumberDisplayOptions['valuePattern'], entrySuffix: NumberFieldEntrySuffix ): SuffixPatterns {
    const pattern = valuePattern ?? SunConstants.VALUE_NAMED_PLACEHOLDER;
    affirm( typeof pattern === 'string' || isTReadOnlyProperty<string>( pattern ),
      'An entry suffix needs a value pattern that is a string or a Property' );

    const ownedEntryPatternProperty = typeof pattern === 'string' ? new Property( pattern ) : null;
    const entryPatternProperty = ownedEntryPatternProperty ?? pattern as TReadOnlyProperty<string>;
    const toMarkup = entrySuffix.toMarkup ?? ( ( suffix: string ) => suffix );

    const displayPatternProperty = new DerivedProperty( [ entryPatternProperty, entrySuffix.suffixProperty ],
      ( entryPattern, suffix ) => entryPattern.replace( SunConstants.VALUE_NAMED_PLACEHOLDER,
        SunConstants.VALUE_NAMED_PLACEHOLDER + toMarkup( suffix ) ) );

    return {
      entryPatternProperty: entryPatternProperty,
      displayPatternProperty: displayPatternProperty,
      dispose: () => {
        displayPatternProperty.dispose();
        ownedEntryPatternProperty && ownedEntryPatternProperty.dispose();
      }
    };
  }
}

sceneryPhet.register( 'NumberField', NumberField );
