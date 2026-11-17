// Copyright 2026, University of Colorado Boulder

/**
 * A convenience superclass for a Path composed with InteractiveHighlighting. Use it instead of defining a local
 * InteractiveHighlighting( Path ) subclass.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import type { TReadOnlyProperty } from '../../../../../axon/js/TReadOnlyProperty.js';
import InteractiveHighlighting from '../../../accessibility/voicing/InteractiveHighlighting.js';
import type { InteractiveHighlightingOptions } from '../../../accessibility/voicing/InteractiveHighlighting.js';
import Path from '../../../nodes/Path.js';
import type { InputShape, PathOptions } from '../../../nodes/Path.js';
import scenery from '../../../scenery.js';

export type InteractiveHighlightingPathOptions = InteractiveHighlightingOptions & PathOptions;

class InteractiveHighlightingPath extends InteractiveHighlighting( Path ) {
  public constructor( shape: InputShape | TReadOnlyProperty<InputShape>, options?: InteractiveHighlightingPathOptions ) {
    super( shape, options );
  }
}

scenery.register( 'InteractiveHighlightingPath', InteractiveHighlightingPath );
export default InteractiveHighlightingPath;
