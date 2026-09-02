// Copyright 2023-2025, University of Colorado Boulder

/**
 * A set of utility constants and functions for working with the english keys PhET has defined in
 * EnglishStringToCodeMap.ts.
 *
 * This is a separate file from EnglishStringToCodeMap.ts and KeyboardUtils.ts to avoid circular dependencies.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import type { OneKeyStroke } from '../input/KeyDescriptor.js';
import type { EnglishKey, EnglishKeyString } from './EnglishStringToCodeMap.js';

const ARROW_KEYS: EnglishKey[] = [ 'arrowLeft', 'arrowRight', 'arrowUp', 'arrowDown' ];
const MOVEMENT_KEYS: EnglishKey[] = [ ...ARROW_KEYS, 'w', 'a', 's', 'd' ];
const RANGE_KEYS: EnglishKey[] = [ ...ARROW_KEYS, 'pageUp', 'pageDown', 'end', 'home' ];
const NUMBER_KEYS: EnglishKey[] = [ 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 ];

// Keys that produce a printable character when pressed on their own. Everything else in the code map is a control,
// navigation, or modifier key.
const PRINTABLE_KEYS: EnglishKeyString[] = [
  'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
  'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  'equals', 'plus', 'minus', 'period'
];

const EnglishStringKeyUtils = {

  ARROW_KEYS: ARROW_KEYS,
  MOVEMENT_KEYS: MOVEMENT_KEYS,
  RANGE_KEYS: RANGE_KEYS,
  NUMBER_KEYS: NUMBER_KEYS,
  PRINTABLE_KEYS: PRINTABLE_KEYS,

  /**
   * Returns true if the key maps to an arrow key. This is an EnglishStringToCodeMap key, NOT a KeyboardEvent.code.
   */
  isArrowKey( key: EnglishKey ): boolean {
    return ARROW_KEYS.includes( key );
  },

  /**
   * Returns true if the key stroke includes an arrow key. The keyPress may include modifier keys, for example
   * 'arrowLeft' or
   * 'shift+arrowLeft'
   *
   * This function would return true for both.
   */
  includesArrowKey( keyPress: OneKeyStroke ): boolean {
    return keyPress.includes( 'arrow' );
  },

  /**
   * Returns true if the provided key maps to a typical "movement" key, using arrow and WASD keys. This is
   * an EnglishStringToCodeMap key, NOT a KeyboardEvent.code.
   */
  isMovementKey( key: EnglishKey ): boolean {
    return MOVEMENT_KEYS.includes( key );
  },

  /**
   * Returns true if the key maps to a key used with "range" type input (like a slider). Provided key
   * should be one of EnglishStringToCodeMap's keys, NOT a KeyboardEvent.code.
   */
  isRangeKey( key: EnglishKey ): boolean {
    return RANGE_KEYS.includes( key );
  },

  /**
   * Returns true if the key is a number key. Provided key should be one of EnglishStringToCodeMap's keys, NOT a
   * KeyboardEvent.code.
   */
  isNumberKey( key: EnglishKey ): boolean {
    return NUMBER_KEYS.includes( key );
  },

  /**
   * Returns true if the key produces a printable character on its own (a letter, number, or punctuation key). A
   * shortcut on one of these collides with typing and with screen reader commands unless it includes a non-printable
   * modifier like alt. Provided key should be one of EnglishStringToCodeMap's keys, NOT a KeyboardEvent.code.
   */
  isPrintableKey( key: EnglishKeyString ): boolean {
    return PRINTABLE_KEYS.includes( key );
  }
};

export default EnglishStringKeyUtils;