// Copyright 2026, University of Colorado Boulder

/**
 * A hidden text input that NumberField types into when its Display has no PDOM. With a PDOM, the field's primary
 * sibling is the text input. Without one there is no element at all, so the field creates one of these instead.
 * Everything that reads the element, such as caret mirroring, selection, character limits, undo, and paste, then
 * works the same in both cases.
 *
 * The element is appended to the document body. It is invisible and ignores the pointer, and the field draws
 * everything the user sees. Scenery does not dispatch events for an element outside the PDOM, so this forwards the
 * element's DOM events to the listeners it is given.
 *
 * It stands in for the primary sibling of the Node it is created for. It starts with that Node's PDOM attributes and
 * input value, and it loses focus when the PDOM would take focus from a primary sibling. That happens when the Node is
 * hidden or removed from its Display, and on a press outside the Node.
 *
 * Only NumberField uses this for now. Nothing here is specific to NumberField, so consider moving it to scenery when
 * another component needs a text input without a PDOM.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import PDOMPeer from '../../scenery/js/accessibility/pdom/PDOMPeer.js';
import PDOMUtils from '../../scenery/js/accessibility/pdom/PDOMUtils.js';
import type Display from '../../scenery/js/display/Display.js';
import type TInputListener from '../../scenery/js/input/TInputListener.js';
import type Node from '../../scenery/js/nodes/Node.js';
import DisplayedProperty from '../../scenery/js/util/DisplayedProperty.js';
import sceneryPhet from './sceneryPhet.js';

export type StandaloneTextInputListeners = {
  focus: () => void;
  blur: () => void;
  input: () => void;
  keydown: ( event: KeyboardEvent ) => void;
  keyup: () => void;
  beforeinput: ( event: InputEvent ) => void;
};

export default class StandaloneTextInputElement {

  // The hidden text input.
  public readonly element: HTMLInputElement;

  private readonly disposeStandaloneTextInputElement: () => void;

  /**
   * @param node - the Node whose primary sibling this stands in for
   * @param displays - the Displays showing the Node, none of which have a PDOM
   * @param listeners - receive the element's DOM events
   */
  public constructor( node: Node, displays: Display[], listeners: StandaloneTextInputListeners ) {
    this.element = document.createElement( 'input' );
    this.element.type = 'text';

    // Out of the tab order. Without a PDOM there is no keyboard navigation through the sim, so Tab from a field leaves
    // the sim rather than landing on whichever field's input happens to come next in the document.
    this.element.tabIndex = -1;

    // Marked for native browser handling, as Scenery marks a PDOM text input. Otherwise Scenery refuses the browser's
    // selection on the page, which breaks select-all, and treats keys typed here as hotkeys.
    this.element.dataset[ PDOMUtils.DATASET_ALLOW_INPUT ] = 'true';

    // Out of sight and out of the pointer's way. It stays in the layout, since a hidden or undisplayed element cannot
    // take focus. A fixed position keeps the browser from scrolling the page to it.
    Object.assign( this.element.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: '1px',
      height: '1px',
      padding: '0',
      border: '0',
      opacity: '0',
      pointerEvents: 'none'
    } );

    // Start with the attributes and value the primary sibling would have. Attributes that change later must be set
    // on this element as they change, since the PDOM has no notification for that.
    node.getPDOMAttributes().forEach( pdomAttribute => {
      const value = pdomAttribute.value;
      if ( pdomAttribute.options?.elementName === PDOMPeer.PRIMARY_SIBLING &&
           ( typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ) ) {
        this.setAttribute( pdomAttribute.attribute, value, pdomAttribute.options.type ?? 'attribute' );
      }
    } );
    this.element.value = `${node.inputValue ?? ''}`;

    const keydownListener = ( event: KeyboardEvent ) => listeners.keydown( event );
    const beforeinputListener = ( event: InputEvent ) => listeners.beforeinput( event );

    this.element.addEventListener( 'focus', listeners.focus );
    this.element.addEventListener( 'blur', listeners.blur );
    this.element.addEventListener( 'input', listeners.input );
    this.element.addEventListener( 'keydown', keydownListener );
    this.element.addEventListener( 'keyup', listeners.keyup );
    this.element.addEventListener( 'beforeinput', beforeinputListener );

    document.body.appendChild( this.element );

    // A primary sibling loses focus when its Node is hidden or removed from the Display.
    const displayedProperty = new DisplayedProperty( node );
    displayedProperty.lazyLink( displayed => {
      !displayed && this.blur();
    } );

    // Scenery prevents the browser's default for a press, so a press elsewhere does not move focus off the element on
    // its own. With a PDOM, Scenery clears focus on a press outside the focused Node, and this does the same.
    const displayDownListener: TInputListener = {
      down: event => {
        !event.trail.nodes.includes( node ) && this.blur();
      }
    };
    displays.forEach( display => display.addInputListener( displayDownListener ) );

    this.disposeStandaloneTextInputElement = () => {
      displayedProperty.dispose();
      displays.forEach( display => display.removeInputListener( displayDownListener ) );
      this.element.removeEventListener( 'focus', listeners.focus );
      this.element.removeEventListener( 'blur', listeners.blur );
      this.element.removeEventListener( 'input', listeners.input );
      this.element.removeEventListener( 'keydown', keydownListener );
      this.element.removeEventListener( 'keyup', listeners.keyup );
      this.element.removeEventListener( 'beforeinput', beforeinputListener );
      this.element.remove();
    };
  }

  /**
   * Whether the element has browser focus.
   */
  public get focused(): boolean {
    return document.activeElement === this.element;
  }

  /**
   * Gives the element browser focus, without scrolling the page to it.
   */
  public focus(): void {
    this.element.focus( { preventScroll: true } );
  }

  /**
   * Removes browser focus from the element. Does nothing while it is not focused.
   */
  public blur(): void {
    this.element.blur();
  }

  /**
   * Sets an attribute on the element, or a JavaScript property of it, the way the PDOM sets one on a primary sibling.
   *
   * @param attribute - the attribute or property name
   * @param value - the value to set
   * @param type - whether to set an attribute or a JavaScript property
   */
  public setAttribute( attribute: string, value: string | boolean | number, type: 'attribute' | 'property' ): void {
    if ( type === 'property' ) {
      ( this.element as unknown as Record<string, unknown> )[ attribute ] = value;
    }
    else {
      this.element.setAttribute( attribute, `${value}` );
    }
  }

  /**
   * Removes the element from the document and stops forwarding its events and following the Node.
   */
  public dispose(): void {
    this.disposeStandaloneTextInputElement();
  }
}

sceneryPhet.register( 'StandaloneTextInputElement', StandaloneTextInputElement );
