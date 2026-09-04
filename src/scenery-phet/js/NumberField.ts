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
 * - Touch/pen: presses open the client-provided KeypadOverlay instead of focusing - the element is never focused by
 *   touch, so the mobile soft keyboard never appears (iOS dismisses it when it cannot reveal the focused element).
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
import type KeypadOverlay from './keypad/KeypadOverlay.js';
import NumberEntryConstraint, { OutOfRangeBehavior } from './NumberEntryConstraint.js';
import PhetColorScheme from './PhetColorScheme.js';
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
  // keeps the entry and shows an error border until the user corrects it, presses Escape, or leaves the field.
  outOfRangeBehavior?: OutOfRangeBehavior;

  // Border color while the field shows an out-of-range error, see outOfRangeBehavior.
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

  // When provided, touch/pen presses open this on-screen keypad instead of focusing the element - focusing would
  // summon the mobile soft keyboard, which iOS dismisses when it cannot reveal the hidden element. The overlay is
  // owned by the client (typically one per ScreenView, shared by its fields) and added near the top of its scene
  // graph. When null, touch falls back to focusing.
  keypadOverlay?: KeypadOverlay | null;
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

  // The entry rules built from the range, decimal places, and character limit. Decides which typed text is refused,
  // what a commit resolves to, and how the keypad is configured, so typed and keypad entry follow one definition.
  private readonly constraint: NumberEntryConstraint;

  // The client's commit callback, see options.onSubmit.
  private readonly onSubmitCallback: ( ( value: string ) => void ) | null;

  // On-screen keypad opened by touch presses instead of focusing, see options.keypadOverlay.
  private readonly keypadOverlay: KeypadOverlay | null;

  // The field's height in local coordinates (see options.fieldHeight), retained for vertically centering the text.
  private readonly fieldHeight: number;

  // The field's background, whose stroke switches between the normal and error border colors.
  private readonly background: Rectangle;

  // Border colors for the normal and error states, see options.borderColor and options.errorBorderColor.
  private readonly borderColor: TPaint;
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
      errorBorderColor: PhetColorScheme.RED_COLORBLIND,
      cornerRadius: 3,
      fieldWidth: 150,
      fieldHeight: 30,
      onSubmit: null,
      selectOnFocus: true,
      keypadOverlay: null,
      disabledOpacity: 0.5,

      // The hidden element is a real <input type="text"> - its native semantics are the accessible representation.
      // type="number" is avoided because its validation quirks conflict with our commit model, and inputmode is set
      // below instead.
      tagName: 'input',
      inputType: 'text',
      focusable: true,
      cursor: 'text'
    }, providedOptions );

    super( options );

    this.numberProperty = numberProperty;
    this.constraint = new NumberEntryConstraint( {
      range: options.range,
      decimalPlaces: options.decimalPlaces,
      maxCharacters: options.maxCharacters,
      outOfRangeBehavior: options.outOfRangeBehavior
    } );
    this.onSubmitCallback = options.onSubmit;
    this.keypadOverlay = options.keypadOverlay;
    this.fieldHeight = options.fieldHeight;
    this.borderColor = options.borderColor;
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

    // Marks the element for EventContext.isDOMInputActive, which suppresses global hotkeys while typing here.
    this.setPDOMAttribute( 'data-scenery-allow-input', 'true' );

    // The browser enforces the entry limit natively for typing, paste, and drag-drop.
    if ( options.maxCharacters !== null ) {
      this.setPDOMAttribute( 'maxlength', options.maxCharacters );
    }

    this.addInputListener( {

      // Mouse presses focus the hidden element to begin typing. Touch/pen presses open the keypad when provided -
      // never focusing, so the mobile soft keyboard never appears.
      down: event => {
        if ( event.pointer.isTouchLike() && this.keypadOverlay && this.enabledProperty.value ) {
          this.beginKeypadEdit();
        }
        else if ( this.focusable ) {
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
        const key = ( event.domEvent! ).key;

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
        else if ( KeyboardUtils.isArrowKey( event.domEvent ) ) {

          // Arrow keys move the caret and must not pan the zoomed-in sim - the same intent mechanism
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
    // text would be destroyed, and their own commit will resynchronize when editing ends.
    const numberPropertyListener = ( value: number ) => {
      if ( !this.elementFocused ) {
        this.setElementText( this.formatValue( value ) );
        this.lastCommittedValue = this.displayedText;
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
   * the field to the Property's current value. The client's onSubmit receives the normalized text. Called on Enter,
   * blur, and keypad submission.
   *
   * An out-of-range value (only reported under the 'flag' behavior) is not committed. While the edit continues,
   * the entry is left in place with an error border and a spoken explanation so the user can correct it. When the
   * edit is ending there is no opportunity to correct it, so the field reverts instead.
   *
   * @param text - the raw entry at the time of the commit
   * @param editEnding - whether the edit session is ending with this commit (blur, or the keypad closing), as
   *                     opposed to Enter pressed with the field still focused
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
   * Opens the keypad overlay for a touch-initiated edit. The keypad streams the in-progress entry into the field
   * (the field is the value box - the overlay shows no separate readout) and commits through the same commitText
   * path as typed entry. The hidden element is never focused, so no soft keyboard appears.
   */
  private beginKeypadEdit(): void {
    const keypadOverlay = this.keypadOverlay!;

    keypadOverlay.beginEdit( {
      keypadLayout: this.constraint.getKeypadLayout(),
      keypadOptions: {
        accumulatorOptions: this.constraint.getAccumulatorOptions()
      },
      onEntryChanged: text => this.setElementText( text ),

      // The overlay closes as it commits, so this is always the end of the edit.
      onCommit: text => this.commitText( text, true ),
      setPanelPosition: panel => this.positionKeypadPanel( panel )
    } );
  }

  /**
   * Shows or hides the out-of-range error border.
   *
   * @param shown - whether the error border is shown
   */
  private setErrorShown( shown: boolean ): void {
    this.background.stroke = shown ? this.errorBorderColor : this.borderColor;
  }

  /**
   * Positions the keypad panel adjacent to this field, in the overlay's coordinate frame: centered horizontally on
   * the field, preferring above it (the soft-keyboard problem this feature replaces was worst for fields near the
   * bottom of the screen), and flipping below when above would extend past the top of the overlay's frame.
   *
   * @param panel - the keypad panel created by the overlay for this edit
   */
  private positionKeypadPanel( panel: Node ): void {
    const fieldBounds = this.keypadOverlay!.globalToLocalBounds( this.globalBounds );

    panel.centerX = fieldBounds.centerX;
    panel.bottom = fieldBounds.top - 10;

    if ( panel.top < 0 ) {
      panel.top = fieldBounds.bottom + 10;
    }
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
