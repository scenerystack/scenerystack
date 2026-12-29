# Highlights

An interactive highlight outlines a control when a pointer moves over it. A focus highlight shows where keyboard
input will go. Try both on the bicycle in [Accessible Highlights](../learn/tutorials/accessible-interaction.md#accessible-highlights).
Move the pointer across the controls, then press Tab.

## Enable interactive highlights

Pass a boolean property to the display so that a preference can turn highlights on and off while the application runs.

```ts
import { BooleanProperty } from 'scenerystack/axon';
import { Display, Node } from 'scenerystack/scenery';

const highlightsProperty = new BooleanProperty( true );
const root = new Node();
const display = new Display( root, {
  interactiveHighlightsEnabledProperty: highlightsProperty
} );
document.body.appendChild( display.domElement );
display.initializeEvents();
```

Use your application's existing display and update loop if you already have one. Set
`highlightsProperty.value` to `false` to turn off pointer highlights.

In a simulation made from a SceneryStack template, highlights are supported by default, and people turn them on in the
Visual tab of Preferences. Add `?interactiveHighlightsInitiallyEnabled` to the URL to start with them on. To leave the
feature out, pass `supportsInteractiveHighlights: false` to `init` in `src/init.ts`.

## Highlight a custom control

Many Sun controls already support interactive highlights. For a custom control, apply the
[InteractiveHighlighting](../reference/api/scenery/InteractiveHighlighting.md) trait to the node that handles
input. For example, a round target can use the following base class.

```ts
import { Circle, InteractiveHighlighting } from 'scenerystack/scenery';

class Target extends InteractiveHighlighting( Circle ) {
  public constructor() {
    super( 22, { fill: 'orange' } );
  }
}
```

## Highlight a group

For a composite control, group the visual children in an
[InteractiveHighlightingNode](../reference/api/scenery/InteractiveHighlightingNode.md). Attach the input listener
to that node so the outline surrounds the whole control.

```ts
import { FireListener, InteractiveHighlightingNode, Text } from 'scenerystack/scenery';

const target = new InteractiveHighlightingNode( {
  children: [ new Text( 'Start' ) ],
  tagName: 'button',
  accessibleName: 'Start'
} );
target.addInputListener( new FireListener( { fire: () => console.log( 'Start' ) } ) );
```

## Custom highlights

By default, the interactive highlight follows the focus highlight. Assign `focusHighlight` to change both.
Set `interactiveHighlight` separately when the pointer should outline a different region.

- Use [HighlightFromNode](../reference/api/scenery/HighlightFromNode.md) for an outline that follows changing bounds.
- Use [HighlightPath](../reference/api/scenery/HighlightPath.md) for a specific shape. A fixed shape moves with
  its node. Update the shape when the geometry changes.

## Disabling interactive highlights

Set `interactiveHighlightEnabled` to `false` on a particular control to keep its pointer behavior without the
outline. For a purely decorative copy of a control, `pickable: false` also excludes it from pointer hit testing.

## Disposal

Dispose of the highlighting node when you retire the control. Dispose of any input listeners and custom
highlights your code owns when you finish using them.

## Potential pitfalls

Test the outline after resizing the window or changing the label. If it encloses a whole panel when only one
button responds, move the highlighting behavior to that button. If a highlight stays at the old size, check
whether the control uses a fixed path.
