# Keyboard Input

Someone may operate your application with a keyboard, a switch device or a screen reader. Keyboard support is the
foundation for all three, and is also called alternative input. To feel the goal, open
[Accessible Interaction](../learn/tutorials/accessible-interaction.md), put the mouse aside, and drive the bicycle with
Tab, the arrow keys and Space.

Simulations made from a SceneryStack template support keyboard input by default. In an application with its own `Display`,
call `display.initializeEvents()`.

## Make a node focusable

Sun components such as buttons, checkboxes and sliders are already focusable. For a custom control, choose the HTML
element that matches what it does. A `button` is focusable and tells a screen reader how to operate it.

```ts
import { Circle, FireListener } from 'scenerystack/scenery';

const lamp = new Circle( 20, {
  fill: 'gold',
  cursor: 'pointer',
  tagName: 'button',
  accessibleName: 'Lamp'
} );
lamp.addInputListener( new FireListener( { fire: () => console.log( 'toggled' ) } ) );
```

When no HTML element matches the interaction, start from
[AccessibleInteractiveOptions](../reference/api/scenery-phet/AccessibleInteractiveOptions.md), or
[AccessibleDraggableOptions](../reference/api/scenery-phet/AccessibleDraggableOptions.md) for something that can be
dragged. They make the node focusable and set the role that lets arrow keys through while a screen reader is running.

## Take a node out of the order

| Option | Tab key | Screen reader | Example |
| :-- | :-- | :-- | :-- |
| `focusable: false` | Skips the node | Can still read it | An object that is busy animating |
| `accessibleVisible: false` | Skips the node | Cannot find it | A control covered by an open panel |

### Disabled controls

Keep a disabled control in the traversal order, so that people can discover that it exists. Set `inputEnabled` or
`enabled` to `false`, and Scenery marks the element with `aria-disabled`. Changing `focusable` or `accessibleVisible`
hides the control without explaining that it is disabled.

## Traversal order

Traversal order is the order in which Tab visits the controls. By default it follows the order of the children, which
is also the order they are painted. Set `pdomOrder` to choose a different order without changing what is in front.

A [ScreenView](../reference/api/sim/ScreenView.md) sorts its content into a Play Area and a Control Area. The Play Area
always comes first. Set the order of each one, not of the `ScreenView` itself, which throws an error.

```ts
import { ScreenView } from 'scenerystack/sim';
import { Node } from 'scenerystack/scenery';

class LabScreenView extends ScreenView {
  public constructor( beaker: Node, faucet: Node, resetButton: Node ) {
    super();

    // Painting order
    this.addChild( faucet );
    this.addChild( beaker );
    this.addChild( resetButton );

    // Traversal order
    this.pdomPlayAreaNode.pdomOrder = [ beaker, faucet ];
    this.pdomControlAreaNode.pdomOrder = [ resetButton ];
  }
}
```

- Every node in a `pdomOrder` also needs a place in the scene graph, and can appear in only one `pdomOrder`.
- Children that you leave out come last. Put `null` in the array to place them somewhere else.
- Layout containers such as `HBox` and `VBox` rarely need a `pdomOrder`, because their children are already in
  reading order.
- A subclass can adjust an inherited order with `pdomOrderAppend`, `pdomOrderInsertBefore` or `pdomOrderInsertAfter`.

## Buttons

A node with `tagName: 'button'` receives a `click` event for Space, Enter and activation by a screen reader.
[FireListener](../reference/api/scenery/FireListener.md) and
[PressListener](../reference/api/scenery/PressListener.md) handle `click` along with mouse and touch, so the lamp above
needs no separate keyboard code.

## Dragging

[DragListener](../reference/api/scenery/DragListener.md) handles only pointers.
[RichDragListener](../reference/api/scenery/RichDragListener.md) combines it with a
[KeyboardDragListener](../reference/api/scenery/KeyboardDragListener.md), so that the arrow keys and W, A, S and D move
the same position.

```ts
import { Vector2, Vector2Property } from 'scenerystack/dot';
import { combineOptions } from 'scenerystack/phet-core';
import { Circle, type CircleOptions, RichDragListener } from 'scenerystack/scenery';
import { AccessibleDraggableOptions } from 'scenerystack/scenery-phet';

const positionProperty = new Vector2Property( new Vector2( 100, 100 ) );

const magnet = new Circle( 20, combineOptions<CircleOptions>( {}, AccessibleDraggableOptions, {
  fill: 'crimson',
  cursor: 'pointer',
  accessibleName: 'Magnet'
} ) );
positionProperty.link( position => { magnet.translation = position; } );

magnet.addInputListener( new RichDragListener( {
  positionProperty: positionProperty,
  keyboardDragListenerOptions: {
    dragDelta: 10,
    shiftDragDelta: 2
  }
} ) );
```

`dragDelta` moves in steps, and holding Shift takes the smaller steps. Use `dragSpeed` and `shiftDragSpeed` instead for
smooth motion, as in a game. In a simulation,
[SoundRichDragListener](../reference/api/scenery-phet/SoundRichDragListener.md) adds grab and release sounds.

### Dragging along a line

An object that moves along a line works best as a slider. A screen reader then announces its value, and Home, End, Page
Up and Page Down work too. Mix [AccessibleSlider](../reference/api/sun/AccessibleSlider.md) into the node. The second
argument is the position of the options in the constructor of the class you are extending.

```ts
import { NumberProperty, Property } from 'scenerystack/axon';
import { Range } from 'scenerystack/dot';
import { Orientation } from 'scenerystack/phet-core';
import { Node, type NodeOptions, Rectangle } from 'scenerystack/scenery';
import { AccessibleSlider, type AccessibleSliderOptions } from 'scenerystack/sun';

const altitudeRange = new Range( 0, 100 );
const altitudeProperty = new NumberProperty( 50, { range: altitudeRange } );

class Elevator extends AccessibleSlider( Node, 0 ) {
  public constructor() {
    const options: AccessibleSliderOptions & NodeOptions = {
      valueProperty: altitudeProperty,
      enabledRangeProperty: new Property( altitudeRange ),
      keyboardStep: 10,
      shiftKeyboardStep: 1,
      ariaOrientation: Orientation.VERTICAL,
      accessibleName: 'Elevator',
      createAriaValueText: value => `${value} meters`,
      children: [ new Rectangle( 0, 0, 40, 60, { fill: 'steelblue' } ) ]
    };
    super( options );
    altitudeProperty.link( altitude => { this.bottom = 300 - altitude; } );
  }
}
```

This covers the keyboard. Add a `DragListener` for the mouse and touch.

## Hotkeys

A [KeyboardListener](../reference/api/scenery/KeyboardListener.md) responds to keys while its node, or something inside
its node, has focus. `KeyboardListener.createGlobal` responds wherever the focus is, as long as the target can receive
input. Describe the keys with [HotkeyData](../reference/api/scenery/HotkeyData.md) to share one definition between the
listener and your help content.

```ts
import { HotkeyData, KeyboardListener, Node } from 'scenerystack/scenery';

const resetHotkeyData = new HotkeyData( {
  keys: [ 'alt+r' ],
  repoName: 'my-simulation',
  binderName: 'Reset',
  global: true
} );

const screenNode = new Node();
const resetListener = KeyboardListener.createGlobal( screenNode, {
  keyStringProperties: resetHotkeyData.keyStringProperties,
  fire: () => console.log( 'reset' )
} );
```

- Include Alt in a global hotkey that uses a letter, number or punctuation key. Screen readers use the plain keys
  themselves, and `HotkeyData` asserts this. It also avoids the
  [WCAG requirement](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) for shortcuts that use a
  single character.
- A global listener prevents the browser's own response to its keys. Pass `preventDefault: false` for keys such as
  the arrows, which a focused slider also needs.
- Dispose of a global listener when you finish with it.

## Other events

For other behavior, listen for the event itself. [Scenery Input](../learn/scenery-input.md) introduces listeners.

```ts
import { Node } from 'scenerystack/scenery';

const probe = new Node( { tagName: 'div', focusable: true, accessibleName: 'Probe' } );
probe.addInputListener( {
  focus: () => console.log( 'focused' ),
  blur: () => console.log( 'lost focus' )
} );
```

## Focus highlights

A focused node gets an outline around its bounds. Set `focusHighlight` to change it. See
[Custom highlights](highlights.md#custom-highlights) for the choices.

## Pan and zoom

When a simulation is zoomed in, it pans to keep the focused node in view. Give focus to the object that moves instead of
a large parent, so that the right thing stays on screen. To pan somewhere yourself, use
[animatedPanZoomSingleton](../reference/api/scenery/animatedPanZoomSingleton.md).

```ts
import { animatedPanZoomSingleton, Node } from 'scenerystack/scenery';

const showResult = ( resultNode: Node ) => {
  animatedPanZoomSingleton.listener.panToNode( resultNode, false );
};
```

## Keyboard shortcuts dialog

A simulation shows a keyboard button in its navigation bar when its screens provide help content. Pass
`createKeyboardHelpNode` to each [Screen](../reference/api/sim/Screen.md).

```ts
import { BasicActionsKeyboardHelpSection, TwoColumnKeyboardHelpContent } from 'scenerystack/scenery-phet';

const screenOptions = {
  createKeyboardHelpNode: () => new TwoColumnKeyboardHelpContent( [], [
    new BasicActionsKeyboardHelpSection( { withCheckboxContent: true } )
  ] )
};
```

Add your own sections for any hotkeys and unusual interactions.

## Toolboxes

Treat each icon in a toolbox as a button that creates a tool and moves the focus to it.
`RichDragListener.createForwardingListener` handles both the pointer and the keyboard for the icon. The
[toolbox pattern](https://github.com/scenerystack/scenerystack/blob/main/src/sun/doc/ToolboxPattern.md) describes the
interaction in detail, including how Escape returns a tool.

## Pitfalls

- Safari and macOS can skip controls when you press Tab. Turn on Keyboard navigation in the macOS Keyboard settings, and
  "Press Tab to highlight each item on a webpage" in Safari's Advanced settings.
- `ScreenView` adds its own children. Use `addChild`, because replacing `children` would remove them.

If a SceneryStack component does not work from the keyboard, please
[report it](https://github.com/scenerystack/scenerystack/issues).

## Learn more

- [Screen Reader Descriptions](screen-reader-descriptions.md)
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/), with the expected keys for common controls
