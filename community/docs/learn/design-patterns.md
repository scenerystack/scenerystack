# Design Patterns

A few patterns appear in almost everything built with SceneryStack. This guide builds one small example, a ball that you
can lift and drop, and uses it to explain them. The code blocks follow on from each other.

## Model and view

Keep what is true separate from how it looks.

- The **model** holds the state and the rules. It uses real units such as meters and seconds, and it never refers to the
  view.
- The **view** draws the model and handles input. When someone drags the ball, the view changes the model, and the
  drawing follows.

You can then test the rules without a screen, or show the same model in two places. In a simulation, each
[Screen](../reference/api/sim/Screen.md) creates one model and one view. Files usually go in `model/` and `view/` folders
for each screen.

Here is the model of a ball. It falls unless someone is holding it.

```ts
import { BooleanProperty, DerivedProperty, type TReadOnlyProperty } from 'scenerystack/axon';
import { Vector2, Vector2Property } from 'scenerystack/dot';

class Ball {
  public static readonly RADIUS = 0.1; // meters

  public readonly positionProperty: Vector2Property; // center of the ball, in meters
  public readonly isHeldProperty = new BooleanProperty( false );
  public readonly heightProperty: TReadOnlyProperty<number>; // from the ground to the bottom of the ball, in meters
  private speed = 0; // meters per second, downward

  public constructor( position: Vector2 ) {
    this.positionProperty = new Vector2Property( position );
    this.heightProperty = new DerivedProperty( [ this.positionProperty ], position => position.y - Ball.RADIUS );
  }

  // Called for each animation frame, with the elapsed time in seconds
  public step( dt: number ): void {
    if ( this.isHeldProperty.value || this.heightProperty.value <= 0 ) {
      this.speed = 0;
    }
    else {
      this.speed += 9.8 * dt;
      const { x, y } = this.positionProperty.value;
      this.positionProperty.value = new Vector2( x, Math.max( y - this.speed * dt, Ball.RADIUS ) );
    }
  }
}
```

## Properties and observers

The view learns about changes by observing properties. `link` calls your function right away with the current value, and
again after each change, so the view starts out correct and stays that way.

- Store each fact once. `heightProperty` is a `DerivedProperty` because it follows from the position. A second ordinary
  property could disagree with the first.
- Assign a new value to report a change. Modifying the `Vector2` inside a property notifies nobody.
- Expose a `TReadOnlyProperty` when other code should observe a value but not set it.
- Use an `Emitter` for something that happens at a moment and has no lasting value, such as a collision.

See [Emitters and Properties](emitters-and-properties.md) for the details.

## Model-view transform

The model measures in meters, with up as positive. The screen measures in view units, with down as positive. A
[ModelViewTransform2](../reference/api/phetcommon/ModelViewTransform2.md) converts between them in one place.

```ts
import { ModelViewTransform2 } from 'scenerystack/phetcommon';

const modelViewTransform = ModelViewTransform2.createSinglePointScaleInvertedYMapping(
  Vector2.ZERO, // the ground, at the origin of the model...
  new Vector2( 512, 500 ), // ...appears here in the view
  200 // view units per meter
);
```

Use `modelToViewPosition` for a point and `modelToViewDeltaX` for a length. The `viewToModel` methods go the other way.
Share one transform among everything in the same scene, and use it even while the mapping is simple. Changing the scale
later is then a single edit.

## Options

SceneryStack constructors take the few things they always need as parameters, and everything else in an options object.
Follow the same pattern in your own components, so that people can set `scale` or `visibleProperty` on yours too.

This is the view of the ball. [optionize](../reference/api/phet-core/optionize.md) combines the defaults with the options
that were provided, and TypeScript reports a missing default.

```ts
import { combineOptions, optionize, type StrictOmit } from 'scenerystack/phet-core';
import { Circle, Node, type NodeOptions, RichDragListener, Text } from 'scenerystack/scenery';
import { AccessibleDraggableOptions } from 'scenerystack/scenery-phet';

type SelfOptions = {
  label?: string; // drawn on the ball
};
type BallNodeOptions = SelfOptions & StrictOmit<NodeOptions, 'children'>;

class BallNode extends Node {
  public readonly dragListener: RichDragListener;

  public constructor( ball: Ball, modelViewTransform: ModelViewTransform2, providedOptions?: BallNodeOptions ) {
    const options = optionize<BallNodeOptions, SelfOptions, NodeOptions>()( {
      label: '',
      cursor: 'pointer',
      accessibleName: 'Ball'
    }, providedOptions );

    const circle = new Circle( modelViewTransform.modelToViewDeltaX( Ball.RADIUS ), { fill: 'crimson' } );
    const text = new Text( options.label, { fill: 'white', center: circle.center } );

    super( combineOptions<NodeOptions>( { children: [ circle, text ] }, AccessibleDraggableOptions, options ) );

    ball.positionProperty.link( position => {
      this.translation = modelViewTransform.modelToViewPosition( position );
    }, { disposer: this } );

    this.dragListener = new RichDragListener( {
      positionProperty: ball.positionProperty,
      transform: modelViewTransform,
      start: () => { ball.isHeldProperty.value = true; },
      end: () => { ball.isHeldProperty.value = false; },
      keyboardDragListenerOptions: { dragDelta: 20, shiftDragDelta: 5 }
    } );
    this.addInputListener( this.dragListener );
    this.addDisposable( this.dragListener );
  }
}
```

- `SelfOptions` lists only the options this class adds. The rest come from the parent class.
- `StrictOmit` removes `children`, because the class sets it.
- In JavaScript, spread the provided options over the defaults with `{ label: '', ...providedOptions }`.

## Dispose

JavaScript frees an object when nothing refers to it any more. Each time you observe a property, the property refers to
your listener. If the property lives longer than the observer, the observer can never be freed.

| Situation | What to do |
| :-- | :-- |
| Both exist for as long as the application does | Nothing |
| A short-lived object only observes its own parts | Nothing, because they are freed together |
| A short-lived object observes something it was given | Stop observing when you dispose of it |

`BallNode` observes a ball that it was given, so it cleans up in the two easiest ways.

- `{ disposer: this }` removes the listener when the node is disposed. It works with `link`, `lazyLink`, an emitter's
  `addListener` and a node's `addInputListener`.
- `addDisposable` disposes of the parts that the node created.

For anything else, override `dispose`, do your own cleanup, then call `super.dispose()`. Dispose of whatever you create
while the application is running. Removing a node from its parent only hides it.

## Creating objects by dragging

Suppose that dragging from an icon creates a new ball. The model decides which balls exist, and the view keeps up.

```ts
import { createObservableArray } from 'scenerystack/axon';

const balls = createObservableArray<Ball>();
const ballNodes = new Map<Ball, BallNode>();
const ballLayer = new Node();

balls.addItemAddedListener( ball => {
  const ballNode = new BallNode( ball, modelViewTransform );
  ballNodes.set( ball, ballNode );
  ballLayer.addChild( ballNode );
} );

balls.addItemRemovedListener( ball => {
  ballNodes.get( ball )!.dispose();
  ballNodes.delete( ball );
} );
```

The person is still pressing on the icon when the ball appears. Forward that press to the new ball, so that one gesture
creates it and drags it. From the keyboard, create the ball and move the focus to it.

```ts
import { DragListener } from 'scenerystack/scenery';

const icon = new Circle( 20, { fill: 'crimson', cursor: 'pointer', tagName: 'button', accessibleName: 'Add Ball' } );

const addBall = ( viewPosition: Vector2 ): BallNode => {
  const ball = new Ball( modelViewTransform.viewToModelPosition( viewPosition ) );
  balls.push( ball );
  return ballNodes.get( ball )!;
};

// Mouse and touch
icon.addInputListener( DragListener.createForwardingListener( event => {
  const ballNode = addBall( ballLayer.globalToLocalPoint( event.pointer.point ) );
  ballNode.dragListener.dragListener.press( event, ballNode );
} ) );

// Keyboard and screen readers
icon.addInputListener( {
  click: () => addBall( new Vector2( 512, 300 ) ).focus()
} );
```

To delete a ball, call `balls.remove( ball )`. The model changes first, then the listener above disposes of the node.

## More examples

- [Demo Simulation](examples/demo-simulation.md) has exercises that use these patterns.
- [Keyboard Input](../accessibility/keyboard-input.md) and
  [Screen Reader Descriptions](../accessibility/screen-reader-descriptions.md) cover the accessible side of the view.
