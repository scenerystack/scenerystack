// Copyright 2026, University of Colorado Boulder

/**
 * A field for entering a number by typing or with an on-screen keypad, rendered entirely by Scenery. A standard,
 * hidden PDOM <input> is the real typing surface and the accessible representation (native semantics: screen reader
 * typing echo, value announcement, forms mode), while Scenery draws everything visible - background, value text,
 * blinking caret, and selection highlight - by mirroring the element's value and selection. Prototype for
 * https://github.com/phetsims/scenery-phet/issues/982.
 *
 * This design deliberately avoids making the native element visible (explored on the 982-dom-input* branches),
 * which required invasive changes to PDOM styling, stacking, and input systems, and fought iOS keyboard behavior.
 * Scoping to numbers makes the mirror tractable: short strings, no IME, no wrapping.
 *
 * Input routing:
 * - Desktop typing: mouse press or Tab focuses the hidden element; keystrokes edit it natively; Scenery-dispatched
 *   'input'/'keydown'/'keyup' events keep the mirror and caret in sync. The number Property updates only when the
 *   user commits (Enter or blur); Escape reverts to the value when editing began.
 * - Keyboard stepping: Up/Down arrows change the value by a step (Shift for a finer step, Page Up/Down for a coarser
 *   one) and commit immediately, like a native number input or spinbutton. Home and End keep their native caret
 *   movement.
 * - Touch/pen: presses focus the element like a mouse press, so the mobile soft keyboard appears. iOS dismisses that
 *   keyboard when it cannot reveal the focused element, so touch entry is unreliable on iOS for now. An on-screen
 *   keypad overlay that opens on touch instead of focusing may be added later, see
 *   https://github.com/phetsims/scenery-phet/issues/982.
 * - Screen readers: the element is a real textbox in the PDOM. Known limitation: VoiceOver/TalkBack touch
 *   activation focuses the element, so the mobile soft keyboard appears for SR users - needs SR testing.
 *
 * The caret/selection mirror reads element.selectionStart/End at deterministic sync points (input, keyup, focus,
 * and a frame after keydown for key-repeat) rather than relying on selectionchange event support. Keyboard and this
 * component's own calls are the only mutation sources - the hidden element receives no pointer input.
 *
 * PhET-iO instrumentation, Voicing, i18n number formatting (locale decimal separators), and general text entry are
 * intentionally out of scope while this is a prototype.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import stepTimer from '../../axon/js/stepTimer.js';
import type { TimerListener } from '../../axon/js/Timer.js';
import TProperty from '../../axon/js/TProperty.js';
import Range from '../../dot/js/Range.js';
import { toFixed } from '../../dot/js/util/toFixed.js';
import optionize from '../../phet-core/js/optionize.js';
import StringUtils from '../../phetcommon/js/util/StringUtils.js';
import KeyboardUtils from '../../scenery/js/accessibility/KeyboardUtils.js';
import type { InteractiveHighlightingOptions } from '../../scenery/js/accessibility/voicing/InteractiveHighlighting.js';
import InteractiveHighlighting from '../../scenery/js/accessibility/voicing/InteractiveHighlighting.js';
import Font from '../../scenery/js/util/Font.js';
import type { NodeOptions } from '../../scenery/js/nodes/Node.js';
import Node from '../../scenery/js/nodes/Node.js';
import Rectangle from '../../scenery/js/nodes/Rectangle.js';
import Text from '../../scenery/js/nodes/Text.js';
import TPaint from '../../scenery/js/util/TPaint.js';
import NumberEntryConstraint, { OutOfRangeBehavior } from './NumberEntryConstraint.js';
import PhetFont from './PhetFont.js';
import sceneryPhet from './sceneryPhet.js';

type SelfOptions = {

  // When provided, committed values are clamped into this range. A range that excludes negatives also refuses a
  // typed minus sign and omits the keypad's sign key.
  range?: Range | null;

  // Number of decimal places shown for the value, or null to display it with default number-to-string conversion.
  // Also limits how many decimal digits can be typed, and removes the decimal point from typing and the keypad when 0.
  decimalPlaces?: number | null;

  // Font for the value text.
  font?: Font;

  // Colors for the field. Painted by Scenery, so all TPaint types (including color Properties) work.
  textColor?: TPaint;
  backgroundColor?: TPaint;
  borderColor?: TPaint;

  // Maximum number of characters that can be entered, or null for no limit. Limits both typed entry and keypad
  // entry, so the value text cannot shrink unreadably to satisfy maxWidth. Programmatic values (e.g. a formatted
  // commit) are not limited.
  maxCharacters?: number | null;

  // What happens when a committed value is outside the range, see NumberEntryConstraint. Under 'flag', the field
  // keeps the entry and shows the error colors below until the user corrects it, presses Escape, or leaves the field.
  outOfRangeBehavior?: OutOfRangeBehavior;

  // Colors while the field shows an out-of-range error, see outOfRangeBehavior. The fill and text sit inside the
  // border so they stay distinguishable from the focus highlight drawn around it.
  errorTextColor?: TPaint;
  errorBackgroundColor?: TPaint;
  errorBorderColor?: TPaint;

  // Corner radius of the background, in local coordinates.
  cornerRadius?: number;

  // Size of the field in local coordinates.
  fieldWidth?: number;
  fieldHeight?: number;

  // Called with the committed (parsed, clamped, formatted) text when the user commits: on Enter, blur, or keypad
  // submission.
  onSubmit?: ( ( value: string ) => void ) | null;

  // When true, focusing the field selects its entire contents - the common convention for fields whose value is
  // usually replaced rather than edited.
  selectOnFocus?: boolean;

  // How far Up/Down arrows, Shift plus arrows, and Page Up/Down move the value. Named to match the slider keyboard
  // options so a control can hand the same values to both. Steps are rounded to decimalPlaces after applying, so a
  // step finer than the allowed precision has no effect.
  // TODO: Are we sure we want Shift and Page Up/Down stepping here? Up/Down arrows are conventional for a number
  //  input, the finer and coarser steps are not. See https://github.com/phetsims/scenery-phet/issues/982
  keyboardStep?: number;
  shiftKeyboardStep?: number;
  pageKeyboardStep?: number;

  // The ARIA role of the hidden element. 'spinbutton' describes a numeric value with a range, and exposes the range
  // and the committed value through aria-valuemin, aria-valuemax, and aria-valuenow. 'textbox' is the element's
  // native role, with no numeric semantics.
  // TODO: We are not sure this flexibility is wanted. Discuss with TS after AT testing, see
  //  https://github.com/phetsims/scenery-phet/issues/982
  accessibleRole?: 'textbox' | 'spinbutton';
};

type ParentOptions = InteractiveHighlightingOptions & NodeOptions;

export type NumberFieldOptions = SelfOptions & ParentOptions;

// Horizontal space between the background edge and the value text, in local coordinates.
const X_MARGIN = 5;

// The blink period of the caret while idle, matching typical operating system caret timing.
const CARET_BLINK_INTERVAL = 0.5; // seconds

// Spoken when a committed value is refused as out of range under the 'flag' behavior.
// TODO: Localize once the out-of-range design settles, see https://github.com/phetsims/scenery-phet/issues/982
const OUT_OF_RANGE_RESPONSE_PATTERN = 'Out of range. Enter a number between {{min}} and {{max}}.';

export default class NumberField extends InteractiveHighlighting( Node ) {

  // The number synchronized with the field, updated on commit.
  private readonly numberProperty: TProperty<number>;

  // The entry rules built from the range, decimal places, and character limit. Decides which typed text is refused
  // and what a commit resolves to.
  private readonly constraint: NumberEntryConstraint;

  // Step sizes for keyboard stepping, see the matching options.
  private readonly keyboardStep: number;
  private readonly shiftKeyboardStep: number;
  private readonly pageKeyboardStep: number;

  // The client's commit callback, see options.onSubmit.
  private readonly onSubmitCallback: ( ( value: string ) => void ) | null;

  // The field's height in local coordinates (see options.fieldHeight), retained for vertically centering the text.
  private readonly fieldHeight: number;

  // The field's background, whose fill and stroke switch between the normal and error colors.
  private readonly background: Rectangle;

  // Colors for the normal and error states, see the matching options.
  private readonly textColor: TPaint;
  private readonly backgroundColor: TPaint;
  private readonly borderColor: TPaint;
  private readonly errorTextColor: TPaint;
  private readonly errorBackgroundColor: TPaint;
  private readonly errorBorderColor: TPaint;

  // The Scenery-rendered mirror of the hidden element's text.
  private readonly valueText: Text;

  // Highlights the selected character range while the element has a non-empty selection (e.g. select-on-focus).
  private readonly selectionNode: Rectangle;

  // The blinking caret, visible while the element is focused with an empty selection.
  private readonly caretNode: Rectangle;

  // Measures substring widths to convert a caret index into an x-position, reused to avoid per-sync Text creation.
  private readonly scratchText: Text;

  // The text currently mirrored in valueText - the single source for rendering and for commit when the element is
  // unavailable. Kept identical to the hidden element's value (asserted at sync points).
  private displayedText: string;

  // Whether the hidden element currently has real DOM focus, tracked through Scenery's focus/blur events.
  private elementFocused = false;

  // The value the field reverts to on Escape: the value when editing began, updated on each commit.
  private lastCommittedValue: string;

  // The active caret-blink interval, or null while not blinking. Null-guarded so blur and dispose can both clear.
  private blinkListener: TimerListener | null = null;

  private readonly disposeNumberField: () => void;

  /**
   * @param numberProperty - the number synchronized with the field, updated on commit (Enter, blur, or keypad)
   * @param providedOptions
   */
  public constructor( numberProperty: TProperty<number>, providedOptions?: NumberFieldOptions ) {

    const options = optionize<NumberFieldOptions, SelfOptions, ParentOptions>()( {
      range: null,
      decimalPlaces: null,
      maxCharacters: null,
      font: new PhetFont( 16 ),
      textColor: 'black',
      backgroundColor: 'white',
      borderColor: 'rgb(80,80,80)',
      outOfRangeBehavior: 'clamp',
      // A dark red for text keeps contrast high on the pale fill, and a medium red border reads as a warning
      // without competing with the magenta focus highlight the way an orange-red does.
      errorTextColor: 'rgb(161,28,22)',
      errorBackgroundColor: 'rgb(253,236,234)',
      errorBorderColor: 'rgb(206,55,47)',
      cornerRadius: 3,
      fieldWidth: 150,
      fieldHeight: 30,
      onSubmit: null,
      selectOnFocus: true,
      keyboardStep: 1,
      shiftKeyboardStep: 0.1,
      pageKeyboardStep: 10,
      accessibleRole: 'spinbutton',
      disabledOpacity: 0.5,

      // The hidden element is a real <input type="text"> - its native semantics are the accessible representation.
      // type="number" is avoided because it does not support the selection API that the caret mirror depends on,
      // reads back an empty value while the text is invalid, and filters keys differently across browsers.
      // inputmode is set below instead.
      tagName: 'input',
      inputType: 'text',
      focusable: true,
      cursor: 'text'
    }, providedOptions );

    // The native textbox role needs no attribute. Only the spinbutton role is set explicitly.
    if ( options.accessibleRole === 'spinbutton' ) {
      options.ariaRole = 'spinbutton';
    }

    super( options );

    this.numberProperty = numberProperty;
    this.constraint = new NumberEntryConstraint( {
      range: options.range,
      decimalPlaces: options.decimalPlaces,
      maxCharacters: options.maxCharacters,
      outOfRangeBehavior: options.outOfRangeBehavior
    } );
    this.onSubmitCallback = options.onSubmit;
    this.keyboardStep = options.keyboardStep;
    this.shiftKeyboardStep = options.shiftKeyboardStep;
    this.pageKeyboardStep = options.pageKeyboardStep;
    this.fieldHeight = options.fieldHeight;
    this.textColor = options.textColor;
    this.backgroundColor = options.backgroundColor;
    this.borderColor = options.borderColor;
    this.errorTextColor = options.errorTextColor;
    this.errorBackgroundColor = options.errorBackgroundColor;
    this.errorBorderColor = options.errorBorderColor;
    this.displayedText = this.formatValue( numberProperty.value );
    this.lastCommittedValue = this.displayedText;

    this.background = new Rectangle( 0, 0, options.fieldWidth, options.fieldHeight, {
      cornerRadius: options.cornerRadius,
      fill: options.backgroundColor,
      stroke: options.borderColor
    } );

    // Standard text-selection blue. Behind the text so glyphs stay readable.
    this.selectionNode = new Rectangle( 0, 0, 1, options.fieldHeight - 8, {
      fill: 'rgb( 179, 215, 255 )',
      visible: false,
      centerY: options.fieldHeight / 2
    } );

    this.valueText = new Text( this.displayedText, {
      font: options.font,
      fill: options.textColor,
      maxWidth: options.fieldWidth - 2 * X_MARGIN
    } );

    this.caretNode = new Rectangle( 0, 0, 1.5, options.fieldHeight - 10, {
      fill: options.textColor,
      visible: false,
      centerY: options.fieldHeight / 2
    } );

    this.children = [ this.background, this.selectionNode, this.valueText, this.caretNode ];
    this.layoutValueText();

    this.scratchText = new Text( '', { font: options.font } );

    // The hidden element's persistent state. inputValue is always set imperatively with a primitive: a
    // Property-valued inputValue routes through a full PDOM content rebuild on every change, while the imperative
    // path is a granular element.value write (guarded against caret-collapsing rewrites in PDOMPeer).
    this.inputValue = this.displayedText;

    // Text entry is sim data, not web-form data, so suppress browser assistance that would obscure or alter it.
    // autocomplete also opts out of browser session restore, which would repopulate the field across page reloads.
    this.setPDOMAttribute( 'autocomplete', 'off' );
    this.setPDOMAttribute( 'spellcheck', false );
    this.setPDOMAttribute( 'autocapitalize', 'off' );

    // Hints mobile browsers to show a numeric keyboard for contexts that do focus the element (e.g. screen reader
    // users), without the constraints of type="number".
    this.setPDOMAttribute( 'inputmode', 'decimal' );

    // The spinbutton role expects the range as attributes. Without a range the bounds are simply unstated.
    if ( options.accessibleRole === 'spinbutton' && options.range ) {
      this.setPDOMAttribute( 'aria-valuemin', options.range.min );
      this.setPDOMAttribute( 'aria-valuemax', options.range.max );
    }

    // Marks the element for EventContext.isDOMInputActive, which suppresses global hotkeys while typing here.
    this.setPDOMAttribute( 'data-scenery-allow-input', 'true' );

    // The browser enforces the entry limit natively for typing, paste, and drag-drop.
    if ( options.maxCharacters !== null ) {
      this.setPDOMAttribute( 'maxlength', options.maxCharacters );
    }

    this.addInputListener( {

      // Any press focuses the hidden element to begin typing.
      down: () => {
        if ( this.focusable ) {
          this.focus();
        }
      },

      focus: () => {
        this.elementFocused = true;
        this.lastCommittedValue = this.displayedText;

        const element = this.inputElement;
        if ( element && options.selectOnFocus ) {
          element.select();
        }

        this.startCaretBlink();
        this.syncFromElement();
      },

      blur: () => {
        this.elementFocused = false;
        this.stopCaretBlink();
        this.commitText( this.displayedText, true );

        this.caretNode.visible = false;
        this.selectionNode.visible = false;
      },

      // The element accumulated a user edit (typing, paste, cut, undo) - mirror it. Any edit is a step toward
      // correcting a flagged entry, so the error border clears.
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

    // External changes to the number Property update the field, unless the user is mid-edit - their in-progress
    // text would be destroyed, and their own commit will resynchronize when editing ends. The spinbutton value
    // attribute always follows the Property, since it describes the committed value rather than the entry text.
    const numberPropertyListener = ( value: number ) => {
      if ( !this.elementFocused ) {
        this.setElementText( this.formatValue( value ) );
        this.lastCommittedValue = this.displayedText;
      }

      if ( options.accessibleRole === 'spinbutton' ) {
        this.setPDOMAttribute( 'aria-valuenow', value );
      }
    };
    numberProperty.link( numberPropertyListener );

    // Block text entry while disabled with readOnly rather than the native disabled property - disabled would
    // remove the element from the browser's tab order, and PhET's convention keeps disabled components in traversal
    // order (Scenery already conveys the disabled state with aria-disabled, see ParallelDOM.pdomInputEnabledListener
    // and https://github.com/phetsims/sun/issues/519).
    const enabledListener = ( enabled: boolean ) => {
      this.setPDOMAttribute( 'readOnly', !enabled, { type: 'property' } );
    };
    this.enabledProperty.link( enabledListener );

    this.disposeNumberField = () => {
      document.removeEventListener( 'beforeinput', documentBeforeinputListener, true );
      numberProperty.unlink( numberPropertyListener );
      this.enabledProperty.unlink( enabledListener );
      this.stopCaretBlink();
    };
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
   * Sets the field's text in all mirrored places: the Scenery text, the persistent inputValue (so Scenery restores
   * the text if the element is recreated), and the live element. The direct element write covers the case where the
   * inputValue setter short-circuits because the stored value is unchanged (e.g. reverting an uncommitted entry
   * back to the already-stored value).
   *
   * @param text - the text to show in the field
   */
  private setElementText( text: string ): void {
    this.displayedText = text;
    this.valueText.string = text;
    this.layoutValueText();

    this.inputValue = text;

    const element = this.inputElement;
    if ( element && element.value !== text ) {
      element.value = text;
    }
  }

  /**
   * Positions the value text against the left margin, vertically centered. Re-run after every string change because
   * maxWidth rescaling moves the text's bounds. Skipped while the text is empty, whose bounds are not positionable.
   */
  private layoutValueText(): void {
    if ( this.valueText.bounds.isFinite() ) {
      this.valueText.left = X_MARGIN;
      this.valueText.centerY = this.fieldHeight / 2;
    }
  }

  /**
   * Mirrors the element's current value into the Scenery rendering and the persistent inputValue, then syncs the
   * caret. Called for Scenery-dispatched 'input' events and on focus.
   */
  private syncFromElement(): void {
    const element = this.inputElement;

    if ( element ) {
      if ( element.value !== this.displayedText ) {
        this.displayedText = element.value;
        this.valueText.string = element.value;
        this.layoutValueText();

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

    if ( !element || !this.elementFocused ) {
      return;
    }

    assert && assert( element.value === this.displayedText, 'Scenery mirror out of sync with the hidden element' );

    const selectionStart = element.selectionStart === null ? this.displayedText.length : element.selectionStart;
    const selectionEnd = element.selectionEnd === null ? selectionStart : element.selectionEnd;

    if ( selectionStart !== selectionEnd ) {
      const startX = this.getXForCharacterIndex( selectionStart );
      const endX = this.getXForCharacterIndex( selectionEnd );

      this.selectionNode.rectWidth = endX - startX;
      this.selectionNode.x = startX;
      this.selectionNode.visible = true;
      this.caretNode.visible = false;
    }
    else {
      this.selectionNode.visible = false;
      this.caretNode.x = this.getXForCharacterIndex( selectionStart );

      // A moving caret is always shown immediately, restarting the blink phase - matching native caret behavior.
      this.caretNode.visible = true;
      this.startCaretBlink();
    }
  }

  /**
   * Returns the x-position (in local coordinates) of the caret when placed before the character at the given index,
   * by measuring the width of the preceding substring. Accounts for the scale that maxWidth may have applied to the
   * value text.
   *
   * @param index - character index into the displayed text, 0 through length
   */
  private getXForCharacterIndex( index: number ): number {
    this.scratchText.string = this.displayedText.substring( 0, index );

    // X_MARGIN is where layoutValueText places the text's left edge (also correct while the text is empty, when
    // the Text node itself has no positionable bounds).
    return X_MARGIN + this.scratchText.width * this.valueText.getScaleVector().x;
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
   * results, and reformats the field to the canonical form of what was committed. Text that is not a number reverts
   * the field to the Property's current value. The client's onSubmit receives the normalized text. Called on Enter
   * and blur.
   *
   * An out-of-range value (only reported under the 'flag' behavior) is not committed. While the edit continues,
   * the entry is left in place with an error border and a spoken explanation so the user can correct it. When the
   * edit is ending there is no opportunity to correct it, so the field reverts instead.
   *
   * @param text - the raw entry at the time of the commit
   * @param editEnding - whether the edit session is ending with this commit (blur), as opposed to Enter pressed with
   *                     the field still focused
   */
  private commitText( text: string, editEnding: boolean ): void {
    const resolution = this.constraint.resolveCommit( text );

    if ( resolution.type === 'outOfRange' && !editEnding ) {
      this.setErrorShown( true );
      this.addAccessibleContextResponse( StringUtils.fillIn( OUT_OF_RANGE_RESPONSE_PATTERN, {
        min: this.formatValue( this.constraint.range!.min ),
        max: this.formatValue( this.constraint.range!.max )
      } ) );
      return;
    }

    if ( resolution.type === 'value' ) {
      this.numberProperty.value = resolution.value;
    }

    this.setErrorShown( false );
    const formatted = this.formatValue( this.numberProperty.value );

    this.setElementText( formatted );
    this.lastCommittedValue = formatted;
    this.elementFocused && this.syncCaretFromElement();

    this.onSubmitCallback && this.onSubmitCallback( formatted );
  }

  /**
   * Changes the value by a keyboard step and commits immediately, like a native number input. The step starts from
   * the number currently in the field, or from the committed value when the field's text is not a number (empty,
   * or a lone sign). The result is rounded and clamped, so stepping never produces an out-of-range error, even under
   * the 'flag' behavior. The Escape baseline moves with each step, matching native behavior where arrow key changes
   * are not undone by Escape. Stepping does not count as a submit.
   *
   * @param delta - the signed amount to add to the current value
   */
  private stepValue( delta: number ): void {
    const parsed = Number( this.displayedText.trim() );
    const base = this.displayedText.trim().length > 0 && !isNaN( parsed ) ? parsed : this.numberProperty.value;

    this.numberProperty.value = this.constraint.constrainValue( base + delta );

    this.setErrorShown( false );
    const formatted = this.formatValue( this.numberProperty.value );
    this.setElementText( formatted );
    this.lastCommittedValue = formatted;

    // Writing the element's value leaves the browser's caret at the end of the new text, which is also where a
    // native number input places it after a step.
    this.syncCaretFromElement();
  }

  /**
   * Switches the field between its normal and out-of-range error colors.
   *
   * @param shown - whether the error colors are shown
   */
  private setErrorShown( shown: boolean ): void {
    this.valueText.fill = shown ? this.errorTextColor : this.textColor;
    this.background.fill = shown ? this.errorBackgroundColor : this.backgroundColor;
    this.background.stroke = shown ? this.errorBorderColor : this.borderColor;
  }

  /**
   * Releases references, timers, and DOM listeners.
   */
  public override dispose(): void {
    this.disposeNumberField();
    super.dispose();
  }

  /**
   * Returns the display string for a numeric value, applying the decimalPlaces option when provided.
   *
   * @param value - the numeric value to format
   */
  private formatValue( value: number ): string {
    const decimalPlaces = this.constraint.decimalPlaces;
    return decimalPlaces === null ? `${value}` : toFixed( value, decimalPlaces );
  }
}

sceneryPhet.register( 'NumberField', NumberField );
