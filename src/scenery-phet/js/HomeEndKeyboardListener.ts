// Copyright 2026, University of Colorado Boulder

/**
 * HomeEndKeyboardListener is a KeyboardListener that handles the home and end keys, which change the value of a
 * Property to its minimum or maximum value respectively.
 *
 * TODO: quantum-bound-states has its own copy of this class, which this one was promoted from. Migrate that sim to
 *   this class when it is ready, see https://github.com/phetsims/photoelectric-effect/issues/234.
 *
 * @author Chris Malley (PixelZoom, Inc.)
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import TRangedProperty from '../../axon/js/TRangedProperty.js';
import optionize from '../../phet-core/js/optionize.js';
import PickRequired from '../../phet-core/js/types/PickRequired.js';
import StrictOmit from '../../phet-core/js/types/StrictOmit.js';
import HotkeyData from '../../scenery/js/input/HotkeyData.js';
import type { OneKeyStroke } from '../../scenery/js/input/KeyDescriptor.js';
import KeyboardListener, { KeyboardListenerOptions } from '../../scenery/js/listeners/KeyboardListener.js';
import sharedSoundPlayers from '../../tambo/js/sharedSoundPlayers.js';
import SoundClipPlayer from '../../tambo/js/sound-generators/SoundClipPlayer.js';
import type TSoundPlayer from '../../tambo/js/TSoundPlayer.js';
import generalBoundaryBoop_mp3 from '../../tambo/sounds/generalBoundaryBoop_mp3.js';
import sceneryPhet from './sceneryPhet.js';
import SceneryPhetFluent from './SceneryPhetFluent.js';

// Same as the min and max sound defaults for Slider.
const MAX_SOUND_PLAYER = sharedSoundPlayers.get( 'generalBoundaryBoop' );
const MIN_SOUND_PLAYER = new SoundClipPlayer( generalBoundaryBoop_mp3, {
  soundClipOptions: {
    initialOutputLevel: 0.2,
    initialPlaybackRate: 1 / Math.pow( 2, 1 / 6 ) // a major second lower
  },
  soundManagerOptions: { categoryName: 'user-interface' }
} );

type SelfOptions = {

  // Called after the home key has moved the value to its minimum, so that the client can respond to the jump -
  // typically by adding an accessible response. Not called when the value was already at the minimum.
  homeCallback?: () => void;

  // Called after the end key has moved the value to its maximum, under the same conditions as homeCallback.
  endCallback?: () => void;

  // Played when the home key moves the value to its minimum. Defaults to the sound that Slider plays at the low
  // end of its range. Pass nullSoundPlayer for silence, or another player when the component has its own sound
  // design for reaching a limit.
  homeSoundPlayer?: TSoundPlayer;

  // Played when the end key moves the value to its maximum, the counterpart to homeSoundPlayer.
  endSoundPlayer?: TSoundPlayer;
};

type ParentOptions = KeyboardListenerOptions<OneKeyStroke[]>;

// keyStringProperties and fire are owned by this class, so clients may not provide them.
export type HomeEndKeyboardListenerOptions = SelfOptions &
  StrictOmit<ParentOptions, 'keyStringProperties' | 'fire'> &
  PickRequired<ParentOptions, 'tandem'>;

export default class HomeEndKeyboardListener extends KeyboardListener<OneKeyStroke[]> {

  // The value that the home and end keys jump to the ends of. Its range is read on every key press, so a Property
  // with a changing range is supported.
  private readonly valueProperty: TRangedProperty;

  private readonly homeCallback: () => void;

  private readonly endCallback: () => void;

  private readonly homeSoundPlayer: TSoundPlayer;

  private readonly endSoundPlayer: TSoundPlayer;

  /**
   * @param valueProperty - The value moved to its minimum by home, and to its maximum by end.
   * @param providedOptions
   */
  public constructor( valueProperty: TRangedProperty, providedOptions: HomeEndKeyboardListenerOptions ) {

    const options = optionize<HomeEndKeyboardListenerOptions, SelfOptions, ParentOptions>()( {

      // SelfOptions
      homeCallback: _.noop,
      endCallback: _.noop,
      homeSoundPlayer: MIN_SOUND_PLAYER,
      endSoundPlayer: MAX_SOUND_PLAYER,

      // KeyboardListenerOptions
      keyStringProperties: HotkeyData.combineKeyStringProperties( [
        HomeEndKeyboardListener.HOME_HOTKEY_DATA,
        HomeEndKeyboardListener.END_HOTKEY_DATA
      ] ),

      fire: ( event, keysPressed, listener ) => {
        if ( keysPressed === 'home' ) {
          this.home();
        }
        else if ( keysPressed === 'end' ) {
          this.end();
        }
      }
    }, providedOptions );

    super( options );

    this.valueProperty = valueProperty;
    this.homeCallback = options.homeCallback;
    this.endCallback = options.endCallback;
    this.homeSoundPlayer = options.homeSoundPlayer;
    this.endSoundPlayer = options.endSoundPlayer;
  }

  /**
   * Handles the home key by moving the value to the minimum of its range. Does nothing when the value is already
   * there, so that holding the key down does not repeat the sound.
   */
  private home(): void {
    if ( this.valueProperty.value !== this.valueProperty.range.min ) {
      this.valueProperty.value = this.valueProperty.range.min;
      this.homeSoundPlayer.play();
      this.homeCallback();
    }
  }

  /**
   * Handles the end key by moving the value to the maximum of its range, the counterpart to home().
   */
  private end(): void {
    if ( this.valueProperty.value !== this.valueProperty.range.max ) {
      this.valueProperty.value = this.valueProperty.range.max;
      this.endSoundPlayer.play();
      this.endCallback();
    }
  }

  // Describes the home key, so that the listener and the keyboard help dialog share one source of truth.
  public static readonly HOME_HOTKEY_DATA = new HotkeyData( {
    keys: [ 'home' ],
    repoName: sceneryPhet.name,
    keyboardHelpDialogLabelStringProperty: SceneryPhetFluent.keyboardHelpDialog.jumpToMinimumStringProperty
  } );

  // Describes the end key, the counterpart to HOME_HOTKEY_DATA.
  public static readonly END_HOTKEY_DATA = new HotkeyData( {
    keys: [ 'end' ],
    repoName: sceneryPhet.name,
    keyboardHelpDialogLabelStringProperty: SceneryPhetFluent.keyboardHelpDialog.jumpToMaximumStringProperty
  } );
}

sceneryPhet.register( 'HomeEndKeyboardListener', HomeEndKeyboardListener );
