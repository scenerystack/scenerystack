// Copyright 2026, University of Colorado Boulder

/**
 * Makes a set of buttons behave like a radio button group for the keyboard: the buttons are one stop in the focus
 * order, the arrow keys move focus between them, and a group highlight surrounds them while one has focus. Tab returns
 * to the button focused last.
 *
 * @author Agustín Vallejo (PhET Interactive Simulations)
 */

import Property from '../../../axon/js/Property.js';
import { TReadOnlyProperty } from '../../../axon/js/TReadOnlyProperty.js';
import KeyboardListener from '../listeners/KeyboardListener.js';
import Node from '../nodes/Node.js';
import scenery from '../scenery.js';

/**
 * @param groupNode - an ancestor of every button, which receives the arrow keys and draws the group highlight
 * @param buttons - the buttons, in the order the arrow keys visit them
 * @returns the button in the focus order, which is the one to focus to enter the group. Lives as long as the group.
 */
const addArrowKeyFocusGroup = ( groupNode: Node, buttons: Node[] ): TReadOnlyProperty<Node> => {
  const focusableButtonProperty = new Property<Node>( buttons[ 0 ] );
  focusableButtonProperty.link( focusableButton => buttons.forEach( button => { button.focusable = button === focusableButton; } ) );

  groupNode.groupFocusHighlight = true;
  groupNode.addInputListener( new KeyboardListener( {
    keys: [ 'arrowUp', 'arrowDown', 'arrowLeft', 'arrowRight' ] as const,
    fire: ( event, keysPressed ) => {
      const index = buttons.findIndex( button => button.focused );
      if ( index >= 0 ) {
        const delta = keysPressed === 'arrowUp' || keysPressed === 'arrowLeft' ? -1 : 1;
        focusableButtonProperty.value = buttons[ ( index + delta + buttons.length ) % buttons.length ];
        focusableButtonProperty.value.focus();
      }
    }
  } ) );

  return focusableButtonProperty;
};

scenery.register( 'addArrowKeyFocusGroup', addArrowKeyFocusGroup );
export default addArrowKeyFocusGroup;
