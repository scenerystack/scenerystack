# Screen Reader Descriptions

With good descriptions, someone can explore and operate a visual application by listening to it. This guide covers how
to describe controls and drawings, announce changes, and organize a screen. Read
[Scenery Accessibility](../learn/scenery-accessibility.md) for how a node creates HTML, and
[Keyboard Input](keyboard-input.md) for focus, traversal order and listeners.

## The parts of a description

| Part | What it does | Where it comes from |
| :-- | :-- | :-- |
| Name and role | Identifies a control | HTML elements in the Parallel DOM |
| State description | Says how things are now, whenever someone reads it | Text in the Parallel DOM |
| Object response | Says how the object being changed is different | `aria-valuetext`, or an alert |
| Context response | Says what else changed as a result | An alert |

Take a slider that heats a beaker of water. "Temperature, slider" is its name and role. "80 degrees" is the object
response. "Water starts to steam" is the context response. "The beaker is half full" is state description.

A drawing in SVG, Canvas or WebGL tells a screen reader almost nothing. For each node with accessible content, Scenery
also creates HTML elements in the same hierarchy as the scene graph. That HTML is the Parallel DOM, or PDOM. It is
another view of your model and another way to control it, so update it from the same properties as the drawing.

## Describe a drawing

Begin with these options. They create suitable HTML for you.

| Option | Use it for |
| :-- | :-- |
| `accessibleName` | What a control is called |
| `accessibleHelpText` | A hint about how to use a control, or why |
| `accessibleParagraph` | A description of something that is not a control |
| `accessibleHeading` | A heading for a group of content |

Pass a string property to keep a description up to date.

```ts
import { DerivedStringProperty, NumberProperty } from 'scenerystack/axon';
import { Rectangle } from 'scenerystack/scenery';

const temperatureProperty = new NumberProperty( 20 );

const beaker = new Rectangle( 0, 0, 80, 120, {
  fill: 'lightblue',
  accessibleHeading: 'Beaker',
  accessibleParagraph: new DerivedStringProperty( [ temperatureProperty ], temperature =>
    temperature >= 100 ? 'The water is boiling.' : 'The water is still.' )
} );
```

Drawn text is silent too. Set `accessibleParagraph` on any `Text` that a person needs to know about.

Use `tagName`, `innerContent` and the other lower-level options when you need particular HTML, such as a list.
[ParallelDOM](../reference/api/scenery/ParallelDOM.md) documents them all.

## Describe a control

Every control needs an [accessible name](https://developer.mozilla.org/en-US/docs/Glossary/Accessible_name). Help text
is optional. When you write it, start with a verb.

### Checkboxes

A name that starts with a verb, along with short context responses, often makes help text unnecessary.

```ts
import { BooleanProperty } from 'scenerystack/axon';
import { Text } from 'scenerystack/scenery';
import { Checkbox } from 'scenerystack/sun';

const gridVisibleProperty = new BooleanProperty( false );

const gridCheckbox = new Checkbox( gridVisibleProperty, new Text( 'Show Grid' ), {
  accessibleName: 'Show Grid',
  accessibleContextResponseChecked: 'Grid shown.',
  accessibleContextResponseUnchecked: 'Grid hidden.'
} );
```

### Radio buttons

Name the group as well as each button, and spell out abbreviations and symbols.

```ts
import { StringUnionProperty } from 'scenerystack/axon';
import { Text } from 'scenerystack/scenery';
import { AquaRadioButtonGroup } from 'scenerystack/sun';

const unitsProperty = new StringUnionProperty( 'liters', { validValues: [ 'liters', 'cubicDecimeters' ] } );

const unitsRadioButtonGroup = new AquaRadioButtonGroup( unitsProperty, [ {
  value: 'liters',
  createNode: () => new Text( 'L' ),
  options: { accessibleName: 'liters' }
}, {
  value: 'cubicDecimeters',
  createNode: () => new Text( 'dm³' ),
  options: { accessibleName: 'cubic decimeters' }
} ], {
  accessibleName: 'Choose Volume Units'
} );
```

### Sliders

Report the value with its units each time it changes. Watch for singular and plural wording. `createAriaValueText` sets
`aria-valuetext`, which a screen reader reads only for the control being used. That makes it a better fit than an alert
for the value itself.

```ts
import { NumberProperty } from 'scenerystack/axon';
import { Range } from 'scenerystack/dot';
import { HSlider } from 'scenerystack/sun';

const smoothingRange = new Range( 1, 10 );
const smoothingProperty = new NumberProperty( 5, { range: smoothingRange } );

const smoothingSlider = new HSlider( smoothingProperty, smoothingRange, {
  constrainValue: value => Math.round( value ),
  keyboardStep: 1,
  shiftKeyboardStep: 1,
  accessibleName: 'Smoothing',
  accessibleHelpText: 'Adjust how many sensor readings are averaged.',
  createAriaValueText: value => value === 1 ? '1 value' : `${value} values`
} );
```

### Custom controls

`accessibleName` picks a suitable technique for each component. When you build the HTML yourself, choose one of these.

- The content of the element, such as `<button>Reset</button>`, using `innerContent`.
- A `label` element for an `input`, using `labelTagName` and `labelContent`.
- The `aria-label` attribute, using `ariaLabel`, when there is no visible text.
- The `aria-labelledby` attribute, using `addAriaLabelledbyAssociation`, to name a region after its heading.

## Announce a change

A response has to be heard at the moment something happens, wherever the person is reading. Call a response method on the
node that the response is about. The node has to be part of a `Display` for the response to be spoken.

```ts
import { NumberProperty } from 'scenerystack/axon';
import { Node } from 'scenerystack/scenery';

const describeBoiling = ( waterNode: Node, temperatureProperty: NumberProperty ) => {
  temperatureProperty.lazyLink( ( temperature, oldTemperature ) => {
    if ( temperature >= 100 && oldTemperature < 100 ) {
      waterNode.addAccessibleContextResponse( 'Water starts to boil.' );
    }
  } );
};
```

`addAccessibleObjectResponse` and `addAccessibleHelpResponse` work the same way. This example speaks once, when the water
crosses the boiling point. Speaking for every change in temperature would bury the listener in stale alerts.

Each `Display` has an [UtteranceQueue](../reference/api/utterance-queue/UtteranceQueue.md) that sends responses to the
page's `aria-live` regions at a pace that screen readers can handle. When a sequence of alerts needs more control over
timing or replacement, see [Utterance](../reference/api/utterance-queue/Utterance.md).

### Objects that can be dragged

- Start from [AccessibleDraggableOptions](../reference/api/scenery-phet/AccessibleDraggableOptions.md), which sets the
  `application` role.
- Describe the new position from the `end` callback of the drag listener. Many screen readers stay silent while a key is
  held down, and alerts for each step would pile up.

## Organize a simulation screen

Each screen of a simulation has the same three sections, so that people know where to look.

1. The screen summary introduces the screen and says how things are now.
2. The Play Area holds the main objects.
3. The Control Area holds the supporting controls.

Pass a [ScreenSummaryContent](../reference/api/sim/ScreenSummaryContent.md) to the `ScreenView` for the summary.

```ts
import { StringProperty } from 'scenerystack/axon';
import { ScreenSummaryContent, ScreenView } from 'scenerystack/sim';

class HeatScreenView extends ScreenView {
  public constructor() {
    super( {
      screenSummaryContent: new ScreenSummaryContent( {
        playAreaContent: new StringProperty( 'The Play Area has a beaker of water on a heater.' ),
        controlAreaContent: new StringProperty( 'The Control Area has a button to reset the screen.' ),
        currentDetailsContent: new StringProperty( 'The water is still.' ),
        interactionHintContent: new StringProperty( 'Turn up the heater to begin.' )
      } )
    } );
  }
}
```

See [Traversal order](keyboard-input.md#traversal-order) for assigning nodes to the other two sections. If an order is
hard to express, ask whether a different one would also make sense to a listener.

## Describe custom preferences

The Preferences dialog is where someone turns on features such as Voicing, so it has to work with a screen reader even
before the rest of the simulation is described. The built-in tabs and controls already do. Describe the controls you add
in the same way as any others.

```ts
import { BooleanProperty } from 'scenerystack/axon';
import { Text } from 'scenerystack/scenery';
import { PreferencesModel } from 'scenerystack/sim';
import { Checkbox } from 'scenerystack/sun';

const gridVisibleProperty = new BooleanProperty( false );

const createPreferencesModel = () => new PreferencesModel( {
  simulationOptions: {
    customPreferences: [ {
      createContent: parentTandem => new Checkbox( gridVisibleProperty, new Text( 'Show Grid' ), {
        accessibleName: 'Show Grid',
        accessibleHelpText: 'Compare positions using a grid behind the play area.',
        accessibleContextResponseChecked: 'Grid shown.',
        accessibleContextResponseUnchecked: 'Grid hidden.',
        tandem: parentTandem.createTandem( 'gridCheckbox' )
      } )
    } ]
  }
} );
```

Call `createPreferencesModel()` inside `onReadyToLaunch`, and pass the result to `Sim` as `preferencesModel`. This
checkbox appears in the Simulation tab.

## Organize the words

The examples here use plain strings to stay short. In a translated application, keep descriptions with your other strings
and pass them as properties. Use whole sentences with placeholders instead of joining fragments. See
[Translation and Localization](../learn/translation-and-localization.md).

As descriptions grow, move the logic that chooses the words out of the view and into a class of its own, such as a
`TemperatureDescriber`.

- A describer reads the model and provides strings. The view decides when to speak them.
- Give each describer one subject. One describer for a whole application gets hard to follow.
- Pass the model to the constructor, to keep the arguments of each method short.

## Test with a screen reader

First look through the Accessibility panel in your browser's developer tools for missing names. Then close it and listen.
VoiceOver is included with macOS and iOS, and [NVDA](https://www.nvaccess.org/) is free for Windows.

1. Close your eyes. Can you tell what is there and what to try first?
2. Change something, then find its state description. It should agree with the response you just heard.
3. Hold down an arrow key on a slider, then let go. The speech should stop soon after.
4. Reset, and check that the descriptions reset too.

## Learn more

- [Description Design for Interactive Learning Resources](https://www.coursera.org/learn/description-design-for-interactive-learning-resources),
  a free course about the wording and design of descriptions
- [Screen Reader Support for a Complex Interactive Science Simulation](https://osf.io/nxk68)
- [Parallel DOM Architecture for Accessible Interactive Simulations](https://osf.io/pfta5)
- [Storytelling to Sensemaking: A Systematic Framework for Designing Auditory Description Display for Interactives](https://osf.io/9sxjh)
