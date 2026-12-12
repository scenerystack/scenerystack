// Copyright 2025-2026, University of Colorado Boulder

/**
 * Takes the element.content from himalaya, unescapes HTML entities, and applies the proper directional tags.
 *
 * See https://github.com/phetsims/scenery-phet/issues/315
 *
 * Extracted to reduce circular dependencies.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import he from 'he';

export const richTextContentToString = ( content: string, isLTR?: boolean ): string => {
  const unescapedContent: string = he.decode( content );

  return isLTR === undefined ? unescapedContent : `${isLTR ? '\u202a' : '\u202b'}${unescapedContent}\u202c`;
};