# Dynamic Text Layout

A translated label can change width while someone is using your application. Try changing a short label to a long
one without recreating the view. The text, its control and the neighboring controls should all move together.

## Use string properties

Pass a string property to `Text`. Reading `labelProperty.value` in the constructor gives you just the string at that
moment. Passing `labelProperty` keeps the label up to date.

```ts
import { StringProperty } from 'scenerystack/axon';
import { HBox, Text } from 'scenerystack/scenery';

const labelProperty = new StringProperty( 'Speed' );
const row = new HBox( {
  spacing: 12,
  children: [ new Text( labelProperty ), new Text( '15 m/s' ) ]
} );

labelProperty.value = 'Average speed over the last minute';
```

Add `row` to your scene and try the assignment after the first render. The number should move to the right
and stay 12 units from the label. In a translated application, use the read-only string property supplied by
your localization system. See [Translation and Localization](translation-and-localization.md).

## Combine text and values

Give translators the whole phrase so they can choose where the number goes.
[PatternStringProperty](../reference/api/axon/PatternStringProperty.md) updates when either the pattern or a
substitution changes.

```ts
import { NumberProperty, PatternStringProperty, StringProperty } from 'scenerystack/axon';
import { Text } from 'scenerystack/scenery';

const patternProperty = new StringProperty( 'Speed {{speed}} m/s' );
const speedProperty = new NumberProperty( 15 );
const speedTextProperty = new PatternStringProperty( patternProperty, { speed: speedProperty } );
const speedText = new Text( speedTextProperty );

speedProperty.value = 20;
patternProperty.value = '{{speed}} m/s average speed';
```

For a label that selects between several translated strings based on model state, use a
[DerivedStringProperty](../reference/api/axon/DerivedStringProperty.md). Include every string property the
derivation reads among its dependencies so that a language change also recomputes the label.

## Let the layout respond

When a label grows, check the entire chain from the text to its container. A button may resize correctly while
a sibling positioned just once with `left` stays in place. Use an `HBox`, `VBox` or `GridBox` to express the
relationship. If a layout cannot give a child more space, check its `widthSizable` and `heightSizable` options.
See [Scenery Layout](scenery-layout.md).

## Test it

1. Try the shortest and longest labels together, then change the window size.
2. Switch languages while a control has focus. Check its visible label, accessible name and focus highlight.
3. Restore the original language. Look for gaps, clipped labels and overlapping controls.

A simulation can also change all of its translated strings at once. Add `?stringTest=dynamic` to the URL. Right Arrow
doubles the length of the strings and Left Arrow halves it. Up and Down change the sample words, and Space restores the
original strings. A label that stays the same is probably hard-coded.
